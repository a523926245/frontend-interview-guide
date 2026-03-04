# Vite

## Vite vs Webpack

| 特性 | Vite | Webpack |
|------|------|---------|
| 开发启动 | 瞬时 (ESM) | 慢 (打包) |
| 热更新 | 原生 ESM | 打包构建 |
| 生产构建 | Rollup | Webpack |
| 配置 | 简单 | 复杂 |

## Vite 原理

```javascript
// 开发环境
// 1. 使用原生 ESM，不需要打包
// 2. 按需加载模块
// 3. HMR 基于 ESM

// 生产环境
// 1. 使用 Rollup 打包
// 2. 代码分割
// 3. Tree Shaking
```

## 基本配置

```javascript
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/variables.scss";`
      }
    }
  },
  
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router']
        }
      }
    }
  }
});
```
