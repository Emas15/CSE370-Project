"""
routers/posts.py = Member 2 — Feature 4 — Posts

Kaaj:
- feed e build-story: title, ki banaisi, inspiration, solution, project, image
- following tab
- project link thakle STORY row banao (page alada nai, ER link thake)
- author = login kora user
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.points_helper import award_points
from app.queries import posts as q
from app.queries import reactions as rq
from app.queries import stories as sq
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Posts"])


class PostBody(BaseModel):
    title: str
    content: str
    inspiration: str | None = None
    solution: str | None = None
    project_id: int | None = None
    image_url: str | None = None


def _clean(body: PostBody):
    # title ar description faka hole post hobe na
    title = (body.title or "").strip()
    content = (body.content or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="Title is required")
    if not content:
        raise HTTPException(status_code=400, detail="Describe what you built")
    return {
        "title": title,
        "content": content,
        "inspiration": (body.inspiration or "").strip() or None,
        "solution": (body.solution or "").strip() or None,
        "project_id": body.project_id,
        "image_url": (body.image_url or "").strip() or None,
    }


def _check_project(cursor, project_id):
    if project_id is None:
        return
    cursor.execute(q.GET_PROJECT, (project_id,))
    if not cursor.fetchone():
        raise HTTPException(status_code=404, detail="Project not found")


def _sync_story(cursor, me, title, project_id, story_id):
    # project na thakle story link o na
    if not project_id:
        return None
    # age story thakle title + project update
    if story_id:
        cursor.execute(sq.UPDATE_STORY, (title, project_id, story_id))
        return story_id
    # na thakle notun STORY row, post er story_id te boshbe
    cursor.execute(sq.INSERT_STORY, (title, project_id, me))
    return cursor.lastrowid


def _decorate(cursor, posts):
    # comment thread + reaction type count
    for post in posts:
        cursor.execute(rq.LIST_COMMENTS, (post["post_id"],))
        post["comments"] = cursor.fetchall()
        cursor.execute(rq.COUNT_BY_TYPE, (post["post_id"],))
        post["reactions"] = cursor.fetchall()
        tech = post.get("project_tech") or ""
        post["tech_stack"] = [part.strip() for part in tech.split(",") if part.strip()]
    return posts


@router.get("/posts")
def list_posts(scope: str = "all", me: int = Depends(get_current_user_id)):
    # GET /api/posts  ba  ?scope=following
    with get_cursor() as (_conn, cursor):
        if scope == "following":
            cursor.execute(q.LIST_FOLLOWING_POSTS, (me, me))
        else:
            cursor.execute(q.LIST_RECENT_POSTS, (me,))
        return _decorate(cursor, cursor.fetchall())


@router.get("/users/{user_id}/posts")
def list_user_posts(user_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_USER_POSTS, (me, user_id))
        return _decorate(cursor, cursor.fetchall())


@router.get("/posts/options")
def post_options(me: int = Depends(get_current_user_id)):
    # project dropdown. story dropdown ar dorkar nai.
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_PROJECTS)
        return {"projects": cursor.fetchall()}


@router.get("/posts/{post_id}")
def get_post(post_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_POST, (me, post_id))
        post = cursor.fetchone()
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        return _decorate(cursor, [post])[0]


@router.post("/posts", status_code=201)
def create_post(body: PostBody, me: int = Depends(get_current_user_id)):
    data = _clean(body)
    with get_cursor() as (_conn, cursor):
        _check_project(cursor, data["project_id"])
        story_id = _sync_story(cursor, me, data["title"], data["project_id"], None)
        cursor.execute(
            q.CREATE_POST,
            (
                data["title"],
                data["content"],
                data["inspiration"],
                data["solution"],
                data["image_url"],
                me,
                data["project_id"],
                story_id,
            ),
        )
        new_id = cursor.lastrowid
        award_points(cursor, me, 5, "Created a post")
        cursor.execute(q.GET_POST, (me, new_id))
        return _decorate(cursor, [cursor.fetchone()])[0]


@router.put("/posts/{post_id}")
def update_post(post_id: int, body: PostBody, me: int = Depends(get_current_user_id)):
    # edit e point barbe na
    data = _clean(body)
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_POST, (me, post_id))
        post = cursor.fetchone()
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        if post["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only edit your own post")
        _check_project(cursor, data["project_id"])
        story_id = _sync_story(cursor, me, data["title"], data["project_id"], post["story_id"])
        cursor.execute(
            q.UPDATE_POST,
            (
                data["title"],
                data["content"],
                data["inspiration"],
                data["solution"],
                data["image_url"],
                data["project_id"],
                story_id,
                post_id,
            ),
        )
        cursor.execute(q.GET_POST, (me, post_id))
        return _decorate(cursor, [cursor.fetchone()])[0]


@router.delete("/posts/{post_id}")
def delete_post(post_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_POST, (me, post_id))
        post = cursor.fetchone()
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        if post["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only delete your own post")
        cursor.execute(q.DELETE_POST, (post_id,))
        return {"message": "Post deleted", "post_id": post_id}
