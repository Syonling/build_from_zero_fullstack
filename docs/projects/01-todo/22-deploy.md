# 第 22 步：部署到公网

**目标：** 让别人用网址就能打开你的 Todo。

![浏览器通过 HTTPS 访问 Caddy，Caddy 转给 Todo 程序，数据保存在服务器的 data 文件夹](./images/22-flow.svg)

## 准备服务器和域名

需要两样东西，通常都要付费：

| 需要 | 怎么选 |
|---|---|
| 一台云服务器 | 系统选 Ubuntu 24.04，内存 1 GB 以上 |
| 一个域名 | 任意后缀，HTTPS 需要用到它 |

::: warning 选择服务器地区
使用中国内地的服务器对外提供网站，域名需要先完成 ICP 备案。只是练习的话，可以选择香港或其他地区。
:::

然后在各自的管理页面完成两项设置：

1. **服务器防火墙**（也叫安全组）：允许 `22`、`80`、`443` 端口。
2. **域名解析**：添加一条 `A` 记录，指向服务器的公网 IP。例如让 `todo.example.com` 指向 `203.0.113.10`。

后面的命令里，把 `todo.example.com` 和 `203.0.113.10` 换成你自己的。

## 加入 HTTPS

Caddy 会自动申请 HTTPS 证书，并把访问转给我们的程序。新建 `Caddyfile`：

```
{$DOMAIN} {
	request_body {
		max_size 6MB
	}
	reverse_proxy app:8000
}
```

修改 `compose.yaml`：

```yaml
# todo-app/compose.yaml
services:
  app:
    build: .
    restart: unless-stopped
    environment:
      DATA_DIR: /data
      COOKIE_SECURE: "true"  # 新增
    # 删除 ports，外部只能通过 Caddy 访问
    volumes:
      - ./data:/data

  # 以下都是新增
  caddy:
    image: caddy:2
    restart: unless-stopped
    environment:
      DOMAIN: ${DOMAIN}
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data

volumes:
  caddy_data:
```

## 把代码放到 GitHub

服务器会从 GitHub 下载代码。先确认 `todo-app/.gitignore` 包含这些内容：

```
.venv/
__pycache__/
todo.db
uploads/
data/
.env
*.tar.gz
```

在 GitHub 新建一个空的公开仓库，然后在 `todo-app` 文件夹中执行：

```bash
git init -b main
git add .
git status
```

::: danger 提交前先检查
`git status` 的列表里**不能**出现 `todo.db`、`uploads` 或 `.env`。另外，`pyproject.toml` 的 `authors` 里可能有你的邮箱，不想公开就删掉这一项。
:::

确认后提交并上传：

```bash
git commit -m "Todo"
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

## 在服务器上启动

登录服务器，用户名在云服务器的管理页面可以找到，常见的是 `root` 或 `ubuntu`：

```bash
ssh ubuntu@203.0.113.10
```

以下命令都在**服务器**上执行。先安装 Docker，使用官方的安装脚本：

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

下载代码，并写入域名：

```bash
git clone https://github.com/<用户名>/<仓库名>.git todo-app
cd todo-app
echo "DOMAIN=todo.example.com" > .env
```

启动：

```bash
sudo docker compose up -d --build
```

`-d` 表示在后台运行，关掉终端也不会停止。查看状态：

```bash
sudo docker compose ps
```

`app` 和 `caddy` 都显示 `Up`，就说明启动成功了。

## 验证

用手机流量打开 `https://todo.example.com`：

- 地址栏显示安全连接。
- 能注册、登录、添加 todo 和上传图片。
- 在服务器上执行 `sudo docker compose restart` 后刷新，数据和图片都还在。

::: tip 打不开时按顺序检查
1. `sudo docker compose ps`：两个程序是否都在运行。
2. `sudo docker compose logs --tail 50 app`：后端有没有报错。
3. `sudo docker compose logs --tail 50 caddy`：证书是否申请成功。失败通常是因为域名还没有指向服务器。
4. 防火墙是否允许 `80` 和 `443` 端口。
:::

## 当前的问题

网站上线了，但修改代码后怎么更新？服务器出问题，数据怎么办？

**下一步：** 学会更新、备份和恢复。
