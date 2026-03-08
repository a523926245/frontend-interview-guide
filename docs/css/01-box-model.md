# CSS 盒模型

## 知识点一：盒模型的基本概念

### 理论知识

CSS 盒模型（Box Model）是 CSS 布局的核心基础，每个 HTML 元素在页面中都表现为一个矩形盒子。这个盒子由内到外依次由以下四部分组成：

- **content（内容区域）**：存放元素的实际内容，如文本、图片等
- **padding（内边距）**：内容区域与边框之间的空白区域
- **border（边框）**：盒子的边框区域
- **margin（外边距）**：盒子与外部元素之间的空白区域

从视觉渲染的角度来看，浏览器在计算元素占据的实际空间时，会将 padding、border、margin 都纳入考量。这就是为什么设置了 width: 200px 的元素，实际显示宽度可能大于 200px。

### 实际例子

```html
<!-- HTML 结构 -->
<div class="box">Hello World</div>

<!-- CSS 样式 -->
<style>
.box {
  width: 200px;
  height: 100px;
  padding: 20px;
  border: 5px solid #333;
  margin: 15px;
  background: #f0f0f0;
}
</style>

<!-- 实际空间计算 -->
<!-- content: 200 x 100 -->
<!-- padding: 20 x 2 = 40 (左右各20) -->
<!-- border: 5 x 2 = 10 (左右各5) -->
<!-- margin: 15 x 2 = 30 (左右各15) -->
<!-- 总占用空间: 200 + 40 + 10 + 30 = 280px (宽度) -->
```

---

## 知识点二：box-sizing 属性的深入理解

### 理论知识

`box-sizing` 属性定义了浏览器如何计算元素的 width 和 height。有两种取值：

**content-box（默认值）**
- width 和 height 只包括内容区域
- 元素实际占用空间 = width + padding + border + margin
- 这种模式符合 CSS 规范的原始定义，但在实际布局中经常造成困扰

**border-box**
- width 和 height 包括内容、内边距和边框
- 元素实际占用空间 = width + margin
- 这种模式更符合人类直觉，特别是响应式布局场景

面试考点：为什么现代开发推荐使用 border-box？
1. 符合直觉——设置 width 就真的是元素占用的宽度
2. 便于计算——特别是做响应式布局时，不用担心 padding/border 撑破布局
3. 兼容性好——CSS Reset 通常会全局设置 * { box-sizing: border-box }

### 实际例子

```css
/* 场景：创建一个响应式卡片组件 */

.card {
  width: 300px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

/* content-box 模式下的尴尬 */
.card-content-box {
  box-sizing: content-box;
  /* 设置 width: 300px，但实际占用 300 + 40 + 2 = 342px */
  /* 如果父容器正好 300px，会导致溢出！*/
}

/* border-box 模式下的舒适体验 */
.card-border-box {
  box-sizing: border-box;
  /* 设置 width: 300px，实际占用就是 300px */
  /* padding 和 border 会在 width 内部调整 */
}

/* 全局 CSS Reset 最佳实践 */
*,
*::before,
*::after {
  box-sizing: border-box;
}
```

```css
/* 面试常问：如何实现等宽按钮？ */
.button-group {
  display: flex;
  gap: 10px;
}

.btn {
  flex: 1;
  padding: 10px 20px;
  border: 2px solid #333;
  /* border-box 确保按钮宽度一致，不受内容影响 */
  box-sizing: border-box;
}
```

---

## 知识点三：BFC（块级格式化上下文）深度剖析

### 理论知识

**什么是 BFC？**

BFC（Block Formatting Context，块级格式化上下文）是 CSS 渲染模型中的一个独立渲染区域。拥有 BFC 的元素可以看作是一个独立的容器，内部元素的布局不会影响外部元素，反之亦然。

**BFC 的核心特性：**

1. **内部盒子垂直排列**：属于同一个 BFC 的块级元素会垂直依次排列
2. **外边距折叠**：同一个 BFC 内相邻块级元素的垂直外边距会发生折叠
3. **不与浮动元素重叠**：BFC 元素会避开浮动元素（经典清除浮动原理）
4. **隔离内部浮动**：BFC 可以包含浮动元素，防止高度塌陷

**触发 BFC 的条件：**

| 触发方式 | 具体属性 | 面试注意点 |
|---------|---------|------------|
| 根元素 | body/html | 页面默认就有一个 BFC |
| 浮动 | float: left/right | 会脱离文档流 |
| 绝对定位 | position: absolute/fixed | 会脱离文档流 |
| 行内块 | display: inline-block | 不脱离文档流 |
| 表格 | display: table/table-cell | 旧时代布局常用 |
| Flex 项目 | display: flex/grid | 现代布局方案 |
| overflow | overflow: hidden/auto/scroll | 隐藏滚动条时常用 |

### 实际例子

```css
/* 场景一：清除浮动，防止父元素高度塌陷 */

<!-- HTML -->
<div class="parent">
  <div class="child float-left">浮动元素</div>
  <div class="child float-left">浮动元素</div>
</div>

<!-- 解决方案1：触发 BFC -->
.parent {
  overflow: hidden; /* 触发 BFC */
}

/* 解决方案2：使用伪元素（推荐） */
.clearfix::after {
  content: '';
  display: block;
  clear: both;
}

<!-- 解决方案3：使用 Flex 布局 -->
.parent {
  display: flex;
}
```

```css
/* 场景二：防止外边距合并 */

<!-- HTML -->
<div class="parent">
  <div class="child">Child Element</div>
</div>

<!-- CSS -->
.parent {
  /* 触发 BFC 阻止外边距合并 */
  overflow: hidden;
  /* 或者 */
  display: flow-root; /* 纯 BFC 样式 */
}

.child触发，不影响其他 {
  margin-top: 20px;
  /* 如果父元素没有 BFC，这个 margin 会与父元素的 margin 合并 */
  /* 触发 BFC 后，margin 只会出现在 child 内部 */
}
```

```css
/* 场景三：实现自适应两栏布局 */

<!-- HTML -->
<div class="container">
  <div class="sidebar">侧边栏（浮动）</div>
  <div class="main">主内容区</div>
</div>

<!-- CSS -->
.container {
  overflow: hidden; /* 触发 BFC */
}

.sidebar {
  float: left;
  width: 200px;
  background: #f0f0f0;
}

.main {
  /* 触发 BFC，避开浮动元素 */
  overflow: hidden;
  /* 或者 */
  display: flow-root;
}
```

```css
/* 场景四：防止文字环绕浮动元素 */

<!-- HTML -->
<div class="float-box">浮动元素</div>
<div class="text-box">这是一段文字，会环绕浮动元素</div>

<!-- 期望：文字不被环绕，独立占据一行 -->

<!-- CSS -->
.text-box {
  overflow: hidden; /* 触发 BFC，文字会避开浮动元素 */
  /* 或者 */
  display: flow-root;
}
```

---

## 知识点四：外边距合并（Margin Collapsing）

### 理论知识

外边距合并是 CSS 中一个独特的行为，指的是相邻元素的外边距会合并为较大的那个值。这是为了保持文档流中元素间距的一致性。

**三种合并场景：**

1. **相邻兄弟元素合并**：上下相邻的两个元素，margin-bottom 和 margin-top 合并
2. **父子元素合并**：父元素与第一个/最后一个子元素的 margin 合并
3. **空元素合并**：空元素的 margin-top 和 margin-bottom 合并

**阻止合并的方法：**

- 触发 BFC（使用 overflow、display: flow-root 等）
- 边框、内边距、inline-content 阻隔
- 绝对定位脱离文档流

### 实际例子

```css
/* 场景一：兄弟元素外边距合并 */

.box1 { margin-bottom: 20px; }
.box2 { margin-top: 30px; }

/* 实际间距 = max(20, 30) = 30px，而不是 50px */

/* 面试问题：如何让间距变成 50px？ */
.box1 { margin-bottom: 0; }
.box2 { margin-top: 50px; }
/* 或者使用 padding 代替 margin */
```

```css
/* 场景二：父子元素外边距合并 */

<!-- HTML -->
<div class="parent">
  <div class="child">Child</div>
</div>

.parent { margin-top: 20px; }
.child { margin-top: 30px; }

/* 实际父元素顶部的 margin = max(20, 30) = 30px */

/* 阻止合并的方法： */
.parent {
  /* 方法1：添加边框 */
  border-top: 1px solid transparent;
  
  /* 方法2：添加内边距 */
  padding-top: 1px;
  
  /* 方法3：触发 BFC */
  overflow: hidden;
  /* 或 */
  display: flow-root;
}
```

```css
/* 场景三：Flex 布局中的外边距不合并 */
.flex-container {
  display: flex;
  flex-direction: column;
}

.item1 { margin-bottom: 20px; }
.item2 { margin-top: 30px; }

/* Flex 布局中，margin 不会合并！ */
/* 实际间距 = 20 + 30 = 50px */
```

---

## 知识点五：盒模型与布局实战

### 理论知识

在实际前端开发中，盒模型的正确理解与应用至关重要。常见的面试问题包括：

1. **如何计算元素实际宽度？** - 理解 content-box vs border-box
2. **为什么父元素高度塌陷？** - 理解浮动与 BFC
3. **为什么 margin 不生效？** - 理解外边距合并
4. **如何实现等高布局？** - 理解 BFC 和 Flex/Grid

### 实际例子

```css
/* 面试题：实现三栏等高布局 */

<!-- 方法1：Flex 布局（推荐） -->
.container {
  display: flex;
}

.sidebar {
  width: 200px;
  background: #f0f0f0;
}

.content {
  flex: 1;
  background: #e0e0e0;
}

/* Flex 项目默认 stretch，会自动等高 */


<!-- 方法2：伪等高（视觉等高） -->
.container {
  display: flex;
}

.sidebar,
.content {
  padding-bottom: 9999px;
  margin-bottom: -9999px;
  /* 通过负 margin 拉回，视觉上等高 */
}
```

```css
/* 面试题：CSS 盒模型相关的手写题 */

/* Q: 写一个 CSS 三角形 */
.triangle {
  width: 0;
  height: 0;
  border-left: 50px solid transparent;
  border-right: 50px solid transparent;
  border-bottom: 100px solid #f00;
}

/* 原理：利用边框透明特性，内容区域为0 */
```

```css
/* 面试题：实现一个自适应正方形 */
.square {
  width: 50%;
  padding-bottom: 50%; /* 或使用 aspect-ratio */
  /* padding-top/bottom 相对于 width 计算 */
}

/* 现代方案 */
.square-modern {
  width: 50%;
  aspect-ratio: 1 / 1;
}
```

---

## 面试模拟

### 问题一：请解释 CSS 盒模型

**参考回答：**

CSS 盒模型是 CSS 布局的基础概念。每个 HTML 元素都可以看作是一个矩形盒子，从内到外由四部分组成：content（内容）、padding（内边距）、border（边框）、margin（外边距）。

默认情况下，使用 content-box，元素的 width 只包括内容区域，实际占用空间需要加上 padding、border、margin。推荐使用 border-box，这样 width 就直接等于元素实际占用的宽度，更便于计算。

### 问题二：什么是 BFC？如何触发？

**参考回答：**

BFC（Block Formatting Context）是块级格式化上下文的缩写。它是一个独立的渲染区域，内部元素的布局不会影响外部。

触发 BFC 的方式有：根元素、float、position: absolute/fixed、display: inline-block/flex/grid、overflow 不为 visible 等。

BFC 的应用场景主要有三个：清除浮动、防止外边距合并、实现自适应布局。

### 问题三：margin 相邻元素外边距如何合并？

**参考回答：**

外边距合并是 CSS 的正常行为。相邻的垂直外边距会合并为较大的值。合并有三种情况：相邻兄弟、父子元素、空元素。

阻止合并的方法是触发 BFC，比如给父元素添加 overflow: hidden 或使用 display: flow-root。也可以通过添加 border、padding 或使用 Flex/Grid 布局来阻隔合并。

### 问题四：box-sizing: border-box 的原理是什么？

**参考回答：**

border-box 模式下，元素的 width 和 height 包括内容、内边距和边框。具体计算公式是：

- 元素实际占用宽度 = width + margin（左右）
- 内容区实际宽度 = width - border（左右）- padding（左右）

这样设置 width: 200px，无论 padding 和 border 怎么变化，元素实际占用空间都是 200px + margin，非常适合响应式布局。

现代开发通常会全局设置 * { box-sizing: border-box } 作为 CSS Reset 的一部分。
