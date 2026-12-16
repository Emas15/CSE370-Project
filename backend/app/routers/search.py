"""
routers/search.py = Member 1 — Feature 3 — Developer Search

GET /api/search?q=react
- naam e "react" thakle
- ba skill naam e
- ba project tech stack e
"""

from fastapi import APIRouter, Depends

from app.badges import attach
from app.db import get_cursor
from app.queries import search as sql
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Developer Search"])


@router.get("/search")
def search_developers(q: str = "", me: int = Depends(get_current_user_id)):
    # q faka hole sobai, naile LIKE %text%
    text = (q or "").strip()
    with get_cursor() as (_conn, cursor):
        if not text:
            cursor.execute(sql.LIST_DEVELOPERS)
            rows = cursor.fetchall()
        else:
            like = f"%{text}%"
            # same pattern 3 bar: naam, skill, tech stack
            cursor.execute(sql.SEARCH_DEVELOPERS, (like, like, like))
            rows = cursor.fetchall()
        return [attach(row) for row in rows]
