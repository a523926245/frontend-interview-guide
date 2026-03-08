# 异步编程

## 事件循环（Event Loop）

### 浏览器事件循环

```
┌─────────────────────────────┐
│         主线程              │
│  ┌───────────────────────┐  │
│  │   执行栈 (Stack)       │  │
│  │   执行同步代码          │  │
│  └───────────────────────┘  │
│  ┌───────────────────────┐  │
│  │   任务队列 (Queue)     │  │
│  │   宏任务: setTimeout   │  │
│  │   微任务: Promise      │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
         ↓ 事件循环
┌─────────────────────────────┐
│         渲染/其他           │
└─────────────────────────────┘
```

### 执行顺序

```javascript
console.log('1: 同步开始');

setTimeout(() => {
  console.log('2: 宏任务 setTimeout');
}, 0);

new Promise((resolve) => {
  console.log('3: 同步 Promise');
  resolve();
}).then(() => {
  console.log('4: 微任务 then');
});

console.log('5: 同步结束');

// 输出顺序: 1 → 3 → 5 → 4 → 2
```

### 微任务和宏任务

| 类型 | 例子 |
|------|------|
| 宏任务 | setTimeout、setInterval、I/O、UI渲染 |
| 微任务 | Promise.then、MutationObserver、queueMicrotask |

### Node.js 事件循环（与浏览器的区别）

```
┌─────────────────────────────────────────────────────────────────┐
│                    Node.js 事件循环阶段                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌───────────────────────────┐                                 │
│   │  timers (Timer 阶段)       │  ← setTimeout, setInterval     │
│   └───────────────┬───────────┘                                 │
│                   ▼                                             │
│   ┌───────────────────────────┐                                 │
│   │ pending callbacks         │  ← 延迟的 I/O 回调              │
│   └───────────────┬───────────┘                                 │
│                   ▼                                             │
│   ┌───────────────────────────┐                                 │
│   │ idle, prepare            │  ← 内部使用                      │
│   └───────────────┬───────────┘                                 │
│                   ▼                                             │
│   ┌───────────────────────────┐                                 │
│   │ poll (轮询阶段)           │  ← I/O 操作、读取文件、socket   │
│   └───────────────┬───────────┘                                 │
│                   ▼                                             │
│   ┌───────────────────────────┐                                 │
│   │ check (检查阶段)          │  ← setImmediate                │
│   └───────────────┬───────────┘                                 │
│                   ▼                                             │
│   ┌───────────────────────────┐                                 │
│   │ close callbacks           │  ← 关闭的回调                   │
│   └───────────────────────────┘                                 │
│                                                                  │
│   ┌───────────────────────────────────────────────────────────┐  │
│   │                      微任务队列                            │  │
│   │   process.nextTick (最高优先级)                          │  │
│   │   Promise.then 微任务                                     │  │
│   └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**浏览器 vs Node.js 对比：**

| 特性 | 浏览器 | Node.js |
|------|--------|---------|
| 渲染 | 有 (每 16.7ms) | 无 |
| 阶段划分 | 简单 | 6 个阶段 |
| 最高优先级微任务 | Promise.then | process.nextTick |

**process.nextTick vs Promise.then：**

```javascript
setTimeout(() => console.log('timeout'), 0);
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('sync');

// 输出: sync → nextTick → promise → timeout
```

**setImmediate vs setTimeout(fn, 0)：**

```javascript
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));

// Node.js 中顺序不固定，取决于系统性能
// 但在 I/O 回调中，setImmediate 一定先执行
```

**Node.js 经典面试题：**

```javascript
const fs = require('fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});

// 输出（在 readFile 回调中）：
// immediate → timeout
// 原因：I/O 回调在 poll 阶段 → check 阶段 → setImmediate 先执行
```

### 经典面试题

```javascript
// 题目1
async function async1() {
  console.log('async1 start');
  await async2();
  console.log('async1 end');
}

async function async2() {
  console.log('async2');
}

console.log('script start');
setTimeout(() => console.log('setTimeout'), 0);
async1();
new Promise((resolve) => {
  console.log('promise1');
  resolve();
}).then(() => console.log('promise2'));
console.log('script end');

// 输出:
// script start
// async1 start
// async2
// promise1
// script end
// async1 end
// promise2
// setTimeout
```

```javascript
// 题目2
setTimeout(() => console.log(1));
new Promise((resolve) => {
  resolve(2);
}).then((val) => console.log(val));
console.log(3);
// 输出: 3 → 2 → 1
```

## Promise

### Promise 状态

```
pending (进行中)
   ↓ resolve()
fulfilled (已成功)
   ↓ reject()
rejected (已失败)
```

### Promise 方法

```javascript
const p1 = Promise.resolve(1);
const p2 = Promise.reject('error');
const p3 = new Promise((resolve) => setTimeout(() => resolve(3), 100));

// then 返回新的 Promise
p1.then((val) => console.log(val)); // 1

// catch 捕获错误
p2.catch((err) => console.log(err)); // 'error'

// finally 不管成功失败都执行
p1.finally(() => console.log('finally'));

// Promise.all - 全部成功才成功
Promise.all([p1, p3]).then(([val1, val3]) => {
  console.log(val1, val3); // 1, 3
});

// Promise.race - 哪个先完成用哪个
Promise.race([
  new Promise((r) => setTimeout(() => r(1), 100)),
  new Promise((r) => setTimeout(() => r(2), 50))
]).then((val) => console.log(val)); // 2

// Promise.allSettled - 全部完成（无论成功失败）
Promise.allSettled([p1, p2]).then((results) => {
  results.forEach((r) => console.log(r.status, r.value));
});
```

### Promise 手写

```javascript
class MyPromise {
  constructor(executor) {
    this.status = 'pending';
    this.value = undefined;
    this.reason = undefined;
    this.onFulfilledCallbacks = [];
    this.onRejectedCallbacks = [];

    const resolve = (value) => {
      if (this.status === 'pending') {
        this.status = 'fulfilled';
        this.value = value;
        this.onFulfilledCallbacks.forEach((cb) => cb(this.value));
      }
    };

    const reject = (reason) => {
      if (this.status === 'pending') {
        this.status = 'rejected';
        this.reason = reason;
        this.onRejectedCallbacks.forEach((cb) => cb(this.reason));
      }
    };

    try {
      executor(resolve, reject);
    } catch (error) {
      reject(error);
    }
  }

  then(onFulfilled, onRejected) {
    const p = new MyPromise((resolve, reject) => {
      if (this.status === 'fulfilled') {
        queueMicrotask(() => {
          try {
            const result = onFulfilled(this.value);
            resolve(result);
          } catch (e) {
            reject(e);
          }
        });
      }

      if (this.status === 'rejected') {
        queueMicrotask(() => {
          try {
            const result = onRejected(this.reason);
            resolve(result);
          } catch (e) {
            reject(e);
          }
        });
      }

      if (this.status === 'pending') {
        this.onFulfilledCallbacks.push((value) => {
          queueMicrotask(() => {
            try {
              const result = onFulfilled(value);
              resolve(result);
            } catch (e) {
              reject(e);
            }
          });
        });
        this.onRejectedCallbacks.push((reason) => {
          queueMicrotask(() => {
            try {
              const result = onRejected(reason);
              resolve(result);
            } catch (e) {
              reject(e);
            }
          });
        });
      }
    });
    return p;
  }

  catch(onRejected) {
    return this.then(null, onRejected);
  }

  finally(onFinally) {
    return this.then(
      (value) => MyPromise.resolve(onFinally()).then(() => value),
      (reason) =>
        MyPromise.resolve(onFinally()).then(() => {
          throw reason;
        })
    );
  }

  static resolve(value) {
    return new MyPromise((resolve) => resolve(value));
  }

  static reject(reason) {
    return new MyPromise((_, reject) => reject(reason));
  }

  static all(promises) {
    return new MyPromise((resolve, reject) => {
      if (promises.length === 0) {
        resolve([]);
        return;
      }
      const results = [];
      let count = 0;
      promises.forEach((p, index) => {
        MyPromise.resolve(p).then(
          (value) => {
            results[index] = value;
            count++;
            if (count === promises.length) {
              resolve(results);
            }
          },
          (reason) => reject(reason)
        );
      });
    });
  }
}
```

## async/await

### 基本用法

```javascript
async function fetchData() {
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error:', error);
  }
}
```

### async/await 原理

```javascript
// async 函数本质是返回 Promise 的函数
async function fn() {
  return 1;
}
// 等价于
function fn() {
  return Promise.resolve(1);
}

// await 等待 Promise 完成
async function fn() {
  const result = await promise;
  // 相当于 promise.then(result => { ... })
}
```

### 并发执行

```javascript
// 串行（一个接一个）
async function serial() {
  const a = await fetch('/a');
  const b = await fetch('/b');
  return [a, b];
}

// 并行（同时执行）
async function parallel() {
  const [a, b] = await Promise.all([
    fetch('/a'),
    fetch('/b')
  ]);
  return [a, b];
}
```

## 面试常考点

### 1. async/await 和 Promise 的区别

```javascript
// async/await 是 Promise 的语法糖
// 优势：代码更简洁、错误处理更直观
// 劣势：不能直接使用 Promise.all 等方法
```

### 2. Promise 解决异步问题

```javascript
// 回调地狱
fetch('/api/1', (res1) => {
  fetch('/api/2', (res2) => {
    fetch('/api/3', (res3) => {
      // ...
    });
  });
});

// Promise 链式调用
fetch('/api/1')
  .then((res1) => fetch('/api/2'))
  .then((res2) => fetch('/api/3'))
  .then((res3) => console.log(res3));

// async/await 同步写法
const res1 = await fetch('/api/1');
const res2 = await fetch('/api/2');
const res3 = await fetch('/api/3');
```
