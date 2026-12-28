# 第 14 步：登录和退出

**目标：** 登录一次后，后端能认出之后的请求来自谁。

做法就像游乐园的手环：入园时检查一次门票，之后只看手环。

![登录时后端生成令牌并通过 Cookie 交给浏览器，之后的请求自动带上它](./images/14-flow.svg)

- 登录成功后，后端生成一串随机字符，叫作**令牌**（token），并记在数据库里。
- 浏览器用 **Cookie** 保存令牌，以后每次请求自动带上。

## 创建登录记录表

```python
# backend/app/database.py，加在 init_db 的末尾
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id),
                expires_at INTEGER NOT NULL
            )
            """
        )
```

`REFERENCES users(id)` 说明这个编号来自 `users` 表。`expires_at` 是过期时间，过期后需要重新登录。

## 登录接口

先修改 `auth.py` 开头的导入，再加上登录接口：

```python
# backend/app/routers/auth.py
import secrets  # 新增
import sqlite3
import time  # 新增

from fastapi import APIRouter, HTTPException, Response  # 修改
from pydantic import BaseModel, Field

from app.database import get_db
from app.security import hash_password, verify_password  # 修改

router = APIRouter(prefix="/auth")

SESSION_SECONDS = 7 * 24 * 60 * 60  # 新增：登录保持 7 天

# ……中间不变，以下加在文件末尾


@router.post("/login")
def login(data: Credentials, response: Response):
    with get_db() as db:
        user = db.execute(
            "SELECT * FROM users WHERE username = ?", (data.username,)
        ).fetchone()
        if user is None or not verify_password(data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="用户名或密码错误")

        token = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
            (token, user["id"], int(time.time()) + SESSION_SECONDS),
        )

    response.set_cookie(
        "session", token, max_age=SESSION_SECONDS, httponly=True, samesite="lax"
    )
    return {"id": user["id"], "username": user["username"]}
```

- 不管是用户名不存在还是密码错误，都返回同一句话，不告诉别人某个用户名是否存在。
- `secrets` 用来生成难以猜测的随机内容，不能用 `random` 代替。
- `httponly=True` 让网页里的 JavaScript 读不到令牌，减少被偷走的可能。
- `samesite="lax"` 让其他网站发来的 `POST` 等请求不带上这个 Cookie。

## 认出当前用户

在 `security.py` 中加一个函数，根据令牌找到用户：

```python
# backend/app/security.py
import time  # 新增

from fastapi import Cookie, HTTPException  # 新增
from pwdlib import PasswordHash

from app.database import get_db  # 新增

# ……中间不变，以下加在文件末尾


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
```

参数名 `session` 就是 Cookie 的名字，FastAPI 会自动取出它的值。`JOIN` 把两张表连起来：先找到令牌，再找到它对应的用户。

## 查看当前用户和退出

```python
# backend/app/routers/auth.py
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response  # 修改
from app.security import get_current_user, hash_password, verify_password  # 修改

# ……以下加在文件末尾


@router.get("/me")
def me(user=Depends(get_current_user)):
    return user


@router.post("/logout", status_code=204)
def logout(response: Response, session: str | None = Cookie(default=None)):
    with get_db() as db:
        db.execute("DELETE FROM sessions WHERE token = ?", (session,))
    response.delete_cookie("session")
```

`Depends(get_current_user)` 表示“运行这个接口之前，先确认用户是谁”。没有登录时直接返回 `401`，不会执行接口里的代码。

退出时要删除数据库里的记录，这样旧令牌就彻底失效了。

## 验证

在 <http://127.0.0.1:8000/docs> 中按顺序测试：

| 操作 | 应该返回 |
|---|---|
| `GET /auth/me` | `401`，请先登录 |
| `POST /auth/login`，密码填错 | `401`，用户名或密码错误 |
| `POST /auth/login`，密码正确 | `200` 和用户信息 |
| `GET /auth/me` | `200` 和用户信息 |
| `POST /auth/logout` | `204` |
| `GET /auth/me` | `401`，请先登录 |

登录后，可以在开发者工具的 **Application → Cookies** 中看到名为 `session` 的 Cookie。

## 当前的问题

后端已经支持登录，但网页上还没有地方输入用户名和密码。

**下一步：** 写注册和登录页面。
