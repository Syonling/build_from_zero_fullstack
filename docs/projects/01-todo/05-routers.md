# 第 5 步：在子文件夹中定义路由

**目标：** 让后端能接收并返回 todo。

接口会越来越多，全写在 `main.py` 里会很乱，所以按功能放进 `routers/`：

```
backend/app/
├─ __init__.py
├─ main.py
└─ routers/
   ├─ __init__.py     # 新建，空文件
   └─ todos.py        # 新建
```

## 先写查询接口

```python
# backend/app/routers/todos.py
from fastapi import APIRouter

router = APIRouter(prefix="/todos")

todos = []  # 暂时存在内存里


@router.get("")
def list_todos():
    return todos
```

`prefix="/todos"` 是这个文件里所有接口的公共开头，所以 `@router.get("")` 对应的就是 `GET /todos`。

## 在主程序中注册

只写路由文件还不够，要告诉主程序它的存在：

```python
# backend/app/main.py
from fastapi import FastAPI

from app.routers import todos  # 新增

app = FastAPI()
app.include_router(todos.router)  # 新增


@app.get("/health")
def health():
    return {"status": "ok"}
```

保存后，后端会自动重启。打开 <http://127.0.0.1:8000/todos>，应该看到空列表 `[]`。

## 再写新增接口

```python
# backend/app/routers/todos.py
from fastapi import APIRouter
from pydantic import BaseModel  # 新增

# ……中间代码不变，以下加在文件末尾


class TodoCreate(BaseModel):
    title: str


@router.post("", status_code=201)
def create_todo(data: TodoCreate):
    todo = {"id": len(todos) + 1, "title": data.title}
    todos.append(todo)
    return todo
```

- `TodoCreate` 规定前端必须传来文本类型的 `title`。
- 状态码 `201` 表示“创建成功”。

## 验证

FastAPI 会自动生成接口测试页面，不需要前端也能测试：

1. 打开 <http://127.0.0.1:8000/docs>。
2. 展开 `POST /todos`，点击 **Try it out**。
3. 填入下面的内容，点击 **Execute**：

```json
{ "title": "学习全栈" }
```

应该返回状态码 `201` 和这条数据：

```json
{ "id": 1, "title": "学习全栈" }
```

再打开 <http://127.0.0.1:8000/todos>，列表里也有它。

接着试一次错误的数据，提交 `{}`。后端会返回 `422`，因为缺少 `title`。这个检查由 FastAPI 自动完成。

## 当前的问题

接口在测试页面里能用了，网页能用吗？现在回到网页添加一条，还是会失败。

**下一步：** 找到原因，连接前后端。
