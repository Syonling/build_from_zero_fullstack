# 维护说明

写给维护这个文档站的人。只想跟着手册做项目，看 [README](./README.md) 就够了。

## 本地预览

需要 Node.js 20 或更高版本。

```bash
npm install
npm run docs:dev
```

不要给预览命令加 `--host`。VitePress 1.6 依赖的 Vite 开发服务器有已知漏洞，只应在本机访问。部署后的网站是静态文件，不运行这个服务器。

## 部署

push 到 `main` 后，GitHub Actions 会自动构建并更新[网站](https://syonling.github.io/build_from_zero_fullstack/)，进度在仓库的 **Actions** 页面查看。

如果 fork 到自己的账户，先在 **Actions** 页面启用工作流，再到 **Settings → Pages** 把 **Source** 设为 **GitHub Actions**。网站路径会按仓库名自动生成，不用改配置；README 里的网站链接需要换成自己的。

## 修改图片

手册里的图片由脚本生成，不要直接改 SVG。修改 `scripts/diagrams/01-todo.mjs` 后运行：

```bash
npm run diagrams
```

绘图函数在 `scripts/diagrams/lib.mjs`，新项目可以直接复用。图片需要和手册里的文字、代码一起更新。

## 起始代码

`starter/` 是 Todo 手册完成后的代码，第 23 步的“最终的完整代码”直接读取这里的文件。修改手册第 12–22 步的代码时，要同步修改 `starter/`。

后续项目从 `starter/` 开始，不重复讲 Todo 已经教过的内容。

## 新增项目

1. 新建 `docs/projects/02-xxx/`，在里面写 `index.md` 和各步骤。
2. 在 `docs/.vitepress/config.mts` 中添加导航和侧边栏。
3. 在 `docs/index.md` 的 `features` 中添加项目卡片。
