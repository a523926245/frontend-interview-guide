# 运行时优化

## 减少重排重绘

```css
/* 使用 transform/opacity */
.element {
  transform: translateX(100px);
  opacity: 0.5;
}
```

## 事件委托

```javascript
// 在父元素上监听
document.getElementById('list').addEventListener('click', (e) => {
  if (e.target.matches('li')) {
    // 处理点击
  }
});
```

## 虚拟列表

```javascript
// 只渲染可见区域
// 使用 react-window 或 vue-virtual-scroller
```
