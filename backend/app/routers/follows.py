"""
routers/follows.py = Member 2 — Feature 6 — Follow System

Kaaj:
- follow / unfollow
- follower list
- following list
Feed er following tab posts router e (scope=following).
"""

from fastapi import APIRouter, Depends, HTTPException

from app.db import get_cursor
from app.points_helper import award_points
from app.queries import follows as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Follow System"])


def _user_exists(cursor, user_id: int):
    cursor.execute("SELECT user_id FROM USER WHERE user_id = %s", (user_id,))
    if not cursor.fetchone():
        raise HTTPException(status_code=404, detail="User not found")


@router.get("/users/{user_id}/followers")
def followers(user_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        _user_exists(cursor, user_id)
        cursor.execute(q.LIST_FOLLOWERS, (user_id,))
        return cursor.fetchall()


@router.get("/users/{user_id}/following")
def following(user_id: int, me: int = Depends(get_current_user_id)):
    with get_cursor() as (_conn, cursor):
        _user_exists(cursor, user_id)
        cursor.execute(q.LIST_FOLLOWING, (user_id,))
        return cursor.fetchall()


@router.post("/users/{user_id}/follow", status_code=201)
def follow_user(user_id: int, me: int = Depends(get_current_user_id)):
    # nije ke follow na
    if user_id == me:
        raise HTTPException(status_code=400, detail="You cannot follow yourself")
    with get_cursor() as (_conn, cursor):
        _user_exists(cursor, user_id)
        cursor.execute(q.GET_FOLLOW, (me, user_id))
        if cursor.fetchone():
            raise HTTPException(status_code=409, detail="Already following")
        cursor.execute(q.ADD_FOLLOW, (me, user_id))
        # Feature 8: follow e 1 point
        award_points(cursor, me, 1, "Followed a developer")
        return {"message": "Following", "user_id": user_id}


@router.delete("/users/{user_id}/follow")
def unfollow_user(user_id: int, me: int = Depends(get_current_user_id)):
    # unfollow e point kombe na
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_FOLLOW, (me, user_id))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="You are not following this user")
        cursor.execute(q.DELETE_FOLLOW, (me, user_id))
        return {"message": "Unfollowed", "user_id": user_id}
