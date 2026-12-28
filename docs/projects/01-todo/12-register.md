# 第 12 步：创建用户，写注册接口

**目标：** 让后端能保存用户名和密码。

第一部分的 Todo 有一个问题：任何人打开网页，看到的都是同一份数据。从这一步开始，我们给它加上登录。

![第 12 步的完整项目结构：新建 routers/auth.py，修改 database.py 和 main.py](./images/12-tree.svg)

## 创建用户表

在 `database.py` 的 `init_db` 中，再加一张表：

```python
# backend/app/database.py
def init_db():
    with get_db() as db:
        # ……创建 todos 表的代码不变

        # 新增
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL
            )
            """
        )
```

`UNIQUE` 表示用户名不能重复，由数据库来保证。

## 写注册接口

登录相关的接口和 todo 无关，所以放进新的路由文件：

```python
# backend/app/routers/auth.py
import sqlite3

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database import get_db

router = APIRouter(prefix="/auth")


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=20)
    password: str = Field(min_length=8, max_length=64)


@router.post("/register", status_code=201)
def register(data: Credentials):
    try:
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO users (username, password) VALUES (?, ?)",
                (data.username, data.password),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="用户名已被使用")
    return {"id": cursor.lastrowid, "username": data.username}
```

- `Field` 限制长度，不符合要求时自动返回 `422`。
- 用户名重复时，数据库会报 `IntegrityError`，我们把它转成 `409`，表示“和已有数据冲突”。
- 返回的内容里**没有密码**。密码只进不出。

## 注册路由

```python
# backend/app/main.py
from app.routers import auth, todos  # 修改

# ……中间不变

app.include_router(auth.router)  # 新增
app.include_router(todos.router)
```

## 验证

打开 <http://127.0.0.1:8000/docs>，用 `POST /auth/register` 提交：

```json
{ "username": "xiaoming", "password": "todo-test-123" }
```

- 第一次返回 `201`，内容是 `{ "id": 1, "username": "xiaoming" }`。
- 再提交一次，返回 `409` 和“用户名已被使用”。

::: warning 练习时不要用真实密码
请使用专门编的测试密码，不要用你在其他网站上用过的密码。
:::

## 当前的问题

在 `backend` 文件夹中查询用户表：

```bash
poetry run python -m sqlite3 todo.db "SELECT * FROM users"
```

```
(1, 'xiaoming', 'todo-test-123')
```

密码原样写在数据库里：

![注册请求中的密码被原样写入数据库](./images/12-flow.svg)

只要有人拿到 `todo.db`，就能看到所有人的密码。很多人在不同网站使用相同的密码，损失会更大。

**下一步：** 不保存密码本身，只保存它的哈希值。
