# React 基础

## JSX

### JSX 是什么

JSX 是 JavaScript 的语法扩展，允许在 JavaScript 中编写类似 HTML 的代码。

```jsx
// JSX 语法
const element = <h1>Hello, World!</h1>;

// 嵌入变量
const name = 'Tom';
const element = <h1>Hello, {name}!</h1>;

// 嵌入表达式
const element = <h1>2 + 2 = {2 + 2}</h1>;

// 条件渲染
const element = <h1>{isLoggedIn ? 'Welcome' : 'Please login'}</h1>;

// 列表渲染
const items = ['Apple', 'Banana', 'Orange'];
const list = (
  <ul>
    {items.map(item => <li key={item}>{item}</li>)}
  </ul>
);
```

## 组件

### 函数组件

```jsx
function Welcome(props) {
  return <h1>Hello, {props.name}</h1>;
}

// 使用
<Welcome name="Tom" />
```

### 类组件

```jsx
class Welcome extends React.Component {
  render() {
    return <h1>Hello, {this.props.name}</h1>;
  }
}
```

## Props 和 State

### Props

Props 是只读的，用于父组件向子组件传递数据。

```jsx
// 父组件
function Parent() {
  return <Child name="Tom" age={20} />;
}

// 子组件
function Child(props) {
  return (
    <div>
      <p>Name: {props.name}</p>
      <p>Age: {props.age}</p>
    </div>
  );
}
```

### State

State 是组件内部的状态，可以修改。

```jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
```

## 生命周期

### React 16+

| 阶段 | 方法 | 说明 |
|------|------|------|
| 挂载 | constructor | 初始化 |
| 挂载 | render | 渲染 |
| 挂载 | componentDidMount | 挂载完成 |
| 更新 | render | 重新渲染 |
| 更新 | componentDidUpdate | 更新完成 |
| 卸载 | componentWillUnmount | 即将卸载 |

### Hooks 生命周期模拟

```jsx
import { useEffect } from 'react';

function MyComponent() {
  // componentDidMount - 空依赖数组
  useEffect(() => {
    console.log('Mounted');
  }, []);
  
  // componentDidUpdate - 指定依赖
  useEffect(() => {
    console.log('Updated');
  }, [someValue]);
  
  // componentWillUnmount - 返回清理函数
  useEffect(() => {
    return () => {
      console.log('Cleanup');
    };
  }, []);
  
  return <div>Content</div>;
}
```

## 事件处理

```jsx
function EventHandler() {
  // 绑定 this
  function handleClick(e) {
    e.preventDefault();
    console.log('Clicked');
  }
  
  return (
    <button onClick={handleClick}>Click</button>
  );
}

// 传递参数
function EventHandler() {
  const handleClick = (id, e) => {
    console.log('ID:', id);
  };
  
  return (
    <button onClick={(e) => handleClick(1, e)}>Click</button>
  );
}
```

## 面试常考点

### 1. React vs Vue

| 特性 | React | Vue |
|------|-------|-----|
| 核心 | 虚拟DOM | 响应式系统 |
| 数据流 | 单向 | 双向（v-model） |
| 组件写法 | JSX | Template + Script |
| 状态管理 | Redux/Mobx | Vuex/Pinia |

### 2. setState 是异步还是同步

```jsx
// 1. 在合成事件和生命周期中是异步的
function handleClick() {
  console.log(count); // 0
  setCount(count + 1);
  console.log(count); // 0（异步）
}

// 2. 在 setTimeout 和原生事件中是同步的
useEffect(() => {
  setTimeout(() => {
    setCount(count + 1);
    console.log(count); // 立即更新后的值
  }, 0);
});

// 3. 使用回调函数获取最新值
setCount(prevCount => prevCount + 1);
```

### 3. React 16 架构

- **Reconciler**: 负责对比新旧虚拟DOM，找出差异
- **Renderer**: 负责将差异渲染到真实DOM
- **Scheduler**: 负责调度任务优先级
