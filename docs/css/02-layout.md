# Flex 布局

## 知识点一：Flex 布局核心概念

### 理论知识

Flex（Flexible Box）布局是 CSS3 引入的一种一维布局模型，专门用于处理行或列方向上的元素排列。与传统的 float 布局和 position 布局相比，Flex 布局更加简洁和强大。

**核心概念：**

- **容器（Flex Container）**：设置 display: flex 的元素
- **项目（Flex Item）**：容器的直接子元素
- **主轴（Main Axis）**：项目排列的主要方向
- **交叉轴（Cross Axis）**：与主轴垂直的方向

**为什么选择 Flex 布局？**

1. **简化代码**：告别 float 清除和 display: inline-block 的对齐困扰
2. **强大的对齐能力**：轻松实现水平、垂直居中
3. **灵活的分配**：flex-grow、flex-shrink 实现自动伸缩
4. **响应式友好**：配合媒体查询轻松实现响应式布局

### 实际例子

```css
/* 最基本的 Flex 容器 */
.flex-container {
  display: flex;
  /* 行内版本 */
  /* display: inline-flex; */
}

/* 项目默认排列方向：从左到右，从上到下 */
```

```html
<!-- 经典页面布局 -->
<div class="page">
  <header class="header">Header</header>
  <main class="content">Main Content</main>
  <footer class="footer">Footer</footer>
</div>

<style>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header, .footer {
  flex: 0 0 60px; /* 不伸缩，固定高度60px */
}

.content {
  flex: 1; /* 占据剩余空间 */
}
</style>
```

---

## 知识点二：容器属性详解

### 理论知识

**1. flex-direction（主轴方向）**

| 值 | 描述 | 面试考点 |
|---|------|---------|
| row（默认） | 主轴水平，起点在左端 | 西方阅读习惯 |
| row-reverse | 主轴水平，起点在右端 | RTL 语言场景 |
| column | 主轴垂直，起点在上端 | 移动端常用 |
| column-reverse | 主轴垂直，起点在下端 | 特殊动画效果 |

**2. flex-wrap（换行）**

| 值 | 描述 |
|---|------|
| nowrap（默认） | 不换行，项目会收缩 |
| wrap | 换行，第一行在上方 |
| wrap-reverse | 换行，第一行在下方 |

**3. justify-content（主轴对齐）**

| 值 | 描述 | 常见场景 |
|---|------|---------|
| flex-start | 靠齐起始端 | 导航栏 |
| flex-end | 靠齐结束端 | 右侧工具栏 |
| center | 居中 | 弹窗按钮 |
| space-between | 两端对齐 | 列表项 |
| space-around | 环绕对齐 | 卡片组 |
| space-evenly | 等间距 | 按钮组 |

**4. align-items（交叉轴单行对齐）**

| 值 | 描述 | 常见场景 |
|---|------|---------|
| stretch（默认） | 拉伸填满容器 | 等高卡片 |
| flex-start | 起点对齐 | 顶部标签 |
| flex-end | 终点对齐 | 底部标签 |
| center | 居中对齐 | 图文混排 |
| baseline | 基线对齐 | 文字对齐 |

**5. align-content（多行对齐）**

只有 flex-wrap: wrap 时才生效，控制多行的对齐方式。

### 实际例子

```css
/* 场景一：实现导航栏 */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background: #333;
}

/* 左侧 logo */
.logo { color: white; }

/* 右侧菜单 */
.nav-links {
  display: flex;
  gap: 20px;
}
.nav-links a { color: white; text-decoration: none; }
```

```css
/* 场景二：卡片流布局（多行） */
.card-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.card {
  width: 30%; /* 三列布局 */
  margin-bottom: 20px;
}

/* align-content 测试 */
.card-container-tall {
  display: flex;
  flex-wrap: wrap;
  align-content: space-between;
  height: 400px;
}
```

```css
/* 场景三：垂直居中文本 */
.center-text {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  border: 1px solid #ddd;
}

/* baseline 对齐示例 */
.baseline-example {
  display: flex;
  align-items: baseline;
}
.baseline-example .item1 { font-size: 24px; }
.baseline-example .item2 { font-size: 14px; }
/* 文字基线对齐，而非容器顶部 */
```

---

## 知识点三：项目属性详解

### 理论知识

**1. flex-grow（放大比例）**

- 默认值为 0，表示不放大
- 如果有剩余空间，按照 grow 值比例分配
- 计算公式：项目宽度 = 自身基准 + 剩余空间 × (自身grow / 所有项目grow总和)

**2. flex-shrink（缩小比例）**

- 默认值为 1，表示空间不足时等比收缩
- 设置为 0 表示不收缩（固定宽度）
- 计算公式：收缩量 = 超出空间 × (自身shrink × 自身基准 / 所有项目shrink × 基准之和)

**3. flex-basis（基准值）**

- 定义在主轴方向上的基准尺寸
- 替代 width/height 作为初始值
- auto 表示使用元素自身尺寸

**4. flex（简写）**

推荐使用简写形式，语法：`flex: <grow> <shrink> <basis>`

常见值：
- `flex: 0 1 auto` - 默认值
- `flex: 1` - 等分剩余空间
- `flex: 0 0 100px` - 固定宽度
- `flex: auto` - 可放大可缩小
- `flex: none` - 不伸缩

**5. align-self（单个项目对齐）**

覆盖容器的 align-items，用于单独控制某个项目的对齐方式。

### 实际例子

```css
/* 场景一：实现均分三栏 */
.three-col {
  display: flex;
}

.col {
  flex: 1; /* 相当于 flex: 1 1 0% */
  /* 每个 column 等分宽度 */
}

/* 场景二：左侧固定，右侧自适应 */
.left-fixed-right-auto {
  display: flex;
}

.sidebar {
  width: 200px;
  flex-shrink: 0; /* 不收缩 */
}

.main-content {
  flex: 1; /* 占据剩余空间 */
}
```

```css
/* 场景三：圣杯布局 */
.holy-grail {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
}

.header, .footer {
  flex: 0 0 80px; /* 固定高度 */
  background: #333;
}

.middle {
  flex: 1;
  display: flex;
}

.sidebar-left, .sidebar-right {
  flex: 0 0 200px;
  background: #f0f0f0;
}

.content {
  flex: 1;
  background: #fff;
}
```

```css
/* 场景四：align-self 单独控制 */
.flex-items {
  display: flex;
  align-items: flex-start; /* 默认顶部对齐 */
}

.special-item {
  align-self: center; /* 这个项目居中 */
}

.another-special {
  align-self: stretch; /* 拉伸 */
}
```

```css
/* 场景五：flex-shrink 0 防止收缩 */
.no-shrink {
  display: flex;
  width: 300px; /* 容器宽度 */
}

.item {
  width: 100px;
  flex-shrink: 0; /* 不收缩，溢出容器 */
}

/* 正常情况：3个100px会收缩到300px */
/* 设置 flex-shrink: 0 后，第一个100px不收缩，溢出 */
```

---

## 知识点四：Flex 布局常见场景

### 理论知识

Flex 布局在实际开发中有许多经典应用场景，面试中经常会让手写或讲解这些布局。

### 实际例子

```css
/* 场景一：水平垂直居中（最常用） */
.center-box {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  border: 1px solid #ddd;
}

/* 现代方案：place-items */
.center-modern {
  display: grid;
  place-items: center;
  height: 300px;
}
```

```css
/* 场景二：等高两栏布局 */
.two-col-equal {
  display: flex;
}

/* Flex 项目默认 stretch，实现等高 */
.left {
  flex: 1;
  background: #f0f0f0;
}

.right {
  flex: 1;
  background: #e0e0e0;
}
```

```css
/* 场景三：输入框组 */
.input-group {
  display: flex;
}

.input-group input {
  flex: 1;
  border: 1px solid #ddd;
}

.input-group button {
  flex: 0 0 100px;
}
```

```css
/* 场景四：底部固定，内容滚动 */
.sticky-footer {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content {
  flex: 1;
  overflow-y: auto; /* 内容区域可滚动 */
}

.footer {
  flex: 0 0 60px;
}
```

```css
/* 场景五：响应式导航 */
.nav {
  display: flex;
  flex-wrap: wrap;
}

.nav-item {
  flex: 1 1 100px; /* 最小100px，可伸缩 */
}

/* 移动端一行一个，PC端一行多个 */
@media (max-width: 768px) {
  .nav-item {
    flex: 0 0 100%;
  }
}
```

```css
/* 场景六：列表项（两端对齐） */
.justify-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.justify-list::after {
  content: '';
  flex: auto;
  /* 补齐最后一行不满的情况 */
}

/* 或者使用 gap */
.justify-gap {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
```

---

## 知识点五：Flex 布局与面试

### 理论知识

**常见面试问题：**

1. Flex 布局与 Grid 布局的区别？
2. Flex 布局如何实现圣杯布局？
3. flex: 1 的完整写法是什么？
4. Flex 项目默认不设置宽度时会怎样？

### 实际例子

```css
/* 面试题1：flex: 1 的含义 */
.flex-1 {
  /* 完整写法 */
  flex-grow: 1;   /* 可放大 */
  flex-shrink: 1; /* 可缩小 */
  flex-basis: 0%; /* 基准为0 */
}

/* 面试题2：flex-basis vs width */
.test-basis {
  display: flex;
}

.item {
  flex: 1;
  /* basis 为 0 时，1 表示等分 */
  /* 如果设置 flex: 1 200px，则 basis 为 200px */
}
```

```css
/* 面试题3：flex-wrap: wrap + flex: 1 实现多行均分 */
.multi-row {
  display: flex;
  flex-wrap: wrap;
}

.row-item {
  flex: 0 0 33.333%;
  /* 或者使用 flex: 1 1 33.333% */
}
```

```css
/* 面试题4：为什么设置 flex: 1 宽度还是不对？ */
.problem {
  display: flex;
}

.child {
  flex: 1;
  /* 问题：可能因为设置了 width 被 basis 覆盖 */
  /* 解决：使用 flex-basis 或者不设置 width */
}

/* flex-basis 优先级高于 width */
/* flex: 1 相当于 flex: 1 1 0%，basis 为 0% */
```

---

## 面试模拟

### 问题一：Flex 布局如何实现水平垂直居中？

**参考回答：**

```css
.center {
  display: flex;
  justify-content: center; /* 主轴居中 */
  align-items: center;      /* 交叉轴居中 */
}
```

这是最常用的方法。justify-content 控制主轴（默认水平）方向的对齐，align-items 控制交叉轴（默认垂直）方向的对齐。

### 问题二：flex: 1 是什么意思？

**参考回答：**

flex: 1 是 flex-grow: 1、flex-shrink: 1、flex-basis: 0% 的简写。

- flex-grow: 1 表示当有剩余空间时，项目会等比例放大
- flex-shrink: 1 表示当空间不足时，项目会等比例缩小
- flex-basis: 0% 表示基准尺寸为 0，宽度完全由 flex-grow 分配

常用于实现均分布局或自适应布局。

### 问题三：Flex 布局与 Grid 布局的区别？

**参考回答：**

Flex 是一维布局，一次只能处理行或列；Grid 是二维布局，可以同时处理行和列。

- Flex 适合：导航栏、卡片列表、垂直居中
- Grid 适合：页面整体布局、表格、二维对齐

### 问题四：如何实现圣杯布局？

**参考回答：**

圣杯布局是指左右固定，中间自适应的三栏布局：

```css
.container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header, .footer {
  flex: 0 0 60px;
}

.middle {
  flex: 1;
  display: flex;
}

.left, .right {
  flex: 0 0 200px;
}

.center {
  flex: 1;
}
```

关键点是左右设置固定 flex-basis，中间设置 flex: 1 占据剩余空间。

### 问题五：Flex 项目不设置宽度时会自动撑开吗？

**参考回答：**

会的。Flex 项目的默认行为：

- flex-basis 默认为 auto
- 如果没有设置 width，会使用内容宽度
- 设置 flex: 1 后，basis 变为 0%，宽度由 flex-grow 分配

如果想保持内容宽度，应该使用 flex: auto（相当于 flex: 1 1 auto）。
