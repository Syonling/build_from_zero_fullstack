# 第 11 步：完整代码与回顾

## 最终结构

```
todo-app/
├─ .gitignore
├─ frontend/
│  ├─ index.html           # 页面
│  └─ app.js               # 交互和请求
└─ backend/
   ├─ pyproject.toml       # 依赖
   ├─ poetry.lock
   ├─ poetry.toml
   ├─ todo.db              # 数据库，自动生成
   └─ app/
      ├─ __init__.py
      ├─ main.py           # 入口
      ├─ database.py       # 数据库连接和建表
      └─ routers/
         ├─ __init__.py
         └─ todos.py       # todo 接口
```

## 启动命令

需要两个终端，都从 `todo-app` 文件夹开始：

::: code-group

```bash [终端一：前端]
cd frontend
python3 -m http.server 5500 --bind 127.0.0.1
```

```bash [终端二：后端]
cd backend
poetry run uvicorn app.main:app --reload
```

:::

然后打开 <http://127.0.0.1:5500>。

## 前端代码

::: code-group

```html [index.html]
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>我的 Todo</title>
    <style>
      li:has(input:checked) span {
        text-decoration: line-through;
      }
    </style>
  </head>
  <body>
    <h1>我的 Todo</h1>
    <input id="todo-input" type="text" placeholder="要做什么？" />
    <button id="add-button" type="button">添加</button>
    <ul id="todo-list"></ul>
    <script src="app.js"></script>
  </body>
</html>
```

```js [app.js]
const API_URL = "http://127.0.0.1:8000";

async function createTodo(title) {
  const response = await fetch(`${API_URL}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
  return response.json();
}

async function fetchTodos() {
  const response = await fetch(`${API_URL}/todos`);
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
  return response.json();
}

async function updateTodo(id, completed) {
  const response = await fetch(`${API_URL}/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
}

async function deleteTodo(id) {
  const response = await fetch(`${API_URL}/todos/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
}

const input = document.querySelector("#todo-input");
const addButton = document.querySelector("#add-button");
const list = document.querySelector("#todo-list");

function renderTodo(todo) {
  const item = document.createElement("li");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", async () => {
    try {
      await updateTodo(todo.id, checkbox.checked);
    } catch (error) {
      console.error(error);
      checkbox.checked = !checkbox.checked;
      alert("修改失败，请检查后端");
    }
  });

  const title = document.createElement("span");
  title.textContent = todo.title;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "删除";
  deleteButton.addEventListener("click", async () => {
    try {
      await deleteTodo(todo.id);
      item.remove();
    } catch (error) {
      console.error(error);
      alert("删除失败，请检查后端");
    }
  });

  item.append(checkbox, title, deleteButton);
  list.append(item);
}

addButton.addEventListener("click", async () => {
  const title = input.value.trim();
  if (!title) return;

  try {
    const todo = await createTodo(title);
    renderTodo(todo);
    input.value = "";
  } catch (error) {
    console.error(error);
    alert("添加失败，请检查后端");
  }
});

async function loadTodos() {
  try {
    const todos = await fetchTodos();
    todos.forEach((todo) => renderTodo(todo));
  } catch (error) {
    console.error(error);
    alert("加载失败，请检查后端");
  }
}

loadTodos();
```

:::

## 后端代码

::: code-group

```python [main.py]
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import todos

init_db()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(todos.router)


@app.get("/health")
def health():
    return {"status": "ok"}
```

```python [database.py]
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "todo.db"


@contextmanager
def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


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

```python [routers/todos.py]
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.database import get_db

router = APIRouter(prefix="/todos")


def row_to_todo(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "completed": bool(row["completed"]),
    }


@router.get("")
def list_todos():
    with get_db() as db:
        rows = db.execute("SELECT * FROM todos ORDER BY id").fetchall()
    return [row_to_todo(row) for row in rows]


class TodoCreate(BaseModel):
    title: str


@router.post("", status_code=201)
def create_todo(data: TodoCreate):
    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO todos (title) VALUES (?)",
            (data.title,),
        )
    return {"id": cursor.lastrowid, "title": data.title, "completed": False}


class TodoUpdate(BaseModel):
    completed: bool


@router.patch("/{todo_id}")
def update_todo(todo_id: int, data: TodoUpdate):
    with get_db() as db:
        db.execute(
            "UPDATE todos SET completed = ? WHERE id = ?",
            (data.completed, todo_id),
        )
        row = db.execute(
            "SELECT * FROM todos WHERE id = ?", (todo_id,)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Todo 不存在")
    return row_to_todo(row)


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int):
    with get_db() as db:
        cursor = db.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Todo 不存在")
```

:::

## 常见报错

| 现象 | 原因 | 解决 |
|---|---|---|
| `ERR_CONNECTION_REFUSED` | 后端没有启动 | 在 `backend` 中启动后端 |
| `blocked by CORS policy` | 前端地址不在允许列表中 | 检查 `allow_origins`，协议、地址和端口都要一致 |
| 同时出现 CORS 报错和状态码 `500` | 后端代码出错，返回的错误没有带上 CORS 信息 | 先看后端终端里的报错 |
| `No module named 'app'` | 启动命令的位置不对 | 先 `cd backend` 再启动 |
| `No module named 'fastapi'` | 没有使用隔离环境 | 命令前加 `poetry run` |
| `Address already in use` | 端口被占用，通常是之前的程序没关 | 在原来的终端按 `Ctrl + C` |
| 接口返回 `404 Not Found` | 路由没有注册，或地址写错 | 检查 `include_router` 和请求地址 |
| 接口返回 `422` | 发送的数据不符合要求 | 检查字段名、类型和 `Content-Type` |
| `no such table: todos` | 没有执行建表 | 检查 `main.py` 是否调用了 `init_db()` |
| 改了 `app.js` 没有效果 | 浏览器使用了旧文件 | 强制刷新 |

## 回顾

你按照真实项目的顺序，完成了这些事：

1. 先做界面，再约定接口，然后实现后端。
2. 用 Poetry 隔离后端依赖。
3. 按功能拆分路由，把数据库代码单独放。
4. 每加一点功能就验证一次，从报错中找到下一步。

## 可以继续尝试

- 按回车键也能添加 todo。
- 增加“只看未完成”的筛选。
- 让 todo 的标题可以修改（提示：给 `TodoUpdate` 增加字段）。
- 在后端也拒绝空标题，因为别人可以绕过网页直接调用接口。
