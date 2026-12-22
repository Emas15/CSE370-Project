"""
routers/auth.py = login + signup

Eta feature count hoy na.
Site er baki 9 ta feature ei logged-in user er upor cholbe.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.queries import auth as q
from app.security import get_current_user_id, hash_password, make_token, verify_password

router = APIRouter(prefix="/api/auth", tags=["Auth"])


class RegisterBody(BaseModel):
    # signup form
    full_name: str
    email: str
    password: str
    bio: str | None = None
    github_url: str | None = None
    linkedin_url: str | None = None
    facebook_url: str | None = None


class LoginBody(BaseModel):
    # login form
    email: str
    password: str


def _public_user(row: dict) -> dict:
    # password_hash frontend e pathabo na
    return {
        "user_id": row["user_id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "bio": row.get("bio"),
        "github_url": row.get("github_url"),
        "linkedin_url": row.get("linkedin_url"),
        "facebook_url": row.get("facebook_url"),
        "avatar_url": row.get("avatar_url"),
        "experience_level": row.get("experience_level"),
        "availability_status": row.get("availability_status"),
        "is_admin": bool(row.get("admin_level")),
        "admin_level": row.get("admin_level"),
    }


@router.post("/register", status_code=201)
def register(body: RegisterBody):
    # naam, email, password faka hole bondho
    full_name = (body.full_name or "").strip()
    email = (body.email or "").strip().lower()
    password = body.password or ""
    if not full_name or not email or len(password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Name, email, and a password of at least 6 characters are required",
        )

    with get_cursor() as (_conn, cursor):
        # email age theke ache kina
        cursor.execute(q.GET_USER_BY_EMAIL, (email,))
        if cursor.fetchone():
            raise HTTPException(status_code=409, detail="Email already registered")

        # USER row
        cursor.execute(
            q.INSERT_USER,
            (
                full_name,
                email,
                hash_password(password),
                (body.bio or "").strip() or None,
                (body.github_url or "").strip() or None,
                (body.linkedin_url or "").strip() or None,
                (body.facebook_url or "").strip() or None,
            ),
        )
        user_id = cursor.lastrowid
        # DEVELOPER subclass row
        cursor.execute(q.INSERT_DEVELOPER, (user_id, "Junior", "Available"))
        cursor.execute(q.GET_USER_BY_ID, (user_id,))
        user = cursor.fetchone()

        return {
            "token": make_token(user_id),
            "user": _public_user(user),
        }


@router.post("/login")
def login(body: LoginBody):
    email = (body.email or "").strip().lower()
    password = body.password or ""

    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_USER_BY_EMAIL, (email,))
        row = cursor.fetchone()
        # email nai, ba password mile na — same message
        if not row or not verify_password(password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Email or password is wrong")
        if row.get("account_status") != "active":
            raise HTTPException(status_code=403, detail="This account is disabled")

        return {
            "token": make_token(row["user_id"]),
            "user": _public_user(row),
        }


@router.get("/me")
def me(user_id: int = Depends(get_current_user_id)):
    # token theke user_id, then DB theke profile
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_USER_BY_ID, (user_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        if row.get("account_status") != "active":
            raise HTTPException(status_code=403, detail="This account is disabled")
        return _public_user(row)
