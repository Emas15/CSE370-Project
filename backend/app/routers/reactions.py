"""
routers/reactions.py = Member 2 — Feature 5 — Reactions & Comments

Kaaj:
- post e react (like / love / celebrate)
- same reaction abar dile oita tule jay
- onno type dile update, extra point na
- comment likha + thread dekhano
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.points_helper import award_points
from app.queries import reactions as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Reactions and Comments"])

# Facebook-style names. purono celebrate thakle o dekhabe.
ALLOWED = {"like", "love", "haha", "wow", "sad", "angry", "celebrate"}


class ReactionBody(BaseModel):
    reaction_type: str


class CommentBody(BaseModel):
    content: str


def _need_post(cursor, post_id: int):
    cursor.execute(q.GET_POST, (post_id,))
    post = cursor.fetchone()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@router.get("/posts/{post_id}/comments")
def list_comments(post_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        _need_post(cursor, post_id)
        cursor.execute(q.LIST_COMMENTS, (post_id,))
        return cursor.fetchall()


@router.post("/posts/{post_id}/comments", status_code=201)
def add_comment(post_id: int, body: CommentBody, me: int = Depends(get_current_user_id)):
    text = (body.content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    with get_cursor() as (_conn, cursor):
        _need_post(cursor, post_id)
        cursor.execute(q.ADD_COMMENT, (text, post_id, me))
        # Feature 8: comment e 2 point
        award_points(cursor, me, 2, "Wrote a comment")
        cursor.execute(q.LIST_COMMENTS, (post_id,))
        return cursor.fetchall()


def _own_comment(cursor, post_id: int, comment_id: int, me: int):
    # sudhu je likhse se edit/delete korte parbe
    cursor.execute(q.GET_COMMENT, (comment_id, post_id))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Comment not found")
    if row["user_id"] != me:
        raise HTTPException(status_code=403, detail="You can only change your own comment")
    return row


@router.put("/posts/{post_id}/comments/{comment_id}")
def update_comment(post_id: int, comment_id: int, body: CommentBody, me: int = Depends(get_current_user_id)):
    # edit e point barbe na
    text = (body.content or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    with get_cursor() as (_conn, cursor):
        _need_post(cursor, post_id)
        _own_comment(cursor, post_id, comment_id, me)
        cursor.execute(q.UPDATE_COMMENT, (text, comment_id, me))
        cursor.execute(q.LIST_COMMENTS, (post_id,))
        return cursor.fetchall()


@router.delete("/posts/{post_id}/comments/{comment_id}")
def delete_comment(post_id: int, comment_id: int, me: int = Depends(get_current_user_id)):
    # delete e point kombe na
    with get_cursor() as (_conn, cursor):
        _need_post(cursor, post_id)
        _own_comment(cursor, post_id, comment_id, me)
        cursor.execute(q.DELETE_COMMENT, (comment_id, me))
        cursor.execute(q.LIST_COMMENTS, (post_id,))
        return cursor.fetchall()


@router.post("/posts/{post_id}/reactions")
def react(post_id: int, body: ReactionBody, me: int = Depends(get_current_user_id)):
    # type allowed na hole error
    if body.reaction_type not in ALLOWED:
        raise HTTPException(
            status_code=400,
            detail="reaction_type must be like, love, haha, wow, sad, or angry",
        )
    with get_cursor() as (_conn, cursor):
        _need_post(cursor, post_id)
        cursor.execute(q.GET_MY_REACTION, (me, post_id))
        existing = cursor.fetchone()
        # same button abar = undo, point kombe na
        if existing and existing["reaction_type"] == body.reaction_type:
            cursor.execute(q.DELETE_REACTION, (me, post_id))
            return {"message": "Reaction removed", "my_reaction": None}
        # age onno type chilo, sudhu bodlao, point na
        if existing:
            cursor.execute(q.UPDATE_REACTION, (body.reaction_type, me, post_id))
            return {"message": "Reaction updated", "my_reaction": body.reaction_type}
        # prothom react, 1 point
        cursor.execute(q.ADD_REACTION, (me, post_id, body.reaction_type))
        award_points(cursor, me, 1, "Reacted to a post")
        return {"message": "Reaction added", "my_reaction": body.reaction_type}


@router.delete("/posts/{post_id}/reactions")
def clear_reaction(post_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        _need_post(cursor, post_id)
        cursor.execute(q.DELETE_REACTION, (me, post_id))
        return {"message": "Reaction removed", "my_reaction": None}
