# React Hooks 原理面试模拟

## 一、面试官可能的提问方式

> "你经常使用 React Hooks，那你能说一下 Hooks 的实现原理吗？"

> "useEffect 的第二个参数是做什么的？如果不传会怎么样？"

> "你遇到过 useEffect 闭包问题吗？怎么解决的？"

> "为什么 Hooks 要放在组件的顶层？不能放在条件判断里？"

> "useMemo 和 useCallback 分别在什么场景下使用？有什么区别？"

---

## 二、核心知识点速览

### Hooks 数据结构

```
┌─────────────────────────────────────────────────────────────────┐
│                      Hooks 链表结构                              │
└─────────────────────────────────────────────────────────────────┘

组件的 memoizedState 指向 Hook 链表：

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Hook 1      │     │  Hook 2      │     │  Hook 3      │
│  (useState)  │────▶│  (useEffect) │────▶│  (useMemo)   │
├──────────────┤     ├──────────────┤     ├──────────────┤
│ baseQueue: 0 │     │ baseQueue:   │     │ baseQueue:   │
│ queue: {...} │     │   null       │     │   [a, b]     │
│ memoized: 0  │     │ baseState:   │     │ memoized:    │
│              │     │   null       │     │   compute()   │
└──────────────┘     └──────────────┘     └──────────────┘
       │                    │                    │
       ▼                    ▼                    ▼
   useState            useEffect              useMemo
```

### useState 工作原理

```
┌─────────────────────────────────────────────────────────────────┐
│                      useState 更新流程                           │
└─────────────────────────────────────────────────────────────────┘

1. 调用 setCount(1)
       │
       ▼
2. 创建一个 Update 对象
   {
     action: 1,
     next: null
   }
       │
       ▼
3. 加入 hook.queue
   queue.pending = update
       │
       ▼
4. 调度更新（scheduleRender）
       │
       ▼
5. 重新渲染组件
       │
       ▼
6. 从 queue 中取出更新，执行 action
   setState 的值 = reducer(旧值, action)
       │
       ▼
7. 更新 fiber.memoizedState
       │
       ▼
8. 触发组件重新渲染
```

### useEffect 执行时机

```
┌─────────────────────────────────────────────────────────────────┐
│                    useEffect 执行时机对比                        │
└─────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│  useEffect                                                    │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│  组件渲染 → 微任务阶段执行 effect → 浏览器渲染                 │
│                                                                │
│  特点：                                                        │
│  - 异步执行，不阻塞渲染                                         │
│  - 每次渲染后都会执行（依赖变化）                               │
│  - cleanup 函数在下次 effect 执行前执行                        │
│                                                                │
└───────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│  useLayoutEffect                                              │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│  组件渲染 → 同步执行 effect → 浏览器渲染                       │
│                                                                │
│  特点：                                                        │
│  - 同步执行，会阻塞渲染                                        │
│  - 用于需要 DOM 操作的场景                                     │
│  - 尽量少用，影响性能                                          │
│                                                                │
└───────────────────────────────────────────────────────────────┘
```

---

## 三、经典面试题

### 题目一：Hooks 闭包问题

> "看一下这段代码，点击按钮后会发生什么？"

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      console.log('Count:', count);
    }, 1000);
    return () => clearInterval(id);
  }, []); // 空依赖

  return <div>{count}</div>;
}
```

**❌ 错误答案：**

每秒输出递增的数字

**✅ 正确答案：**

每秒输出 `Count: 0`，永远不会变成 1、2、3...

**🎯 回答要点：**

**问题分析：**

```
1. 组件首次渲染，count = 0
2. useEffect 依赖 []，只在首次执行
3. setInterval 回调函数形成闭包，捕获了 count = 0
4. 每次执行 console.log(count) 永远是 0
```

**解决方案：**

```jsx
// 方案1：使用函数式更新
useEffect(() => {
  const id = setInterval(() => {
    setCount(c => c + 1);  // 使用最新值
  }, 1000);
  return () => clearInterval(id);
}, []);

// 方案2：添加依赖
useEffect(() => {
  const id = setInterval(() => {
    console.log('Count:', count);  // 每次用最新 count
  }, 1000);
  return () => clearInterval(id);
}, [count]);  // 依赖 count

// 方案3：使用 useRef
const countRef = useRef(0);
useEffect(() => {
  countRef.current = count;  // 同步最新值
}, [count]);

useEffect(() => {
  const id = setInterval(() => {
    console.log('Count:', countRef.current);  // 使用 ref
  }, 1000);
  return () => clearInterval(id);
}, []);
```

---

### 题目二：useEffect 依赖问题

> "这个 effect 会执行几次？"

```jsx
function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('Effect:', count);
  });

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

**✅ 参考答案：**

**执行 2 次**

- 首次渲染时执行 1 次
- 点击按钮，count 变化，组件重新渲染，执行第 2 次

**🎯 回答要点：**

- 不传第二个参数 = 每次渲染都执行
- 相当于 `componentDidUpdate`
- 传空数组 `[]` = 只执行一次（类似 `componentDidMount`）
- 传 `[count]` = count 变化时执行

---

### 题目三：为什么 Hooks 不能在条件判断中？

> "为什么 useState、useEffect 要放在组件顶层？不能放在 if 语句里？"

**✅ 参考答案：**

**问题演示：**

```jsx
function App() {
  const [count, setCount] = useState(0);
  
  if (count > 5) {
    const [name, setName] = useState('Tom');  // ❌ 错误！
  }
  
  // 第一次渲染：count = 0，不执行 useState
  // 第二次渲染：count = 6，执行 useState
  // Hooks 调用顺序完全乱套！
}
```

**原理分析：**

```
React 依靠 Hooks 的调用顺序来关联 state：

  首次渲染：                第二次渲染（count=6）：
  useState(0)   → count=0    if 判断跳过
  useState('')  → name=''    useState('')   → name='Tom'
       ↑                      ↑
    Hook #1                 Hook #1 (应该是 count！)
    
  调用顺序改变 = state 错乱！
```

**正确做法：**

```jsx
function App() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');  // ✅ 放在顶层
  
  if (count > 5) {
    // 可以在里面使用，但不能在里面定义
    setName('Tom');
  }
  
  return <div>{name}</div>;
}
```

---

### 题目四：useMemo vs useCallback

> "useMemo 和 useCallback 有什么区别？分别在什么场景使用？"

**✅ 参考答案：**

**区别对比：**

```jsx
const memoizedValue = useMemo(() => {
  return compute(a, b);  // 返回一个值
}, [a, b]);

const memoizedCallback = useCallback(() => {
  doSomething(a, b);    // 返回一个函数
}, [a, b]);

// useCallback(fn, [a, b]) 等价于 useMemo(() => fn, [a, b])
```

**使用场景：**

```jsx
// useMemo：缓存计算结果
function ExpensiveComponent({ data }) {
  // 只有 data 变化时才重新计算
  const processed = useMemo(() => {
    return data.filter(x => x > 10).sort().map(x => x * 2);
  }, [data]);
  
  return <List items={processed} />;
}

// useCallback：防止子组件不必要的重渲染
function Parent() {
  const [count, setCount] = useState(0);
  
  // 每次渲染都会创建新函数，导致 Child 重渲染
  const handleClick = () => console.log(count);
  
  // 使用 useCallback，count 变化时才创建新函数
  const handleClick = useCallback(() => console.log(count), [count]);
  
  return <Child onClick={handleClick} />;
}

function Child({ onClick }) {
  // 只有 props 变化才重渲染
  return <button onClick={onClick}>Click</button>;
}
```

**🎯 回答要点：**

| Hook | 作用 | 场景 |
|------|------|------|
| useMemo | 缓存计算结果 |  expensive calculation |
| useCallback | 缓存函数引用 | 传递给子组件的回调 |

---

### 题目五：自定义 Hook

> "你能手写一个 useDebounce Hook 吗？"

**✅ 参考答案：**

```javascript
// 防抖 Hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // cleanup：value 或 delay 变化时，清除之前的定时器
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// 使用
function SearchInput() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  
  // debouncedQuery 变化时才搜索
  useEffect(() => {
    if (debouncedQuery) {
      search(debouncedQuery);
    }
  }, [debouncedQuery]);
  
  return <input value={query} onChange={e => setQuery(e.target.value)} />;
}
```

**原理：**

```
输入 'a'         → 定时器 300ms
输入 'ab'        → 清除旧定时器，重新 300ms
输入 'abc'       → 清除旧定时器，重新 300ms
停止输入 300ms后 → debouncedValue 更新为 'abc'
```

---

### 题目六：useRef 深入

> "useRef 和 useState 有什么区别？useRef 的主要用途是什么？"

**✅ 参考答案：**

**区别：**

| 特性 | useState | useRef |
|------|----------|--------|
| 变化触发 | 重渲染 | 不重渲染 |
| 初始值 | 初始渲染一次 | 每次渲染都用初始值 |
| 异步 | 支持 | 不支持（同步） |

**useRef 主要用途：**

```jsx
// 1. 获取 DOM 元素
function TextInput() {
  const inputRef = useRef(null);
  
  return (
    <input ref={inputRef} />
    <button onClick={() => inputRef.current.focus()}>Focus</button>
  );
}

// 2. 存储不需要触发渲染的可变值
function Timer() {
  const countRef = useRef(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      countRef.current += 1;
      // 不触发重渲染，所以不会有性能问题
    }, 1000);
    return () => clearInterval(id);
  }, []);
  
  return <div>Timer</div>;
}

// 3. 保存上一个 props 或 state
function Component({ value }) {
  const prevValue = useRef();
  
  useEffect(() => {
    console.log('Previous:', prevValue.current);
    prevValue.current = value;
  }, [value]);
  
  return <div>{value}</div>;
}
```

---

## 四、面试官追问预测

### Q1: React Hooks 的渲染优化

> "什么情况下 useMemo 和 useCallback 是必要的？"

**✅ 参考答案：**

**必要场景：**

1. **子组件接收函数 props**

```jsx
function Parent() {
  const handleClick = () => console.log('click');
  // 必须用 useCallback，否则 Child 每次都重渲染
  const handleClick = useCallback(() => console.log('click'), []);
  
  return <Child onClick={handleClick} />;
}
```

2. **复杂计算**

```jsx
function Component({ items }) {
  // items 是一个大数组，每次渲染都重新计算会很慢
  const sorted = useMemo(() => {
    return items.sort((a, b) => b.score - a.score);
  }, [items]);
}
```

**不必要的场景：**

```jsx
function Component({ a, b }) {
  // 基本类型，简单计算，不需要 useMemo
  const sum = a + b;
  
  // 简单函数，不需要 useCallback
  const handleClick = () => console.log('click');
}
```

---

### Q2: useEffect 和 useLayoutEffect 区别

> "useEffect 和 useLayoutEffect 有什么区别？"

**✅ 参考答案：**

**执行时机：**

```
组件渲染 → useLayoutEffect (同步) → DOM 更新 → 浏览器绘制
组件渲染 → useEffect (异步) → 浏览器绘制
```

**使用场景：**

```jsx
function Tooltip() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  // ✅ 用 useLayoutEffect：需要读取 DOM 尺寸来定位
  useLayoutEffect(() => {
    const rect = element.getBoundingClientRect();
    setPosition({ x: rect.left, y: rect.top });
  }, []);
  
  // ❌ 不要用 useEffect：会导致闪烁
  
  return <div style={{ position }} />;
}
```

**原则：**

- 优先使用 useEffect
- 只有当 useEffect 会导致闪烁/视觉问题时才用 useLayoutEffect

---

### Q3: Hooks 原理深入

> "你能简单说一下 Hooks 的实现原理吗？"

**✅ 参考答案：**

**核心原理：**

1. **链表存储**：每个组件维护一个 Hooks 链表，通过 `fiber.memoizedState` 访问

2. **Hooks 调用顺序**：React 通过调用顺序来关联 Hook 和 State

```javascript
// React 内部简化逻辑
let currentComponent = null;
let currentHook = null;

function useState(initialValue) {
  const hook = getOrCreateHook(currentComponent);
  hook.memoizedState = hook.memoizedState || initialValue;
  
  const setState = (newValue) => {
    hook.memoizedState = newValue;
    scheduleRender();
  };
  
  currentHook = hook.next;
  return [hook.memoizedState, setState];
}
```

3. **双 fiber 树**：类似 Fiber 架构，Hooks 也在 current 和 workInProgress 两棵树间切换

---

## 五、回答技巧总结

### 核心得分点

1. ✅ 能解释 Hooks 闭包问题及解决方案
2. ✅ 能说明 useEffect 的依赖机制
3. ✅ 能解释为什么 Hooks 不能在条件判断中
4. ✅ 能区分 useMemo 和 useCallback
5. ✅ 能手写常见自定义 Hook

### 常见扣分点

1. ❌ 说不清 useEffect 和 useLayoutEffect 的区别
2. ❌ 不知道闭包问题的根本原因
3. ❌ 滥用 useMemo/useCallback
4. ❌ 说不清 Hooks 的实现原理

---

## 六、自检清单

- [ ] 能解释 Hooks 闭包问题及三种解决方案
- [ ] 能说明 useEffect 依赖数组的作用
- [ ] 能解释为什么 Hooks 要放在顶层
- [ ] 能区分 useMemo 和 useCallback
- [ ] 能手写 useDebounce、useLocalStorage 等自定义 Hook
- [ ] 能说明 useEffect 和 useLayoutEffect 的区别
- [ ] 能简单解释 Hooks 的实现原理
