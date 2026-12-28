# 第 1 步：写一个文本框

**目标：** 在网页上显示一个文本框和一个按钮。

## 写页面

新建 `frontend/index.html`：

![在 frontend 文件夹中新建 index.html](./images/01-tree.svg)

```html
<!-- frontend/index.html -->
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>我的 Todo</title>
  </head>
  <body>
    <h1>我的 Todo</h1>
    <input id="todo-input" type="text" placeholder="要做什么？" />
    <button id="add-button" type="button">添加</button>
  </body>
</html>
```

`id` 是元素的名字，下一步 JavaScript 会用它找到文本框和按钮。

## 启动网页

在 `todo-app` 文件夹中打开一个终端：

```bash
cd frontend
python3 -m http.server 5500 --bind 127.0.0.1
```

这条命令用 Python 自带的工具把文件夹变成一个本地网站，不需要安装依赖。它只负责提供网页文件，不是我们要写的后端。

让这个终端一直开着。想停止时按 `Ctrl + C`。

::: tip 为什么不直接双击打开 HTML？
双击打开时，地址以 `file://` 开头，后面连接后端会遇到额外的限制。从一开始就用 `http://` 更接近真实项目。
:::

## 验证

打开 <http://127.0.0.1:5500>，应该看到标题、文本框和按钮，并且能输入文字：

![网页上有标题“我的 Todo”、一个文本框和“添加”按钮](./images/01-ui.svg)

## 当前的问题

点击“添加”没有任何反应，因为还没有告诉浏览器点击后要做什么。

**下一步：** 用 JavaScript 读取输入的内容。
