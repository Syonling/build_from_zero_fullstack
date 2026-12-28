import secrets
import sqlite3
import time

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from pydantic import BaseModel, Field

from app.config import COOKIE_SECURE
from app.database import get_db
from app.security import get_current_user, hash_password, verify_password

router = APIRouter(prefix="/auth")

SESSION_SECONDS = 7 * 24 * 60 * 60

MAX_FAILURES = 5
FAILURE_SECONDS = 10 * 60
failures = {}  # 用户名 -> 最近几次登录失败的时间


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=20)
    password: str = Field(min_length=8, max_length=64)


@router.post("/register", status_code=201)
def register(data: Credentials):
    password_hash = hash_password(data.password)
    try:
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                (data.username, password_hash),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="用户名已被使用")
    return {"id": cursor.lastrowid, "username": data.username}


@router.post("/login")
def login(data: Credentials, response: Response):
    now = time.time()
    recent = [t for t in failures.get(data.username, []) if t > now - FAILURE_SECONDS]
    if len(recent) >= MAX_FAILURES:
        raise HTTPException(status_code=429, detail="尝试次数过多，请 10 分钟后再试")

    with get_db() as db:
        user = db.execute(
            "SELECT * FROM users WHERE username = ?", (data.username,)
        ).fetchone()
        if user is None or not verify_password(data.password, user["password_hash"]):
            failures[data.username] = recent + [now]
            raise HTTPException(status_code=401, detail="用户名或密码错误")

        token = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
            (token, user["id"], int(now) + SESSION_SECONDS),
        )

    failures.pop(data.username, None)
    response.set_cookie(
        "session",
        token,
        max_age=SESSION_SECONDS,
        httponly=True,
        samesite="lax",
        secure=COOKIE_SECURE,
    )
    return {"id": user["id"], "username": user["username"]}


@router.get("/me")
def me(user=Depends(get_current_user)):
    return user


@router.post("/logout", status_code=204)
def logout(response: Response, session: str | None = Cookie(default=None)):
    with get_db() as db:
        db.execute("DELETE FROM sessions WHERE token = ?", (session,))
    response.delete_cookie("session")
