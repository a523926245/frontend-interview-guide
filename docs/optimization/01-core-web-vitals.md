# 性能优化 - Core Web Vitals

## Core Web Vitals

Google 定义的三个核心性能指标：

| 指标 | 全称 | 目标 | 说明 |
|------|------|------|------|
| LCP | Largest Contentful Paint | ≤2.5s | 最大内容绘制 |
| INP | Interaction to Next Paint | ≤100ms | 交互到绘制 |
| CLS | Cumulative Layout Shift | ≤0.1 | 累积布局偏移 |

## LCP (Largest Contentful Paint)

### 优化方案

```html
<!-- 1. 优化服务器响应 -->
<!-- 使用 CDN -->
<!-- 开启 Gzip/Brotli 压缩 -->

<!-- 2. 优化资源加载 -->
<!-- 预加载关键资源 -->
<link rel="preload" href="hero.jpg" as="image">

<!-- 3. 优化图片 -->
<img src="photo.webp" loading="eager">
<!-- 使用现代图片格式 -->
<!-- 指定尺寸 -->

<!-- 4. CSS 优化 -->
<!-- 内联关键 CSS -->
<style>
  /* 关键 CSS */
</style>
<!-- 异步加载非关键 CSS -->
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">

<!-- 5. 客户端渲染优化 -->
<!-- 使用 SSR/SSG -->
```

## INP (Interaction to Next Paint)

### 优化方案

```javascript
// 1. 减少主线程阻塞
// 使用 requestAnimationFrame
requestAnimationFrame(() => {
  // 动画代码
});

// 2. 分割长任务
function processData() {
  const chunkSize = 1000;
  let index = 0;
  
  function process() {
    // 处理一部分
    // ...
    index += chunkSize;
    
    if (index < total) {
      // 让出主线程
      setTimeout(process, 0);
    }
  }
  process();
}

// 3. 使用 Web Worker
const worker = new Worker('worker.js');
worker.postMessage(data);
worker.onmessage = (e) => {
  console.log(e.data);
};
```

## CLS (Cumulative Layout Shift)

### 优化方案

```html
<!-- 1. 为图片和视频指定尺寸 -->
<img src="photo.jpg" width="800" height="600" alt="">

<!-- 2. 预留广告位 -->
<div style="min-height: 250px;">
  <!-- 广告容器 -->
</div>

<!-- 3. 字体加载优化 -->
<link rel="preload" href="font.woff2" as="font" type="font/woff2" crossorigin>

<style>
  @font-face {
    font-family: 'MyFont';
    src: url('font.woff2') format('woff2');
    font-display: swap;
  }
</style>

<!-- 4. 动态内容加载 -->
// 在用户滚动到可见区域后再加载
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      loadContent();
    }
  });
});
```

## 加载优化

### 资源加载优化

```html
<!-- 预加载 -->
<link rel="preload" href="style.css" as="style">
<link rel="preload" href="main.js" as="script">

<!-- 预连接 -->
<link rel="preconnect" href="https://api.example.com">

<!-- 预解析 DNS -->
<link rel="dns-prefetch" href="https://example.com">

<!-- 懒加载 -->
<img src="photo.jpg" loading="lazy">

<!-- 异步 JS -->
<script async src="app.js"></script>
<script defer src="app.js"></script>
```

### 图片优化

```html
<!-- 响应式图片 -->
<img srcset="photo-400.jpg 400w,
            photo-800.jpg 800w,
            photo-1200.jpg 1200w"
     sizes="(max-width: 600px) 400px,
            (max-width: 1200px) 800px,
            1200px"
     src="photo-800.jpg"
     alt="">

<!-- 现代格式 -->
<picture>
  <source srcset="photo.avif" type="image/avif">
  <source srcset="photo.webp" type="image/webp">
  <img src="photo.jpg" alt="">
</picture>
```

## 运行时优化

```javascript
// 1. 事件委托
document.querySelector('ul').addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    // 处理点击
  }
});

// 2. 防抖节流
function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// 3. 虚拟列表
// 只渲染可见区域
class VirtualList {
  constructor(container, data) {
    this.container = container;
    this.data = data;
    this.itemHeight = 50;
    this.visibleCount = Math.ceil(container.clientHeight / this.itemHeight);
    // ...
  }
}

// 4. CSS 选择器优化
/* ❌ 不好 */
div ul li a { }

/* ✅ 好 */
.link {}
```

## 面试常考点

### 1. 首屏加载优化

```javascript
// 1. SSR/SSG
// 2. 骨架屏
// 3. 预渲染
// 4. 减少请求数
// 5. CDN
// 6. 缓存
```

### 2. Webpack 优化

```javascript
// 1. 代码分割
optimization: {
  splitChunks: {
    chunks: 'all',
    cacheGroups: {
      vendor: {
        test: /[\\/]node_modules[\\/]/,
        name: 'vendors',
        chunks: 'all'
      }
    }
  }
}

// 2. Tree Shaking
// 设置 module: false
// 使用 ES Module

// 3. 动态导入
const Component = () => import('./Component.vue');
```
