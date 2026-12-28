import { defineConfig } from 'vitepress'

// 部署时由 GitHub Actions 传入，本地开发时为空
const base = `${process.env.BASE_PATH ?? ''}/`

// 新增项目时：在这里加一组侧边栏，再加到下面的 nav 和 sidebar
const todoSidebar = [
  {
    text: '项目一：Todo',
    items: [
      { text: '项目介绍', link: '/projects/01-todo/' },
      { text: '0. 准备环境', link: '/projects/01-todo/00-prepare' }
    ]
  },
  {
    text: '前端',
    items: [
      { text: '1. 写一个文本框', link: '/projects/01-todo/01-input' },
      { text: '2. 读取输入并显示', link: '/projects/01-todo/02-read-input' },
      { text: '3. 为文本框约定路由', link: '/projects/01-todo/03-frontend-route' }
    ]
  },
  {
    text: '后端',
    items: [
      { text: '4. 用 Poetry 创建后端', link: '/projects/01-todo/04-backend' },
      { text: '5. 在子文件夹中定义路由', link: '/projects/01-todo/05-routers' },
      { text: '6. 连接前后端', link: '/projects/01-todo/06-connect' }
    ]
  },
  {
    text: '数据库',
    items: [
      { text: '7. 创建数据库和表', link: '/projects/01-todo/07-database' },
      { text: '8. 让路由读写数据库', link: '/projects/01-todo/08-save' },
      { text: '9. 加载列表，测试存储', link: '/projects/01-todo/09-test' }
    ]
  },
  {
    text: '完善',
    items: [
      { text: '10. 完成和删除', link: '/projects/01-todo/10-update-delete' },
      { text: '11. 第一部分回顾', link: '/projects/01-todo/11-summary' }
    ]
  },
  {
    text: '登录',
    items: [
      { text: '12. 创建用户，写注册接口', link: '/projects/01-todo/12-register' },
      { text: '13. 用哈希保存密码', link: '/projects/01-todo/13-password-hash' },
      { text: '14. 登录和退出', link: '/projects/01-todo/14-login' },
      { text: '15. 注册和登录页面', link: '/projects/01-todo/15-login-page' },
      { text: '16. 只能操作自己的数据', link: '/projects/01-todo/16-ownership' }
    ]
  },
  {
    text: '上传图片',
    items: [
      { text: '17. 上传图片', link: '/projects/01-todo/17-upload' },
      { text: '18. 让上传更安全', link: '/projects/01-todo/18-upload-check' },
      { text: '19. 显示图片，清理旧文件', link: '/projects/01-todo/19-image-page' }
    ]
  },
  {
    text: '部署',
    items: [
      { text: '20. 上线前的准备', link: '/projects/01-todo/20-config' },
      { text: '21. 合并地址，写 Docker 配置', link: '/projects/01-todo/21-docker' },
      { text: '22. 部署到公网', link: '/projects/01-todo/22-deploy' },
      { text: '23. 更新、备份与回顾', link: '/projects/01-todo/23-maintain' }
    ]
  }
]

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: '从零做全栈',
  description: '一步一步，从零完成全栈项目',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      {
        text: '项目',
        items: [{ text: '01 Todo', link: '/projects/01-todo/' }]
      }
    ],
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/Syonling/build_from_zero_fullstack',
        ariaLabel: 'GitHub 项目主页'
      }
    ],
    sidebar: {
      '/projects/01-todo/': todoSidebar
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            noResultsText: '没有找到结果',
            resetButtonTitle: '清除',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一步', next: '下一步' },
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式'
  }
})
