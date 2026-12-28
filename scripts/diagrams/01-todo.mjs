// 生成 Todo 手册的图片：npm run diagrams
import { mkdirSync, writeFileSync } from 'node:fs'
import { tree, browser, flow, text, rect, COLOR } from './lib.mjs'

const out = new URL('../../docs/projects/01-todo/images/', import.meta.url)
mkdirSync(out, { recursive: true })
const save = (name, content) => writeFileSync(new URL(`${name}.svg`, out), content)

// ---------- 公用部分 ----------
/** Todo 网页。items: [内容, 是否完成]；typed 是文本框里的文字；full 表示带勾选框和删除按钮 */
const todoPage = (items, { typed, full } = {}) => [
  text(24, 48, '我的 Todo', { size: 28, bold: true }),
  rect(24, 72, 200, 28, { stroke: '#94a3b8', r: 3 }),
  text(34, 91, typed ?? '要做什么？', { fill: typed ? COLOR.text : '#9ca3af' }),
  rect(232, 72, 52, 28, { fill: '#f1f5f9', stroke: '#94a3b8', r: 4 }),
  text(258, 91, '添加', { anchor: 'middle' }),
  ...items.flatMap(([title, done], i) => {
    const y = 138 + i * 32
    const row = [`<circle cx="42" cy="${y - 5}" r="3" fill="${COLOR.text}"/>`]
    if (!full) return [...row, text(56, y, title, { size: 16 })]
    const end = 82 + title.length * 16
    return [
      ...row,
      rect(56, y - 13, 15, 15, { fill: done ? COLOR.blue : '#fff', stroke: done ? COLOR.blue : '#94a3b8', r: 3 }),
      done ? `<path d="M59 ${y - 6}l3.5 4l6 -7" fill="none" stroke="#fff" stroke-width="2"/>` : '',
      text(78, y, title, { size: 16, strike: done }),
      rect(end + 4, y - 17, 46, 24, { fill: '#f1f5f9', stroke: '#94a3b8', r: 4 }),
      text(end + 27, y, '删除', { size: 13, anchor: 'middle' })
    ]
  })
]
const SITE = 'http://127.0.0.1:5500'
const front = ['前端网页', '127.0.0.1:5500'], back = ['后端', '127.0.0.1:8000']
const route = ['todo 路由', 'routers/todos.py'], db = ['数据库', 'todo.db']

// ---------- 项目介绍 ----------
save('index-ui', browser('完成后的 Todo 网页', SITE, 204, todoPage([['学习全栈', true], ['测试存储', false]], { full: true })))
save('index-flow', flow('全栈项目的整体结构', [['浏览器页面', 'HTML / JS'], ['后端接口', 'FastAPI'], ['数据库', 'SQLite']], [
  { from: 0, to: 1, label: '发送请求', note: '例如：新增一条 todo' },
  { from: 1, to: 2, label: '执行 SQL', note: '保存或读取数据' },
  { from: 2, to: 1, label: '返回结果' },
  { from: 1, to: 0, label: '返回 JSON', note: '页面显示最新内容' }
], '跟着手册走完，就能打通这条完整的路线'))

// ---------- 第 0 步 ----------
save('00-tree', tree('第 0 步的完整项目结构', [
  [0, 'todo-app/', '整个项目', 'new'],
  [1, 'frontend/', '网页', 'new'],
  [1, 'backend/', '接口和数据库', 'new']
]))

// ---------- 第 1 步 ----------
save('01-tree', tree('第 1 步的完整项目结构', [
  [0, 'todo-app/'],
  [1, 'frontend/'],
  [2, 'index.html', '页面', 'new'],
  [1, 'backend/', '暂时为空']
]))
save('01-ui', browser('文本框和按钮', SITE, 128, todoPage([])))

// ---------- 第 2 步 ----------
save('02-tree', tree('第 2 步的完整项目结构', [
  [0, 'todo-app/'],
  [1, 'frontend/'],
  [2, 'app.js', '页面的交互', 'new'],
  [2, 'index.html', '加入列表，引入脚本', 'mod'],
  [1, 'backend/', '暂时为空']
]))
save('02-ui', browser('列表中有两条内容', SITE, 204, todoPage([['学习全栈'], ['写 Todo 项目']])))
save('02-flow', flow('数据只在页面内流动', [['文本框', '#todo-input'], ['脚本', 'app.js'], ['列表', '#todo-list']], [
  { from: 0, to: 1, label: 'input.value', note: '点击“添加”时读取' },
  { from: 1, to: 2, label: 'renderTodo', note: '显示到列表中' }
], '能显示，但刷新页面后数据就没了'))

// ---------- 第 3 步 ----------
save('03-ui', browser('添加失败的弹窗', SITE, 204, [
  ...todoPage([], { typed: '学习全栈' }),
  rect(320, 20, 370, 134, { stroke: '#94a3b8', r: 10 }),
  text(342, 52, '127.0.0.1:5500 显示', { size: 15, bold: true }),
  text(342, 82, '添加失败，请检查后端'),
  rect(606, 108, 64, 30, { fill: COLOR.blue, r: 15 }),
  text(638, 128, '确定', { size: 13, fill: '#fff', anchor: 'middle' })
]))
save('03-flow', flow('请求发出后没有程序接收', [front, ['后端（还没创建）', '127.0.0.1:8000']], [
  { from: 0, to: 1, label: 'POST /todos', note: 'ERR_CONNECTION_REFUSED', state: 'blocked' }
], '前端已准备好，还缺少后端'))

// ---------- 第 4 步 ----------
save('04-tree', tree('第 4 步的完整项目结构', [
  [0, 'todo-app/'],
  [1, '.gitignore', '使用 Git 时才需要', 'new'],
  [1, 'frontend/'],
  [2, 'app.js'],
  [2, 'index.html'],
  [1, 'backend/'],
  [2, '.venv/', '自动生成，隔离的依赖', 'new'],
  [2, 'app/', '后端代码', 'new'],
  [3, '__init__.py', '空文件', 'new'],
  [3, 'main.py', '后端入口', 'new'],
  [2, 'poetry.lock', '自动生成，锁定版本', 'new'],
  [2, 'poetry.toml', '自动生成，Poetry 设置', 'new'],
  [2, 'pyproject.toml', '自动生成，再手动修改', 'new']
]))
save('04-ui', browser('health 接口的结果', 'http://127.0.0.1:8000/health', 64, [
  text(16, 36, '{"status":"ok"}', { mono: true })
]))

// ---------- 第 5 步 ----------
save('05-tree', tree('第 5 步的完整项目结构', [
  [0, 'todo-app/'],
  [1, '.gitignore', '使用 Git 时才需要'],
  [1, 'frontend/'],
  [2, 'app.js'],
  [2, 'index.html'],
  [1, 'backend/'],
  [2, '.venv/', 'Poetry 自动生成'],
  [2, 'app/'],
  [3, '__init__.py'],
  [3, 'main.py', '注册路由', 'mod'],
  [3, 'routers/', '存放所有路由', 'new'],
  [4, '__init__.py', '空文件', 'new'],
  [4, 'todos.py', 'todo 的接口', 'new'],
  [2, 'poetry.lock'],
  [2, 'poetry.toml'],
  [2, 'pyproject.toml']
]))

const endpoint = (y, method, color, bg, path, name) => [
  rect(24, y, 672, 38, { fill: bg, stroke: color, r: 4 }),
  rect(30, y + 6, 70, 26, { fill: color, r: 3 }),
  text(65, y + 24, method, { size: 13, fill: '#fff', anchor: 'middle', bold: true }),
  text(116, y + 24, path, { mono: true, bold: true }),
  text(210, y + 24, name, { size: 13, fill: COLOR.muted })
]
save('05-docs', browser('接口测试页面', 'http://127.0.0.1:8000/docs', 372, [
  text(24, 40, 'FastAPI', { size: 24, bold: true }),
  text(24, 72, 'default', { size: 16, bold: true }),
  ...endpoint(86, 'GET', '#3b82f6', '#eff6ff', '/todos', 'List Todos'),
  ...endpoint(132, 'POST', '#16a34a', '#f0fdf4', '/todos', 'Create Todo'),
  rect(24, 170, 672, 136, { stroke: '#16a34a', r: 4 }),
  text(40, 194, 'Request body', { size: 13, bold: true }),
  rect(40, 204, 300, 38, { stroke: COLOR.line, r: 4 }),
  text(52, 228, '{ "title": "学习全栈" }', { size: 13, mono: true }),
  rect(40, 256, 300, 34, { fill: '#3b82f6', r: 4 }),
  text(190, 278, 'Execute', { fill: '#fff', anchor: 'middle', bold: true }),
  text(368, 194, 'Server response', { size: 13, bold: true }),
  text(368, 228, '201', { mono: true, bold: true, fill: COLOR.new }),
  rect(410, 204, 270, 38, { fill: '#1e293b', r: 4 }),
  text(422, 228, '{ "id": 1, "title": "学习全栈" }', { size: 12.5, mono: true, fill: '#fff' }),
  ...endpoint(318, 'GET', '#3b82f6', '#eff6ff', '/health', 'Health')
]))

save('05-flow', flow('一次新增请求经过了哪些文件', [
  ['测试页面', '/docs'], ['主程序', 'main.py'], ['todo 路由', 'routers/todos.py'], ['内存', 'todos = []']
], [
  { from: 0, to: 1, label: 'POST /todos' },
  { from: 1, to: 2, label: '交给路由' },
  { from: 2, to: 3, label: 'append' },
  { from: 2, to: 0, label: '201 + 新的 todo', note: '经过 main.py 返回' }
], '接口可用，但数据只在内存里'))

// ---------- 第 6 步 ----------
save('06-blocked', flow('加入 CORS 设置之前', [front, back], [
  { from: 0, to: 1, label: 'OPTIONS /todos', note: '浏览器先问：允许这个网页访问吗？' },
  { from: 1, to: 0, label: '405 Method Not Allowed', note: '后端不会回答这个问题', state: 'bad' },
  { from: 0, to: 1, label: 'POST /todos', note: '浏览器拦截，没有发出', state: 'blocked' }
], '前后端没有联通'))

save('06-connected', flow('加入 CORS 设置之后', [front, back, ['内存', 'todos = []']], [
  { from: 0, to: 1, label: 'OPTIONS /todos', note: '允许这个网页访问吗？' },
  { from: 1, to: 0, label: '200 OK', note: '允许 5500 端口的网页访问' },
  { from: 0, to: 1, label: 'POST /todos', note: '{ "title": "学习全栈" }' },
  { from: 1, to: 2, label: 'append' },
  { from: 1, to: 0, label: '201 Created', note: '返回新的 todo，网页显示它' }
], '前后端已联通，但重启后端会丢失数据'))

save('06-ui', browser('添加成功后的网页', SITE, 172, todoPage([['学习全栈']])))

// ---------- 第 7 步 ----------
save('07-tree', tree('第 7 步的完整项目结构', [
  [0, 'todo-app/'],
  [1, '.gitignore', '使用 Git 时才需要', 'mod'],
  [1, 'frontend/'],
  [2, 'app.js'],
  [2, 'index.html'],
  [1, 'backend/'],
  [2, '.venv/'],
  [2, 'app/'],
  [3, '__init__.py'],
  [3, 'database.py', '建表', 'new'],
  [3, 'main.py', '启动时执行建表', 'mod'],
  [3, 'routers/'],
  [4, '__init__.py'],
  [4, 'todos.py'],
  [2, 'poetry.lock'],
  [2, 'poetry.toml'],
  [2, 'pyproject.toml'],
  [2, 'todo.db', '数据库，启动后自动生成', 'new']
]))
save('07-flow', flow('数据库还没有接入', [front, route, db], [
  { from: 0, to: 1, label: 'POST /todos' },
  { from: 1, to: 0, label: '201 Created', note: '数据仍在内存的 todos = [] 里' },
  { from: 1, to: 2, label: 'INSERT', note: '还没有写这段代码', state: 'blocked' }
], '表已经建好，但路由没有使用它'))

// ---------- 第 8 步 ----------
save('08-flow', flow('新增的 todo 写入数据库', [front, route, db], [
  { from: 0, to: 1, label: 'POST /todos', note: '{ "title": "学习全栈" }' },
  { from: 1, to: 2, label: 'INSERT', note: '保存到硬盘' },
  { from: 2, to: 1, label: 'id = 1', note: '数据库生成编号' },
  { from: 1, to: 0, label: '201 Created', note: '返回新的 todo' }
], '数据已保存，但网页打开时还不会读取'))

// ---------- 第 9 步 ----------
save('09-read', flow('打开网页时读取数据', [front, route, db], [
  { from: 0, to: 1, label: 'GET /todos', note: 'loadTodos 自动执行' },
  { from: 1, to: 2, label: 'SELECT', note: '查询所有 todo' },
  { from: 2, to: 1, label: '所有行' },
  { from: 1, to: 0, label: '200 OK', note: '逐条显示到列表' }
], '刷新网页后，数据还在'))
save('09-ui', browser('刷新后数据还在', SITE, 204, todoPage([['学习全栈'], ['测试存储']])))
save('09-write', flow('添加一条 todo 的完整流程', [['前端', 'app.js'], ['主程序', 'main.py'], route, db], [
  { from: 0, to: 1, label: 'POST /todos', note: 'CORS 检查已通过' },
  { from: 1, to: 2, label: '交给路由', note: 'create_todo' },
  { from: 2, to: 3, label: 'INSERT', note: '保存数据' },
  { from: 3, to: 2, label: '新的 id' },
  { from: 2, to: 0, label: '201 + 新的 todo', note: '经过 main.py 返回，显示到列表' }
], '前端、后端、数据库全部联通'))

// ---------- 第 10 步 ----------
save('10-ui', browser('带勾选框和删除按钮的列表', SITE, 204, todoPage([['学习全栈', true], ['测试存储', false]], { full: true })))
save('10-flow', flow('修改和删除的数据流向', [front, route, db], [
  { from: 0, to: 1, label: 'PATCH /todos/1', note: '{ "completed": true }' },
  { from: 1, to: 2, label: 'UPDATE', note: '再用 SELECT 读出结果' },
  { from: 1, to: 0, label: '200 OK', note: '返回修改后的 todo' },
  { from: 0, to: 1, label: 'DELETE /todos/1' },
  { from: 1, to: 2, label: 'DELETE', note: '只删除 id = 1 的一行' },
  { from: 1, to: 0, label: '204 No Content', note: '网页移除这一条' }
], '增加、查看、修改、删除全部完成'))

// ---------- 第 11 步 ----------
save('11-tree', tree('第一部分的完整项目结构', [
  [0, 'todo-app/'],
  [1, '.gitignore', '使用 Git 时才需要'],
  [1, 'frontend/'],
  [2, 'app.js', '交互和请求'],
  [2, 'index.html', '页面'],
  [1, 'backend/'],
  [2, '.venv/', '隔离的依赖，自动生成'],
  [2, 'app/'],
  [3, '__init__.py'],
  [3, 'database.py', '数据库连接和建表'],
  [3, 'main.py', '后端入口'],
  [3, 'routers/'],
  [4, '__init__.py'],
  [4, 'todos.py', 'todo 接口'],
  [2, 'poetry.lock', '锁定依赖版本'],
  [2, 'poetry.toml', 'Poetry 设置'],
  [2, 'pyproject.toml', '依赖列表'],
  [2, 'todo.db', '数据库，自动生成']
]))

// ========== 第二部分：登录 ==========
/** 从第 12 步开始的完整结构。marks: { 文件名: ['new' | 'mod', 说明] }；without 列出此时还没有的文件 */
const projectTree = (title, marks, without = []) => tree(title, [
  [0, 'todo-app/'],
  [1, '.gitignore'],
  [1, 'frontend/'],
  [2, 'api.js'],
  [2, 'app.js'],
  [2, 'index.html'],
  [1, 'backend/'],
  [2, '.venv/'],
  [2, 'app/'],
  [3, '__init__.py'],
  [3, 'database.py'],
  [3, 'main.py'],
  [3, 'security.py'],
  [3, 'routers/'],
  [4, '__init__.py'],
  [4, 'auth.py'],
  [4, 'todos.py'],
  [2, 'poetry.lock'],
  [2, 'poetry.toml'],
  [2, 'pyproject.toml'],
  [2, 'todo.db']
].filter(([, name]) => !without.includes(name)).map(([depth, name]) => {
  const [status, note] = marks[name] ?? []
  return [depth, name, note, status]
}))
const auth = ['登录路由', 'routers/auth.py']

// ---------- 第 12 步 ----------
save('12-tree', projectTree('第 12 步的完整项目结构', {
  'auth.py': ['new', '注册接口'],
  'database.py': ['mod', '创建 users 表'],
  'main.py': ['mod', '注册登录路由']
}, ['api.js', 'security.py']))
save('12-flow', flow('密码被原样保存', [['测试页面', '/docs'], auth, db], [
  { from: 0, to: 1, label: 'POST /auth/register', note: '密码：todo-test-123' },
  { from: 1, to: 2, label: 'INSERT', note: '写入 todo-test-123', state: 'bad' },
  { from: 1, to: 0, label: '201 Created', note: '返回内容不含密码' }
], '拿到数据库的人能看到所有密码'))

// ---------- 第 13 步 ----------
save('13-tree', projectTree('第 13 步的完整项目结构', {
  'security.py': ['new', '密码哈希'],
  'auth.py': ['mod', '注册时计算哈希值'],
  'database.py': ['mod', '字段改为 password_hash'],
  'poetry.lock': ['mod', '自动更新'],
  'pyproject.toml': ['mod', '自动加入 pwdlib']
}, ['api.js']))
save('13-flow', flow('只保存密码的哈希值', [['测试页面', '/docs'], auth, ['哈希函数', 'security.py'], db], [
  { from: 0, to: 1, label: 'register', note: '密码：todo-test-123' },
  { from: 1, to: 2, label: 'hash_password' },
  { from: 2, to: 1, label: '$argon2id$...', note: '无法直接还原成密码' },
  { from: 1, to: 3, label: 'INSERT', note: '只写入哈希值' }
], '数据库里不再出现真实密码'))

// ---------- 第 14 步 ----------
save('14-flow', flow('登录一次，之后自动认出用户', [['浏览器', '保存 Cookie'], ['后端', 'auth.py / security.py'], ['数据库', 'users / sessions']], [
  { from: 0, to: 1, label: 'POST /auth/login', note: '用户名和密码' },
  { from: 1, to: 2, label: '验证密码', note: '通过后保存新的令牌' },
  { from: 1, to: 0, label: '200 + Cookie', note: 'Cookie 里是令牌' },
  { from: 0, to: 1, label: 'GET /auth/me', note: '自动带上 Cookie' },
  { from: 1, to: 2, label: '查找令牌', note: '找到对应的用户' },
  { from: 1, to: 0, label: '200 OK', note: '返回当前用户' }
], '密码只在登录时发送一次'))

// ---------- 第 15 步 ----------
save('15-tree', projectTree('第 15 步的完整项目结构', {
  'api.js': ['new', '所有请求'],
  'app.js': ['mod', '切换登录区和 todo 区'],
  'index.html': ['mod', '加入登录表单'],
  'main.py': ['mod', '允许携带 Cookie']
}))
const button = (x, y, w, label) =>
  rect(x, y, w, 28, { fill: '#f1f5f9', stroke: '#94a3b8', r: 4 }) + text(x + w / 2, y + 19, label, { anchor: 'middle' })
const field = (y, value) => rect(24, y, 220, 28, { stroke: '#94a3b8', r: 3 }) + text(34, y + 19, value)
save('15-login', browser('登录页面', SITE, 208, [
  text(24, 48, '我的 Todo', { size: 28, bold: true }),
  field(72, 'xiaoming'),
  field(114, '•••••••••••••'),
  button(24, 158, 52, '登录'),
  button(84, 158, 52, '注册')
]))
save('15-todos', browser('登录后的页面', SITE, 252, [
  text(24, 48, '我的 Todo', { size: 28, bold: true }),
  text(24, 91, '你好，xiaoming', { size: 16 }),
  button(148, 72, 52, '退出'),
  // 复用列表部分，去掉标题并下移
  `<g transform="translate(0 44)">${todoPage([['学习全栈', true], ['测试存储', false]], { full: true }).slice(1).join('')}</g>`
]))

// ---------- 第 16 步 ----------
save('16-flow', flow('每个人只能操作自己的数据', [['xiaoming 的网页', '编号 1'], ['后端', 'security.py / todos.py'], db], [
  { from: 0, to: 1, label: 'GET /todos', note: '带上 Cookie' },
  { from: 1, to: 2, label: '查找令牌', note: '确认是用户 1' },
  { from: 1, to: 2, label: 'SELECT', note: 'WHERE user_id = 1' },
  { from: 1, to: 0, label: '200 OK', note: '只有自己的 todo' },
  { from: 0, to: 1, label: 'DELETE /todos/5', note: '这是 xiaohong 的 todo' },
  { from: 1, to: 0, label: '404 Not Found', note: '编号和主人不匹配，没有删除', state: 'bad' }
], '每个人的数据互相隔离', 'ok'))
save('16-tree', projectTree('第二部分的完整项目结构', {
  'api.js': [null, '所有请求'],
  'app.js': [null, '页面交互'],
  'index.html': [null, '登录区和 todo 区'],
  'database.py': [null, '数据库连接、建表和迁移'],
  'main.py': [null, '后端入口'],
  'security.py': [null, '密码哈希，确认当前用户'],
  'auth.py': [null, '注册、登录、退出'],
  'todos.py': [null, 'todo 接口'],
  'todo.db': [null, 'todos、users、sessions 三张表']
}))
