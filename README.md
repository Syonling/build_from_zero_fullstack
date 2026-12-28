# 从零做全栈

一步一步完成全栈项目的引导手册，使用 VitePress 编写，push 到 GitHub 后自动部署。

## 本地预览

需要 Node.js 20 或更高版本。

```bash
npm install
npm run docs:dev
```

不要给预览命令加 `--host`。VitePress 1.6 依赖的 Vite 开发服务器有已知漏洞，只应在本机访问。部署后的网站是静态文件，不运行这个服务器。

## 第一次部署

1. 在 GitHub 新建一个空仓库。免费账户需要选择 Public，才能使用 GitHub Pages。
2. 打开仓库的 **Settings → Pages**，把 **Source** 设为 **GitHub Actions**。
3. 在本文件夹中执行（替换成你的仓库地址）：

   ```bash
   git init -b main
   git add .
   git commit -m "docs: add todo handbook"
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git push -u origin main
   ```

4. 在仓库的 **Actions** 页面等待部署完成，网站地址是 `https://<用户名>.github.io/<仓库名>/`。

以后每次 push 到 `main` 都会自动更新网站，仓库名变化也不用改配置。

如果先 push、后设置 Pages，第一次部署会失败。设置好后，在 Actions 页面重新运行即可。

## 新增项目

1. 新建 `docs/projects/02-xxx/`，在里面写 `index.md` 和各步骤。
2. 在 `docs/.vitepress/config.mts` 中添加导航和侧边栏。
3. 在 `docs/index.md` 的 `features` 中添加项目卡片。
