# 第 10 步：完成和删除

**目标：** 能勾选完成，也能删除 todo。

和之前一样，先约定接口：

| 用途 | 方法 | 路由 | 发送 | 返回 |
|---|---|---|---|---|
| 修改完成状态 | `PATCH` | `/todos/1` | `{ "completed": true }` | 修改后的 todo |
| 删除 | `DELETE` | `/todos/1` | 无 | 无内容 |

路由里的 `1` 是 todo 的 `id`，用来说明要操作哪一条。

![PATCH 请求执行 UPDATE 并返回 200，DELETE 请求执行 DELETE 并返回 204](./images/10-flow.svg)

## 后端：修改完成状态

```python
# backend/app/routers/todos.py
from fastapi import APIRouter, HTTPException  # 修改

# ……中间代码不变，以下加在文件末尾


class TodoUpdate(BaseModel):
    completed: bool


@router.patch("/{todo_id}")
def update_todo(todo_id: int, data: TodoUpdate):
    with get_db() as db:
        db.execute(
            "UPDATE todos SET completed = ? WHERE id = ?",
            (data.completed, todo_id),
        )
        row = db.execute(
            "SELECT * FROM todos WHERE id = ?", (todo_id,)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Todo 不存在")
    return row_to_todo(row)
```

`{todo_id}` 会匹配路由中的编号，并传给函数的 `todo_id` 参数。找不到这条数据时，返回 `404`。

在 <http://127.0.0.1:8000/docs> 测试 `PATCH`：填一个存在的 `id`，应该返回 `"completed": true`；再填 `9999`，应该返回 `404`。

## 前端：加上勾选框

在 `fetchTodos` 后面加入请求函数：

```js
// frontend/app.js
async function updateTodo(id, completed) {
  const response = await fetch(`${API_URL}/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
}
```

然后修改 `renderTodo`：

```js
// frontend/app.js
function renderTodo(todo) {
  const item = document.createElement("li");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", async () => {
    try {
      await updateTodo(todo.id, checkbox.checked);
    } catch (error) {
      console.error(error);
      checkbox.checked = !checkbox.checked; // 失败时恢复原状
      alert("修改失败，请检查后端");
    }
  });

  const title = document.createElement("span");
  title.textContent = todo.title;

  item.append(checkbox, title);
  list.append(item);
}
```

在 `index.html` 的 `<head>` 中加一点样式，让已完成的内容显示删除线：

```html
<!-- frontend/index.html -->
    <title>我的 Todo</title>
    <style>
      li:has(input:checked) span {
        text-decoration: line-through;
      }
    </style>
  </head>
```

**验证：** 勾选一条，出现删除线。刷新网页，勾选状态还在。

## 后端：删除

```python
# backend/app/routers/todos.py，加在文件末尾


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int):
    with get_db() as db:
        cursor = db.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Todo 不存在")
```

- 状态码 `204` 表示“成功，但没有内容要返回”。
- `rowcount` 是被删除的行数，`0` 说明这条数据不存在。

::: danger 不要漏掉 `WHERE`
没有 `WHERE id = ?`，`DELETE` 会删除表里的所有数据。
:::

## 前端：加上删除按钮

在 `updateTodo` 后面加入：

```js
// frontend/app.js
async function deleteTodo(id) {
  const response = await fetch(`${API_URL}/todos/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
}
```

再修改 `renderTodo` 的结尾：

```js
// frontend/app.js
  const title = document.createElement("span");
  title.textContent = todo.title;

  // 新增
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "删除";
  deleteButton.addEventListener("click", async () => {
    try {
      await deleteTodo(todo.id);
      item.remove();
    } catch (error) {
      console.error(error);
      alert("删除失败，请检查后端");
    }
  });

  item.append(checkbox, title, deleteButton); // 修改
  list.append(item);
}
```

后端删除成功后，才用 `item.remove()` 从页面移除，这样页面和数据库始终一致。

## 验证

现在的网页是这样的：

![已完成的 todo 有勾选和删除线，每条后面都有删除按钮](./images/10-ui.svg)

1. 添加一条 todo，点击“删除”，它从列表中消失。
2. 刷新网页，它没有再出现。
3. 查询数据库，也没有这条数据：

```bash
poetry run python -m sqlite3 todo.db "SELECT * FROM todos"
```

增加、查看、修改、删除都完成了。它们合称 **CRUD**，是大多数业务系统的基础。

**下一步：** 对照完整代码，回顾整个流程。
