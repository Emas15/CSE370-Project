"""
routers/uploads.py = photo upload helper

Feature na. Profile, project cover, ar feed image
ekhane file hisebe save hoy. DB te sudhu path thake.
"""

import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Uploads"])

# backend/uploads folder
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
ALLOWED = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_BYTES = 2 * 1024 * 1024


@router.post("/uploads", status_code=201)
async def upload_image(
    file: UploadFile = File(...),
    me: int = Depends(get_current_user_id),
):
    # login chara upload na
    name = file.filename or ""
    ext = Path(name).suffix.lower()
    if ext not in ALLOWED:
        raise HTTPException(status_code=400, detail="Upload a jpg, png, webp, or gif")

    data = await file.read()
    # 2 MB er beshi hole bondho
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="Image must be under 2 MB")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    saved = f"{uuid.uuid4().hex}{ext}"
    (UPLOAD_DIR / saved).write_bytes(data)
    # frontend ei path er age API host jog kore
    return {"url": f"/uploads/{saved}"}
