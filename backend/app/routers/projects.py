"""
routers/projects.py = Member 1 — Feature 2 — Project Showcase

Kaaj:
- project create, edit, delete
- title, description, links, status
- tech stack PROJECT_TECH_STACK e save
- profile e list
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.points_helper import award_points
from app.queries import project_social as social
from app.queries import projects as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Project Showcase"])

ALLOWED_STATUS = {"Planned", "In Progress", "Completed"}


ALLOWED_REACTIONS = {"like", "love", "haha", "wow", "sad", "angry", "celebrate"}


class ReactionBody(BaseModel):
    reaction_type: str


class CommentBody(BaseModel):
    content: str


class ProjectBody(BaseModel):
    title: str
    description: str | None = None
    github_link: str | None = None
    demo_link: str | None = None
    image_url: str | None = None
    status: str
    tech_stack: list[str] = []


def _clean(body: ProjectBody):
    # title faka hole error
    title = (body.title or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="Project title is required")
    # status allowed list e thakte hobe
    if body.status not in ALLOWED_STATUS:
        raise HTTPException(
            status_code=400,
            detail="status must be Planned, In Progress, or Completed",
        )
    # faka tech naam bad, duplicate bad
    seen = []
    for item in body.tech_stack or []:
        name = (item or "").strip()
        if name and name.lower() not in {s.lower() for s in seen}:
            seen.append(name)
    return {
        "title": title,
        "description": (body.description or "").strip() or None,
        "github_link": (body.github_link or "").strip() or None,
        "demo_link": (body.demo_link or "").strip() or None,
        "image_url": (body.image_url or "").strip() or None,
        "status": body.status,
        "tech_stack": seen,
    }


def _attach_tech(cursor, project):
    # tech stack alada query, project object e list hishebe boshaw
    if not project:
        return None
    cursor.execute(q.LIST_TECH, (project["project_id"],))
    project["tech_stack"] = [row["tech_stack"] for row in cursor.fetchall()]
    return project


def _attach_reactions(cursor, project, me: int):
    # emoji count + ei user er nijer reaction
    if not project:
        return None
    cursor.execute(social.COUNT_BY_TYPE, (project["project_id"],))
    project["reactions"] = cursor.fetchall()
    cursor.execute(social.GET_MY_REACTION, (me, project["project_id"]))
    mine = cursor.fetchone()
    project["my_reaction"] = mine["reaction_type"] if mine else None
    return project


def _present(cursor, project, me: int):
    return _attach_reactions(cursor, _attach_tech(cursor, project), me)


def _save_tech(cursor, project_id: int, names: list[str]):
    # age sob muche, tarpor notun naam gulo insert
    cursor.execute(q.DELETE_TECH, (project_id,))
    for name in names:
        cursor.execute(q.INSERT_TECH, (project_id, name))


@router.get("/projects")
def list_projects(me: int = Depends(get_current_user_id)):
    # GET /api/projects — sob project (matcher dropdown o)
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_PROJECTS)
        rows = cursor.fetchall()
        return [_present(cursor, row, me) for row in rows]


@router.get("/users/{user_id}/projects")
def list_user_projects(user_id: int, me: int = Depends(get_current_user_id)):
    # GET /api/users/1/projects — profile er showcase
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_USER_PROJECTS, (user_id,))
        rows = cursor.fetchall()
        return [_present(cursor, row, me) for row in rows]


@router.get("/projects/{project_id}")
def get_project(project_id: int, me: int = Depends(get_current_user_id)):
    # GET /api/projects/1
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return _present(cursor, project, me)


@router.post("/projects", status_code=201)
def create_project(body: ProjectBody, me: int = Depends(get_current_user_id)):
    # POST /api/projects — owner = login kora user
    data = _clean(body)
    with get_cursor() as (_conn, cursor):
        cursor.execute(
            q.INSERT_PROJECT,
            (
                data["title"],
                data["description"],
                data["github_link"],
                data["demo_link"],
                data["image_url"],
                data["status"],
                me,
            ),
        )
        project_id = cursor.lastrowid
        # tech stack save
        _save_tech(cursor, project_id, data["tech_stack"])
        # Feature 8: project banale 10 point
        award_points(cursor, me, 10, "Created a project")
        cursor.execute(q.GET_PROJECT, (project_id,))
        return _present(cursor, cursor.fetchone(), me)


@router.put("/projects/{project_id}")
def update_project(
    project_id: int,
    body: ProjectBody,
    me: int = Depends(get_current_user_id),
):
    # PUT /api/projects/1 — sudhu owner
    data = _clean(body)
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        if project["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only edit your own project")
        cursor.execute(
            q.UPDATE_PROJECT,
            (
                data["title"],
                data["description"],
                data["github_link"],
                data["demo_link"],
                data["image_url"],
                data["status"],
                project_id,
            ),
        )
        _save_tech(cursor, project_id, data["tech_stack"])
        cursor.execute(q.GET_PROJECT, (project_id,))
        return _present(cursor, cursor.fetchone(), me)


@router.post("/projects/{project_id}/reactions")
def react_to_project(project_id: int, body: ReactionBody, me: int = Depends(get_current_user_id)):
    # same type abar = undo. onno type = update, extra point na
    if body.reaction_type not in ALLOWED_REACTIONS:
        raise HTTPException(
            status_code=400,
            detail="reaction_type must be like, love, haha, wow, sad, or angry",
        )
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")
        cursor.execute(social.GET_MY_REACTION, (me, project_id))
        existing = cursor.fetchone()
        if existing and existing["reaction_type"] == body.reaction_type:
            cursor.execute(social.DELETE_REACTION, (me, project_id))
            return {"message": "Reaction removed", "my_reaction": None}
        if existing:
            cursor.execute(social.UPDATE_REACTION, (body.reaction_type, me, project_id))
            return {"message": "Reaction updated", "my_reaction": body.reaction_type}
        cursor.execute(social.ADD_REACTION, (me, project_id, body.reaction_type))
        award_points(cursor, me, 1, "Reacted to a project")
        return {"message": "Reaction added", "my_reaction": body.reaction_type}


@router.get("/projects/{project_id}/comments")
def list_project_comments(project_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")
        cursor.execute(social.LIST_COMMENTS, (project_id,))
        return cursor.fetchall()


@router.post("/projects/{project_id}/comments", status_code=201)
def add_project_comment(project_id: int, body: CommentBody, me: int = Depends(get_current_user_id)):
    text = (body.content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")
        cursor.execute(social.ADD_COMMENT, (text, project_id, me))
        award_points(cursor, me, 2, "Commented on a project")
        cursor.execute(social.LIST_COMMENTS, (project_id,))
        return cursor.fetchall()


def _own_project_comment(cursor, project_id: int, comment_id: int, me: int):
    cursor.execute(social.GET_COMMENT, (comment_id, project_id))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Comment not found")
    if row["user_id"] != me:
        raise HTTPException(status_code=403, detail="You can only change your own comment")
    return row


@router.put("/projects/{project_id}/comments/{comment_id}")
def update_project_comment(project_id: int, comment_id: int, body: CommentBody, me: int = Depends(get_current_user_id)):
    # edit e point barbe na
    text = (body.content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")
        _own_project_comment(cursor, project_id, comment_id, me)
        cursor.execute(social.UPDATE_COMMENT, (text, comment_id, me))
        cursor.execute(social.LIST_COMMENTS, (project_id,))
        return cursor.fetchall()


@router.delete("/projects/{project_id}/comments/{comment_id}")
def delete_project_comment(project_id: int, comment_id: int, me: int = Depends(get_current_user_id)):
    # delete e point kombe na
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")
        _own_project_comment(cursor, project_id, comment_id, me)
        cursor.execute(social.DELETE_COMMENT, (comment_id, me))
        cursor.execute(social.LIST_COMMENTS, (project_id,))
        return cursor.fetchall()


@router.delete("/projects/{project_id}")
def delete_project(project_id: int, me: int = Depends(get_current_user_id)):
    # DELETE /api/projects/1 — sudhu owner, point kombe na
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        if project["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only delete your own project")
        cursor.execute(q.DELETE_PROJECT, (project_id,))
        return {"message": "Project deleted", "project_id": project_id}
