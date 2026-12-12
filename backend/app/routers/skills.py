"""
routers/skills.py = Feature 1 API routes

Website request ashle ei file SQL chalay.

Main kaaj:
- skill list dekhano
- profile e skill add
- proficiency update
- skill remove
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.queries import skills as q

# shob skill routes /api/... er niche
router = APIRouter(prefix="/api", tags=["Skill Portfolio"])

# allowed proficiency values
ALLOWED_LEVELS = {"Beginner", "Intermediate", "Advanced"}


class AddSkillBody(BaseModel):
    # frontend theke JSON body er shape
    proficiency_level: str
    skill_id: int | None = None      # dropdown theke id
    skill_name: str | None = None    # ba typed name
    category: str | None = None


class UpdateSkillBody(BaseModel):
    proficiency_level: str


def _check_proficiency(level: str):
    # Beginner / Intermediate / Advanced chara hole error
    if level not in ALLOWED_LEVELS:
        raise HTTPException(
            status_code=400,
            detail=f"proficiency_level must be one of: {', '.join(sorted(ALLOWED_LEVELS))}",
        )


def _resolve_skill(cursor, body: AddSkillBody):
    """
    Skill id ber koro.

    Case 1: skill_id ashle -> catalog e khujho
    Case 2: skill_name ashle -> catalog e khujho
    Case 3: naam notun hole -> SKILL table e INSERT, then id nao
    """
    # Case 1: dropdown id
    if body.skill_id is not None:
        cursor.execute(q.GET_SKILL, (body.skill_id,))
        skill = cursor.fetchone()
        if not skill:
            raise HTTPException(status_code=404, detail="Skill not found")
        return skill

    # Case 2/3: typed name
    name = (body.skill_name or "").strip()
    if not name:
        raise HTTPException(
            status_code=400,
            detail="Provide skill_id or skill_name",
        )

    cursor.execute(q.GET_SKILL_BY_NAME, (name,))
    skill = cursor.fetchone()
    if skill:
        return skill

    # notun skill -> age SKILL catalog e add
    category = (body.category or "General").strip() or "General"
    cursor.execute(q.CREATE_SKILL, (name, category))
    new_id = cursor.lastrowid  # notun skill_id
    return {"skill_id": new_id, "skill_name": name}


@router.get("/skills")
def list_all_skills():
    # GET /api/skills
    # full skill catalog ferot dao (dropdown er jonno)
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_ALL_SKILLS)
        return cursor.fetchall()


@router.get("/users/{user_id}/skills")
def list_user_skills(user_id: int):
    # GET /api/users/1/skills
    # oi user er profile skills dekhaw
    with get_cursor() as (_conn, cursor):
        # age user ache kina
        cursor.execute(q.GET_USER, (user_id,))
        user = cursor.fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # then oi user er skills + JOIN
        cursor.execute(q.LIST_USER_SKILLS, (user_id,))
        skills = cursor.fetchall()

        return {
            "user_id": user["user_id"],
            "full_name": user["full_name"],
            "skills": skills,
        }


@router.post("/users/{user_id}/skills", status_code=201)
def add_user_skill(user_id: int, body: AddSkillBody):
    """
    POST /api/users/1/skills

    Example body:
    {"skill_id": 21, "proficiency_level": "Beginner"}
    or
    {"skill_name": "GraphQL", "proficiency_level": "Beginner"}
    """
    _check_proficiency(body.proficiency_level)

    with get_cursor() as (_conn, cursor):
        # 1) user check
        cursor.execute(q.GET_USER, (user_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="User not found")

        # 2) skill id ber koro (old or new)
        skill = _resolve_skill(cursor, body)
        skill_id = skill["skill_id"]

        # 3) already ache kina
        cursor.execute(q.GET_USER_SKILL, (user_id, skill_id))
        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="User already has this skill. Use update instead.",
            )

        # 4) USER_SKILL e INSERT
        cursor.execute(
            q.ADD_USER_SKILL,
            (user_id, skill_id, body.proficiency_level),
        )

        return {
            "message": "Skill added",
            "user_id": user_id,
            "skill_id": skill_id,
            "skill_name": skill["skill_name"],
            "proficiency_level": body.proficiency_level,
        }


@router.put("/users/{user_id}/skills/{skill_id}")
def update_user_skill(user_id: int, skill_id: int, body: UpdateSkillBody):
    # PUT /api/users/1/skills/3
    # sudhu proficiency_level update
    _check_proficiency(body.proficiency_level)

    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_USER_SKILL, (user_id, skill_id))
        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="This user does not have that skill yet",
            )

        cursor.execute(
            q.UPDATE_USER_SKILL,
            (body.proficiency_level, user_id, skill_id),
        )

        return {
            "message": "Skill updated",
            "user_id": user_id,
            "skill_id": skill_id,
            "proficiency_level": body.proficiency_level,
        }


@router.delete("/users/{user_id}/skills/{skill_id}")
def delete_user_skill(user_id: int, skill_id: int):
    # DELETE /api/users/1/skills/3
    # profile theke skill remove
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_USER_SKILL, (user_id, skill_id))
        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="This user does not have that skill",
            )

        cursor.execute(q.DELETE_USER_SKILL, (user_id, skill_id))

        return {
            "message": "Skill removed",
            "user_id": user_id,
            "skill_id": skill_id,
        }
