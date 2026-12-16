"""
routers/matcher.py = Feature 7 (Member 3) API routes

Feature: Skill-Based Collaborator Matcher

Flow:
1. Project pick koro
2. Required skills dekhho / add koro
3. Matcher SQL chalaw -> match_score diye rank
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.points_helper import award_points
from app.queries import matcher as q
from app.queries import requests as rq
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Collaborator Matcher"])


class ProjectSkillBody(BaseModel):
    skill_id: int


class RequestBody(BaseModel):
    title: str
    details: str
    kind: str
    project_id: int | None = None
    skill_ids: list[int] = []


class RequestCommentBody(BaseModel):
    content: str


def _decorate_requests(cursor, rows):
    for row in rows:
        cursor.execute(rq.LIST_SKILLS, (row["request_id"],))
        row["skills"] = cursor.fetchall()
        cursor.execute(rq.LIST_COMMENTS, (row["request_id"],))
        row["comments"] = cursor.fetchall()
        # study hole beginner der point diye rank
        if row["kind"] == "study":
            cursor.execute(rq.LIST_BEGINNERS, (row["request_id"], row["request_id"]))
            row["beginners"] = cursor.fetchall()
        else:
            row["beginners"] = []
    return rows


@router.get("/projects/{project_id}/matches")
def match_collaborators(project_id: int, me: int = Depends(get_current_user_id)):
    """
    GET /api/projects/1/matches

    Viva SQL idea:
    USER_SKILL JOIN PROJECT_SKILL
    -> COUNT(*) AS match_score
    -> GROUP BY user_id
    -> ORDER BY match_score DESC
    """
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        cursor.execute(q.LIST_PROJECT_SKILLS, (project_id,))
        required_skills = cursor.fetchall()

        # same project_id 2 bar: WHERE + owner exclude subquery
        cursor.execute(q.MATCH_COLLABORATORS, (project_id, project_id))
        matches = cursor.fetchall()

        return {
            "project": project,
            "required_skills": required_skills,
            "matches": matches,
        }


@router.post("/projects/{project_id}/skills", status_code=201)
def add_required_skill(
    project_id: int,
    body: ProjectSkillBody,
    me: int = Depends(get_current_user_id),
):
    # POST /api/projects/1/skills
    # Feature step 1: INSERT INTO PROJECT_SKILL
    # sudhu project owner required skill add korte parbe
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        if project["user_id"] != me:
            raise HTTPException(
                status_code=403,
                detail="Only the project owner can add required skills",
            )

        # skill catalog e ache kina
        cursor.execute(q.LIST_ALL_SKILLS)
        skill_ids = {row["skill_id"] for row in cursor.fetchall()}
        if body.skill_id not in skill_ids:
            raise HTTPException(status_code=404, detail="Skill not found")

        cursor.execute(q.GET_PROJECT_SKILL, (project_id, body.skill_id))
        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="This skill is already required for the project",
            )

        cursor.execute(q.ADD_PROJECT_SKILL, (project_id, body.skill_id))

        return {
            "message": "Required skill added",
            "project_id": project_id,
            "skill_id": body.skill_id,
        }


@router.delete("/projects/{project_id}/skills/{skill_id}")
def remove_required_skill(
    project_id: int,
    skill_id: int,
    me: int = Depends(get_current_user_id),
):
    # DELETE /api/projects/1/skills/2
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        if project["user_id"] != me:
            raise HTTPException(
                status_code=403,
                detail="Only the project owner can remove required skills",
            )
        cursor.execute(q.GET_PROJECT_SKILL, (project_id, skill_id))
        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="This required skill was not found on the project",
            )

        cursor.execute(q.DELETE_PROJECT_SKILL, (project_id, skill_id))
        return {
            "message": "Required skill removed",
            "project_id": project_id,
            "skill_id": skill_id,
        }


KINDS = {"plan", "project"}


@router.get("/requests")
def list_requests(me: int = Depends(get_current_user_id)):
    # matcher page er help board
    with get_cursor() as (_conn, cursor):
        cursor.execute(rq.LIST_REQUESTS)
        return _decorate_requests(cursor, cursor.fetchall())


@router.post("/requests", status_code=201)
def create_request(body: RequestBody, me: int = Depends(get_current_user_id)):
    title = (body.title or "").strip()
    details = (body.details or "").strip()
    kind = (body.kind or "").strip()
    if kind not in KINDS:
        raise HTTPException(status_code=400, detail="kind must be plan or project")
    if not title or not details:
        raise HTTPException(status_code=400, detail="Title and details are required")
    skill_ids = []
    for raw in body.skill_ids or []:
        if raw not in skill_ids:
            skill_ids.append(raw)
    # project link optional
    project_id = body.project_id
    with get_cursor() as (_conn, cursor):
        if project_id is not None:
            cursor.execute(q.GET_PROJECT, (project_id,))
            if not cursor.fetchone():
                raise HTTPException(status_code=404, detail="Project not found")
        cursor.execute(q.LIST_ALL_SKILLS)
        known = {row["skill_id"] for row in cursor.fetchall()}
        for skill_id in skill_ids:
            if skill_id not in known:
                raise HTTPException(status_code=404, detail="Skill not found")
        cursor.execute(rq.INSERT_REQUEST, (title, details, kind, me, project_id))
        request_id = cursor.lastrowid
        for skill_id in skill_ids:
            cursor.execute(rq.INSERT_SKILL, (request_id, skill_id))
        award_points(cursor, me, 2, "Asked for a collaborator")
        cursor.execute(rq.LIST_REQUESTS)
        rows = [row for row in cursor.fetchall() if row["request_id"] == request_id]
        return _decorate_requests(cursor, rows)[0]


@router.post("/requests/{request_id}/comments", status_code=201)
def comment_on_request(request_id: int, body: RequestCommentBody, me: int = Depends(get_current_user_id)):
    text = (body.content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    with get_cursor() as (_conn, cursor):
        cursor.execute(rq.GET_REQUEST, (request_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Request not found")
        cursor.execute(rq.INSERT_COMMENT, (text, request_id, me))
        award_points(cursor, me, 2, "Offered to help")
        cursor.execute(rq.LIST_COMMENTS, (request_id,))
        return cursor.fetchall()


def _own_request_comment(cursor, request_id: int, comment_id: int, me: int):
    cursor.execute(rq.GET_COMMENT, (comment_id, request_id))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Comment not found")
    if row["user_id"] != me:
        raise HTTPException(status_code=403, detail="You can only change your own comment")
    return row


@router.put("/requests/{request_id}/comments/{comment_id}")
def update_request_comment(request_id: int, comment_id: int, body: RequestCommentBody, me: int = Depends(get_current_user_id)):
    # edit e point barbe na
    text = (body.content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    with get_cursor() as (_conn, cursor):
        cursor.execute(rq.GET_REQUEST, (request_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Request not found")
        _own_request_comment(cursor, request_id, comment_id, me)
        cursor.execute(rq.UPDATE_COMMENT, (text, comment_id, me))
        cursor.execute(rq.LIST_COMMENTS, (request_id,))
        return cursor.fetchall()


@router.delete("/requests/{request_id}/comments/{comment_id}")
def delete_request_comment(request_id: int, comment_id: int, me: int = Depends(get_current_user_id)):
    # delete e point kombe na
    with get_cursor() as (_conn, cursor):
        cursor.execute(rq.GET_REQUEST, (request_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Request not found")
        _own_request_comment(cursor, request_id, comment_id, me)
        cursor.execute(rq.DELETE_COMMENT, (comment_id, me))
        cursor.execute(rq.LIST_COMMENTS, (request_id,))
        return cursor.fetchall()


class HackathonBody(BaseModel):
    skill_ids: list[int] = []


def _skill_ids(raw_ids):
    skill_ids = []
    for raw in raw_ids or []:
        if raw not in skill_ids:
            skill_ids.append(raw)
    return skill_ids


def _check_skills(cursor, skill_ids):
    cursor.execute(q.LIST_ALL_SKILLS)
    known = {row["skill_id"] for row in cursor.fetchall()}
    for skill_id in skill_ids:
        if skill_id not in known:
            raise HTTPException(status_code=404, detail="Skill not found")


@router.put("/requests/{request_id}")
def update_request(request_id: int, body: RequestBody, me: int = Depends(get_current_user_id)):
    # edit e point barbe na. sudhu nijer plan.
    title = (body.title or "").strip()
    details = (body.details or "").strip()
    if not title or not details:
        raise HTTPException(status_code=400, detail="Title and details are required")
    skill_ids = _skill_ids(body.skill_ids)
    with get_cursor() as (_conn, cursor):
        cursor.execute(rq.GET_REQUEST, (request_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Request not found")
        if row["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only edit your own plan")
        if body.project_id is not None:
            cursor.execute(q.GET_PROJECT, (body.project_id,))
            if not cursor.fetchone():
                raise HTTPException(status_code=404, detail="Project not found")
        _check_skills(cursor, skill_ids)
        cursor.execute(rq.UPDATE_REQUEST, (title, details, body.project_id, request_id, me))
        cursor.execute(rq.DELETE_REQUEST_SKILLS, (request_id,))
        for skill_id in skill_ids:
            cursor.execute(rq.INSERT_SKILL, (request_id, skill_id))
        cursor.execute(rq.LIST_REQUESTS)
        rows = [item for item in cursor.fetchall() if item["request_id"] == request_id]
        return _decorate_requests(cursor, rows)[0]


@router.delete("/requests/{request_id}")
def delete_request(request_id: int, me: int = Depends(get_current_user_id)):
    # delete e point kombe na
    with get_cursor() as (_conn, cursor):
        cursor.execute(rq.GET_REQUEST, (request_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Request not found")
        if row["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only delete your own plan")
        cursor.execute(rq.DELETE_REQUEST, (request_id, me))
        return {"message": "Plan deleted", "request_id": request_id}


@router.post("/hackathon/matches")
def match_hackathon(body: HackathonBody, me: int = Depends(get_current_user_id)):
    # project na. pick kora skill diye teammate rank.
    skill_ids = _skill_ids(body.skill_ids)
    if not skill_ids:
        raise HTTPException(status_code=400, detail="Pick at least one skill")
    marks = ", ".join(["%s"] * len(skill_ids))
    sql = q.MATCH_HACKATHON.replace("/*SKILLS*/", marks)
    with get_cursor() as (_conn, cursor):
        _check_skills(cursor, skill_ids)
        cursor.execute(sql, (*skill_ids, me))
        return {"matches": cursor.fetchall(), "asked": len(skill_ids)}
