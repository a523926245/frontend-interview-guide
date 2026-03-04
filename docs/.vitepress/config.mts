import { defineConfig } from 'vitepress'
import { resolve } from 'path'

export default defineConfig({
  title: "前端面试宝典",
  description: "2026年前端面试复习指南",
  lang: 'zh-CN',
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '基础知识', link: '/basic/html' },
      { text: 'JavaScript', link: '/js/01-basics' },
      { text: '计算机网络', link: '/network/01-tcp' },
      { text: '浏览器原理', link: '/browser/01-render' },
      { text: 'React', link: '/react/01-basic' },
      { text: 'Vue', link: '/vue/01-basic' },
      { text: '工程化', link: '/engineering/01-webpack' },
      { text: '性能优化', link: '/optimization/01-core-web-vitals' },
      { text: 'AI应用', link: '/ai/01-overview' },
    ],
    sidebar: {
      '/basic/': [
        {
          text: 'HTML',
          items: [
            { text: 'HTML基础', link: '/basic/html' },
          ]
        },
        {
          text: 'CSS',
          items: [
            { text: 'CSS基础', link: '/css/01-box-model' },
            { text: '布局', link: '/css/02-layout' },
            { text: '渲染', link: '/css/03-render' },
          ]
        }
      ],
      '/js/': [
        {
          text: 'JavaScript核心',
          items: [
            { text: '数据类型', link: '/js/01-basics' },
            { text: '函数与作用域', link: '/js/02-function' },
            { text: '异步编程', link: '/js/03-async' },
            { text: '面向对象', link: '/js/04-oop' },
            { text: '手写代码', link: '/js/05-handwrite' },
          ]
        }
      ],
      '/es6/': [
        {
          text: 'ES6+新特性',
          items: [
            { text: 'let/const/解构', link: '/es6/01-basics' },
            { text: 'Proxy与Reflect', link: '/es6/02-proxy' },
            { text: 'async/await', link: '/es6/03-async' },
          ]
        }
      ],
      '/network/': [
        {
          text: '计算机网络',
          items: [
            { text: 'TCP/UDP', link: '/network/01-tcp' },
            { text: 'HTTP协议', link: '/network/02-http' },
            { text: 'HTTPS', link: '/network/03-https' },
            { text: '跨域', link: '/network/04-cors' },
          ]
        }
      ],
      '/browser/': [
        {
          text: '浏览器原理',
          items: [
            { text: '渲染机制', link: '/browser/01-render' },
            { text: '事件机制', link: '/browser/02-event' },
            { text: 'V8引擎', link: '/browser/03-v8' },
            { text: '存储', link: '/browser/04-storage' },
          ]
        }
      ],
      '/react/': [
        {
          text: 'React',
          items: [
            { text: '基础', link: '/react/01-basic' },
            { text: 'Hooks', link: '/react/02-hooks' },
            { text: '进阶', link: '/react/03-advanced' },
            { text: '状态管理', link: '/react/04-state' },
          ]
        }
      ],
      '/vue/': [
        {
          text: 'Vue',
          items: [
            { text: '基础', link: '/vue/01-basic' },
            { text: '响应式原理', link: '/vue/02-reactive' },
            { text: 'Composition API', link: '/vue/03-composition' },
          ]
        }
      ],
      '/engineering/': [
        {
          text: '前端工程化',
          items: [
            { text: 'Webpack', link: '/engineering/01-webpack' },
            { text: 'Vite', link: '/engineering/02-vite' },
            { text: '微前端', link: '/engineering/03-micro-frontend' },
          ]
        }
      ],
      '/optimization/': [
        {
          text: '性能优化',
          items: [
            { text: 'Core Web Vitals', link: '/optimization/01-core-web-vitals' },
            { text: '加载优化', link: '/optimization/02-loading' },
            { text: '运行时优化', link: '/optimization/03-runtime' },
          ]
        }
      ],
      '/ts/': [
        {
          text: 'TypeScript',
          items: [
            { text: '基础类型', link: '/ts/01-basics' },
            { text: '泛型', link: '/ts/02-generic' },
            { text: '高级类型', link: '/ts/03-advanced' },
          ]
        }
      ],
      '/security/': [
        {
          text: '前端安全',
          items: [
            { text: 'XSS攻击', link: '/security/01-xss' },
            { text: 'CSRF攻击', link: '/security/02-csrf' },
          ]
        }
      ],
      '/algorithm/': [
        {
          text: '算法与数据结构',
          items: [
            { text: '复杂度分析', link: '/algorithm/01-complexity' },
            { text: '排序算法', link: '/algorithm/02-sort' },
            { text: '链表', link: '/algorithm/03-linked-list' },
            { text: '树', link: '/algorithm/04-tree' },
          ]
        }
      ],
      '/design-pattern/': [
        {
          text: '设计模式',
          items: [
            { text: '创建型模式', link: '/design-pattern/01-creational' },
            { text: '结构型模式', link: '/design-pattern/02-structural' },
            { text: '行为型模式', link: '/design-pattern/03-behavioral' },
          ]
        }
      ],
      '/ai/': [
        {
          text: 'AI在前端的应用',
          items: [
            { text: 'AI辅助开发', link: '/ai/01-overview' },
            { text: '大模型API集成', link: '/ai/02-api' },
            { text: 'RAG知识', link: '/ai/03-rag' },
          ]
        }
      ],
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ],
    search: {
      provider: 'local'
    },
    outline: {
      level: [2, 3]
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024-2026 前端面试宝典'
    }
  }
})
