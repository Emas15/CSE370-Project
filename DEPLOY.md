# DevBook Deploy Notes

## Stack
- MySQL: Railway
- Backend FastAPI: Railway
- Frontend React: Vercel

## 1) Railway MySQL + Backend
1. Create Railway project
2. Add **MySQL** plugin
3. Deploy `backend/` service (Dockerfile)
4. Set env vars on backend:
   - `DB_HOST` = MySQL host
   - `DB_PORT` = MySQL port
   - `DB_USER` = MySQL user
   - `DB_PASSWORD` = MySQL password
   - `DB_NAME` = `devbook` (create after first connect) or MySQL default DB name
   - `CORS_ORIGINS` = frontend URL (e.g. `https://xxx.vercel.app`)
5. Run SQL once on MySQL:
   - `sql/database_creation.sql`
   - `sql/dummy_data.sql`
   - If Railway DB name is not `devbook`, change `CREATE DATABASE` / `USE` to that name

## 2) Vercel Frontend
1. Deploy `frontend/`
2. Set env:
   - `VITE_API_BASE` = backend public URL (e.g. `https://xxx.up.railway.app`)
3. Redeploy after setting env

## Local still works
```powershell
# backend
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8002 --reload

# frontend
cd frontend
npm run dev
```
