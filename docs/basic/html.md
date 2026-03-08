# HTML 基础

## DOCTYPE

### 知识点
DOCTYPE（Document Type Declaration）告诉浏览器使用哪个 HTML 版本来解析文档。

### 理论知识
DOCTYPE 不是 HTML 标签，而是声明文档类型的指令。HTML5 的 DOCTYPE 声明非常简单，因为 HTML5 不再基于 SGML，不需要引用 DTD（文档类型定义）。

HTML4.01 需要引用具体的 DTD，包含三种类型：
- Strict：不包含废弃元素
- Transitional：包含废弃元素
- Frameset：支持框架

### 实际例子

```html
<!-- HTML5 - 推荐使用 -->
<!DOCTYPE html>

<!-- HTML4 Strict - 不包含废弃元素 -->
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01//EN" "http://www.w3.org/TR/html4/strict.dtd">

<!-- HTML4 Transitional - 包含废弃元素 -->
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">

<!-- HTML4 Frameset - 支持框架 -->
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Frameset//EN" "http://www.w3.org/TR/html4/frameset.dtd">
```

---

## 语义化标签

### 知识点
语义化标签是指用具有明确含义的 HTML 标签来描述内容，而不是通篇使用 `<div>` 和 `<span>`。

### 理论知识
**为什么需要语义化？**

1. **代码可维护性**
   - 语义化标签使代码结构清晰，开发者容易理解
   - 团队协作时，其他开发者能快速理解页面结构

2. **可访问性（Accessibility）**
   - 屏幕阅读器能正确识别内容类型
   - 残障用户能通过辅助技术理解页面

3. **搜索引擎优化（SEO）**
   - 爬虫能准确识别页面重要内容
   - 改善页面在搜索引擎中的排名

4. **浏览器优化**
   - 浏览器能更准确地解析和渲染页面
   - 某些语义标签有默认样式和行为

### 实际例子

```html
<!-- ❌ 非语义化写法 - 全部用 div -->
<div class="header">
  <div class="nav">
    <div class="logo"></div>
    <div class="menu">
      <div class="item"><a href="#">首页</a></div>
      <div class="item"><a href="#">关于</a></div>
    </div>
  </div>
</div>

<div class="main">
  <div class="article">
    <div class="title">文章标题</div>
    <div class="content">
      <p>文章内容...</p>
    </div>
  </div>
  <div class="sidebar">
    <div class="widget">侧边栏</div>
  </div>
</div>

<div class="footer">
  <div class="copyright">版权信息</div>
</div>
```

```html
<!-- ✅ 语义化写法 - 使用恰当的标签 -->
<header>
  <nav>
    <a href="/" class="logo">网站Logo</a>
    <ul>
      <li><a href="#">首页</a></li>
      <li><a href="#">关于</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h1>文章标题</h1>
    <section>
      <p>文章内容...</p>
    </section>
  </article>
  <aside>
    <nav>侧边栏导航</nav>
  </aside>
</main>

<footer>
  <p>&copy; 版权信息</p>
</footer>
```

### 常用语义化标签对照

| 标签 | 含义 | 使用场景 |
|------|------|----------|
| `<header>` | 页面或区块的头部 | 页头、文章头 |
| `<nav>` | 导航链接 | 导航菜单 |
| `<main>` | 主要内容 | 页面主体内容 |
| `<article>` | 独立内容 | 博客文章、新闻 |
| `<section>` | 章节/区块 | 内容分区 |
| `<aside>` | 侧边栏 | 相关内容、广告 |
| `<footer>` | 页面或区块底部 | 页脚、版权 |
| `<figure>` | 插图/图表 | 图片+说明 |
| `<figcaption>` | 插图说明 | figure 的标题 |
| `<time>` | 时间 | 日期时间 |
| `<mark>` | 标记 | 搜索高亮 |
| `<progress>` | 进度条 | 加载进度 |

---

## SEO 优化

### 知识点
SEO（Search Engine Optimization）是通过优化网页内容和结构，提高搜索引擎排名的技术。

### 理论知识
**搜索引擎工作原理：**
1. 爬虫抓取网页内容
2. 解析 HTML 结构
3. 索引关键词和主题
4. 根据算法排名

**语义化对 SEO 的影响：**
- `<title>`：页面标题，权重最高
- `<meta>`：页面描述和关键词
- `<h1>`-`<h6>`：标题层级，搜索引擎非常重视
- `<a>`：链接文本描述链接目标
- `<img alt>`：图片描述

### 实际例子

```html
<!-- 页面标题 - 最重要 -->
<title>JavaScript 教程 - 入门到精通 | 慕课网</title>

<!-- 页面描述 - 搜索结果中显示 -->
<meta name="description" content="最全面的JavaScript教程，涵盖基础语法、DOM操作、异步编程、ES6新特性等。适合零基础入门和进阶学习。">

<!-- 关键词 -->
<meta name="keywords" content="JavaScript教程,JS入门,前端开发,ES6教程">

<!-- 作者 -->
<meta name="author" content="张三">

<!-- 搜索引擎爬取策略 -->
<meta name="robots" content="index,follow">

<!-- 移动端适配 -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<!-- Open Graph - 社交分享预览 -->
<meta property="og:title" content="JavaScript 教程">
<meta property="og:description" content="最全面的JavaScript入门教程">
<meta property="og:image" content="/images/js-tutorial.jpg">

<!-- 结构化数据 -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Course",
  "name": "JavaScript 入门教程",
  "description": "零基础学习JavaScript",
  "provider": {
    "@type": "Organization",
    "name": "慕课网"
  }
}
</script>
```

### 标题层级示例

```html
<!-- ❌ 错误：跳过标题级别 -->
<h1>主标题</h1>
<h3>副标题</h3>  <!-- 跳过了 h2 -->

<!-- ✅ 正确：按顺序使用 -->
<h1>文章主标题</h1>
<h2>第一章</h2>
<h3>第一章第一节</h3>
<h2>第二章</h2>
```

---

## 移动端适配

### 知识点
移动端适配确保网页在各种设备上都能正确显示。

### 理论知识
**视口（Viewport）概念：**
- PC 端：视口等于浏览器窗口
- 移动端：视口默认 980px，会缩放显示
- 需要通过 meta 标签设置理想视口

**关键参数：**
- width：视口宽度，device-width 表示设备宽度
- initial-scale：初始缩放比例
- maximum-scale：最大缩放比例
- user-scalable：是否允许用户缩放

### 实际例子

```html
<!-- 标准移动端视口设置 -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<!-- 禁止缩放（不推荐，影响可访问性） -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">

<!-- 适配 iOS 设备 -->
<meta name="format-detection" content="telephone=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
```

### 响应式图片

```html
<!-- srcset 根据设备像素比选择图片 -->
<img src="image-1x.jpg" 
     srcset="image-1x.jpg 1x, image-2x.jpg 2x, image-3x.jpg 3x"
     alt="响应式图片">

<!-- picture 元素 -->
<picture>
  <source media="(min-width: 768px)" srcset="large.jpg">
  <source media="(min-width: 480px)" srcset="medium.jpg">
  <img src="small.jpg" alt="图片">
</picture>
```

---

## 资源预加载

### 知识点
预加载可以提前告诉浏览器加载即将需要的资源，提升页面性能。

### 理论知识
**预加载类型：**
- preload：预加载当前页面需要的资源
- prefetch：预加载下一个页面可能需要的资源
- dns-prefetch：预解析 DNS

**as 属性指定资源类型：**
- style：CSS 文件
- script：JS 文件
- font：字体文件
- image：图片
- fetch：fetch/XHR 请求

### 实际例子

```html
<!-- 预加载 CSS - 当前页面需要 -->
<link rel="preload" href="styles.css" as="style">

<!-- 预加载字体 -->
<link rel="preload" href="fonts/custom-font.woff2" as="font" type="font/woff2" crossorigin>

<!-- 预加载 JS -->
<link rel="preload" href="app.js" as="script">

<!-- 预获取 - 下一个页面可能需要 -->
<link rel="prefetch" href="next-page.css" as="style">

<!-- DNS 预解析 - 提前解析域名 -->
<link rel="dns-prefetch" href="https://cdn.example.com">

<!-- 预连接 - 提前建立 TCP 连接 -->
<link rel="preconnect" href="https://api.example.com">

<!-- 预加载并跨域 -->
<link rel="preload" href="https://example.com/font.woff2" as="font" crossorigin>
```

### 使用场景

```html
<!-- 首屏关键 CSS -->
<head>
  <link rel="preload" href="critical.css" as="style">
</head>

<!-- 首屏关键字体 -->
<head>
  <link rel="preload" href="/fonts/main-font.woff2" as="font" type="font/woff2" crossorigin>
</head>

<!-- 首屏需要的关键图片 -->
<head>
  <link rel="preload" href="hero-image.jpg" as="image">
</head>

<!-- 懒加载非关键资源 -->
<script>
  // 滚动到视口时再加载
  const img = new Image();
  img.src = 'lazy-image.jpg';
</script>
```

---

## 表单语义化

### 知识点
语义化的表单能提升可访问性和可维护性。

### 理论知识
**label 与 input 关联：**
- 屏幕阅读器能正确朗读
- 点击 label 也能激活 input
- 提升用户体验

**表单验证属性：**
- required：必填
- pattern：正则验证
- min/max：数值范围
- minlength/maxlength：长度限制

### 实际例子

```html
<!-- ❌ 非语义化表单 -->
<div class="form-group">
  <input type="text" placeholder="请输入用户名">
  <span>请输入正确的邮箱格式</span>
</div>

<!-- ✅ 语义化表单 -->
<form novalidate>
  <fieldset>
    <legend>用户信息</legend>
    
    <label for="username">用户名</label>
    <input type="text" 
           id="username" 
           name="username"
           required
           minlength="3"
           maxlength="20"
           pattern="[a-zA-Z0-9]+"
           aria-describedby="username-help">
    <small id="username-help">3-20个字符，只允许字母和数字</small>
    
    <label for="email">邮箱</label>
    <input type="email" 
           id="email" 
           name="email"
           required
           type="email">
    
    <label for="password">密码</label>
    <input type="password" 
           id="password" 
           name="password"
           required
           minlength="8"
           aria-describedby="password-help">
    <small id="password-help">至少8个字符</small>
    
    <button type="submit">注册</button>
  </fieldset>
</form>
```

---

## 可访问性（Accessibility）

### 知识点
Web 可访问性确保所有人（包括残障人士）都能使用网页。

### 理论知识
**ARIA 角色：**
- role="navigation"：导航
- role="main"：主要内容
- role="complementary"：补充内容
- role="button"：按钮

**可访问性要点：**
- alt 属性：图片描述
- aria-label：元素标签
- aria-describedby：关联描述
- tabindex：键盘导航顺序
- 颜色对比度：至少 4.5:1

### 实际例子

```html
<!-- 图片 alt 描述 -->
<img src="chart.png" alt="2023年销售增长趋势图，从1月的100万增长到12月的500万">

<!-- 按钮状态 -->
<button role="button" 
        aria-pressed="false" 
        aria-label="收藏"
        onclick="toggleFavorite()">
  ☆
</button>

<!-- 展开/收起区域 -->
<button aria-expanded="false" 
        aria-controls="section-content"
        onclick="toggleSection()">
  展开更多
</button>
<div id="section-content" hidden>
  详细内容...
</div>

<!-- 表单错误提示 -->
<input type="email" 
       id="email"
       aria-invalid="true"
       aria-describedby="email-error">
<span id="email-error" role="alert">请输入有效的邮箱地址</span>

<!-- 跳过链接 -->
<a href="#main-content" class="skip-link">跳到主要内容</a>
<style>
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: #000;
  color: #fff;
  padding: 8px;
  z-index: 100;
}
.skip-link:focus {
  top: 0;
}
</style>
```
