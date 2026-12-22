"""
security.py = shared login helper

Eta kono member er feature na.
Login/signup course feature count hoy na,
kintu site e "ami ke" bujhte ei file dorkar.

Kaaj:
1. password hash koro (plain text DB te rakha hoy na)
2. token banao (login er por frontend ei token pathay)
3. token theke user_id ber koro
"""

import hashlib
import hmac
import os
import time

from fastapi import Depends, Header, HTTPException

from app.db import get_cursor


def _secret() -> str:
    # token sign korar secret. .env e AUTH_SECRET thakle oita, naile demo secret
    return os.getenv("AUTH_SECRET", "devbook-cse370-demo-secret")


def hash_password(password: str, salt: str | None = None) -> str:
    # salt na dile random salt banao (prottek user er alada)
    if not salt:
        salt = os.urandom(16).hex()
    # password + salt diye ekta long hash banao
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        120_000,
    ).hex()
    # DB te salt ar hash eksathe rakhi, $ diye alada
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    # purono fake hash (hash_ayesha_demo) hole login fail
    if not stored or "$" not in stored:
        return False
    # age salt, pore hash
    salt, digest = stored.split("$", 1)
    # same password abar hash kore milao
    check = hash_password(password, salt=salt).split("$", 1)[1]
    # timing-safe compare
    return hmac.compare_digest(check, digest)


def make_token(user_id: int) -> str:
    # 7 din por token expire
    exp = int(time.time()) + 7 * 24 * 60 * 60
    # token er majhe user id + expiry
    payload = f"{user_id}.{exp}"
    # secret diye signature, jate keu token baniye dite na pare
    sig = hmac.new(_secret().encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def read_token(token: str) -> int | None:
    try:
        # token 3 part: user_id, expiry, signature
        user_s, exp_s, sig = token.split(".")
        payload = f"{user_s}.{exp_s}"
        expected = hmac.new(
            _secret().encode(),
            payload.encode(),
            hashlib.sha256,
        ).hexdigest()
        # signature mile na
        if not hmac.compare_digest(expected, sig):
            return None
        # time shesh
        if int(exp_s) < int(time.time()):
            return None
        return int(user_s)
    except Exception:
        return None


def get_current_user_id(authorization: str | None = Header(default=None)) -> int:
    # frontend pathay: Authorization: Bearer <token>
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Login required")
    # "Bearer " bad diye sudhu token nao
    token = authorization.split(" ", 1)[1].strip()
    user_id = read_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Login expired. Please log in again.")
    # token thik holeo disabled account ar kaj korte parbe na
    with get_cursor() as (_conn, cursor):
        cursor.execute(
            "SELECT account_status FROM USER WHERE user_id = %s",
            (user_id,),
        )
        row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=401, detail="Login expired. Please log in again.")
    if row["account_status"] != "active":
        raise HTTPException(status_code=403, detail="This account is disabled")
    return user_id


def require_admin(user_id: int = Depends(get_current_user_id)) -> int:
    # ADMIN table e row na thakle dashboard er API bondho
    with get_cursor() as (_conn, cursor):
        cursor.execute("SELECT user_id FROM ADMIN WHERE user_id = %s", (user_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=403, detail="Admin access required")
    return user_id
