# 浏览器事件机制

## 事件流

```
捕获阶段 → 目标阶段 → 冒泡阶段
```

## 事件委托

```javascript
// 在父元素上监听子元素事件
ul.addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    console.log(e.target.textContent);
  }
});
```

## 不冒泡事件

```javascript
// mouseenter/mouseleave (代替 mouseover/mouseout)
// focus/blur
// load/unload
// change
// submit
```
