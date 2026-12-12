"""
routers/posts.py = Feature 4 (Member 2) API routes

Feature: Posts
Website theke request ashle ei file SQL chalay.

Kaaj:
- recent feed dekhano
- post create
- post edit
- post delete
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.queries import posts as q

router = APIRouter(prefix="/api", tags=["Posts"])


class PostBody(BaseModel):
    # frontend JSON body
    content: str
    user_id: int
    project_id: int | None = None   # optional refers_proj
    story_id: int | None = None     # optional refers_story


class UpdatePostBody(BaseModel):
    content: str
    project_id: int | None = None
    story_id: int | None = None


def _clean_content(content: str) -> str:
    text = (content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Post content cannot be empty")
    return text


def _validate_optional_links(cursor, project_id, story_id):
    # project_id dile PROJECT table e thakte hobe
    if project_id is not None:
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")

    # story_id dile STORY table e thakte hobe
    if story_id is not None:
        cursor.execute(q.GET_STORY, (story_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Story not found")


@router.get("/posts")
def list_posts():
    # GET /api/posts
    # recent feed
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_RECENT_POSTS)
        return cursor.fetchall()


@router.get("/posts/options")
def post_options():
    # GET /api/posts/options
    # create/edit form er dropdown data
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_PROJECTS)
        projects = cursor.fetchall()
        cursor.execute(q.LIST_STORIES)
        stories = cursor.fetchall()
        return {"projects": projects, "stories": stories}


@router.get("/posts/{post_id}")
def get_post(post_id: int):
    # GET /api/posts/1
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_POST, (post_id,))
        post = cursor.fetchone()
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        return post


@router.post("/posts", status_code=201)
def create_post(body: PostBody):
    """
    POST /api/posts

    Example:
    {
      "content": "Working on SQL joins",
      "user_id": 1,
      "project_id": 1,
      "story_id": null
    }
    """
    content = _clean_content(body.content)

    with get_cursor() as (_conn, cursor):
        # 1) user check
        cursor.execute(q.GET_USER, (body.user_id,))
        user = cursor.fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # 2) optional project/story check
        _validate_optional_links(cursor, body.project_id, body.story_id)

        # 3) INSERT into POST
        cursor.execute(
            q.CREATE_POST,
            (content, body.user_id, body.project_id, body.story_id),
        )
        new_id = cursor.lastrowid

        # 4) notun post ferot dao
        cursor.execute(q.GET_POST, (new_id,))
        return cursor.fetchone()


@router.put("/posts/{post_id}")
def update_post(post_id: int, body: UpdatePostBody):
    # PUT /api/posts/1
    # content + optional links update
    content = _clean_content(body.content)

    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_POST, (post_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Post not found")

        _validate_optional_links(cursor, body.project_id, body.story_id)

        cursor.execute(
            q.UPDATE_POST,
            (content, body.project_id, body.story_id, post_id),
        )

        cursor.execute(q.GET_POST, (post_id,))
        return cursor.fetchone()


@router.delete("/posts/{post_id}")
def delete_post(post_id: int):
    # DELETE /api/posts/1
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_POST, (post_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Post not found")

        cursor.execute(q.DELETE_POST, (post_id,))
        return {"message": "Post deleted", "post_id": post_id}
