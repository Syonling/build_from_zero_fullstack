# 第 0 步：准备环境

**目标：** 装好工具，建好项目文件夹。

## 检查工具

需要 Python 3.12 或更高版本，以及 Poetry 2。在终端执行：

```bash
python3 --version
poetry --version
```

两条命令都能显示版本号就可以。如果缺少工具，按官方说明安装：

- [Python 下载](https://www.python.org/downloads/)
- [Poetry 安装说明](https://python-poetry.org/docs/#installation)

另外准备一个代码编辑器（如 VS Code）和一个浏览器（本手册以 Chrome 为例）。

::: tip Windows 用户
如果找不到 `python3` 命令，把手册里的 `python3` 换成 `py`。
:::

## 创建项目文件夹

前端和后端分开放，互不影响：

```bash
mkdir todo-app
cd todo-app
mkdir frontend backend
```

现在的结构：

![todo-app 文件夹中有 frontend 和 backend 两个子文件夹](./images/00-tree.svg)

后面提到的文件路径，都从 `todo-app/` 开始算。用编辑器打开 `todo-app` 文件夹，就可以开始写了。

**下一步：** 先做用户能看到的部分，一个文本框。
