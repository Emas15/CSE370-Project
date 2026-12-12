# DevBook Frontend

React + Vite + Tailwind.

## Feature 1 — Skill Portfolio

Page: `/skills`

Talks to FastAPI at `http://127.0.0.1:8002` (see `src/api.js`).

Pages:
- `/skills` — Member 1 Skill Portfolio
- `/posts` — Member 2 Posts
- `/matcher` — Member 3 Collaborator Matcher

## Run locally

1. Backend must be running on port 8002
2. From `frontend/`:

```powershell
npm install
npm run dev
```

Open: http://127.0.0.1:5173/matcher
