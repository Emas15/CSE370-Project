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
   - Railway bucket, nahole upload kora chobi redeploy te muche jay. Card lage na:
     - `BUCKET`
     - `ACCESS_KEY_ID`
     - `SECRET_ACCESS_KEY`
     - `ENDPOINT`
     - `REGION`
     - Bucket private. DB te `/uploads/filename` thake, backend bucket theke chobi dey.
5. Run SQL once on a new database:
   - `sql/database_creation.sql`
   - `sql/dummy_data.sql`
   - If Railway DB name is not `devbook`, change `CREATE DATABASE` / `USE` to that name
   - `database_creation.sql` chalale database muche jay. Already chalano database e `sql/widen_image_urls.sql` ar `sql/admin_setup.sql` chalan.
   - Admin dashboard: `ADMIN` table e jar row ache, shei `/admin` dekhte pare.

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
