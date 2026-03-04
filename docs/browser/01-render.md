# 浏览器渲染机制

## 渲染流程

```
HTML
  ↓
HTML Parser → DOM Tree
  ↓
CSS Parser → CSSOM Tree
  ↓
DOM + CSSOM → Render Tree
  ↓
Layout (布局)
  ↓
Paint (绘制)
  ↓
Composite (合成)
```

## 重排 vs 重绘

### 重排 (Reflow)

元素位置、大小变化时触发

```javascript
// 触发重排
element.style.width = '100px';    // 尺寸变化
element.style.height = '100px';
element.style.display = 'none';     // 显示隐藏
element.offsetLeft;                // 获取布局信息
element.scrollTop;                 
element.clientWidth;
```

### 重绘 (Repaint)

样式变化，位置不变

```javascript
// 触发重绘
element.style.color = 'red';
element.style.background = 'blue';
```

### 性能影响

```javascript
// ❌ 不好：每次修改都触发重排
for (let i = 0; i < 100; i++) {
  element.style.width = i + 'px';
}

// ✅ 更好：使用 CSS 类
.element { transition: width 0.3s; }
element.classList.add('active');

// ✅ 最好：使用 transform
element.style.transform = 'translateX(100px)';
// transform 不触发重排重绘，使用合成层
```

## 合成层 (Compositing)

### 哪些属性会创建合成层

```css
/* 1. transform */
transform: translateZ(0);
transform: translate(10px, 10px);
transform: rotate(45deg);

/* 2. opacity */
opacity: 0.5;

/* 3. will-change */
will-change: transform;

/* 4. video、canvas、iframe */
```

### GPU 加速

```css
/* 开启 GPU 加速 */
.gpu {
  transform: translateZ(0);
  will-change: transform;
}
```

## 事件循环与渲染

```javascript
// 浏览器每 16.7ms (60fps) 渲染一次
// 1. 执行 JS
// 2. 执行微任务 (Promise)
// 3. DOM 更新
// 4. 样式计算
// 5. 布局
// 6. 绘制
// 7. 合成

// requestAnimationFrame 在渲染前执行
requestAnimationFrame(() => {
  // 下一帧执行
});
```

## 面试常考点

### 1. 性能优化方案

```javascript
// 1. 减少重排重绘
// 使用 transform/opacity
// 使用 CSS 类批量修改
// 使用 documentFragment

// 2. 虚拟列表
// 只渲染可见区域内容

// 3. 事件委托
// 在父元素监听子元素事件

// 4. requestAnimationFrame
// 动画使用 rAF
```

### 2. 渲染阻塞

```html
<!-- CSS 阻塞渲染 -->
<link href="style.css" rel="stylesheet">

<!-- JS 阻塞渲染 -->
<script src="app.js"></script>

<!-- 解决方案 -->
<!-- 1. CSS 放 head -->
<!-- 2. JS 放 body 底部 -->
<!-- 3. async/defer -->
<script async src="app.js"></script>
<script defer src="app.js"></script>
```
