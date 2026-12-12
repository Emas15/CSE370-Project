"""
routers/matcher.py = Feature 7 (Member 3) API routes

Feature: Skill-Based Collaborator Matcher

Flow:
1. Project pick koro
2. Required skills dekhho / add koro
3. Matcher SQL chalaw -> match_score diye rank
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.db import get_cursor
from app.queries import matcher as q

router = APIRouter(prefix="/api", tags=["Collaborator Matcher"])


class ProjectSkillBody(BaseModel):
    skill_id: int


@router.get("/projects")
def list_projects():
    # GET /api/projects
    # matcher page er project dropdown
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.LIST_PROJECTS)
        return cursor.fetchall()


@router.get("/projects/{project_id}")
def get_project(project_id: int):
    # GET /api/projects/1
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        cursor.execute(q.LIST_PROJECT_SKILLS, (project_id,))
        required_skills = cursor.fetchall()

        return {
            **project,
            "required_skills": required_skills,
        }


@router.get("/projects/{project_id}/matches")
def match_collaborators(project_id: int):
    """
    GET /api/projects/1/matches

    Viva SQL idea:
    USER_SKILL JOIN PROJECT_SKILL
    -> COUNT(*) AS match_score
    -> GROUP BY user_id
    -> ORDER BY match_score DESC
    """
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        project = cursor.fetchone()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        cursor.execute(q.LIST_PROJECT_SKILLS, (project_id,))
        required_skills = cursor.fetchall()

        # same project_id 2 bar: WHERE + owner exclude subquery
        cursor.execute(q.MATCH_COLLABORATORS, (project_id, project_id))
        matches = cursor.fetchall()

        return {
            "project": project,
            "required_skills": required_skills,
            "matches": matches,
        }


@router.post("/projects/{project_id}/skills", status_code=201)
def add_required_skill(project_id: int, body: ProjectSkillBody):
    # POST /api/projects/1/skills
    # Feature step 1: INSERT INTO PROJECT_SKILL
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT, (project_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Project not found")

        # skill catalog e ache kina
        cursor.execute(q.LIST_ALL_SKILLS)
        skill_ids = {row["skill_id"] for row in cursor.fetchall()}
        if body.skill_id not in skill_ids:
            raise HTTPException(status_code=404, detail="Skill not found")

        cursor.execute(q.GET_PROJECT_SKILL, (project_id, body.skill_id))
        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="This skill is already required for the project",
            )

        cursor.execute(q.ADD_PROJECT_SKILL, (project_id, body.skill_id))

        return {
            "message": "Required skill added",
            "project_id": project_id,
            "skill_id": body.skill_id,
        }


@router.delete("/projects/{project_id}/skills/{skill_id}")
def remove_required_skill(project_id: int, skill_id: int):
    # DELETE /api/projects/1/skills/2
    with get_cursor() as (_conn, cursor):
        cursor.execute(q.GET_PROJECT_SKILL, (project_id, skill_id))
        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="This required skill was not found on the project",
            )

        cursor.execute(q.DELETE_PROJECT_SKILL, (project_id, skill_id))
        return {
            "message": "Required skill removed",
            "project_id": project_id,
            "skill_id": skill_id,
        }
