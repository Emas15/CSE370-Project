"""
routers/stories.py = story helper

10th feature na.
Feature 4 (post) story link dite pare.
Feature 9 (analytics) story count dekhe.
Story shudhu nijer project er upor.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.points_helper import award_points
from app.queries import stories as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Stories"])


class StoryBody(BaseModel):
    title: str
    project_id: int


def _clean(cursor, body: StoryBody, me: int):
    title = (body.title or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="Story title is required")
    # project amar hote hobe
    cursor.execute(q.GET_PROJECT_OWNER, (body.project_id,))
    project = cursor.fetchone()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project["user_id"] != me:
        raise HTTPException(status_code=403, detail="Pick one of your own projects")
    return title


@router.get("/stories")
def list_stories(me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_STORIES)
        return cursor.fetchall()


@router.get("/users/{user_id}/stories")
def list_user_stories(user_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_USER_STORIES, (user_id,))
        return cursor.fetchall()


@router.post("/stories", status_code=201)
def create_story(body: StoryBody, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        title = _clean(cursor, body, me)
        cursor.execute(q.INSERT_STORY, (title, body.project_id, me))
        story_id = cursor.lastrowid
        # Feature 8: story e 8 point
        award_points(cursor, me, 8, "Created a story")
        cursor.execute(q.GET_STORY, (story_id,))
        return cursor.fetchone()


@router.put("/stories/{story_id}")
def update_story(story_id: int, body: StoryBody, me: int = Depends(get_current_user_id)):
    # edit e point na
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_STORY, (story_id,))
        story = cursor.fetchone()
        if not story:
            raise HTTPException(status_code=404, detail="Story not found")
        if story["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only edit your own story")
        title = _clean(cursor, body, me)
        cursor.execute(q.UPDATE_STORY, (title, body.project_id, story_id))
        cursor.execute(q.GET_STORY, (story_id,))
        return cursor.fetchone()


@router.delete("/stories/{story_id}")
def delete_story(story_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_STORY, (story_id,))
        story = cursor.fetchone()
        if not story:
            raise HTTPException(status_code=404, detail="Story not found")
        if story["user_id"] != me:
            raise HTTPException(status_code=403, detail="You can only delete your own story")
        cursor.execute(q.DELETE_STORY, (story_id,))
        return {"message": "Story deleted", "story_id": story_id}
