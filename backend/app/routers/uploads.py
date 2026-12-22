"""
routers/uploads.py = photo upload helper

Feature na. Profile, project cover, ar feed image
ekhane save hoy. DB te sudhu path ba Cloudflare URL thake.
R2 env thakle file Cloudflare e jay, deploy holeo chobi thake.
Env na thakle local uploads folder e thake.
"""

import os
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.security import get_current_user_id

router = APIRouter(prefix="/api", tags=["Uploads"])

# backend/uploads folder. local fallback
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
ALLOWED = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
CONTENT_TYPES = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
}
MAX_BYTES = 2 * 1024 * 1024
R2_KEYS = (
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_BUCKET",
    "R2_PUBLIC_URL",
)


def r2_settings():
    # kono ekta R2 value thakle baki gulao lagbe
    values = {key: (os.getenv(key) or "").strip() for key in R2_KEYS}
    if not any(values.values()):
        return None
    missing = [key for key, value in values.items() if not value]
    if missing:
        raise HTTPException(status_code=500, detail="Cloudflare R2 is not fully configured")
    values["R2_PUBLIC_URL"] = values["R2_PUBLIC_URL"].rstrip("/")
    return values


def save_to_r2(settings, saved, data, content_type):
    # boto3 S3 API diye R2 te rakhe. public URL frontend e dekhay
    import boto3

    client = boto3.client(
        "s3",
        endpoint_url=f"https://{settings['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
        aws_access_key_id=settings["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=settings["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
    )
    client.put_object(
        Bucket=settings["R2_BUCKET"],
        Key=saved,
        Body=data,
        ContentType=content_type,
    )
    return f"{settings['R2_PUBLIC_URL']}/{saved}"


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

    saved = f"{uuid.uuid4().hex}{ext}"
    settings = r2_settings()
    if settings:
        try:
            url = save_to_r2(settings, saved, data, CONTENT_TYPES[ext])
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=502, detail="Cloudflare upload failed")
        return {"url": url}

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    (UPLOAD_DIR / saved).write_bytes(data)
    # local e frontend ei path er age API host jog kore
    return {"url": f"/uploads/{saved}"}
