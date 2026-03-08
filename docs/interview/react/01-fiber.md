# React Fiber 架构面试模拟

## 一、面试官可能的提问方式

> "你简历里写了熟悉 React，能说一下 React 的 Fiber 架构是什么吗？"

> "你提到了了解 React 的更新机制，那你能说说什么是 Fiber 吗？它解决了什么问题？"

> "React 15 到 React 16 最大的变化是什么？Fiber 带来了哪些优势？"

> "什么是 Concurrent Mode（并发模式）？它是如何提升用户体验的？"

---

## 二、核心知识点速览

### 为什么需要 Fiber？

```
┌─────────────────────────────────────────────────────────────────┐
│                        React 15 架构问题                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   组件树：                                                         │
│                                                                  │
│        A                                                         │
│      /   \                                                       │
│     B     C                                                      │
│    / \   / \                                                     │
│   D   E F   G                                                    │
│                                                                  │
│   问题：                                                          │
│   ❌ 单线程递归遍历，无法中断                                     │
│   ❌ 如果组件树很深，一次性构建会阻塞主线程                        │
│   ❌ 用户交互（如点击）需要等待当前渲染完成                        │
│   ❌ 无法区分任务的优先级                                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        Fiber 解决方案                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Fiber 节点（链表结构）：                                         │
│                                                                  │
│   A ─── B ─── C                                                 │
│   │     │     │                                                  │
│   ▼     ▼     ▼                                                  │
│   D     E    F───G                                               │
│                                                                  │
│   优势：                                                          │
│   ✅ 可中断、可恢复                                               │
│   ✅ 可以根据优先级调整任务顺序                                   │
│   ✅ 每个 Fiber 节点可以保存workInProgress 引用                   │
│   ✅ 支持并发渲染                                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Fiber 工作流程

```
┌─────────────────────────────────────────────────────────────────┐
│                     React Fiber 工作流程                         │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────────────┐
                    │  用户的 React    │
                    │     代码         │
                    └────────┬────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Render 阶段 (可中断)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│   │  beginWork  │ → │  completeWork│ → │  completeUnit│        │
│   │ (自顶向下)  │    │ (自底向上)  │    │  of Work   │        │
│   └─────────────┘    └─────────────┘    └──────┬──────┘        │
│                                                  │               │
│                    ┌──────────────────────────────┘               │
│                    │                                            │
│                    ▼                                            │
│              ┌─────────────┐                                    │
│              │  需要休息？  │ ←── requestIdleCallback          │
│              └──────┬──────┘                                    │
│                     │                                           │
│            ┌────────┴────────┐                                   │
│            ▼                ▼                                   │
│         是 (继续)         否 (暂停)                             │
│            │                │                                    │
│            ▼                ▼                                    │
│      ┌──────────┐    ┌──────────────┐                          │
│      │ 继续渲染 │    │ 保存状态      │                          │
│      └──────────┘    │ 返回主线程    │                          │
│                     └──────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Commit 阶段 (不可中断)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│   │  BeforeMut  │ → │   Mutation │ → │  Layout     │        │
│   │  (DOM变更多 │    │  (DOM更新)  │    │  (生命周期)  │        │
│   │   之前)     │    │             │    │             │        │
│   └─────────────┘    └─────────────┘    └─────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 两种工作模式

```
┌─────────────────────────────────────────────────────────────────┐
│                    Legacy 模式 (同步渲染)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   点击 → 状态更新 → 同步构建 Fiber 树 → 同步 commit → 渲染     │
│                                                                  │
│   特点：                                                          │
│   - 一次性完成渲染                                               │
│   - 阻塞用户交互                                                 │
│   - 如果组件多，会卡顿                                           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                 Concurrent 模式 (并发渲染)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   点击 → 状态更新 ──→ 构建 Fiber 树 ──→ commit → 渲染          │
│        ↑                      ↓                                 │
│        │                可以中断                                 │
│        │                      ↓                                 │
│        │              更高优先级任务插入                         │
│        │                      ↓                                 │
│        └───────────────────────→ 继续                           │
│                                                                  │
│   特点：                                                          │
│   - 可中断、可恢复                                               │
│   - 智能分配时间片                                                │
│   - 用户交互不卡顿                                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 三、经典面试题

### 题目一：Fiber 基础概念

> "你能解释一下什么是 Fiber 吗？它和之前的 stack reconciler 有什么区别？"

**✅ 参考答案：**

**什么是 Fiber？**

Fiber 是 React 16 引入的新协调引擎，它是一个**链表结构**的虚拟 DOM，每个 Fiber 节点代表一个工作单元。

**核心区别：**

| 特性 | Stack Reconciler (React 15) | Fiber Reconciler (React 16+) |
|------|-----------------------------|------------------------------|
| 结构 | 递归树 | 链表 |
| 执行方式 | 同步递归 | 可中断 |
| 优先级 | 无 | 有优先级 |
| 暂停恢复 | 不支持 | 支持 |
| 主线程 | 长时间阻塞 | 分配时间片 |

**为什么需要 Fiber？**

1. **可中断渲染**：长时间任务可以分成小片段，不会阻塞主线程
2. **优先级调度**：高优先级任务（如用户输入）可以打断低优先级任务
3. **并发支持**：可以同时准备多个版本的 UI

---

### 题目二：Fiber 数据结构

> "你能说一下 Fiber 节点的数据结构吗？有哪些重要属性？"

**✅ 参考答案：**

```javascript
// Fiber 节点的核心数据结构
const fiber = {
  // 节点标识
  tag: HostComponent,           // 组件类型（函数组件/类组件/原生组件等）
  type: 'div',                   // 组件类型标识
  
  // 链表结构
  return: fiber,                 // 父 Fiber
  child: fiber,                  // 第一个子 Fiber
  sibling: fiber,                // 下一个兄弟 Fiber
  index: 0,                      // 在兄弟节点中的索引
  
  // 工作单元相关
  pendingProps: {},              // 新的 props
  memoizedProps: {},             // 上次的 props
  updateQueue: null,             // 更新队列
  
  // 状态相关
  memoizedState: null,           // 组件状态（hooks 队列）
  
  // 副作用
  flags: Update | Placement,     // 副作用标识
  subTreeFlags: 0,              // 子树的副作用
  
  // 替代树
  alternate: fiber,             // 当前树与 workInProgress 树的链接
  
  // 调试
  _debugOwner: null,             // 调试用
};
```

**核心属性作用：**

| 属性 | 作用 |
|------|------|
| child | 指向第一个子节点 |
| sibling | 指向下一个兄弟节点 |
| return | 指向父节点 |
| alternate | 用于双缓冲技术 |
| flags | 标记需要执行的副作用 |

---

### 题目三：优先级机制

> "React 是如何实现任务优先级的？有哪些优先级级别？"

**✅ 参考答案：**

**React 优先级体系：**

```javascript
// 优先级从高到低
const ImmediatePriority = 1;      // 最高：同步优先级
const UserBlockingPriority = 2;  // 用户阻塞：用户交互
const NormalPriority = 3;         // 正常：常规更新
const LowPriority = 4;           // 低：可以延迟
const IdlePriority = 5;          // 空闲：不需要立即执行
```

**优先级使用场景：**

| 优先级 | 使用场景 |
|--------|----------|
| ImmediatePriority | React 内部错误边界 |
| UserBlockingPriority | 用户交互（点击、输入）|
| NormalPriority | 数据更新、动画 |
| LowPriority | 预加载、合并更新 |
| IdlePriority | 后台任务 |

**调度过程：**

```
用户点击 → 触发事件 → 创建 Update → 设置优先级
                                    ↓
                            加入更新队列
                                    ↓
                        scheduleCallback(优先级, work)
                                    ↓
                        根据优先级安排执行顺序
                                    ↓
                        高优先级先执行，低优先级等待
```

---

### 题目四：useTransition

> "你提到了并发模式，那你知道 useTransition 是什么吗？它解决了什么问题？"

**✅ 参考答案：**

**useTransition 的作用：**

允许将某些更新标记为"过渡状态"，使高优先级的更新（如用户输入）能够优先响应。

```jsx
import { useTransition } from 'react';

function SearchResults() {
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();
  
  function handleChange(e) {
    // 用户的输入是高优先级，立即响应
    setInputValue(e.target.value);
    
    // 搜索结果是低优先级，使用 transition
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

**解决的问题：**

| 问题 | 解决方案 |
|------|----------|
| 输入卡顿 | 输入立即响应，搜索结果延迟渲染 |
| 页面切换白屏 | 旧页面保持可见，新页面逐步显示 |
| 大数据渲染 | 优先渲染关键内容，非关键内容延后 |

---

### 题目五：useDeferredValue

> "useTransition 和 useDeferredValue 有什么区别？"

**✅ 参考答案：**

**对比：**

| 特性 | useTransition | useDeferredValue |
|------|---------------|------------------|
| 用途 | 包装状态更新 | 包装已有值 |
| 使用方式 | `startTransition(() => setValue())` | `const value = useDeferredValue(oldValue)` |
| 适用场景 | 处理用户输入、状态更新 | 处理传入的 props、列表渲染 |
| 典型案例 | 搜索框输入 | 大列表渲染 |

**useDeferredValue 示例：**

```jsx
import { useDeferredValue } from 'react';

function SearchPage({ query }) {
  // query 可能是大量数据，使用 defer 延后渲染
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

---

## 四、面试官追问预测

### Q1: Fiber 是如何实现可中断的？

> "你提到了 Fiber 可以中断恢复，那它是怎么实现的？"

**✅ 参考答案：**

实现原理：

1. **链表结构**：Fiber 使用链表而非树，每个节点有 `return`、`child`、`sibling` 指针，可以从任意节点恢复

2. **保存状态**：每个 Fiber 节点保存了 `alternate` 引用，指向当前渲染树和 WorkInProgress 树的对应节点

3. **时间片调度**：使用 `requestIdleCallback`（浏览器空闲时调用）或者 `scheduler` 包来分配时间片

4. **中断条件**：
   - 有更高优先级的任务到来
   - 当前时间片用完
   - 组件渲染完成

```javascript
// 简化的调度逻辑
function workLoop(deadline) {
  while (nextUnitOfWork && deadline.timeRemaining() > 0) {
    // 执行一个 Fiber 节点的工作
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
  }
  
  if (nextUnitOfWork) {
    // 还有工作，请求下一个时间片
    requestIdleCallback(workLoop);
  }
}
```

---

### Q2: React 18 的 Automatic Batching 是什么？

> "React 18 提到的 Automatic Batching 是什么？"

**✅ 参考答案：**

**Batching（批量更新）：**

React 18 之前，只有在 React 事件处理函数中的更新才会批量处理。

```javascript
// React 17
function handleClick() {
  setCount(c => c + 1);  // 触发一次渲染
  setFlag(f => !f);      // 触发一次渲染
  // 批量处理，只渲染一次 ✅
}

function handleClick() {
  fetch().then(() => {
    setCount(c => c + 1);  // 触发一次渲染
    setFlag(f => !f);      // 触发一次渲染
    // React 17: 分别渲染两次 ❌
    // React 18+: 批量处理，只渲染一次 ✅
  });
}
```

**Automatic Batching：**

React 18 自动对所有更新进行批量处理，无论是在 Promise、setTimeout 还是原生事件中。

---

### Q3: React 18 的 Suspense 和 Concurrent Mode 关系？

> "Suspense 和 Concurrent Mode 有什么关系？"

**✅ 参考答案：**

**关系：**

- Concurrent Mode 是并发渲染的基础设施
- Suspense 是建立在 Concurrent Mode 之上的特性
- Suspense 让组件可以"等待"异步数据，同时显示 fallback

```jsx
<Suspense fallback={<Loading />}>
  {/* 数据加载完成后才渲染 */}
  <Comments />
</Suspense>
```

**工作流程：**

```
组件渲染 → 发现需要获取数据 → 抛出 Promise
                                   ↓
                        显示 Suspense fallback
                                   ↓
                        Promise resolved
                                   ↓
                        继续渲染实际内容
```

---

## 五、回答技巧总结

### 核心得分点

1. ✅ 能解释 Fiber 解决的问题（可中断、优先级、并发）
2. ✅ 能画出 Fiber 的链表结构
3. ✅ 能说明 Render 阶段和 Commit 阶段的区别
4. ✅ 能解释优先级机制和调度过程
5. ✅ 能回答 useTransition/useDeferredValue 的使用场景

### 常见扣分点

1. ❌ 只知道 Fiber 是"异步渲染"，说不清原理
2. ❌ 分不清 Render 阶段和 Commit 阶段
3. ❌ 说不清 Fiber 链表结构
4. ❌ 不知道优先级有哪些级别

---

## 六、自检清单

- [ ] 能解释 Fiber 解决了什么问题
- [ ] 能画出 Fiber 的链表结构
- [ ] 能说明 Render 阶段和 Commit 阶段的区别
- [ ] 能列举优先级级别及使用场景
- [ ] 能解释 useTransition 的作用和使用场景
- [ ] 能回答 Fiber 如何实现可中断
- [ ] 能对比 useTransition 和 useDeferredValue
