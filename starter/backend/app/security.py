import time

from fastapi import Cookie, HTTPException
from pwdlib import PasswordHash

from app.database import get_db

password_hasher = PasswordHash.recommended()


def hash_password(password):
    return password_hasher.hash(password)


def verify_password(password, password_hash):
    return password_hasher.verify(password, password_hash)


def get_current_user(session: str | None = Cookie(default=None)):
    with get_db() as db:
        user = db.execute(
            """
            SELECT users.id, users.username
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.token = ? AND sessions.expires_at > ?
            """,
            (session, int(time.time())),
        ).fetchone()
    if user is None:
        raise HTTPException(status_code=401, detail="请先登录")
    return dict(user)
