const input = document.querySelector("#todo-input");
const addButton = document.querySelector("#add-button");
const list = document.querySelector("#todo-list");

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
      checkbox.checked = !checkbox.checked;
      alert("修改失败，请检查后端");
    }
  });

  const title = document.createElement("span");
  title.textContent = todo.title;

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

  item.append(checkbox, title, fileInput, deleteButton);

  if (todo.image_url) {
    const image = document.createElement("img");
    image.src = `${API_URL}${todo.image_url}`;
    image.alt = `${todo.title} 的图片`;
    item.append(image);
  }
  list.append(item);
}

addButton.addEventListener("click", async () => {
  const title = input.value.trim();
  if (!title) return;

  try {
    const todo = await createTodo(title);
    renderTodo(todo);
    input.value = "";
  } catch (error) {
    console.error(error);
    alert("添加失败，请检查后端");
  }
});

async function loadTodos() {
  try {
    const todos = await fetchTodos();
    list.replaceChildren();
    todos.forEach((todo) => renderTodo(todo));
  } catch (error) {
    console.error(error);
    alert("加载失败，请检查后端");
  }
}

const authView = document.querySelector("#auth-view");
const todoView = document.querySelector("#todo-view");
const authForm = document.querySelector("#auth-form");
const currentUser = document.querySelector("#current-user");
const logoutButton = document.querySelector("#logout-button");

function showLogin() {
  todoView.hidden = true;
  authView.hidden = false;
  list.replaceChildren(); // 清空上一个用户的列表
}

async function showTodos(user) {
  authView.hidden = true;
  todoView.hidden = false;
  currentUser.textContent = `你好，${user.username}`;
  list.replaceChildren();
  await loadTodos();
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // 阻止表单默认的刷新页面
  const username = document.querySelector("#username").value;
  const password = document.querySelector("#password").value;

  try {
    if (event.submitter.value === "register") {
      await register(username, password);
    }
    const user = await login(username, password); // 注册后直接登录
    authForm.reset();
    await showTodos(user);
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await logout();
    showLogin();
  } catch (error) {
    console.error(error);
    alert("退出失败，请检查后端");
  }
});

// 打开页面时，先确认是否已经登录
async function start() {
  try {
    const user = await fetchMe();
    await showTodos(user);
  } catch (error) {
    showLogin();
    if (error.status !== 401) alert("无法连接后端");
  }
}

start();
