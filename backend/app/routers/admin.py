"""
routers/admin.py = admin dashboard

ADMIN table e thaka user site manage korte pare:
user, post, project, comment, request dekha;
kharap content mucha;
account bondho / khola;
admin add / remove.

Password hash ei route e pathano hoy na.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.queries import admin as admin_queries
from app.security import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])


class StatusBody(BaseModel):
    account_status: str


def _like(text: str) -> tuple[str, str]:
    # faka search = sob. LIKE e % jog kori
    clean = (text or "").strip()
    return clean, f"%{clean}%"


def _user_or_404(cursor, user_id: int) -> dict:
    cursor.execute(admin_queries.GET_USER, (user_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return row


def _admin_count(cursor) -> int:
    cursor.execute(admin_queries.COUNT_ADMINS)
    return int(cursor.fetchone()["admin_count"])


@router.get("/overview")
def overview(_admin: int = Depends(require_admin)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.OVERVIEW)
        return cursor.fetchone()


@router.get("/users")
def list_users(q: str = "", _admin: int = Depends(require_admin)):
    clean, pattern = _like(q)
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.LIST_USERS, (clean, pattern, pattern))
        return cursor.fetchall()


@router.put("/users/{user_id}/status")
def set_status(user_id: int, body: StatusBody, admin_id: int = Depends(require_admin)):
    status = (body.account_status or "").strip().lower()
    if status not in {"active", "disabled"}:
        raise HTTPException(status_code=400, detail="Status must be active or disabled")
    if user_id == admin_id:
        raise HTTPException(status_code=400, detail="You cannot disable your own account")

    with get_cursor() as (_conn, cursor):
        row = _user_or_404(cursor, user_id)
        # admin ke age sorate hobe, tarpor account bondho
        if status == "disabled" and row.get("admin_level"):
            raise HTTPException(status_code=400, detail="Remove admin access before disabling this account")
        cursor.execute(admin_queries.SET_STATUS, (status, user_id))
        return {"user_id": user_id, "account_status": status}


@router.post("/users/{user_id}/admin")
def appoint_admin(user_id: int, _admin: int = Depends(require_admin)):
    with get_cursor() as (_conn, cursor):
        row = _user_or_404(cursor, user_id)
        if row.get("account_status") != "active":
            raise HTTPException(status_code=400, detail="Enable the account before making it admin")
        if row.get("admin_level"):
            raise HTTPException(status_code=409, detail="This user is already an admin")
        cursor.execute(admin_queries.ADD_ADMIN, (user_id, "admin"))
        return {"user_id": user_id, "admin_level": "admin"}


@router.delete("/users/{user_id}/admin")
def remove_admin(user_id: int, admin_id: int = Depends(require_admin)):
    if user_id == admin_id:
        raise HTTPException(status_code=400, detail="You cannot remove your own admin access")

    with get_cursor() as (_conn, cursor):
        row = _user_or_404(cursor, user_id)
        if not row.get("admin_level"):
            raise HTTPException(status_code=404, detail="This user is not an admin")
        if _admin_count(cursor) <= 1:
            raise HTTPException(status_code=400, detail="The last admin cannot be removed")
        cursor.execute(admin_queries.REMOVE_ADMIN, (user_id,))
        return {"user_id": user_id, "admin_level": None}


@router.delete("/users/{user_id}")
def delete_user(user_id: int, admin_id: int = Depends(require_admin)):
    if user_id == admin_id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")

    with get_cursor() as (_conn, cursor):
        row = _user_or_404(cursor, user_id)
        if row.get("admin_level"):
            raise HTTPException(status_code=400, detail="Remove admin access before deleting this account")
        cursor.execute(admin_queries.DELETE_USER, (user_id,))
        return {"message": "User deleted", "user_id": user_id}


@router.get("/posts")
def list_posts(q: str = "", _admin: int = Depends(require_admin)):
    clean, pattern = _like(q)
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.LIST_POSTS, (clean, pattern, pattern, pattern))
        return cursor.fetchall()


@router.delete("/posts/{post_id}")
def delete_post(post_id: int, _admin: int = Depends(require_admin)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.GET_POST, (post_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Post not found")
        cursor.execute(admin_queries.DELETE_POST, (post_id,))
        return {"message": "Post deleted", "post_id": post_id}


@router.get("/projects")
def list_projects(q: str = "", _admin: int = Depends(require_admin)):
    clean, pattern = _like(q)
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.LIST_PROJECTS, (clean, pattern, pattern))
        return cursor.fetchall()


@router.delete("/projects/{project_id}")
def delete_project(project_id: int, _admin: int = Depends(require_admin)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")
        cursor.execute(admin_queries.DELETE_PROJECT, (project_id,))
        return {"message": "Project deleted", "project_id": project_id}


@router.get("/comments")
def list_comments(q: str = "", _admin: int = Depends(require_admin)):
    clean, pattern = _like(q)
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.LIST_COMMENTS, (clean, pattern, pattern))
        return cursor.fetchall()


@router.delete("/comments/{kind}/{comment_id}")
def delete_comment(kind: str, comment_id: int, _admin: int = Depends(require_admin)):
    lookup = {
        "post": (admin_queries.GET_POST_COMMENT, admin_queries.DELETE_POST_COMMENT),
        "project": (admin_queries.GET_PROJECT_COMMENT, admin_queries.DELETE_PROJECT_COMMENT),
        "request": (admin_queries.GET_REQUEST_COMMENT, admin_queries.DELETE_REQUEST_COMMENT),
    }
    if kind not in lookup:
        raise HTTPException(status_code=400, detail="Unknown comment type")
    get_sql, delete_sql = lookup[kind]
    with get_cursor() as (_conn, cursor):
        cursor.execute(get_sql, (comment_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Comment not found")
        cursor.execute(delete_sql, (comment_id,))
        return {"message": "Comment deleted", "kind": kind, "comment_id": comment_id}


@router.get("/requests")
def list_requests(q: str = "", _admin: int = Depends(require_admin)):
    clean, pattern = _like(q)
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.LIST_REQUESTS, (clean, pattern, pattern, pattern))
        return cursor.fetchall()


@router.delete("/requests/{request_id}")
def delete_request(request_id: int, _admin: int = Depends(require_admin)):
    with get_cursor() as (_conn, cursor):
        cursor.execute(admin_queries.GET_REQUEST, (request_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Request not found")
        cursor.execute(admin_queries.DELETE_REQUEST, (request_id,))
        return {"message": "Request deleted", "request_id": request_id}
