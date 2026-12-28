# 第 15 步：注册和登录页面

**目标：** 在网页上完成注册、登录和退出。

![第 15 步的完整项目结构：新建 frontend/api.js，修改 app.js、index.html 和 main.py](./images/15-tree.svg)

## 允许跨域请求携带 Cookie

前端和后端端口不同，浏览器默认不会在这样的请求里携带 Cookie。先让后端允许：

```python
# backend/app/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_credentials=True,  # 新增
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 整理请求代码

`app.js` 里有四个结构几乎一样的请求函数，现在又要加四个。先把重复的部分写成一个 `request` 函数，并单独放进新文件：

```js
// frontend/api.js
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
```

- `credentials: "include"` 表示请求要携带 Cookie，和刚才的后端设置配合使用。
- 后端返回的“用户名已被使用”这类提示在 `detail` 里，取出来就能直接显示给用户。

再把每个接口写成一行，加在 `api.js` 的末尾：

```js
// frontend/api.js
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

然后**删除 `app.js` 开头的 `API_URL`，以及 `createTodo`、`fetchTodos`、`updateTodo`、`deleteTodo` 四个函数**。函数名没变，其他代码不用改。

## 修改页面

把 `<body>` 分成两块：登录区和 todo 区，每次只显示一块。

```html
<!-- frontend/index.html -->
  <body>
    <h1>我的 Todo</h1>

    <!-- 新增：登录区 -->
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

    <!-- 修改：原来的内容放进 todo 区 -->
    <section id="todo-view" hidden>
      <p>
        <span id="current-user"></span>
        <button id="logout-button" type="button">退出</button>
      </p>
      <input id="todo-input" type="text" placeholder="要做什么？" />
      <button id="add-button" type="button">添加</button>
      <ul id="todo-list"></ul>
    </section>

    <script src="api.js"></script>    <!-- 新增，要放在 app.js 前面 -->
    <script src="app.js"></script>
  </body>
```

`type="password"` 会把输入显示成圆点。`hidden` 让两块内容一开始都不显示，等确认登录状态后再决定显示哪一块。

## 切换登录区和 todo 区

在 `app.js` 中，**删除最后一行的 `loadTodos();`**，在文件末尾加入：

```js
// frontend/app.js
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
```

## 处理登录、注册和退出

继续加在 `app.js` 的末尾：

```js
// frontend/app.js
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

`event.submitter` 是用户点击的那个按钮，用它的 `value` 区分登录和注册。

## 验证

打开 <http://127.0.0.1:5500>，应该先看到登录区：

![登录页面：用户名、密码，以及登录和注册按钮](./images/15-login.svg)

用 `xiaoming` 和 `todo-test-123` 登录，页面切换到 todo 列表：

![登录后的页面：显示“你好，xiaoming”和退出按钮，下面是 todo 列表](./images/15-todos.svg)

再检查这几项：

- 刷新页面，仍然是登录状态。
- 点击“退出”，回到登录区。
- 用已有的用户名注册，弹出“用户名已被使用”。
- 密码填错，弹出“用户名或密码错误”。

::: tip 登录后又回到登录区？
检查地址栏是不是 `127.0.0.1:5500`。如果用 `localhost:5500` 打开，浏览器会认为它和 `127.0.0.1:8000` 是两个不同的网站，不会发送 Cookie。
:::

未登录时，Console 中出现一条 `401` 是正常的，那是 `start` 在确认登录状态。

## 当前的问题

退出后，用 `xiaohong` 登录，看到的仍然是 `xiaoming` 的 todo。而且不登录，直接打开 <http://127.0.0.1:8000/todos>，也能看到所有数据。

现在只是**网页上**有了登录，**接口**还没有检查用户是谁。

**下一步：** 让每个人只能看到和修改自己的数据。
