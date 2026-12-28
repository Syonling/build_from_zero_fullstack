# 第 23 步：更新、备份与回顾

**目标：** 能安全地更新网站，并保护好数据。

以下命令如果没有特别说明，都在服务器的 `todo-app` 文件夹中执行。

## 更新网站

![本地修改后 push 到 GitHub，服务器 pull 后重新构建，data 文件夹不受影响](./images/23-flow.svg)

先在**自己的电脑**上测试并上传：

```bash
git add .
git commit -m "说明这次改了什么"
git push
```

再到服务器上更新：

```bash
git pull
sudo docker compose up -d --build
```

更新时网站会中断几秒，`data` 中的数据不受影响。

## 备份

`data` 文件夹里有数据库和所有图片，备份它就够了。先停止程序，避免备份到一半时数据发生变化：

```bash
sudo docker compose stop app
sudo tar czf backup-$(date +%F).tar.gz data
sudo docker compose start app
```

会得到一个类似 `backup-2027-01-01.tar.gz` 的文件。备份不能只放在同一台服务器上，在**自己的电脑**上把它下载下来：

```bash
scp ubuntu@203.0.113.10:~/todo-app/backup-2027-01-01.tar.gz .
```

::: warning 备份里有所有用户的数据
要像保管密码一样保管它，不要上传到公开的地方。
:::

## 恢复

恢复时不直接删除现有数据，而是先改名保留：

```bash
sudo docker compose stop app
sudo mv data data-old
sudo tar xzf backup-2027-01-01.tar.gz
sudo docker compose start app
```

确认网站正常后，再自己决定是否删除 `data-old`。建议上线前先练习一次恢复，没有验证过的备份不一定可靠。

## 常用命令

| 想做什么 | 命令 |
|---|---|
| 查看运行状态 | `sudo docker compose ps` |
| 查看后端日志 | `sudo docker compose logs --tail 50 app` |
| 重新启动 | `sudo docker compose restart` |
| 停止网站 | `sudo docker compose down` |

`down` 不会删除 `data` 文件夹，再次执行 `sudo docker compose up -d` 就能恢复运行。

::: tip 这是练习项目
知道网址的人都可以注册。如果只想自己使用，不要公开网址；不再使用时，记得停止网站，并在云服务商处释放服务器，避免继续扣费。
:::

## 最终的完整代码

![最终的完整项目结构](./images/23-tree.svg)

也可以在 GitHub 的 [starter 文件夹](https://github.com/Syonling/build_from_zero_fullstack/tree/main/starter)中直接查看。后续项目会从这份代码开始，不再重复前面的基础内容。

:::: details 前端代码

::: code-group

<<< @/../starter/frontend/index.html
<<< @/../starter/frontend/api.js
<<< @/../starter/frontend/app.js

:::

::::

:::: details 后端代码

::: code-group

<<< @/../starter/backend/app/main.py
<<< @/../starter/backend/app/config.py
<<< @/../starter/backend/app/database.py
<<< @/../starter/backend/app/security.py
<<< @/../starter/backend/app/storage.py
<<< @/../starter/backend/app/routers/auth.py
<<< @/../starter/backend/app/routers/todos.py
<<< @/../starter/backend/app/routers/images.py

:::

::::

:::: details 部署文件

::: code-group

<<< @/../starter/Dockerfile{dockerfile}
<<< @/../starter/compose.yaml
<<< @/../starter/Caddyfile{txt}
<<< @/../starter/.dockerignore{txt}
<<< @/../starter/.gitignore{txt}

:::

::::

## 回顾

从一个文本框开始，你完成了一个能给别人使用的全栈项目：

1. **全流程：** 网页发送请求，后端处理，数据库保存。
2. **登录：** 用哈希保存密码，用 Cookie 保持登录，每个接口都检查用户。
3. **上传：** 检查大小和类型，重新命名，只允许主人查看。
4. **部署：** 用 Docker 运行，用 HTTPS 访问，定期备份。

这些是大多数全栈项目都会用到的基础。以后的项目可以直接复制 `starter`，把时间花在真正想做的功能上。
