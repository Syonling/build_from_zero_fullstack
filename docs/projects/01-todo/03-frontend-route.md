# 第 3 步：为文本框约定路由

**目标：** 点击“添加”时，把内容发送到一个约定好的地址。

## 先约定接口

前端和后端是两个独立的程序，要先说好怎么沟通：

| 用途 | 方法 | 路由 | 发送 | 返回 |
|---|---|---|---|---|
| 查看所有 todo | `GET` | `/todos` | 无 | todo 列表 |
| 新增一条 todo | `POST` | `/todos` | `{ "title": "学习全栈" }` | 新增的 todo |

同一个路由可以配合不同的方法：`GET` 表示读取，`POST` 表示新增。文本框要用的是 `POST /todos`。

## 写发送请求的函数

在 `app.js` 的最上面加入：

```js
// frontend/app.js
const API_URL = "http://127.0.0.1:8000"; // 后端地址，下一步会启动它

async function createTodo(title) {
  const response = await fetch(`${API_URL}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
  return response.json();
}
```

- `fetch` 负责发送请求。
- `JSON.stringify` 把数据转成 JSON 文本，`Content-Type` 告诉后端数据是 JSON 格式。
- 后端返回 404、500 这类错误时，`fetch` 不会自动报错，所以要自己检查 `response.ok`。

## 点击时调用它

修改 `app.js` 末尾的点击事件：

```js
// frontend/app.js
addButton.addEventListener("click", async () => { // 修改：加上 async
  const title = input.value.trim();
  if (!title) return;

  // 修改：先发给后端，成功后再显示
  try {
    const todo = await createTodo(title);
    renderTodo(todo);
    input.value = "";
  } catch (error) {
    console.error(error);
    alert("添加失败，请检查后端");
  }
});
```

## 验证

刷新页面，打开开发者工具的 **Network**（网络）面板，添加一条内容。

这一步的正确结果是**失败**：

- 页面弹出“添加失败，请检查后端”。
- Network 中有一条标红的 `todos` 请求。
- Console 中出现 `ERR_CONNECTION_REFUSED`。

这说明请求已经发出，只是没有程序接收。

![网页弹出“添加失败，请检查后端”](./images/03-ui.svg)

## 当前的问题

`http://127.0.0.1:8000` 上还没有后端：

![前端发出 POST /todos，因为后端不存在，连接被拒绝](./images/03-flow.svg)

**下一步：** 创建后端项目。
