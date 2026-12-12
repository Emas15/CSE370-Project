"""
main.py = FastAPI app start point

Run:
  uvicorn app.main:app --reload --port 8000

Docs:
  http://127.0.0.1:8000/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import matcher, posts, skills

# FastAPI app object
app = FastAPI(
    title="DevBook API",
    description="CSE370 DevBook — Skills + Posts + Matcher",
    version="0.3.0",
)

# Frontend (React :5173) theke API call allow
# na dile browser CORS error dibe
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Feature routes add koro
app.include_router(skills.router)   # Member 1
app.include_router(posts.router)    # Member 2
app.include_router(matcher.router)  # Member 3


@app.get("/")
def home():
    # simple health check
    return {
        "app": "DevBook",
        "status": "ok",
        "features": [
            "Skill Portfolio",
            "Posts",
            "Collaborator Matcher",
        ],
        "docs": "/docs",
    }
