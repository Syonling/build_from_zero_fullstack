# 第 9 步：加载列表，测试存储

**目标：** 打开网页就能看到已保存的数据，并完整测试一遍。

## 打开页面时读取数据

`GET /todos` 已经写好了，前端只需要调用它。在 `app.js` 的 `createTodo` 后面加入：

```js
// frontend/app.js
async function fetchTodos() {
  const response = await fetch(`${API_URL}/todos`);
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
  return response.json();
}
```

再在文件末尾加入：

```js
// frontend/app.js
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

`fetch` 默认使用 `GET` 方法，所以不用写 `method`。显示时复用了第 2 步的 `renderTodo`。

![网页发送 GET /todos，路由执行 SELECT，把所有 todo 返回网页](./images/09-read.svg)

## 完整测试

按顺序检查，每一项都要通过：

| 操作 | 应该看到 | 证明 |
|---|---|---|
| 刷新网页 | 之前添加的 todo 还在 | 前端能读取数据 |
| 添加“测试存储” | 列表多了一条 | 前端能提交数据 |
| 再刷新网页 | “测试存储”还在 | 数据没有只留在页面里 |
| 停止后端，再启动，刷新网页 | 数据都在 | 数据没有只留在内存里 |

全部通过后，网页应该是这样的：

![刷新后，列表中仍有“学习全栈”和“测试存储”](./images/09-ui.svg)

最后直接查看数据库，确认内容和网页一致：

```bash
poetry run python -m sqlite3 todo.db "SELECT * FROM todos"
```

再测试一次出错的情况：停止后端，刷新网页，应该弹出“加载失败，请检查后端”。测试完记得重新启动。

## 数据经过了哪里

**全流程已经走通了。** 添加一条 todo 时，发生了这些事：

![app.js 发送 POST，main.py 交给 todos.py，INSERT 写入 todo.db，再把新的 todo 返回并显示](./images/09-write.svg)

以后遇到问题，就沿着这条路线逐段检查，看数据停在了哪里。

## 当前的问题

todo 只能添加，不能标记完成，也不能删除。

**下一步：** 补上这两个功能。
