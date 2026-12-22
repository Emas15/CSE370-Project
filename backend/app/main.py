"""
main.py = FastAPI app start point

Shared file, kono ek member er feature na.
Ekhane 9 ta feature er router jog kora hoy.

Run:
  uvicorn app.main:app --reload --port 8002

Docs:
  http://127.0.0.1:8002/docs
"""

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routers import (
    admin,
    analytics,
    auth,
    follows,
    matcher,
    points,
    posts,
    projects,
    reactions,
    search,
    skills,
    stories,
    uploads,
    users,
)

# FastAPI app object
app = FastAPI(
    title="DevBook API",
    description="CSE370 DevBook — 9 features, raw SQL",
    version="1.0.0",
)

# browser theke API call allow (local + deploy)
_default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]
_extra = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_default_origins + _extra,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# login age, tarpor feature routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(skills.router)       # Member 1 Feature 1
app.include_router(projects.router)     # Member 1 Feature 2
app.include_router(search.router)       # Member 1 Feature 3
app.include_router(posts.router)        # Member 2 Feature 4
app.include_router(reactions.router)    # Member 2 Feature 5
app.include_router(follows.router)      # Member 2 Feature 6
app.include_router(stories.router)      # story helper for Feature 4 + 9
app.include_router(matcher.router)      # Member 3 Feature 7
app.include_router(points.router)       # Member 3 Feature 8
app.include_router(analytics.router)    # Member 3 Feature 9
app.include_router(uploads.router)      # photo upload, feature na
app.include_router(admin.router)        # ADMIN table, dashboard

# uploaded image serve. path: /uploads/filename
_upload_dir = Path(__file__).resolve().parents[1] / "uploads"
_upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(_upload_dir)), name="uploads")


@app.get("/")
def home():
    # server jinda kina
    return {
        "app": "DevBook",
        "status": "ok",
        "features": [
            "Skill Portfolio",
            "Project Showcase",
            "Developer Search",
            "Posts",
            "Reactions and Comments",
            "Follow System",
            "Collaborator Matcher",
            "Gamification and Leaderboard",
            "Engagement Analytics",
        ],
        "docs": "/docs",
    }
