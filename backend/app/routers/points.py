"""
routers/points.py = Member 3 — Feature 8 — Gamification & Leaderboard

Kaaj:
- top developer list (SUM of points)
- amar point history breakdown
Point add hoy onno feature er create action e (points_helper).
"""

from fastapi import APIRouter, Depends

from app.badges import attach, catalog
from app.db import get_cursor
from app.queries import points as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Leaderboard"])


@router.get("/leaderboard")
def leaderboard(me: int = Depends(get_current_user_id)):
    # GET /api/leaderboard
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LEADERBOARD)
        rows = cursor.fetchall()
        # rank 1 theke, same point holeo SQL order onujayi
        for index, row in enumerate(rows, start=1):
            row["rank"] = index
            row["is_me"] = row["user_id"] == me
            attach(row)
        return rows


@router.get("/badges")
def badges(_me: int = Depends(get_current_user_id)):
    # GET /api/badges — shob badge, koto point e unlock
    return catalog()


@router.get("/me/points")
def my_points(me: int = Depends(get_current_user_id)):
    # GET /api/me/points — personal breakdown
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.MY_HISTORY, (me,))
        history = cursor.fetchall()
        total = sum(row["points"] for row in history)
        return attach({"user_id": me, "total_points": total, "history": history})
