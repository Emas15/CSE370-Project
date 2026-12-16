"""
routers/analytics.py = Member 3 — Feature 9 — Engagement Analytics

Dashboard:
- post count
- reactions received
- comments received
- followers / following
- stories
- most reacted posts
"""

from fastapi import APIRouter, Depends

from app.db import get_cursor
from app.queries import analytics as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Engagement Analytics"])


@router.get("/analytics/me")
def my_analytics(me: int = Depends(get_current_user_id)):
    # GET /api/analytics/me
    with get_cursor() as (_conn, cursor):
        # 6 ta subquery, same user id 6 bar
        cursor.execute(q.MY_COUNTS, (me, me, me, me, me, me))
        counts = cursor.fetchone()
        cursor.execute(q.TOP_POSTS, (me,))
        top_posts = cursor.fetchall()
        cursor.execute(q.MY_STORIES, (me,))
        stories = cursor.fetchall()
        return {
            "counts": counts,
            "top_posts": top_posts,
            "stories": stories,
        }
