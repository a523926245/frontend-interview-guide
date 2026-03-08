# 浏览器渲染流水线详细原理

## 一、页面渲染流程概述

### 1.1 完整渲染流程

```
┌─────────────────────────────────────────────────────────────────┐
│                     浏览器完整渲染流程                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐      │
│  │ 请求资源 │→ │ 解析 HTML │→ │ 解析 CSS │→ │ 构建 DOM │      │
│  └─────────┘   └─────────┘   └─────────┘   └─────────┘      │
│                                               │                │
│                                               ▼                │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐      │
│  │ 合成层  │← │  GPU  绘制 │← │  绘制   │← │ 布局    │      │
│  └─────────┘   └─────────┘   └─────────┘   └─────────┘      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 详细阶段划分

```
HTML
  │
  ▼
┌───────────────────┐
│  HTML Parser      │  ← 解析 HTML，生成 Tokens
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  DOM Tree         │  ← 构建 DOM 树
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  CSS Parser       │  ← 解析 CSS，生成 CSSOM
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  CSSOM Tree       │  ← 构建 CSSOM 树
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  Attachment       │  ← DOM + CSSOM = Render Tree
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  Layout           │  ← 计算每个节点的位置和大小
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  Paint            │  ← 将每个节点绘制到层
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  Composite        │  ← 将多个层合成为一帧
└───────────────────┘
          │
          ▼
      显示页面
```

---

## 二、HTML 解析阶段

### 2.1 HTML Tokenizer

浏览器将 HTML 文本分解为 Token（标记）：

```html
<!-- HTML 源码 -->
<div class="container">
  <h1>Title</h1>
  <p>Content</p>
</div>

<!-- Token 化结果 -->
[
  { type: 'StartTag', name: 'div', attrs: { class: 'container' } },
  { type: 'StartTag', name: 'h1' },
  { type: 'Text', content: 'Title' },
  { type: 'EndTag', name: 'h1' },
  { type: 'StartTag', name: 'p' },
  { type: 'Text', content: 'Content' },
  { type: 'EndTag', name: 'p' },
  { type: 'EndTag', name: 'div' }
]
```

### 2.2 Token 到 DOM 节点

```javascript
// Token 解析为 DOM 节点的过程：
function parseToken(token) {
  if (token.type === 'StartTag') {
    // 创建元素节点
    const element = document.createElement(token.name);
    // 设置属性
    Object.assign(element, token.attrs);
    return element;
  }
  
  if (token.type === 'Text') {
    // 创建文本节点
    return document.createTextNode(token.content);
  }
  
  if (token.type === 'EndTag') {
    // 结束标签，弹出栈顶元素
    return popElement();
  }
}
```

---

## 三、CSS 解析阶段

### 3.1 CSS 解析过程

```css
/* CSS 源码 */
.container {
  width: 100px;
  color: red;
}

#header {
  background: blue;
}
```

### 3.2 CSSOM 结构

```javascript
// CSSOM (CSS Object Model)
CSSStyleSheet
  └─ CSSRules
       ├─ CSSStyleRule (.container)
       │    └─ CSSStyleDeclaration
       │         ├─ width: "100px"
       │         └─ color: "red"
       └─ CSSStyleRule (#header)
            └─ CSSStyleDeclaration
                 └─ background: "blue"
```

---

## 四、渲染树（Render Tree）构建

### 4.1 DOM + CSSOM = Render Tree

```javascript
// DOM 树
<div>
  <h1>Title</h1>
  <p>Content</p>
</div>

// CSSOM
.container { color: red; }
h1 { font-size: 24px; }
p { color: blue; }

// Render 树（只包含可见节点）
RenderNode(div, style={color: red})
  ├─ RenderNode(h1, style={font-size: 24px})
  │   └─ "Title"
  └─ RenderNode(p, style={color: blue})
      └─ "Content"
```

### 4.2 不可见节点

以下节点不会加入渲染树：

```javascript
// 1. display: none 的元素
// 2. <head> 元素
// 3. <script> 元素
// 4. <meta> 元素
// 5. <link> 元素（但会阻塞渲染）

// visibility: hidden 会保留空间
// display: none 完全不渲染
```

---

## 五、布局阶段（Layout）

### 5.1 布局计算

```javascript
// 布局阶段计算：
// 1. 每个节点的尺寸和位置
// 2. 从根节点递归计算
// 3. 父节点尺寸影响子节点

// 布局树结构：
LayoutNode
  ├─ x, y (位置)
  ├─ width, height (尺寸)
  ├─ margin, padding, border
  └─ children[]
```

### 5.2 Layout 触发条件

```javascript
// 会触发 Layout（重排）的操作：
element.style.width = '100px';  // 尺寸变化
element.style.height = '100px';
element.style.display = 'none';  // 显示隐藏
element.style.position = 'fixed';
element.offsetLeft;              // 读取布局信息
element.offsetTop;
element.clientWidth;
element.scrollWidth;
element.getBoundingClientRect();

// 不会触发 Layout（只重绘）：
element.style.color = 'red';    // 仅颜色变化
element.style.background = 'blue';
```

---

## 六、绘制阶段（Paint）

### 6.1 分层绘制

```javascript
// 浏览器将页面分为多个层（Layers）：
// 
// 1. 普通元素 - 在同一层
// 2. position: absolute/fixed - 独立层
// 3. transform - 独立层
// 4. opacity < 1 - 独立层
// 5. video, canvas, iframe - 独立层

// 层的信息存储在 Compositing Layers 中
```

### 6.2 绘制记录

```javascript
// 每个层的绘制被分解为绘制记录：
PaintRecord = [
  { type: 'drawRect', x: 0, y: 0, width: 100, height: 50, color: 'red' },
  { type: 'drawText', x: 10, y: 20, text: 'Hello' },
  { type: 'drawImage', x: 50, y: 50, image: img1 },
  // ...
]
```

---

## 七、合成阶段（Composite）

### 7.1 合成器工作

```javascript
// 1. 收集所有层
layers = [
  Layer(root),           // 根层
  Layer(div.positioned),  // 定位元素层
  Layer(div.transform),  // transform 元素层
  Layer(div.video)        // video 元素层
]

// 2. 将层发送给 GPU
// 3. GPU 合成所有层为一张位图
// 4. 显示到屏幕
```

### 7.2 合成层优化

```javascript
// 使用 GPU 加速的属性：
transform: translateZ(0);  // 开启 GPU 加速
transform: translate(10px, 10px);
transform: rotate(45deg);
transform: scale(1.5);

opacity: 0.5;                // 不会触发重绘
will-change: transform;      // 提前告诉浏览器
```

---

## 八、事件循环与渲染

### 8.1 渲染与事件循环的关系

```javascript
// 浏览器渲染时机：
// 1. 每 16.7ms (60fps) 尝试渲染一次
// 2. 事件循环的每轮可能触发渲染

// 事件循环过程：
while (true) {
  // 1. 执行宏任务 (setTimeout, setInterval)
  taskQueue.execute();
  
  // 2. 执行微任务 (Promise.then)
  microTaskQueue.execute();
  
  // 3. 渲染前处理
  performBeforeRender();
  
  // 4. 布局计算 (如果需要)
  if (needsLayout) {
    performLayout();
  }
  
  // 5. 绘制 (如果需要)
  if (needsPaint) {
    performPaint();
  }
  
  // 6. 合成 (如果需要)
  if (needsComposite) {
    performComposite();
  }
}
```

### 8.2 requestAnimationFrame

```javascript
// requestAnimationFrame 在渲染前执行
function animate() {
  // 1. 计算位置
  updatePosition();
  
  // 2. 浏览器会在下一帧渲染前调用
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// 与 setTimeout 对比：
// setTimeout(() => {}, 16)  // 不保证在渲染前
// requestAnimationFrame    // 一定在渲染前
```

---

## 九、面试常考点总结

### 9.1 渲染流程核心要点

1. **解析阶段**：HTML Tokenizer → DOM 树，CSS Parser → CSSOM 树
2. **渲染树**：DOM + CSSOM = Render Tree
3. **布局阶段**：计算每个节点的位置和尺寸
4. **绘制阶段**：将节点绘制到各个层
5. **合成阶段**：GPU 合成所有层为一张图

### 9.2 重排与重绘核心要点

1. **重排（Reflow）**：尺寸、位置变化时触发，重新布局
2. **重绘（Repaint）**：样式变化但布局不变时触发
3. **避免优化**：使用 transform、opacity，避免频繁读取布局属性

### 9.3 合成层核心要点

1. **GPU 加速**：transform、opacity 开启独立合成层
2. **will-change**：提前通知浏览器优化
3. **合成优势**：不触发重排重绘，只做 GPU 合成

### 9.4 渲染优化核心要点

1. **减少 DOM 深度**
2. **使用 CSS 动画**
3. **使用 transform/opacity**
4. **使用 will-change 提示**
5. **避免频繁读取布局属性**
