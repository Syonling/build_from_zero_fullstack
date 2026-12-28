# 第 13 步：用哈希保存密码

**目标：** 数据库里不再出现真实密码。

**哈希**是一种单向计算：由密码能算出哈希值，但很难由哈希值反推出密码。登录时，用输入的密码再验证一次，就知道对不对，不需要保存密码本身。

![密码经过哈希计算后，只有哈希值写入数据库](./images/13-flow.svg)

## 安装工具

密码哈希有专门的算法，不要自己发明。在 `backend` 文件夹中安装：

```bash
poetry add "pwdlib[argon2]"
```

Argon2 是专门为密码设计的算法。它故意算得比较慢，让别人很难大量猜测密码。

安装后，先按 `Ctrl + C` 停止后端，等代码改完再启动。

## 写哈希函数

和安全有关的代码集中放在一个文件里：

```python
# backend/app/security.py
from pwdlib import PasswordHash

password_hasher = PasswordHash.recommended()


def hash_password(password):
    return password_hasher.hash(password)


def verify_password(password, password_hash):
    return password_hasher.verify(password, password_hash)
```

现在的结构：

![第 13 步的完整项目结构：新建 security.py，修改 auth.py 和 database.py，Poetry 更新依赖文件](./images/13-tree.svg)

## 修改用户表

把字段名从 `password` 改成 `password_hash`，提醒自己这里存的不是密码：

```python
# backend/app/database.py
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL
            )
```

`IF NOT EXISTS` 不会修改已经存在的表。现在里面只有刚才的测试用户，所以直接删掉旧表，下次启动时会重新创建：

```bash
poetry run python -m sqlite3 todo.db "DROP TABLE users"
```

::: danger `DROP TABLE` 会删除整张表和里面的数据
这里能用，是因为 `users` 表里只有测试数据。第 16 步会学习怎样修改有真实数据的表。
:::

## 注册时保存哈希值

```python
# backend/app/routers/auth.py
from app.database import get_db
from app.security import hash_password  # 新增

# ……中间不变

@router.post("/register", status_code=201)
def register(data: Credentials):
    password_hash = hash_password(data.password)  # 新增
    try:
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",  # 修改
                (data.username, password_hash),  # 修改
            )
    # ……后面不变
```

## 验证

重新启动后端：

```bash
poetry run uvicorn app.main:app --reload
```

在 `/docs` 中重新注册 `xiaoming`，再注册一个用户 `xiaohong`，**两人使用相同的密码** `todo-test-123`。然后查询：

```bash
poetry run python -m sqlite3 todo.db "SELECT * FROM users"
```

结果类似这样（省略了一部分）：

```
(1, 'xiaoming', '$argon2id$v=19$m=65536,t=3,p=4$bMTh8Qnb...')
(2, 'xiaohong', '$argon2id$v=19$m=65536,t=3,p=4$x0Kq2Vfa...')
```

密码相同，保存的内容却不同。因为每次计算都会加入一段随机内容，叫作**盐**（salt）。这样就算拿到数据库，也看不出谁和谁用了相同的密码。

## 当前的问题

用户能注册了，但还不能登录。而且每个请求都是独立的，后端不会自动记得“刚才是谁”。

**下一步：** 实现登录，并记住登录状态。
