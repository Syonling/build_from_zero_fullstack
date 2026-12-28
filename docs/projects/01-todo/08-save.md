# 第 8 步：让路由读写数据库

**目标：** 用数据库替换内存里的列表。

## 统一管理数据库连接

每个接口都要打开连接、保存、关闭，把这些重复的工作写成一个函数。修改 `database.py`：

```python
# backend/app/database.py
import sqlite3
from contextlib import contextmanager  # 新增
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "todo.db"


# 新增
@contextmanager
def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


# 修改：改用 get_db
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
```

以后只要写 `with get_db() as db:`，代码块正常结束时会自动保存并关闭连接。如果中途出错，则不保存，直接关闭。

`sqlite3.Row` 让我们能用 `row["title"]` 这样的字段名取值。

## 修改查询接口

删除 `todos.py` 中的 `todos = []`，改为从数据库读取：

```python
# backend/app/routers/todos.py
from fastapi import APIRouter
from pydantic import BaseModel

from app.database import get_db  # 新增

router = APIRouter(prefix="/todos")


# 新增：把数据库的一行转成接口返回的格式
def row_to_todo(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "completed": bool(row["completed"]),
    }


# 修改
@router.get("")
def list_todos():
    with get_db() as db:
        rows = db.execute("SELECT * FROM todos ORDER BY id").fetchall()
    return [row_to_todo(row) for row in rows]
```

数据库里的 `0` 和 `1` 在这里转成了 `false` 和 `true`，前端用起来更自然。

## 修改新增接口

```python
# backend/app/routers/todos.py
# TodoCreate 不变，修改 create_todo

@router.post("", status_code=201)
def create_todo(data: TodoCreate):
    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO todos (title) VALUES (?)",
            (data.title,),
        )
    return {"id": cursor.lastrowid, "title": data.title, "completed": False}
```

`cursor.lastrowid` 是数据库为新数据生成的 `id`，不用再自己计算。

::: warning 不要把用户输入直接拼进 SQL
SQL 里的 `?` 是占位符，数据单独传入。如果用字符串拼接，别人就可能通过输入内容篡改 SQL，这叫 **SQL 注入**。
:::

## 验证

在网页上添加一条“学习全栈”，然后在 `backend` 中查询：

```bash
poetry run python -m sqlite3 todo.db "SELECT * FROM todos"
```

应该看到：

```
(1, '学习全栈', 0)
```

数据已经存进数据库了，现在的数据流向是这样的：

![网页发送 POST，路由执行 INSERT，数据库生成 id，路由返回 201](./images/08-flow.svg)

## 当前的问题

刷新网页，列表还是空的。数据在数据库里，但网页打开时没有去读取它。

**下一步：** 打开网页时加载已有的 todo。
