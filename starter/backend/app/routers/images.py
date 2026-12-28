from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.database import get_db
from app.security import get_current_user
from app.storage import UPLOAD_DIR, delete_image, save_image

router = APIRouter(prefix="/todos/{todo_id}/image")

MAX_SIZE = 5 * 1024 * 1024  # 5 MB


def get_own_todo(todo_id, user):
    with get_db() as db:
        todo = db.execute(
            "SELECT * FROM todos WHERE id = ? AND user_id = ?",
            (todo_id, user["id"]),
        ).fetchone()
    if todo is None:
        raise HTTPException(status_code=404, detail="Todo 不存在")
    return todo


@router.put("", status_code=204)
def upload_image(todo_id: int, file: UploadFile, user=Depends(get_current_user)):
    todo = get_own_todo(todo_id, user)

    data = file.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="图片不能超过 5 MB")

    filename = save_image(data)
    if filename is None:
        raise HTTPException(status_code=415, detail="只支持 PNG、JPEG 和 WebP 图片")

    with get_db() as db:
        db.execute("UPDATE todos SET image = ? WHERE id = ?", (filename, todo_id))
    delete_image(todo["image"])


@router.get("")
def read_image(todo_id: int, user=Depends(get_current_user)):
    todo = get_own_todo(todo_id, user)
    if todo["image"] is None:
        raise HTTPException(status_code=404, detail="没有图片")
    path = UPLOAD_DIR / todo["image"]
    return FileResponse(path, media_type=f"image/{path.suffix[1:]}")
