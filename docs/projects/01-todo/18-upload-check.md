# 第 18 步：让上传更安全

**目标：** 只接收大小合适的图片，并且只有主人能查看。

![上传的文件依次检查主人、大小和类型，通过后使用新文件名保存](./images/18-flow.svg)

## 检查类型，重新生成文件名

把和文件有关的代码放进新文件：

```python
# backend/app/storage.py
from pathlib import Path
from uuid import uuid4

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


def detect_type(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def save_image(data):
    image_type = detect_type(data)
    if image_type is None:
        return None
    filename = f"{uuid4().hex}.{image_type}"
    (UPLOAD_DIR / filename).write_bytes(data)
    return filename
```

- 每种图片文件的开头都有固定的内容，用它判断类型比看扩展名可靠。把 `virus.exe` 改名成 `photo.png` 也骗不过去。
- `uuid4` 生成一个几乎不会重复的名字，用户原来的文件名完全不使用。这样就解决了覆盖和 `../` 的问题。

## 修改上传接口

```python
# backend/app/routers/images.py
from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import FileResponse  # 新增

from app.database import get_db
from app.security import get_current_user
from app.storage import UPLOAD_DIR, save_image  # 新增

router = APIRouter(prefix="/todos/{todo_id}/image")

# 新增，同时删除原来的 UPLOAD_DIR 两行和 Path 的导入
MAX_SIZE = 5 * 1024 * 1024  # 5 MB

# ……get_own_todo 不变


# 修改
@router.put("", status_code=204)
def upload_image(todo_id: int, file: UploadFile, user=Depends(get_current_user)):
    get_own_todo(todo_id, user)

    data = file.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="图片不能超过 5 MB")

    filename = save_image(data)
    if filename is None:
        raise HTTPException(status_code=415, detail="只支持 PNG、JPEG 和 WebP 图片")

    with get_db() as db:
        db.execute("UPDATE todos SET image = ? WHERE id = ?", (filename, todo_id))
```

`read(MAX_SIZE + 1)` 最多只读比上限多 1 个字节，足够判断是否超过限制，不会把很大的文件全部读进内存。

## 查看图片

图片也是用户的数据，查看时同样要检查主人：

```python
# backend/app/routers/images.py，加在文件末尾


@router.get("")
def read_image(todo_id: int, user=Depends(get_current_user)):
    todo = get_own_todo(todo_id, user)
    if todo["image"] is None:
        raise HTTPException(status_code=404, detail="没有图片")
    path = UPLOAD_DIR / todo["image"]
    return FileResponse(path, media_type=f"image/{path.suffix[1:]}")
```

::: warning 不要把 `uploads` 文件夹直接公开
如果直接公开整个文件夹，任何人拿到图片地址就能查看，登录就失去了作用。
:::

## 验证

在 `/docs` 中登录后，用 `PUT` 依次测试：

| 上传的文件 | 应该返回 |
|---|---|
| 一张正常的图片 | `204` |
| 一个文本文件，或改名成 `.png` 的文本文件 | `415` |
| 超过 5 MB 的图片 | `413` |

然后在浏览器打开 `http://127.0.0.1:8000/todos/1/image`（把 `1` 换成你的编号），能看到图片。调用 `POST /auth/logout` 后再刷新，应该返回 `401`。

最后，把第 17 步上传的图片重新上传一次，并手动删除 `uploads` 中使用原文件名的旧图片。

## 当前的问题

图片能上传了，但网页上还不能选择和显示。另外，换图片或删除 todo 后，旧图片仍然留在硬盘上。

**下一步：** 在页面显示图片，并清理不用的文件。
