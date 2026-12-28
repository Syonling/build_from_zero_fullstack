# 第 19 步：显示图片，清理旧文件

**目标：** 在网页上选择和显示图片，不留下多余的文件。

## 返回图片地址

前端需要知道哪些 todo 有图片。修改 `row_to_todo`：

```python
# backend/app/routers/todos.py
def row_to_todo(row):
    image_url = None  # 新增
    if row["image"]:  # 新增
        image_url = f"/todos/{row['id']}/image?v={row['image']}"  # 新增
    return {
        "id": row["id"],
        "title": row["title"],
        "completed": bool(row["completed"]),
        "image_url": image_url,  # 新增
    }
```

地址后面的 `?v=文件名` 会随图片变化。换图片后地址不同，浏览器就不会继续显示旧图片。

`create_todo` 的返回内容也保持一致：

```python
# backend/app/routers/todos.py，修改 create_todo 的结尾
    return {
        "id": cursor.lastrowid,
        "title": data.title,
        "completed": False,
        "image_url": None,
    }
```

## 前端发送文件

发送文件要用 `FormData`，不能转成 JSON。修改 `request` 中处理数据的部分：

```js
// frontend/api.js
  if (data instanceof FormData) { // 新增
    options.body = data;
  } else if (data) { // 修改
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(data);
  }
```

再在文件末尾加入上传函数：

```js
// frontend/api.js
const uploadImage = (id, file) => {
  const form = new FormData();
  form.append("file", file);
  return request(`/todos/${id}/image`, { method: "PUT", data: form });
};
```

`"file"` 要和后端的参数名 `file` 一致。

## 选择和显示图片

修改 `renderTodo` 的结尾：

```js
// frontend/app.js
  // 新增
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/png,image/jpeg,image/webp";
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      await uploadImage(todo.id, file);
      await loadTodos();
    } catch (error) {
      console.error(error);
      fileInput.value = "";
      alert(error.message);
    }
  });

  item.append(checkbox, title, fileInput, deleteButton); // 修改

  // 新增
  if (todo.image_url) {
    const image = document.createElement("img");
    image.src = `${API_URL}${todo.image_url}`;
    image.alt = `${todo.title} 的图片`;
    item.append(image);
  }

  list.append(item);
}
```

上传成功后会重新加载列表，所以 `loadTodos` 要先清空旧内容，否则会重复显示：

```js
// frontend/app.js
    const todos = await fetchTodos();
    list.replaceChildren(); // 新增
    todos.forEach((todo) => renderTodo(todo));
```

最后在 `index.html` 的 `<style>` 中限制图片宽度：

```css
      li img {
        display: block;
        max-width: 240px;
        margin: 8px 0;
      }
```

::: tip `accept` 只是方便选择
它让文件窗口默认只显示图片，但用户仍然可以绕过。真正的检查在第 18 步的后端代码里。
:::

## 清理旧文件

在 `storage.py` 末尾加一个删除函数：

```python
# backend/app/storage.py，加在文件末尾


def delete_image(filename):
    if filename:
        (UPLOAD_DIR / filename).unlink(missing_ok=True)
```

换图片时，等数据库更新后再删除旧文件：

```python
# backend/app/routers/images.py
from app.storage import UPLOAD_DIR, delete_image, save_image  # 修改

# ……修改 upload_image 的开头和结尾
    todo = get_own_todo(todo_id, user)  # 修改

    # ……中间不变

    with get_db() as db:
        db.execute("UPDATE todos SET image = ? WHERE id = ?", (filename, todo_id))
    delete_image(todo["image"])  # 新增
```

删除 todo 时，先查出文件名，再删除数据和文件：

```python
# backend/app/routers/todos.py
from app.storage import delete_image  # 新增

# ……修改 delete_todo
@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int, user=Depends(get_current_user)):
    with get_db() as db:
        row = db.execute(
            "SELECT image FROM todos WHERE id = ? AND user_id = ?",
            (todo_id, user["id"]),
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Todo 不存在")
        db.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
    delete_image(row["image"])
```

## 验证

强制刷新网页，给一条 todo 选择图片：

![列表中的 todo 下方显示上传的图片，每条都有选择文件按钮](./images/19-ui.svg)

- 图片显示在 todo 下方，刷新后还在。
- 换一张图片，网页显示新图片，`uploads` 中的文件数量不变。
- 选择一个文本文件，弹出“只支持 PNG、JPEG 和 WebP 图片”。
- 删除这条 todo，`uploads` 中对应的图片也消失。

**第三部分完成了。** 现在的 Todo 支持登录和图片上传。

## 当前的问题

这个 Todo 只能在你自己的电脑上打开。

**下一步：** 进入第四部分，把它部署到公网。
