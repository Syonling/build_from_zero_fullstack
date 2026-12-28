# 从零做全栈

跟着手册，一步一步做出完整的全栈项目。每一步只写一小段代码，写完马上运行，看到结果再继续。

**在线阅读：<https://syonling.github.io/build_from_zero_fullstack/>**

## 项目一：Todo 待办清单

做一个能添加、查看、完成和删除待办的网页，走通前端、后端、数据库的完整流程，再加上登录和图片上传，最后部署到公网。

**[从这里开始 →](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/)**

| 阶段 | 你会做什么 |
|---|---|
| [准备](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/00-prepare.html) | 检查工具，建好项目文件夹 |
| [前端（第 1–3 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/01-input.html) | 写一个文本框，读取输入，发送请求 |
| [后端（第 4–6 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/04-backend.html) | 用 Poetry 创建后端，定义路由，连接前后端 |
| [数据库（第 7–9 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/07-database.html) | 创建 SQLite 数据库，保存数据，测试存储 |
| [完善（第 10–11 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/10-update-delete.html) | 加上完成和删除，对照完整代码 |
| [登录（第 12–16 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/12-register.html) | 注册和登录，用哈希保存密码，让每个人只能操作自己的数据 |
| [上传图片（第 17–19 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/17-upload.html) | 保存图片，检查大小和类型，清理旧文件 |
| [部署（第 20–23 步）](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/20-config.html) | 用 Docker 部署到云服务器，启用 HTTPS，学会更新和备份 |

## 开始之前

**需要的基础：** 看过一点 HTML、JavaScript 和 Python 就可以，不需要全栈经验。

**需要的工具：**

- Python 3.12 或更高版本
- Poetry 2
- 一个代码编辑器和一个浏览器
- 云服务器和域名（只有部署部分需要，通常要付费）

安装和检查方法在[第 0 步](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/00-prepare.html)。

## 怎么跟着做

1. 不需要下载这个仓库。在自己的电脑上新建文件夹，跟着手册写代码。
2. 按顺序做，每一步都接着上一步的代码。
3. 看到“验证”就停下来运行，结果一致再继续。有些步骤会故意先让你看到报错，手册会说明。
4. 卡住时，对照[第一部分的完整代码和常见报错](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/11-summary.html)。

想跳过基础、直接开始自己的项目，可以复制 [starter 文件夹](./starter)，它就是 Todo 完成后的代码。

---

想修改或部署这个文档站，请看[维护说明](./CONTRIBUTING.md)。
