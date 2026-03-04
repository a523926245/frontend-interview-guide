# React 进阶

## Fiber 架构

- 可中断的渲染
- 支持优先级
- 支持并发

## Diff 算法

```javascript
// 1. tree diff - 同层比较
// 2. component diff - 组件类型比较
// 3. element diff - 元素 key 比较
```

## React 18 新特性

```jsx
// Automatic Batching
// 自动批处理更新

// Suspense
<Suspense fallback={<Loading />}>
  <Component />
</Suspense>

// Transitions
function handleClick() {
  startTransition(() => {
    setSearch(input);
  });
}
```
