# 起始代码

[Todo 手册](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/)完成后的代码，包含登录、图片上传和部署配置。后续项目从这里开始，不用重写这些基础功能。

## 在本地运行

需要 Python 3.12 或更高版本，以及 Poetry 2。

```bash
cd backend
poetry install
poetry run uvicorn app.main:app --reload
```

打开 <http://127.0.0.1:8000>。

## 部署

把 `.env.example` 复制为 `.env`，改成自己的域名，然后按[第 22 步](https://syonling.github.io/build_from_zero_fullstack/projects/01-todo/22-deploy.html)操作。
