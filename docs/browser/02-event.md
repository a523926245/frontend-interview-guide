# 浏览器事件机制

## 事件流

```
┌─────────────────────────────────────────────────────────────────┐
│                        事件流三个阶段                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   捕获阶段 (Capturing Phase)                                     │
│   ─────────────────────────────                                  │
│   window → document → html → body → ... → 目标元素             │
│                                                                  │
│   目标阶段 (Target Phase)                                        │
│   ─────────────────────────────                                  │
│   在目标元素上触发事件                                           │
│                                                                  │
│   冒泡阶段 (Bubbling Phase)                                      │
│   ─────────────────────────────                                  │
│   目标元素 → ... → body → html → document → window             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 事件流示例

```javascript
// 事件流顺序：捕获 → 目标 → 冒泡

<div id="parent">
  <button id="child">点击</button>
</div>

// 捕获阶段（从外到内）
document.addEventListener('click', () => console.log('1. document 捕获'), true);
document.getElementById('parent').addEventListener('click', () => console.log('2. parent 捕获'), true);

// 目标阶段
document.getElementById('child').addEventListener('click', () => console.log('3. child 目标'));

// 冒泡阶段（从内到外）
document.getElementById('child').addEventListener('click', () => console.log('4. child 冒泡'));
document.getElementById('parent').addEventListener('click', () => console.log('5. parent 冒泡'));
document.addEventListener('click', () => console.log('6. document 冒泡'));

// 输出：1 → 2 → 3 → 4 → 5 → 6
```

## 事件委托

### 基本用法

```javascript
// 在父元素上监听子元素事件
ul.addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    console.log(e.target.textContent);
  }
});

// 使用 e.currentTarget vs e.target
// e.target: 实际触发事件的元素
// e.currentTarget: 事件绑定的元素
```

### 优点

1. **减少事件监听器** - 1 个监听器代替多个
2. **内存占用少** - 不需要为每个子元素绑定
3. **动态添加** - 新增子元素无需重新绑定

### 适用场景

```javascript
// 列表项点击
<ul id="list">
  <li>Item 1</li>
  <li>Item 2</li>
  <li>Item 3</li>
</ul>

// 动态添加
list.addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    console.log(e.target.textContent);
  }
});

// 新增元素自动拥有点击事件
const newLi = document.createElement('li');
newLi.textContent = 'Item 4';
list.appendChild(newLi);
```

## 不冒泡事件

```javascript
// 不冒泡的事件
// mouseenter/mouseleave (代替 mouseover/mouseout)
// focus/blur
// load/unload
// change
// submit
// error
// abort
```

### focusin / focusout (可冒泡)

```javascript
// 使用 focusin/focusout 可以捕获焦点事件（可冒泡）
form.addEventListener('focusin', (e) => {
  console.log('输入框获得焦点:', e.target);
});
```

## 事件循环深入

### 浏览器任务优先级

```javascript
// 从高到低排序
// 1. 微任务 (Promise.then, queueMicrotask)
// 2. 宏任务 (setTimeout, setInterval, I/O)
// 3. 渲染更新 (requestAnimationFrame, layout, paint)

// 实际执行顺序：
// 同步代码 → 微任务 → 渲染 → 宏任务
```

### requestAnimationFrame

```javascript
// 在下一帧渲染前执行
function animate() {
  requestAnimationFrame(() => {
    // 更新 DOM
    updatePosition();
    // 继续下一帧
    animate();
  });
}

// 使用场景：动画、游戏
```

### setTimeout vs requestAnimationFrame

| 特性 | setTimeout | requestAnimationFrame |
|------|-----------|---------------------|
| 执行时机 | 延迟后 | 下一帧前 |
| 页面不可见 | 继续执行 | 暂停 |
| 性能 | 较差 | 优化 |
| 精度 | 较高 | 16.7ms 间隔 |

### 任务调度示例

```javascript
console.log('1. 同步');

Promise.resolve().then(() => console.log('2. 微任务'));

setTimeout(() => console.log('3. 宏任务'), 0);

requestAnimationFrame(() => console.log('4. 动画帧'));

queueMicrotask(() => console.log('5. queueMicrotask'));

// 输出顺序：1 → 2 → 5 → 3 → 4
```

## 自定义事件

### 创建和分发

```javascript
// 创建自定义事件
const event = new CustomEvent('myEvent', {
  detail: { message: 'Hello' },
  bubbles: true,
  cancelable: true
});

// 监听
element.addEventListener('myEvent', (e) => {
  console.log(e.detail.message); // Hello
});

// 触发
element.dispatchEvent(event);
```

### 事件模拟

```javascript
// 模拟点击事件
const clickEvent = new MouseEvent('click', {
  bubbles: true,
  cancelable: true,
  clientX: 100,
  clientY: 100
});

button.dispatchEvent(clickEvent);
```

## 面试常考点

### 1. 事件委托原理

```javascript
// 利用事件冒泡，在父元素处理子元素事件
// 减少内存占用，支持动态元素
```

### 2. 阻止默认行为

```javascript
// 阻止默认行为
link.addEventListener('click', (e) => {
  e.preventDefault();
});

// 阻止冒泡
child.addEventListener('click', (e) => {
  e.stopPropagation();
});

// 阻止冒泡且阻止默认
child.addEventListener('click', (e) => {
  e.stopImmediatePropagation();
});
```

### 3. 事件循环顺序

```javascript
// 完整执行顺序：
// 1. 同步代码
// 2. 微任务（清空队列）
// 3. 渲染（如需要）
// 4. 宏任务（取一个执行）
// 5. 回到步骤 2
```
