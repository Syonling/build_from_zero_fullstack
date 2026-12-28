# 第 7 步：创建数据库和表

**目标：** 创建一个 SQLite 数据库，并在里面定义 `todos` 表。

SQLite 把整个数据库存在一个文件里，Python 自带支持，不需要安装任何东西。

## 定义数据

先想清楚一条 todo 要存什么：

| 字段 | 类型 | 含义 |
|---|---|---|
| `id` | 整数 | 唯一编号，由数据库自动生成 |
| `title` | 文本 | 内容，不能为空 |
| `completed` | 整数 | 是否完成，`0` 是未完成，`1` 是已完成 |

SQLite 没有专门的布尔类型，所以用 `0` 和 `1` 表示。`completed` 到第 10 步才会用到，现在先建好，以后就不用修改表结构了。

## 写建表代码

新建 `backend/app/database.py`。这一步完成后，项目结构是这样的：

![app 中新建 database.py，修改 main.py，启动后 backend 中自动生成 todo.db](./images/07-tree.svg)

```python
# backend/app/database.py
import sqlite3
from pathlib import Path

# 数据库文件：backend/todo.db
DB_PATH = Path(__file__).resolve().parent.parent / "todo.db"


def init_db():
    connection = sqlite3.connect(DB_PATH)
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS todos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            completed INTEGER NOT NULL DEFAULT 0
        )
        """
    )
    connection.commit()
    connection.close()
```

- `IF NOT EXISTS` 表示表不存在时才创建，所以每次启动都执行也没关系。
- `DEFAULT 0` 表示新的 todo 默认未完成。

## 启动时执行

```python
# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db  # 新增
from app.routers import todos

init_db()  # 新增

app = FastAPI()

# ……后面不变
```

## 验证

保存后后端自动重启，`backend` 中会出现 `todo.db` 文件。

它不是文本文件，不能直接用编辑器查看。在 `backend` 文件夹中**再开一个终端**，用 SQL 查询：

```bash
poetry run python -m sqlite3 todo.db "SELECT name FROM sqlite_master WHERE name = 'todos'"
```

输出 `('todos',)`，说明表已经建好。再查询表里的数据：

```bash
poetry run python -m sqlite3 todo.db "SELECT * FROM todos"
```

没有任何输出，因为表还是空的。

如果使用 Git，在 `todo-app/.gitignore` 中加一行，不要提交自己的数据：

```
todo.db
```

## 当前的问题

在网页上添加一条，再执行上面的查询，结果还是空的。路由仍然把数据放在内存的 `todos = []` 里，没有用到数据库：

![网页提交的数据仍存在内存中，路由到数据库之间还没有连接](./images/07-flow.svg)

**下一步：** 让路由读写数据库。
