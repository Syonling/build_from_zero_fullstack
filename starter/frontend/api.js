const API_URL = ""; // 网页和接口在同一个地址

async function request(path, { method = "GET", data } = {}) {
  const options = { method, credentials: "include" };
  if (data instanceof FormData) {
    options.body = data;
  } else if (data) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(data);
  }

  const response = await fetch(`${API_URL}${path}`, options);
  if (response.status === 204) return null;

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof result?.detail === "string" ? result.detail : "请求失败，请检查输入";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return result;
}

const register = (username, password) =>
  request("/auth/register", { method: "POST", data: { username, password } });
const login = (username, password) =>
  request("/auth/login", { method: "POST", data: { username, password } });
const logout = () => request("/auth/logout", { method: "POST" });
const fetchMe = () => request("/auth/me");

const fetchTodos = () => request("/todos");
const createTodo = (title) =>
  request("/todos", { method: "POST", data: { title } });
const updateTodo = (id, completed) =>
  request(`/todos/${id}`, { method: "PATCH", data: { completed } });
const deleteTodo = (id) => request(`/todos/${id}`, { method: "DELETE" });
const uploadImage = (id, file) => {
  const form = new FormData();
  form.append("file", file);
  return request(`/todos/${id}/image`, { method: "PUT", data: form });
};
