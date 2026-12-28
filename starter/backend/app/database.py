import sqlite3
from contextlib import contextmanager

from app.config import DATA_DIR

DB_PATH = DATA_DIR / "todo.db"


@contextmanager
def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


def init_db():
    with get_db() as db:
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS todos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                completed INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id),
                expires_at INTEGER NOT NULL
            )
            """
        )

        # 旧的 todos 表缺少这些字段，补上
        columns = [row["name"] for row in db.execute("PRAGMA table_info(todos)")]
        if "user_id" not in columns:
            db.execute(
                "ALTER TABLE todos ADD COLUMN user_id INTEGER REFERENCES users(id)"
            )
        if "image" not in columns:
            db.execute("ALTER TABLE todos ADD COLUMN image TEXT")
