# React 协调器（Reconciler）详细原理

## 一、协调器的核心职责

### 1.1 什么是协调器

协调器（Reconciler）是 React 架构中的核心组件，负责对比新旧虚拟 DOM 树，找出差异并更新。

```
┌─────────────────────────────────────────────────────────────────┐
│                        React 架构                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │   开发者     │────▶│  Reconciler │────▶│   Renderer   │   │
│  │  (写组件)    │     │   (协调)     │     │  (渲染)      │   │
│  └──────────────┘     └──────────────┘     └──────────────┘   │
│                             │                                    │
│                             ▼                                    │
│                      ┌──────────────┐                            │
│                      │   Scheduler  │                            │
│                      │   (调度)     │                            │
│                      └──────────────┘                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 协调器的工作流程

```javascript
// 1. 开发者编写组件
function App() {
  return <div>Hello</div>;
}

// 2. React 调用组件，获取新虚拟 DOM
const newVirtualDOM = App();

// 3. 协调器对比新旧虚拟 DOM
// oldTree: <div>World</div>
// newTree: <div>Hello</div>

// 4. 找出差异：div 的子元素从 "World" 变成 "Hello"
// 5. 将差异交给渲染器
```

---

## 二、Fiber 架构下的协调器

### 2.1 Fiber 的引入

React 16 引入了 Fiber 架构，将协调器从递归改为可中断的遍历。

```javascript
// 传统递归协调（React 15）：
function reconcile(worker, work) {
  // 递归遍历整棵树
  // 无法中断
  // 可能阻塞主线程
}

// Fiber 协调（React 16+）：
function reconcile(fiber) {
  // 使用链表遍历
  // 可以中断
  // 可以恢复
}
```

### 2.2 Fiber 节点结构

```javascript
// Fiber 节点（每个组件实例对应一个 Fiber）
const fiber = {
  // 节点标识
  tag: 'FunctionComponent',     // 组件类型
  type: FunctionComponent,   // 组件函数/类
  key: null,
  
  // 链表结构
  return: fiber,             // 父 Fiber
  child: fiber,              // 第一个子 Fiber
  sibling: fiber,           // 下一个兄弟 Fiber
  index: 0,                // 在兄弟中的索引
  
  // 状态
  pendingProps: {},         // 新的 props
  memoizedProps: {},       // 上次的 props
  memoizedState: null,    // 组件状态（hooks 队列）
  updateQueue: null,      // 更新队列
  
  // 副作用
  flags: 'Update',        // 需要执行的副作用
  subTreeFlags: 0,       // 子树的副作用标记
  nextEffect: null,       // 下一个有副作用的节点
  
  // 双缓冲
  alternate: fiber,         // current 和 workInProgress 的对应
  
  // 调试
  _debugOwner: null,
  _debugSource: null,
};
```

### 2.3 双缓冲技术

React 使用双缓冲技术管理 Fiber 树：

```javascript
// 两棵 Fiber 树：
// 1. current 树：屏幕上显示的
// 2. workInProgress 树：正在构建的

// 更新时：
// 1. 在 workInProgress 上进行修改
// 2. 修改完成后，交换 current 和 workInProgress
// 3. 用户看到更新后的界面

// 优点：
// 1. 用户看不到半更新的状态
// 2. 可以复用已经构建好的节点
```

---

## 三、Render 阶段详细过程

### 3.1 阶段划分

Render 阶段可以中断，主要做两件事：
1. 协调（Reconcile）- 对比差异
2. 标记副作用（Tag）- 标记需要做什么更新

```javascript
// Render 阶段流程
function renderRoot(root, lanes) {
  // 1. 准备执行
  prepareFreshStack(root, lanes);
  
  // 2. 循环处理 Fiber 节点
  do {
    try {
      workLoopConcurrent(); // 可中断的循环
    } catch (thrownValue) {
      handleError(root, thrownValue);
    }
  } while (nextUnitOfWork !== null);
  
  // 3. 完成 Render 阶段
  finishRendering();
}
```

### 3.2 beginWork 阶段

从根节点向下遍历，构建 Fiber 树：

```javascript
// beginWork: 处理当前 Fiber 节点
function beginWork(current, workInProgress, renderLanes) {
  // 根据组件类型不同处理
  switch (workInProgress.tag) {
    case HostRoot:
      return updateHostRoot(current, workInProgress);
      
    case FunctionComponent:
      return updateFunctionComponent(
        current, 
        workInProgress, 
        Component, 
        nextProps, 
        renderLanes
      );
      
    case ClassComponent:
      return updateClassComponent(
        current, 
        workInProgress, 
        Component, 
        nextProps, 
        renderLanes
      );
      
    case HostComponent:
      return updateHostComponent(current, workInProgress);
      
    // ... 其他类型
  }
}
```

### 3.3 completeWork 阶段

从叶子节点向上收集，完成构建：

```javascript
// completeWork: 自底向上处理
function completeWork(current, workInProgress, renderLanes) {
  switch (workInProgress.tag) {
    case FunctionComponent:
      // ...处理函数组件
      break;
      
    case ClassComponent:
      // ...处理类组件
      break;
      
    case HostComponent:
      // 处理原生 DOM 元素
      if (current !== null && workInProgress.stateNode !== null) {
        // 更新已有节点
        updateHostComponent(current, workInProgress);
      } else {
        // 创建新节点
        mountHostComponent(workInProgress);
      }
      break;
      
    // ... 其他类型
  }
}
```

---

## 四、Diff 算法详细过程

### 4.1 Diff 算法的三个策略

React Diff 算法基于三个假设设计：

```javascript
// 假设 1：不同类型的元素产生不同的树
// <div> → <span> → 完全替换，不比较子元素

// 假设 2：开发者可以通过 key 暗示哪些元素稳定
// <li key="a"> → <li key="a"> → 相同 key认为是同一元素

// 假设 3：只比较同层级，不跨层级比较
// 不比较不同层级的节点，减少比较次数
```

### 4.2 Diff 流程图

```
┌─────────────────────────────────────────────────────────────────┐
│                      Diff 算法流程                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  对比 oldFiber 和 newFiber                                      │
│           │                                                      │
│           ▼                                                      │
│    类型相同？                                                     │
│    ┌────┴────┐                                                  │
│    是         否                                                  │
│    │          │                                                  │
│    ▼          ▼                                                  │
│  对比 props   标记删除 oldFiber                                  │
│    │          创建 newFiber                                      │
│    │          │                                                  │
│    ▼          ▼                                                  │
│  key 相同？                                                     │
│    ┌────┴────┐                                                  │
│    是         否                                                  │
│    │          │                                                  │
│    ▼          ▼                                                  │
│  复用 oldFiber  标记删除 oldFiber                                │
│    │          创建 newFiber                                     │
│    │          │                                                  │
│    └────┬─────┘                                                  │
│         │                                                        │
│         ▼                                                        │
│   标记更新                                                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.3 对比策略详解

```javascript
// 1. 类型相同，key 相同 - 复用
// old: <li key="1">A</li>
// new: <li key="1">A</li>
// → 复用，更新 props

// 2. 类型相同，key 不同 - 替换
// old: <li key="1">A</li>
// new: <li key="2">A</li>
// → 删除旧的，创建新的

// 3. 类型不同 - 删除 + 创建
// old: <div>...</div>
// new: <span>...</span>
// → 删除 div，创建 span

// 4. 列表对比 - 使用 key
// old: [A, B, C]
// new: [A, C, B]
// → A 复用，B 移动到 C 后面
```

---

## 五、Commit 阶段详细过程

### 5.1 提交阶段的三个子阶段

Commit 阶段不可中断，分三步执行：

```javascript
function commitRoot(root) {
  // 1. 提交前阶段 - DOM 变更前
  // 异步读取 DOM 布局
  // 获取 ref
  beforeMutationEffects(root);
  
  // 2. 提交阶段 - DOM 变更
  // 插入、更新、删除节点
  // 调用生命周期
  mutationEffects(root);
  
  // 3. 提交后阶段 - DOM 变更后
  // 布局测量
  // 清理副作用
  // 调用 useEffect
  layoutEffects(root);
}
```

### 5.2 副作用执行

```javascript
// 副作用类型
const flags = {
  Placement: 1,        // 插入新节点
  Update: 2,          // 更新现有节点
  Deletion: 4,        // 删除节点
  ChildDeletion: 8,   // 删除子节点
  Ref: 16,           // 更新 ref
  UpdateDone: 32,     // 更新完成
  Snapshot: 64,      // 获取快照
  Passive: 128,       // useEffect 回调
  Hydrating: 256,     // 服务端渲染
};

// 执行插入
function commitPlacement(fiber) {
  const parent = fiber.return.stateNode;
  const before = fiber.sibling;
  parent.insertBefore(fiber.stateNode, before);
}

// 执行更新
function commitUpdate(fiber) {
  updateFiberProps(fiber.stateNode, fiber.memoizedProps);
}

// 执行删除
function commitDeletion(fiber) {
  unmountFiber(fiber);
}
```

---

## 六、调度与优先级

### 6.1 优先级机制

React 将任务分为不同优先级：

```javascript
// 优先级等级
const lanes = {
  // 最高优先级 - 同步
  SyncLane: 0b0001,
  
  // 连续事件优先级
  InputContinuousLane: 0b0010,
  
  // 默认优先级 - 常规更新
  DefaultLane: 0b0100,
  
  // 低优先级 - 后台任务
  BackgroundLane: 0b1000,
  
  // 空闲优先级
  IdleLane: 0b10000,
};

// 使用场景：
// 用户输入 - InputContinuousLane (最高)
// setState - DefaultLane (常规)
// 预加载 - BackgroundLane (低)
// 虚拟列表 - IdleLane (空闲)
```

### 6.2 调度流程

```javascript
// 1. 触发更新
function scheduleUpdateOnFiber(fiber, lane) {
  // 2. 合并更新
  const root = markUpdateLaneFromFiberToRoot(fiber, lane);
  
  // 3. 调度任务
  ensureRootIsScheduled(root, lane);
  
  // 4. 执行
  performConcurrentWorkOnRoot(root);
}
```

---

## 七、面试常考点总结

### 7.1 协调器核心要点

1. **Reconciler 职责**：对比新旧虚拟 DOM，找出差异
2. **Fiber 架构**：可中断、可恢复的遍历
3. **双缓冲**：current 和 workInProgress 两棵树
4. **Render 阶段**：协调 + 标记副作用，可中断
5. **Commit 阶段**：执行副作用，不可中断

### 7.2 Diff 算法核心要点

1. **三个策略**：同层比较、key 暗示、类型不同替换
2. **复杂度**：从 O(n³) 优化到 O(n)
3. **key 作用**：唯一且稳定标识元素

### 7.3 提交阶段核心要点

1. **三阶段**：beforeMutation → mutation → layout
2. **副作用类型**：插入、更新、删除、ref 更新
3. **不可中断**：Commit 阶段必须完成
