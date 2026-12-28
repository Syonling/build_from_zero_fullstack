# 第 6 步：连接前后端

**目标：** 在网页上添加 todo，由后端接收。

先确认两个终端都在运行：

| 程序 | 地址 |
|---|---|
| 前端 | `http://127.0.0.1:5500` |
| 后端 | `http://127.0.0.1:8000` |

## 看懂报错

打开 <http://127.0.0.1:5500>，添加一条内容。Console 中会出现类似这样的报错：

```
Access to fetch at 'http://127.0.0.1:8000/todos' from origin
'http://127.0.0.1:5500' has been blocked by CORS policy
```

后端的终端里也有一行记录：

```
"OPTIONS /todos HTTP/1.1" 405 Method Not Allowed
```

端口不同，浏览器就认为是两个不同的来源。发送 JSON 前，浏览器会先用 `OPTIONS` 请求询问后端：“允许这个网页访问吗？”后端还不会回答，所以浏览器拦截了请求。这套规则叫 **CORS**（跨域资源共享）。

![浏览器先发送 OPTIONS，后端返回 405，POST 被浏览器拦截](./images/06-blocked.svg)

`/docs` 页面没有这个问题，因为它和接口在同一个地址下。

## 允许前端访问

在 `main.py` 中加入 CORS 设置：

```python
# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware  # 新增

from app.routers import todos

app = FastAPI()

# 新增：允许前端地址访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(todos.router)

# ……health 接口不变
```

中间件会在请求到达路由之前先处理它。`allow_origins` 只写自己的前端地址，其他网站的网页就不能读取这个接口的数据。

## 验证

回到网页，再添加一条：

- 内容出现在列表中，不再弹出错误。
- 后端终端出现 `"POST /todos HTTP/1.1" 201 Created`。
- 打开 <http://127.0.0.1:8000/todos>，能看到刚才的数据。

![网页列表中出现“学习全栈”](./images/06-ui.svg)

前端和后端已经联通了，现在的数据流向是这样的：

![OPTIONS 通过后发送 POST，后端存入内存并返回 201](./images/06-connected.svg)

## 当前的问题

在后端终端按 `Ctrl + C` 停止，再重新启动：

```bash
poetry run uvicorn app.main:app --reload
```

打开 <http://127.0.0.1:8000/todos>，又变回了 `[]`。数据存在程序的内存里，程序一停就没了。

**下一步：** 创建数据库，把数据存到硬盘上。
