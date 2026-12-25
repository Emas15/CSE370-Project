"""
routers/uploads.py = photo upload helper

Feature na. Profile, project cover, ar feed image
ekhane save hoy. DB te sudhu /uploads/filename thake.
Railway bucket thakle file sekhane jay, deploy holeo chobi thake.
Bucket private, tai backend nijei chobi ene dey.
Bucket na thakle local uploads folder e thake.
"""

import os
import re
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse, Response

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
SAFE_NAME = re.compile(r"^[a-f0-9]{32}\.(jpg|jpeg|png|webp|gif)$")
BUCKET_KEYS = (
    "BUCKET",
    "ACCESS_KEY_ID",
    "SECRET_ACCESS_KEY",
    "ENDPOINT",
    "REGION",
)
R2_KEYS = (
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_BUCKET",
    "R2_PUBLIC_URL",
)


def _env_group(keys):
    # kono ekta value thakle baki gulao lagbe
    values = {key: (os.getenv(key) or "").strip() for key in keys}
    if not any(values.values()):
        return None
    missing = [key for key, value in values.items() if not value]
    if missing:
        raise HTTPException(status_code=500, detail="Image storage is not fully configured")
    return values


def bucket_settings():
    return _env_group(BUCKET_KEYS)


def r2_settings():
    values = _env_group(R2_KEYS)
    if values:
        values["R2_PUBLIC_URL"] = values["R2_PUBLIC_URL"].rstrip("/")
    return values


def _ca_bundle():
    # boto3 Windows certificate store pore na. local antivirus scan holeo cholbe
    import certifi

    if os.name != "nt":
        return certifi.where()

    import ssl
    import tempfile

    pem = Path(tempfile.gettempdir()) / "devbook-windows-ca.pem"
    chunks = []
    for store in ("ROOT", "CA"):
        try:
            rows = ssl.enum_certificates(store)
        except OSError:
            rows = []
        for cert, encoding, _trust in rows:
            if encoding == "x509_asn":
                chunks.append(ssl.DER_cert_to_PEM_cert(cert))
    if not chunks:
        return certifi.where()
    pem.write_text("".join(chunks), encoding="ascii")
    return str(pem)


def _s3_client(endpoint, access_key, secret_key, region):
    import boto3
    from botocore.config import Config

    return boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region or "auto",
        verify=_ca_bundle(),
        config=Config(s3={"addressing_style": "virtual"}),
    )


def save_to_bucket(settings, saved, data, content_type):
    # Railway bucket private. public URL na, tai DB te /uploads path thake
    client = _s3_client(
        settings["ENDPOINT"],
        settings["ACCESS_KEY_ID"],
        settings["SECRET_ACCESS_KEY"],
        settings["REGION"],
    )
    client.put_object(
        Bucket=settings["BUCKET"],
        Key=saved,
        Body=data,
        ContentType=content_type,
    )


def read_from_bucket(settings, saved):
    client = _s3_client(
        settings["ENDPOINT"],
        settings["ACCESS_KEY_ID"],
        settings["SECRET_ACCESS_KEY"],
        settings["REGION"],
    )
    try:
        obj = client.get_object(Bucket=settings["BUCKET"], Key=saved)
    except Exception:
        return None
    return obj["Body"].read(), obj.get("ContentType") or "application/octet-stream"


def save_to_r2(settings, saved, data, content_type):
    # R2 public URL thakle frontend seedha oi link dekhay
    client = _s3_client(
        f"https://{settings['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
        settings["R2_ACCESS_KEY_ID"],
        settings["R2_SECRET_ACCESS_KEY"],
        "auto",
    )
    client.put_object(
        Bucket=settings["R2_BUCKET"],
        Key=saved,
        Body=data,
        ContentType=content_type,
    )
    return f"{settings['R2_PUBLIC_URL']}/{saved}"


def serve_upload(filename: str):
    # browser /uploads/filename chay. bucket ba local disk theke dei
    if not SAFE_NAME.match(filename or ""):
        raise HTTPException(status_code=404, detail="Image not found")

    settings = bucket_settings()
    if settings:
        found = read_from_bucket(settings, filename)
        if found:
            data, content_type = found
            return Response(content=data, media_type=content_type)

    local = UPLOAD_DIR / filename
    if local.is_file():
        return FileResponse(local)

    raise HTTPException(status_code=404, detail="Image not found")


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
    content_type = CONTENT_TYPES[ext]

    bucket = bucket_settings()
    if bucket:
        try:
            save_to_bucket(bucket, saved, data, content_type)
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=502, detail="Image upload failed")
        return {"url": f"/uploads/{saved}"}

    r2 = r2_settings()
    if r2:
        try:
            url = save_to_r2(r2, saved, data, content_type)
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=502, detail="Cloudflare upload failed")
        return {"url": url}

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    (UPLOAD_DIR / saved).write_bytes(data)
    # local e frontend ei path er age API host jog kore
    return {"url": f"/uploads/{saved}"}
