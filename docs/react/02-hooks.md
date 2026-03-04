# React Hooks

## useState

```jsx
// 基本用法
const [state, setState] = useState(initialValue);

// 对象类型
const [form, setForm] = useState({ name: '', age: '' });
setForm(prev => ({ ...prev, name: 'Tom' }));

// 函数式更新
setCount(prevCount => prevCount + 1);
```

## useEffect

```jsx
// 1. 每次渲染都执行
useEffect(() => {
  console.log('Every render');
});

// 2. 仅挂载时执行一次（componentDidMount）
useEffect(() => {
  console.log('Mount');
}, []);

// 3. 指定依赖变化时执行（componentDidUpdate）
useEffect(() => {
  console.log('Changed:', value);
}, [value]);

// 4. 清理函数（componentWillUnmount）
useEffect(() => {
  const subscription = api.subscribe();
  return () => {
    subscription.unsubscribe();
  };
}, []);
```

## useContext

```jsx
// 创建 Context
const ThemeContext = createContext('light');

// 提供者
function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Child />
    </ThemeContext.Provider>
  );
}

// 消费者
function Child() {
  const theme = useContext(ThemeContext);
  return <div>Theme: {theme}</div>;
}
```

## useReducer

```jsx
const initialState = { count: 0 };

function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    case 'decrement':
      return { count: state.count - 1 };
    default:
      return state;
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, initialState);
  
  return (
    <>
      Count: {state.count}
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
    </>
  );
}
```

## useMemo vs useCallback

### useMemo

```jsx
// 缓存计算结果
const memoizedValue = useMemo(() => {
  return computeExpensiveValue(a, b);
}, [a, b]);
```

### useCallback

```jsx
// 缓存函数引用（用于子组件的 props 优化）
const memoizedCallback = useCallback(() => {
  doSomething(a, b);
}, [a, b]);

// 传递给子组件防止不必要的重渲染
const Parent = () => {
  const [count, setCount] = useState(0);
  const handleClick = useCallback(() => {
    console.log(count);
  }, [count]);
  
  return <Child onClick={handleClick} />;
};
```

## useRef

```jsx
// 1. 获取 DOM 元素
function TextInput() {
  const inputRef = useRef(null);
  
  const focus = () => {
    inputRef.current.focus();
  };
  
  return (
    <>
      <input ref={inputRef} />
      <button onClick={focus}>Focus</button>
    </>
  );
}

// 2. 存储可变值（不触发重渲染）
function Timer() {
  const countRef = useRef(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      countRef.current++;
      console.log(countRef.current);
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  return <div>Timer</div>;
}
```

## 自定义 Hook

```javascript
// useDebounce - 防抖
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => clearTimeout(handler);
  }, [value, delay]);
  
  return debouncedValue;
}

// useLocalStorage - 本地存储
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });
  
  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };
  
  return [storedValue, setValue];
}

// useClickOutside - 点击外部
function useClickOutside(ref, callback) {
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        callback();
      }
    };
    
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [ref, callback]);
}
```

## Hooks 规则

1. **只在顶层调用** - 不要在循环、条件、嵌套函数中调用
2. **只在 React 函数中调用** - 不能在普通函数或类组件中调用

```jsx
// ❌ 错误 - 条件调用
if (condition) {
  const [state, setState] = useState(0);
}

// ✅ 正确 - 顶层调用
function MyComponent() {
  const [state, setState] = useState(0);
  // ...
}
```

## 面试常考点

### 1. Hooks 闭包问题

```jsx
// ❌ 问题：闭包陷阱
function Counter() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // 永远是 0
    }, 1000);
    return () => clearInterval(id);
  }, []); // 空依赖
  
  return <div>{count}</div>;
}

// ✅ 解决：使用函数式更新
useEffect(() => {
  const id = setInterval(() => {
    setCount(c => c + 1); // 使用最新值
  }, 1000);
  return () => clearInterval(id);
}, []);
```

### 2. useEffect vs useLayoutEffect

```jsx
// useEffect - 异步执行，渲染后执行
useEffect(() => {
  console.log('异步');
}, []);

// useLayoutEffect - 同步执行，DOM 更新前执行
useLayoutEffect(() => {
  // 同步执行，可以获取精确的 DOM 尺寸
  // 用于需要同步操作的场景
  console.log('同步');
}, []);
```
