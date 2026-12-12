# DevBook Backend

FastAPI + MySQL (raw SQL, no ORM).

## Feature 1 — Skill Portfolio (Member 1)

- `GET /api/skills`
- `GET /api/users/{user_id}/skills`
- `POST /api/users/{user_id}/skills`
- `PUT /api/users/{user_id}/skills/{skill_id}`
- `DELETE /api/users/{user_id}/skills/{skill_id}`

## Feature 4 — Posts (Member 2)

- `GET /api/posts`
- `GET /api/posts/options`
- `GET /api/posts/{post_id}`
- `POST /api/posts`
- `PUT /api/posts/{post_id}`
- `DELETE /api/posts/{post_id}`

## Feature 7 — Collaborator Matcher (Member 3)

- `GET /api/projects`
- `GET /api/projects/{project_id}`
- `GET /api/projects/{project_id}/matches`
- `POST /api/projects/{project_id}/skills`
- `DELETE /api/projects/{project_id}/skills/{skill_id}`

## Run locally

1. Start XAMPP MySQL
2. Make sure `devbook` database exists (`sql/database_creation.sql` + `sql/dummy_data.sql`)
3. From `backend/`:

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8002
```

API docs: http://127.0.0.1:8002/docs

> Local note: use port **8002** if 8000/8001 are already busy.
