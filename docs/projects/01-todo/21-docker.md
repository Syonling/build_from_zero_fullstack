# 第 21 步：合并地址，写 Docker 配置

**目标：** 用一个地址提供网页和接口，并准备好部署用的文件。

## 由后端提供网页

让 FastAPI 顺便提供 `frontend` 里的文件，就不再需要第二个程序，也不再有跨域问题：

![浏览器只访问一个地址，后端根据路径返回接口数据或网页文件](./images/21-flow.svg)

在 `config.py` 中加入网页的位置：

```python
# backend/app/config.py
BACKEND_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BACKEND_DIR.parent / "frontend"  # 新增
```

修改 `main.py`，**删除整段 CORS 设置**，在最后加入网页文件：

```python
# backend/app/main.py
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles  # 新增

from app.config import FRONTEND_DIR  # 新增
from app.database import init_db
from app.routers import auth, images, todos

init_db()

app = FastAPI()

app.include_router(auth.router)
app.include_router(todos.router)
app.include_router(images.router)


@app.get("/health")
def health():
    return {"status": "ok"}


# 新增，要放在最后：前面没有匹配到的地址，都去 frontend 文件夹里找
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True))
```

前端不再需要写后端地址：

```js
// frontend/api.js
const API_URL = ""; // 网页和接口在同一个地址
```

**验证：** 停止前端的 `http.server`，只启动后端，打开 <http://127.0.0.1:8000>。登录、添加和图片都应该正常。

## 什么是 Docker

Docker 把代码和运行环境打包在一起，放到哪台电脑上都能用同样的方式启动。这里只需要会用三个文件。

![第 21 步的完整项目结构：新建 Dockerfile、.dockerignore 和 compose.yaml](./images/21-tree.svg)

在 `todo-app` 文件夹中新建 `Dockerfile`，说明怎样打包：

```dockerfile
# todo-app/Dockerfile
FROM python:3.13-slim

RUN pip install --no-cache-dir "poetry>=2,<3"

WORKDIR /app/backend

# 先安装依赖，依赖没变时可以跳过这一步
COPY backend/pyproject.toml backend/poetry.lock backend/poetry.toml ./
RUN poetry install --only main

COPY backend/ ./
COPY frontend/ /app/frontend/

CMD ["poetry", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

它做的事和你在本地做的一样：安装 Poetry、安装依赖、放入代码、启动后端。

新建 `.dockerignore`，这些文件不打包：

```
.git/
.env
data/
*.tar.gz
**/.venv/
**/__pycache__/
**/todo.db
**/uploads/
```

新建 `compose.yaml`，说明怎样启动：

```yaml
# todo-app/compose.yaml
services:
  app:
    build: .
    restart: unless-stopped
    environment:
      DATA_DIR: /data
    ports:
      - "127.0.0.1:8000:8000"
    volumes:
      - ./data:/data
```

- `restart: unless-stopped` 表示程序出错或服务器重启后，自动重新启动。
- `volumes` 把数据保存在 `todo-app/data` 中。更新程序时会换掉整个容器，但这个文件夹会保留。

## 在本地试运行（可选）

电脑上没有 Docker 可以跳过，下一步会在服务器上安装。已经有的话，先停止正在运行的后端，然后在 `todo-app` 文件夹中执行：

```bash
docker compose up --build
```

第一次需要几分钟。完成后打开 <http://127.0.0.1:8000>。这里使用新的数据库，所以要重新注册。按 `Ctrl + C` 停止。

## 当前的问题

部署文件准备好了，还缺一台一直开着的服务器。

**下一步：** 部署到公网。
