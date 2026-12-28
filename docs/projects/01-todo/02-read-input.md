# 第 2 步：读取输入并显示

**目标：** 点击“添加”后，把输入的内容显示在页面上。

这一步会新建 `app.js`，并修改 `index.html`：

![在 frontend 中新建 app.js，修改 index.html](./images/02-tree.svg)

## 引入 JavaScript

在按钮下面加一个空列表，再引入脚本：

```html
<!-- frontend/index.html -->
    <button id="add-button" type="button">添加</button>
    <ul id="todo-list"></ul>          <!-- 新增 -->
    <script src="app.js"></script>    <!-- 新增 -->
  </body>
```

`<script>` 放在最后，这样脚本运行时，前面的元素都已经存在了。

## 先确认能读到输入

新建 `frontend/app.js`：

```js
// frontend/app.js
const input = document.querySelector("#todo-input");
const addButton = document.querySelector("#add-button");

addButton.addEventListener("click", () => {
  console.log(input.value);
});
```

刷新页面，按 `F12` 打开开发者工具，切换到 **Console**（控制台）。输入文字并点击“添加”，控制台会打印出这段文字。

::: tip 改了代码却没有变化？
浏览器可能还在用旧文件。用 `Ctrl + Shift + R`（macOS 是 `Cmd + Shift + R`）强制刷新。
:::

## 再显示到页面上

把 `app.js` 改成：

```js
// frontend/app.js
const input = document.querySelector("#todo-input");
const addButton = document.querySelector("#add-button");
const list = document.querySelector("#todo-list"); // 新增

// 新增：在列表中显示一条 todo
function renderTodo(todo) {
  const item = document.createElement("li");
  item.textContent = todo.title;
  list.append(item);
}

// 修改：点击后显示，而不是打印
addButton.addEventListener("click", () => {
  const title = input.value.trim();
  if (!title) return;

  renderTodo({ title });
  input.value = "";
});
```

- `trim()` 去掉首尾空格，内容为空就不添加。
- `textContent` 把输入当作纯文本显示，即使有人输入 HTML 标签也不会被执行。

## 验证

刷新页面，添加两条内容，它们应该出现在列表中，同时文本框被清空：

![列表中显示“学习全栈”和“写 Todo 项目”，文本框已清空](./images/02-ui.svg)

## 当前的问题

再刷新一次页面，列表空了。数据只存在于当前页面里，没有保存到任何地方：

![app.js 从文本框读取内容，再显示到列表，数据没有离开页面](./images/02-flow.svg)

**下一步：** 把数据发送给后端。发送之前，先约定好地址。
