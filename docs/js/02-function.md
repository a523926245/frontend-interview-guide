# 函数与作用域

## 作用域

### 全局作用域

```javascript
var globalVar = '全局变量';

function test() {
  console.log(globalVar); // 可以访问全局变量
}
```

### 函数作用域

```javascript
function test() {
  var functionVar = '函数内变量';
  console.log(functionVar); // 可访问
}
console.log(functionVar); // ❌ ReferenceError

// var 没有块级作用域
if (true) {
  var blockVar = '块级变量';
}
console.log(blockVar); // '块级变量' - var 不受块级作用域限制
```

### 块级作用域（let/const）

```javascript
if (true) {
  let blockVar = '块级变量';
  const constVar = '常量';
}
console.log(blockVar); // ❌ ReferenceError

// const 必须初始化
const PI = 3.14;
// PI = 3.15; // ❌ TypeError
```

## 闭包

### 什么是闭包

**闭包 = 函数 + 访问外层作用域的变量**

```javascript
function outer() {
  const outerVar = '外层变量';
  
  function inner() {
    console.log(outerVar); // 闭包访问外层变量
  }
  
  return inner;
}

const fn = outer();
fn(); // '外层变量' - 即使 outer 已执行完毕
```

### 闭包的应用场景

#### 1. 数据私有化

```javascript
function createCounter() {
  let count = 0;
  
  return {
    increment() {
      return ++count;
    },
    decrement() {
      return --count;
    },
    getCount() {
      return count;
    }
  };
}

const counter = createCounter();
counter.increment(); // 1
counter.increment(); // 2
counter.getCount(); // 2
```

#### 2. 函数柯里化

```javascript
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function(...args2) {
      return curried.apply(this, args.concat(args2));
    };
  };
}

function add(a, b, c) {
  return a + b + c;
}

const curriedAdd = curry(add);
curriedAdd(1)(2)(3); // 6
curriedAdd(1, 2)(3); // 6
```

#### 3. 节流/防抖

```javascript
// 防抖 - 等待停止后执行
function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// 节流 - 固定间隔执行
function throttle(fn, interval) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= interval) {
      lastTime = now;
      fn.apply(this, args);
    }
  };
}
```

## this 指向

### this 的四种绑定规则

#### 1. 默认绑定（独立调用）

```javascript
function test() {
  console.log(this);
}
test(); // window（非严格模式）或 undefined（严格模式）
```

#### 2. 隐式绑定（对象方法调用）

```javascript
const obj = {
  name: 'obj',
  fn() {
    console.log(this.name);
  }
};
obj.fn(); // 'obj' - this 指向 obj
```

#### 3. 显式绑定（call/apply/bind）

```javascript
function fn() {
  console.log(this.name);
}

const obj = { name: 'obj' };
fn.call(obj);     // 'obj'
fn.apply(obj);    // 'obj'
fn.bind(obj)();   // 'obj'
```

#### 4. new 绑定

```javascript
function Person(name) {
  this.name = name;
}
const p = new Person('Tom');
p.name; // 'Tom'
```

### 箭头函数 this

```javascript
const obj = {
  name: 'obj',
  fn() {
    // 箭头函数不绑定 this，继承外层作用域的 this
    const arrowFn = () => {
      console.log(this.name);
    };
    arrowFn(); // 'obj'
    
    // 普通函数
    const normalFn = function() {
      console.log(this.name); // undefined
    };
    normalFn();
  }
};
```

## 面试常考点

### 1. 变量提升

```javascript
console.log(a); // undefined（提升声明，未提升赋值）
var a = 1;

// 等价于
var a;
console.log(a);
a = 1;

// let/const 不提升（暂时性死区）
console.log(b); // ❌ ReferenceError
let b = 2;
```

### 2. 执行上下文

```javascript
// 创建阶段
// 1. 创建作用域链
// 2. 创建变量对象
// 3. 确定 this 指向

// 执行阶段
// 1. 变量赋值
// 2. 执行代码
```

### 3. 经典面试题

```javascript
// 题目1：循环闭包
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// 输出: 3, 3, 3（var 没有块级作用域）

// 解决方案
for (var i = 0; i < 3; i++) {
  ((j) => setTimeout(() => console.log(j), 100))(i);
}
// 输出: 0, 1, 2

// 使用 let
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// 输出: 0, 1, 2
```

```javascript
// 题目2：this 指向
const obj = {
  name: 'obj',
  fn: () => {
    console.log(this.name);
  }
};
obj.fn(); // undefined（箭头函数不绑定 this）
```
