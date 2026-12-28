# 第 4 步：用 Poetry 创建后端

**目标：** 启动一个能响应请求的后端。

## 创建隔离环境

前端的终端继续开着。**另开一个终端**，在 `todo-app` 文件夹中执行：

```bash
cd backend
poetry init --no-interaction --name backend --python ">=3.12"
poetry config virtualenvs.in-project true --local
```

- `poetry init` 生成 `pyproject.toml`，用来记录项目依赖。
- 第二条命令让虚拟环境放在 `backend/.venv` 中，只对这个项目生效。

打开 `backend/pyproject.toml`，在末尾加入：

```toml
[tool.poetry]
package-mode = false
```

这表示我们只用 Poetry 管理依赖，不打算把项目发布成 Python 包。

## 安装依赖

```bash
poetry add fastapi uvicorn
```

FastAPI 用来写接口，Uvicorn 用来运行它。查看它们装在哪里：

```bash
poetry env info --path
```

路径应该以 `backend/.venv` 结尾。依赖都在这个文件夹里，不会影响电脑上的其他 Python 项目。

::: warning 运行后端命令时，前面都要加 `poetry run`
它表示“在这个项目的隔离环境中运行”。直接用 `python` 或 `pip` 会用到电脑的全局环境。
:::

## 写第一个接口

新建 `app` 文件夹和两个文件：

```
backend/
├─ .venv/              # 自动生成
├─ poetry.lock         # 自动生成，锁定依赖版本
├─ poetry.toml         # 自动生成
├─ pyproject.toml
└─ app/
   ├─ __init__.py      # 新建，空文件
   └─ main.py          # 新建
```

```python
# backend/app/main.py
from fastapi import FastAPI

app = FastAPI()


@app.get("/health")
def health():
    return {"status": "ok"}
```

`@app.get("/health")` 的意思是：收到 `GET /health` 请求时，运行下面的函数。

## 验证

在 `backend` 文件夹中启动后端：

```bash
poetry run uvicorn app.main:app --reload
```

`app.main:app` 表示 `app/main.py` 里的 `app` 变量，`--reload` 表示代码修改后自动重启。

打开 <http://127.0.0.1:8000/health>，应该看到：

```json
{"status":"ok"}
```

## 忽略不需要提交的文件

如果你会用 Git 管理这个项目，新建 `todo-app/.gitignore`：

```
.venv/
__pycache__/
```

`pyproject.toml`、`poetry.lock` 和 `poetry.toml` 要提交。别人拿到项目后，在 `backend` 中执行 `poetry install` 就能得到相同的环境。

## 当前的问题

后端启动了，但还没有前端需要的 `/todos`。

**下一步：** 定义 todo 路由。
