# 第 16 步：每个人只能操作自己的数据

**目标：** 接口要求登录，并且只处理当前用户的 todo。

![后端先用令牌确认用户，再只查询这个用户的数据；操作别人的数据会返回 404](./images/16-flow.svg)

## 给已有的表加字段

`todos` 表需要记录每条数据属于谁。表里已经有数据了，不能像第 13 步那样直接删除，要用 `ALTER TABLE` 修改它：

```python
# backend/app/database.py，加在 init_db 的末尾
        # 旧的 todos 表没有 user_id，补上这一列
        columns = [row["name"] for row in db.execute("PRAGMA table_info(todos)")]
        if "user_id" not in columns:
            db.execute(
                "ALTER TABLE todos ADD COLUMN user_id INTEGER REFERENCES users(id)"
            )
```

`PRAGMA table_info(todos)` 会列出表中的所有字段。先检查再添加，重复启动也不会出错。这种“修改表结构，同时保留数据”的操作叫作**数据库迁移**。

## 把旧数据分给一个用户

保存后，后端自动重启并加上新字段。已有的 todo 还没有主人，先查看用户的编号：

```bash
poetry run python -m sqlite3 todo.db "SELECT id, username FROM users"
```

假设 `xiaoming` 的编号是 `1`，把旧数据都分给这个用户：

```bash
poetry run python -m sqlite3 todo.db "UPDATE todos SET user_id = 1 WHERE user_id IS NULL"
```

## 查询和新增

```python
# backend/app/routers/todos.py
from fastapi import APIRouter, Depends, HTTPException  # 修改
from pydantic import BaseModel

from app.database import get_db
from app.security import get_current_user  # 新增

# ……中间不变

@router.get("")
def list_todos(user=Depends(get_current_user)):  # 修改
    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM todos WHERE user_id = ? ORDER BY id",  # 修改
            (user["id"],),
        ).fetchall()
    return [row_to_todo(row) for row in rows]

# ……TodoCreate 不变

@router.post("", status_code=201)
def create_todo(data: TodoCreate, user=Depends(get_current_user)):  # 修改
    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO todos (title, user_id) VALUES (?, ?)",  # 修改
            (data.title, user["id"]),
        )
    return {"id": cursor.lastrowid, "title": data.title, "completed": False}
```

用户编号来自登录状态，**不能让前端传过来**。否则别人只要改一个数字，就能冒充其他用户。

## 修改和删除

这两个接口也要加上 `user_id` 条件：

```python
# backend/app/routers/todos.py
@router.patch("/{todo_id}")
def update_todo(todo_id: int, data: TodoUpdate, user=Depends(get_current_user)):  # 修改
    with get_db() as db:
        db.execute(
            "UPDATE todos SET completed = ? WHERE id = ? AND user_id = ?",  # 修改
            (data.completed, todo_id, user["id"]),
        )
        row = db.execute(
            "SELECT * FROM todos WHERE id = ? AND user_id = ?",  # 修改
            (todo_id, user["id"]),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Todo 不存在")
    return row_to_todo(row)


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int, user=Depends(get_current_user)):  # 修改
    with get_db() as db:
        cursor = db.execute(
            "DELETE FROM todos WHERE id = ? AND user_id = ?",  # 修改
            (todo_id, user["id"]),
        )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Todo 不存在")
```

操作别人的 todo 时也返回 `404`，不透露这条数据是否存在。

::: warning 每个接口都要检查
只在列表里隐藏别人的数据是不够的。别人可以绕过网页，直接用编号调用修改和删除接口。
:::

## 验证

1. 用 `xiaoming` 登录，能看到原来的 todo。
2. 打开一个无痕窗口，用 `xiaohong` 登录，列表是空的。添加一条“小红的 todo”。
3. 刷新 `xiaoming` 的页面，看不到小红的 todo。
4. 查询数据库，最后一列就是每条数据的主人：

```bash
poetry run python -m sqlite3 todo.db "SELECT id, title, user_id FROM todos"
```

再测试能不能绕过网页：

1. 记下小红那条 todo 的编号。
2. 在普通窗口打开 <http://127.0.0.1:8000/docs>，用 `xiaoming` 登录。
3. 用 `DELETE /todos/{todo_id}` 删除小红的编号，应该返回 `404`。
4. 调用 `POST /auth/logout`，再调用 `GET /todos`，应该返回 `401`。

**第二部分完成了。** 现在的 Todo 支持多人使用，每个人的数据互相隔离。下一部分会给 todo 加上图片。

## 第二部分的完整代码

![第二部分结束时的完整项目结构](./images/16-tree.svg)

:::: details 前端代码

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

    <section id="auth-view" hidden>
      <form id="auth-form">
        <p>
          <input id="username" type="text" placeholder="用户名（3–20 个字）"
            autocomplete="username" minlength="3" maxlength="20" required />
        </p>
        <p>
          <input id="password" type="password" placeholder="密码（至少 8 位）"
            autocomplete="current-password" minlength="8" maxlength="64" required />
        </p>
        <button type="submit" value="login">登录</button>
        <button type="submit" value="register">注册</button>
      </form>
    </section>

    <section id="todo-view" hidden>
      <p>
        <span id="current-user"></span>
        <button id="logout-button" type="button">退出</button>
      </p>
      <input id="todo-input" type="text" placeholder="要做什么？" />
      <button id="add-button" type="button">添加</button>
      <ul id="todo-list"></ul>
    </section>

    <script src="api.js"></script>
    <script src="app.js"></script>
  </body>
</html>
```

```js [api.js]
const API_URL = "http://127.0.0.1:8000";

async function request(path, { method = "GET", data } = {}) {
  const options = { method, credentials: "include" };
  if (data) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(data);
  }

  const response = await fetch(`${API_URL}${path}`, options);
  if (response.status === 204) return null;

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof result?.detail === "string" ? result.detail : "请求失败，请检查输入";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return result;
}

const register = (username, password) =>
  request("/auth/register", { method: "POST", data: { username, password } });
const login = (username, password) =>
  request("/auth/login", { method: "POST", data: { username, password } });
const logout = () => request("/auth/logout", { method: "POST" });
const fetchMe = () => request("/auth/me");

const fetchTodos = () => request("/todos");
const createTodo = (title) =>
  request("/todos", { method: "POST", data: { title } });
const updateTodo = (id, completed) =>
  request(`/todos/${id}`, { method: "PATCH", data: { completed } });
const deleteTodo = (id) => request(`/todos/${id}`, { method: "DELETE" });
```

```js [app.js]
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

const authView = document.querySelector("#auth-view");
const todoView = document.querySelector("#todo-view");
const authForm = document.querySelector("#auth-form");
const currentUser = document.querySelector("#current-user");
const logoutButton = document.querySelector("#logout-button");

function showLogin() {
  todoView.hidden = true;
  authView.hidden = false;
  list.replaceChildren(); // 清空上一个用户的列表
}

async function showTodos(user) {
  authView.hidden = true;
  todoView.hidden = false;
  currentUser.textContent = `你好，${user.username}`;
  list.replaceChildren();
  await loadTodos();
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // 阻止表单默认的刷新页面
  const username = document.querySelector("#username").value;
  const password = document.querySelector("#password").value;

  try {
    if (event.submitter.value === "register") {
      await register(username, password);
    }
    const user = await login(username, password); // 注册后直接登录
    authForm.reset();
    await showTodos(user);
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await logout();
    showLogin();
  } catch (error) {
    console.error(error);
    alert("退出失败，请检查后端");
  }
});

// 打开页面时，先确认是否已经登录
async function start() {
  try {
    const user = await fetchMe();
    await showTodos(user);
  } catch (error) {
    showLogin();
    if (error.status !== 401) alert("无法连接后端");
  }
}

start();
```

:::

::::

:::: details 后端代码

::: code-group

```python [main.py]
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import auth, todos

init_db()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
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
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id),
                expires_at INTEGER NOT NULL
            )
            """
        )

        # 旧的 todos 表没有 user_id，补上这一列
        columns = [row["name"] for row in db.execute("PRAGMA table_info(todos)")]
        if "user_id" not in columns:
            db.execute(
                "ALTER TABLE todos ADD COLUMN user_id INTEGER REFERENCES users(id)"
            )
```

```python [security.py]
import time

from fastapi import Cookie, HTTPException
from pwdlib import PasswordHash

from app.database import get_db

password_hasher = PasswordHash.recommended()


def hash_password(password):
    return password_hasher.hash(password)


def verify_password(password, password_hash):
    return password_hasher.verify(password, password_hash)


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

```python [routers/auth.py]
import secrets
import sqlite3
import time

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from pydantic import BaseModel, Field

from app.database import get_db
from app.security import get_current_user, hash_password, verify_password

router = APIRouter(prefix="/auth")

SESSION_SECONDS = 7 * 24 * 60 * 60


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=20)
    password: str = Field(min_length=8, max_length=64)


@router.post("/register", status_code=201)
def register(data: Credentials):
    password_hash = hash_password(data.password)
    try:
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                (data.username, password_hash),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="用户名已被使用")
    return {"id": cursor.lastrowid, "username": data.username}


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


@router.get("/me")
def me(user=Depends(get_current_user)):
    return user


@router.post("/logout", status_code=204)
def logout(response: Response, session: str | None = Cookie(default=None)):
    with get_db() as db:
        db.execute("DELETE FROM sessions WHERE token = ?", (session,))
    response.delete_cookie("session")
```

```python [routers/todos.py]
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.database import get_db
from app.security import get_current_user

router = APIRouter(prefix="/todos")


def row_to_todo(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "completed": bool(row["completed"]),
    }


@router.get("")
def list_todos(user=Depends(get_current_user)):
    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM todos WHERE user_id = ? ORDER BY id",
            (user["id"],),
        ).fetchall()
    return [row_to_todo(row) for row in rows]


class TodoCreate(BaseModel):
    title: str


@router.post("", status_code=201)
def create_todo(data: TodoCreate, user=Depends(get_current_user)):
    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO todos (title, user_id) VALUES (?, ?)",
            (data.title, user["id"]),
        )
    return {"id": cursor.lastrowid, "title": data.title, "completed": False}


class TodoUpdate(BaseModel):
    completed: bool


@router.patch("/{todo_id}")
def update_todo(todo_id: int, data: TodoUpdate, user=Depends(get_current_user)):
    with get_db() as db:
        db.execute(
            "UPDATE todos SET completed = ? WHERE id = ? AND user_id = ?",
            (data.completed, todo_id, user["id"]),
        )
        row = db.execute(
            "SELECT * FROM todos WHERE id = ? AND user_id = ?",
            (todo_id, user["id"]),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Todo 不存在")
    return row_to_todo(row)


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int, user=Depends(get_current_user)):
    with get_db() as db:
        cursor = db.execute(
            "DELETE FROM todos WHERE id = ? AND user_id = ?",
            (todo_id, user["id"]),
        )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Todo 不存在")
```

:::

::::
