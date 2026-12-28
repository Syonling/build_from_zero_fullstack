from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.database import get_db
from app.security import get_current_user
from app.storage import delete_image

router = APIRouter(prefix="/todos")


def row_to_todo(row):
    image_url = None
    if row["image"]:
        image_url = f"/todos/{row['id']}/image?v={row['image']}"
    return {
        "id": row["id"],
        "title": row["title"],
        "completed": bool(row["completed"]),
        "image_url": image_url,
    }


@router.get("")
def list_todos(user=Depends(get_current_user)):
    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM todos WHERE user_id = ? ORDER BY id",
            (user["id"],),
        ).fetchall()
    return [row_to_todo(row) for row in rows]


class TodoCreate(BaseModel):
    title: str


@router.post("", status_code=201)
def create_todo(data: TodoCreate, user=Depends(get_current_user)):
    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO todos (title, user_id) VALUES (?, ?)",
            (data.title, user["id"]),
        )
    return {
        "id": cursor.lastrowid,
        "title": data.title,
        "completed": False,
        "image_url": None,
    }


class TodoUpdate(BaseModel):
    completed: bool


@router.patch("/{todo_id}")
def update_todo(todo_id: int, data: TodoUpdate, user=Depends(get_current_user)):
    with get_db() as db:
        db.execute(
            "UPDATE todos SET completed = ? WHERE id = ? AND user_id = ?",
            (data.completed, todo_id, user["id"]),
        )
        row = db.execute(
            "SELECT * FROM todos WHERE id = ? AND user_id = ?",
            (todo_id, user["id"]),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Todo 不存在")
    return row_to_todo(row)


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int, user=Depends(get_current_user)):
    with get_db() as db:
        row = db.execute(
            "SELECT image FROM todos WHERE id = ? AND user_id = ?",
            (todo_id, user["id"]),
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Todo 不存在")
        db.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
    delete_image(row["image"])
