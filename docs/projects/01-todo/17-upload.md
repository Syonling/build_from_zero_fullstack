# 第 17 步：上传图片

**目标：** 给一条 todo 上传一张图片，保存到后端。

图片不放进数据库，而是作为文件存在硬盘上，数据库只记录**文件名**：

![图片保存到 uploads 文件夹，数据库只记录文件名](./images/17-flow.svg)

## 安装工具

FastAPI 接收文件需要一个额外的库。在 `backend` 文件夹中安装：

```bash
poetry add python-multipart
```

## 增加字段

和第 16 步一样，给已有的 `todos` 表加一列：

```python
# backend/app/database.py，加在 init_db 的末尾
        if "image" not in columns:
            db.execute("ALTER TABLE todos ADD COLUMN image TEXT")
```

`columns` 是第 16 步查出来的字段列表，这里直接接着用。

## 写上传接口

![第 17 步的完整项目结构：新建 routers/images.py 和 uploads 文件夹，修改 database.py 和 main.py](./images/17-tree.svg)

```python
# backend/app/routers/images.py
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile

from app.database import get_db
from app.security import get_current_user

router = APIRouter(prefix="/todos/{todo_id}/image")

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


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
    get_own_todo(todo_id, user)
    (UPLOAD_DIR / file.filename).write_bytes(file.file.read())
    with get_db() as db:
        db.execute(
            "UPDATE todos SET image = ? WHERE id = ?", (file.filename, todo_id)
        )
```

- `UploadFile` 表示这个接口接收的是文件，不是 JSON。
- `get_own_todo` 先确认这条 todo 属于当前用户，才允许上传。
- `PUT` 表示“放到这个位置”：再上传一次，就换成新图片。

在主程序中注册：

```python
# backend/app/main.py
from app.routers import auth, images, todos  # 修改

# ……中间不变

app.include_router(todos.router)
app.include_router(images.router)  # 新增
```

如果使用 Git，在 `todo-app/.gitignore` 中加一行：

```
uploads/
```

## 验证

重新启动后端，打开 <http://127.0.0.1:8000/docs>：

1. 用 `POST /auth/login` 登录。
2. 用 `GET /todos` 找到一条 todo 的编号。
3. 用 `PUT /todos/{todo_id}/image` 填入编号，选择一张图片并提交，应该返回 `204`。

`backend/uploads` 中会出现这张图片，数据库里也有了文件名：

```bash
poetry run python -m sqlite3 todo.db "SELECT id, title, image FROM todos"
```

## 当前的问题

现在的接口完全相信用户，这很危险：

- 可以上传任何文件，不一定是图片。
- 文件多大都接收，硬盘可能被占满。
- 两个人都上传 `photo.jpg`，后一张会覆盖前一张。
- 文件名里如果有 `../`，还可能把文件写到其他文件夹。

**下一步：** 检查上传的内容，并重新生成文件名。
