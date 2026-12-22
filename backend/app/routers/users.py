"""
routers/users.py = public profile read

Feature na. Profile page ei data diye
Feature 1 (skills) ar Feature 2 (projects) dekhay.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.badges import attach
from app.db import get_cursor
from app.queries import users as q
from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Profile"])


class AvatarBody(BaseModel):
    avatar_url: str | None = None


class AboutBody(BaseModel):
    bio: str | None = None
    github_url: str | None = None
    linkedin_url: str | None = None
    facebook_url: str | None = None


def _clean_url(value: str | None) -> str | None:
    text = (value or "").strip()
    if not text:
        return None
    if not text.startswith("http://") and not text.startswith("https://"):
        text = "https://" + text
    if len(text) > 255:
        raise HTTPException(status_code=400, detail="Link is too long")
    return text


@router.put("/me/avatar")
def set_avatar(body: AvatarBody, me: int = Depends(get_current_user_id)):
    # PUT /api/me/avatar — nijer profile photo
    url = (body.avatar_url or "").strip() or None
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.SET_AVATAR, (url, me))
        cursor.execute(q.GET_PROFILE, (me,))
        profile = cursor.fetchone()
        profile["is_me"] = True
        profile["is_following"] = False
        return attach(profile)


@router.put("/me/about")
def update_about(body: AboutBody, me: int = Depends(get_current_user_id)):
    # PUT /api/me/about — sudhu nijer bio ar social
    bio = (body.bio or "").strip() or None
    if bio and len(bio) > 500:
        raise HTTPException(status_code=400, detail="Bio is too long")
    with get_cursor() as (_conn, cursor):
        cursor.execute(
            q.UPDATE_ABOUT,
            (
                bio,
                _clean_url(body.github_url),
                _clean_url(body.linkedin_url),
                _clean_url(body.facebook_url),
                me,
            ),
        )
        cursor.execute(q.GET_PROFILE, (me,))
        profile = cursor.fetchone()
        profile["is_me"] = True
        profile["is_following"] = False
        return attach(profile)


@router.get("/users/{user_id}")
def get_profile(user_id: int, me: int = Depends(get_current_user_id)):
    # GET /api/users/1
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROFILE, (user_id,))
        profile = cursor.fetchone()
        if not profile or profile.get("account_status") != "active":
            raise HTTPException(status_code=404, detail="User not found")
        # login kora user ki onake follow kore
        cursor.execute(q.AM_I_FOLLOWING, (me, user_id))
        profile["is_following"] = cursor.fetchone() is not None
        profile["is_me"] = me == user_id
        return attach(profile)
