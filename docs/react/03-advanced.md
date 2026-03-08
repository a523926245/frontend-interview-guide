# React 进阶

## Fiber 架构

### 为什么需要 Fiber？

```
React 15 架构问题：
- 单线程递归遍历，无法中断
- 组件树很深时，一次性构建会阻塞主线程
- 用户交互需要等待当前渲染完成
- 无法区分任务优先级

Fiber 解决方案：
- 可中断、可恢复
- 可以根据优先级调整任务顺序
- 支持并发渲染
- 每个 Fiber 节点保存 workInProgress 引用
```

### Fiber 工作流程

```
┌─────────────────────────────────────────────────────────────┐
│                    Render 阶段 (可中断)                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   beginWork (自顶向下) → completeWork (自底向上)           │
│                                                              │
│   每个 Fiber 节点执行工作：                                 │
│   1. 创建子 Fiber 节点                                     │
│   2. 标记副作用 (Update/Insert/Delete)                    │
│   3. 返回下一个要处理的工作单元                            │
│                                                              │
│   遇到以下情况会暂停：                                      │
│   - 高优先级任务插入                                       │
│   - 时间片用完                                              │
│   - 组件渲染完成                                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│                   Commit 阶段 (不可中断)                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   BeforeMut (DOM 变更前) → Mutation (DOM 更新) → Layout    │
│                                                              │
│   执行副作用队列：                                          │
│   - 插入新节点                                             │
│   - 更新现有节点                                            │
│   - 删除旧节点                                              │
│   - 调用生命周期                                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Fiber 数据结构

```javascript
const fiber = {
  // 节点标识
  tag: 'FunctionComponent',     // 组件类型
  type: FunctionComponent,     // 组件函数
  
  // 链表结构
  return: fiber,                 // 父 Fiber
  child: fiber,                 // 第一个子 Fiber
  sibling: fiber,               // 下一个兄弟 Fiber
  index: 0,                     // 兄弟节点索引
  
  // 状态
  pendingProps: {},             // 新的 props
  memoizedProps: {},            // 上次的 props
  memoizedState: null,          // 组件状态 (hooks)
  
  // 副作用
  flags: 'Update',              // 副作用标识
  updateQueue: null,            // 更新队列
  
  // 双缓冲
  alternate: fiber,             // current ↔ workInProgress
};
```

### 优先级机制

```javascript
// React 优先级 (从高到低)
const ImmediatePriority = 1;      // 同步：setState
const UserBlockingPriority = 2;  // 用户阻塞：用户交互
const NormalPriority = 3;         // 正常：数据更新
const LowPriority = 4;           // 低：预加载
const IdlePriority = 5;          // 空闲：后台任务

// 优先级使用场景
setCount(() => count + 1);                    // Normal
startTransition(() => setSearch(input));       // UserBlocking
<input onChange={e => setValue(e.target.value)} /> // Immediate
```

## Diff 算法

### Diff 策略

React 基于三个假设设计 Diff 算法：

1. **不同类型的元素产生不同的树**
2. **开发者可以通过 key 暗示元素稳定**
3. **只比较同层级，不跨层级比较**

### 三种 Diff 对比

```javascript
// 1. Tree Diff - 同层比较
// 旧: <div><span>A</span></div>
// 新: <div><p>A</p></div>
// → span 和 p 类型不同，替换整个 span

// 2. Component Diff - 组件类型比较
// 旧: <MyComponent key="a" />
// 新: <MyComponent key="b" />
// → 类型相同，保留；类型不同，卸载重建

// 3. Element Diff - Key 比较
// 旧: [A, B, C]
// 新: [B, A, C]
// → 有 key: B 和 A 移动位置
// → 无 key: A, B, C 全部销毁重建
```

### Key 的作用

```jsx
// ✅ 正确使用 key
{data.map(item => (
  <li key={item.id}>{item.name}</li>
))}

// ❌ 错误使用索引
{data.map((item, index) => (
  <li key={index}>{item.name}</li>
))}

// 问题：列表顺序变化时，key 跟着变化
// 导致 React 无法识别是同一个元素
// 造成不必要的 DOM 操作
```

## React 18 新特性

### Automatic Batching

```jsx
// React 18 之前：Promise/setTimeout 中的 setState 会多次渲染
function handleClick() {
  fetch().then(() => {
    setCount(c => c + 1);  // 渲染 1
    setFlag(f => !f);      // 渲染 2 ❌
  });
}

// React 18：自动批处理
function handleClick() {
  fetch().then(() => {
    setCount(c => c + 1);  // 渲染 1 ✅
    setFlag(f => !f);      // 合并为 1 次渲染 ✅
  });
}
```

### Suspense

```jsx
// 数据获取时显示 fallback
<Suspense fallback={<Loading />}>
  <Comments />
  <Reviews />
</Suspense>

// 嵌套 Suspense
<Suspense fallback={<Page />}>
  <Dashboard />
  <Suspense fallback={<ReviewsSkeleton />}>
    <Reviews />
  </Suspense>
</Suspense>
```

### Transitions

```jsx
import { useTransition } from 'react';

function SearchPage() {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState('');
  
  function handleChange(e) {
    // 用户输入立即响应
    setInputValue(e.target.value);
    
    // 搜索结果低优先级
    startTransition(() => {
      setQuery(e.target.value);
    });
  }
  
  return (
    <div>
      <input value={inputValue} onChange={handleChange} />
      {isPending ? <Spinner /> : <Results query={query} />}
    </div>
  );
}
```

### useDeferredValue

```jsx
import { useDeferredValue } from 'react';

function SearchResults({ query }) {
  // query 可能是大量数据，延迟渲染
  const deferredQuery = useDeferredValue(query);
  
  return (
    <div>
      <input 
        value={query} 
        onChange={e => setQuery(e.target.value)} 
      />
      <ExpensiveList query={deferredQuery} />
    </div>
  );
}
```

### Concurrent 模式

```jsx
// 创建并发根节点
import { createRoot } from 'react-dom/client';
import { startTransition } from 'react';

// 传统渲染
const root = createRoot(container);
root.render(<App />);

// 并发模式 (React 18 默认开启)
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// 高优先级更新可以打断低优先级
startTransition(() => {
  setLargeState(data);  // 低优先级
});

// 用户输入是最高优先级
setInput(value);  // 立即执行，打断上面
```

## 面试常考点

### 1. Fiber 解决了什么问题

- 可中断渲染，避免主线程阻塞
- 支持优先级调度
- 支持并发模式
- 改善用户体验

### 2. Diff 算法复杂度

- 传统树对比：O(n³)
- React Diff：O(n)

原因：
- 只比较同层级
- 不同类型直接替换
- 使用 key 快速匹配

### 3. key 的最佳实践

- 使用唯一 ID
- 不使用数组索引
- key 只需要在兄弟节点间唯一
- 保持 key 稳定
