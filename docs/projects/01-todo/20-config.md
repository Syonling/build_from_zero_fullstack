# 第 20 步：上线前的准备

**目标：** 让同一份代码既能在本地运行，也能在服务器上运行。

本地和服务器有些设置不一样，例如数据存在哪里。这些设置不写死在代码里，而是通过**环境变量**传入：

| 环境变量 | 作用 | 本地默认值 | 服务器 |
|---|---|---|---|
| `DATA_DIR` | 数据库和图片的位置 | `backend` 文件夹 | `/data` |
| `COOKIE_SECURE` | 是否只用 HTTPS 发送 Cookie | `false` | `true` |

![第 20 步的完整项目结构：新建 config.py，修改 database.py、storage.py 和 auth.py](./images/20-tree.svg)

## 集中读取配置

```python
# backend/app/config.py
import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent

# 数据库和图片的存放位置，默认是 backend 文件夹
DATA_DIR = Path(os.getenv("DATA_DIR", BACKEND_DIR))
DATA_DIR.mkdir(parents=True, exist_ok=True)

# 上线后使用 HTTPS，设为 true
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false") == "true"
```

`os.getenv("DATA_DIR", BACKEND_DIR)` 的意思是：有这个环境变量就用它，没有就用默认值。

## 使用配置

数据库和图片都改用 `DATA_DIR`，并删除两个文件里不再使用的 `from pathlib import Path`：

```python
# backend/app/database.py
from app.config import DATA_DIR  # 新增

DB_PATH = DATA_DIR / "todo.db"  # 修改
```

```python
# backend/app/storage.py
from app.config import DATA_DIR  # 新增

UPLOAD_DIR = DATA_DIR / "uploads"  # 修改
```

登录时的 Cookie 改用 `COOKIE_SECURE`：

```python
# backend/app/routers/auth.py
from app.config import COOKIE_SECURE  # 新增

# ……修改 login 中的 set_cookie
    response.set_cookie(
        "session",
        token,
        max_age=SESSION_SECONDS,
        httponly=True,
        samesite="lax",
        secure=COOKIE_SECURE,  # 新增
    )
```

## 限制登录次数

上线后，任何人都能尝试登录。加一个简单的限制：同一个用户名连续输错 5 次，就要等 10 分钟。

```python
# backend/app/routers/auth.py
SESSION_SECONDS = 7 * 24 * 60 * 60

# 新增
MAX_FAILURES = 5
FAILURE_SECONDS = 10 * 60
failures = {}  # 用户名 -> 最近几次登录失败的时间
```

```python
# backend/app/routers/auth.py
@router.post("/login")
def login(data: Credentials, response: Response):
    # 新增
    now = time.time()
    recent = [t for t in failures.get(data.username, []) if t > now - FAILURE_SECONDS]
    if len(recent) >= MAX_FAILURES:
        raise HTTPException(status_code=429, detail="尝试次数过多，请 10 分钟后再试")

    with get_db() as db:
        user = db.execute(
            "SELECT * FROM users WHERE username = ?", (data.username,)
        ).fetchone()
        if user is None or not verify_password(data.password, user["password_hash"]):
            failures[data.username] = recent + [now]  # 新增
            raise HTTPException(status_code=401, detail="用户名或密码错误")

        token = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
            (token, user["id"], int(now) + SESSION_SECONDS),  # 修改
        )

    failures.pop(data.username, None)  # 新增：登录成功后清空记录
    # ……后面的 set_cookie 和 return 不变
```

记录只放在内存里，重启后端就会清空，对这个项目已经够用。

## 验证

重新启动后端，原来的功能应该全部正常，之前的数据也还在。

再测试登录限制：输入错误密码 5 次，第 6 次应该弹出“尝试次数过多，请 10 分钟后再试”。重启后端可以立即解除。

## 当前的问题

前端和后端现在是两个地址，需要启动两个程序。上线后最好只有一个网址。

**下一步：** 合并成一个地址，并写好 Docker 配置。
