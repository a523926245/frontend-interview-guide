# 事件循环面试模拟

## 一、面试官可能的提问方式

> "你好，我们先来聊一下 JavaScript 的事件循环机制吧。你能说说浏览器环境下事件循环的执行流程吗？"

> "我看到简历里你提到了解异步编程，那你能手写一个例子，分析一下这段代码的执行顺序吗？"

> "你刚才提到了微任务和宏任务，那你知道为什么 Promise.then 会比 setTimeout 先执行吗？"

> "你了解 Node.js 的事件循环吗？它和浏览器有什么区别？"

---

## 二、核心知识点速览

### 浏览器事件循环流程图

```
┌─────────────────────────────────────────────────────────────────┐
│                        主线程 (Main Thread)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                    执行栈 (Call Stack)                   │   │
│   │  ┌─────────────────────────────────────────────────┐   │   │
│   │  │  1. 执行同步代码                                  │   │   │
│   │  │  2. 遇到异步任务 → 交给 Web APIs                 │   │   │
│   │  │  3. 异步完成后 → 推入对应队列                     │   │   │
│   │  └─────────────────────────────────────────────────┘   │   │
│   └─────────────────────────────────────────────────────────┘   │
│                            ↓                                      │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                    任务队列 (Task Queue)                 │   │
│   │                                                          │   │
│   │   ┌──────────────────┐    ┌──────────────────┐          │   │
│   │   │   宏任务队列      │    │   微任务队列      │          │   │
│   │   │   (Macrotask)   │    │   (Microtask)   │          │   │
│   │   │                  │    │                  │          │   │
│   │   │ • setTimeout    │    │ • Promise.then  │          │   │
│   │   │ • setInterval   │    │ • MutationOb    │          │   │
│   │   │ • UI rendering  │    │ • queueMicro    │          │   │
│   │   │ • I/O 操作      │    │ • async/await   │          │   │
│   │   │ • setImmediate │    │                  │          │   │
│   │   └──────────────────┘    └──────────────────┘          │   │
│   └─────────────────────────────────────────────────────────┘   │
│                            ↓                                      │
│              ┌───────────────────────────────┐                  │
│              │        事件循环 (Event Loop)    │                  │
│              │  每轮循环只取一个宏任务          │                  │
│              │  微任务队列全部清空              │                  │
│              └───────────────────────────────┘                  │
│                            ↓                                      │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                    渲染更新 (Render)                      │   │
│   │         每 16.7ms (60fps) 尝试渲染，可选                  │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 事件循环执行顺序

```
┌────────────────────────┐
│  1. 执行同步代码        │  ← 从这里开始
│  2. 执行微任务队列      │  ← 清空所有微任务
│     (全部完成)          │
│  3. 尝试渲染           │  ← 可选，浏览器决定
│  4. 取一个宏任务执行    │  ← 只取一个！
│  5. 回到步骤 2         │
└────────────────────────┘
```

---

## 三、经典面试题

### 题目一：基础执行顺序

```javascript
console.log('1');

setTimeout(() => {
  console.log('2');
}, 0);

Promise.resolve().then(() => {
  console.log('3');
});

console.log('4');

// 面试官追问：输出顺序是什么？为什么？
```

**✅ 参考答案：**

输出顺序：`1 → 4 → 3 → 2`

**详细分析：**

| 步骤 | 操作 | 输出 | 说明 |
|------|------|------|------|
| 1 | 执行 `console.log('1')` | 1 | 同步代码，直接执行 |
| 2 | 遇到 `setTimeout` | - | 交给 Web APIs，0ms 后推入宏任务队列 |
| 3 | 遇到 `Promise.then` | - | 推入微任务队列 |
| 4 | 执行 `console.log('4')` | 4 | 同步代码，直接执行 |
| 5 | 清空微任务队列 | 3 | 执行 Promise.then，输出 3 |
| 6 | 执行宏任务 | 2 | 从宏任务队列取出 setTimeout，执行输出 2 |

**🎯 回答要点：**
- 强调同步代码先执行
- 微任务队列在当前宏任务结束后清空
- setTimeout 虽然延迟 0ms，但也是异步宏任务

---

### 题目二：async/await 执行顺序

```javascript
async function async1() {
  console.log('async1 start');
  await async2();
  console.log('async1 end');
}

async function async2() {
  console.log('async2');
}

console.log('script start');

setTimeout(() => {
  console.log('setTimeout');
}, 0);

async1();

new Promise((resolve) => {
  console.log('promise1');
  resolve();
}).then(() => {
  console.log('promise2');
});

console.log('script end');
```

**✅ 参考答案：**

```
script start
async1 start
async2
promise1
script end
async1 end
promise2
setTimeout
```

**详细分析：**

```
1. console.log('script start')           → 输出 script start

2. async1() 调用
   ├── console.log('async1 start')       → 输出 async1 start
   └── await async2()
       ├── 执行 async2()
       │   └── console.log('async2')     → 输出 async2
       ├── await 后面的代码相当于 Promise.then
       │   → 推入微任务队列
       └── 继续执行后面的同步代码

3. Promise 执行器
   └── console.log('promise1')           → 输出 promise1
       resolve() 推入微任务

4. console.log('script end')             → 输出 script end

5. 清空微任务队列（按加入顺序）
   ├── async1 end (await 的后续)          → 输出 async1 end
   └── promise2 (Promise.then)            → 输出 promise2

6. 执行宏任务 setTimeout
   └── console.log('setTimeout')         → 输出 setTimeout
```

**🎯 回答要点：**
- `await` 后面的代码相当于 `Promise.then`，是微任务
- async 函数本身是立即执行的，只有 await 部分是微任务
- 重点解释 `await async2()` 的执行流程

---

### 题目三：综合题

```javascript
setTimeout(() => console.log('1'), 0);

new Promise((resolve) => {
  console.log('2');
  resolve();
}).then(() => console.log('3'));

async function foo() {
  console.log('4');
  await bar();
  console.log('5');
}

async function bar() {
  console.log('6');
}

foo();

console.log('7');
```

**✅ 参考答案：**

```
2 → 4 → 6 → 7 → 3 → 5 → 1
```

**🎯 回答要点：**

| 执行时机 | 输出 | 说明 |
|----------|------|------|
| 同步执行 | 2, 4, 6, 7 | async 函数调用时，await 之前的代码同步执行 |
| 微任务队列 | 3, 5 | Promise.then 和 await 后续 |
| 宏任务队列 | 1 | setTimeout |

---

### 题目四：setTimeout 对比 setImmediate

```javascript
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
```

**❓ 面试官追问：在 Node.js 环境下，这个代码的执行顺序是固定的吗？**

**✅ 参考答案：**

在 Node.js 中执行顺序不固定，****，可能 `timeout → immediate` 或 `immediate → timeout`。

**原因分析：**

```
setTimeout(0) 的Timer阶段
setImmediate 的Check阶段

在 Node.js 事件循环中：
- Timer 阶段：执行 setTimeout 和 setInterval
- Check 阶段：执行 setImmediate

Timer 阶段可能在 Check 阶段之前或之后执行完成，
取决于系统当时的性能状况。
```

**🎯 回答要点：**
- 浏览器环境下：setTimeout 先执行
- Node.js 环境下：两者顺序不固定
- 解释 Node.js 事件循环的阶段划分

---

### 题目五：process.nextTick

```javascript
setTimeout(() => console.log('timeout'), 0);
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));

console.log('sync');
```

**✅ 参考答案：**

```
sync → nextTick → promise → timeout
```

**🎯 回答要点：**

| 优先级 | API | 说明 |
|--------|-----|------|
| 最高 | process.nextTick | 独立于事件循环，当前操作完成后立即执行 |
| 次高 | Promise.then | 微任务，在事件循环的微任务阶段执行 |
| 最低 | setTimeout | 宏任务，在事件循环的 Timer 阶段执行 |

**深入解释：**

`process.nextTick()` 不是事件循环的一部分，但它会在当前操作完成后、事件循环继续之前执行。这使得它比微任务有更高的优先级。

```javascript
// nextTick 队列会在每个阶段之间清空
// 甚至比 Promise 微任务更早执行
```

---

### 题目六：requestAnimationFrame

```javascript
console.log('1');

requestAnimationFrame(() => {
  console.log('2');
});

setTimeout(() => console.log('3'), 0);

Promise.resolve().then(() => {
  console.log('4');
  requestAnimationFrame(() => {
    console.log('5');
  });
});

console.log('6');
```

**✅ 参考答案：**

```
1 → 6 → 4 → 3 → 2 → 5
```

**🎯 回答要点：**

执行顺序分析：

```
1. 同步代码：1, 6
2. 微任务：4 (Promise.then)
3. 宏任务：3 (setTimeout)
4. 渲染前：2 (requestAnimationFrame)
5. 下一轮微任务：5 (在 4 的执行中注册的 rAF)
```

**重要概念：**
- `requestAnimationFrame` 在渲染前执行
- `requestAnimationFrame` 的回调中注册的新的 rAF 会在下一帧执行

---

## 四、Node.js 事件循环（进阶）

### Node.js 事件循环阶段

```
   ┌───────────────────────────┐
   │   ┌─ Timers (Timer 阶段)   │  ← setTimeout, setInterval
   │   └─────────────┬─────────┘
   │   ┌─────────────▼─────────┐
   │   │ Pending callbacks    │  ← 延迟的 I/O 回调
   │   └─────────────┬─────────┘
   │   ┌─────────────▼─────────┐
   │   │  Idle, prepare       │  ← 内部使用
   │   └─────────────┬─────────┘
   │   ┌─────────────▼─────────┐
   │   │     Poll (轮询阶段)    │  ← I/O 操作、读取文件、socket 等
   │   └─────────────┬─────────┘
   │   ┌─────────────▼─────────┐
   │   │    Check (检查阶段)    │  ← setImmediate
   │   └─────────────┬─────────┘
   │   ┌─────────────▼─────────┐
   │   │  Close callbacks      │  ← 关闭的回调 (socket.on('close'))
   └───┴───────────────────────┘
            ↓ 微任务队列
       ┌────────────┐
       │ nextTick   │  ← process.nextTick (最高优先级)
       │ Promise    │  ← Promise 微任务
       └────────────┘
```

### 浏览器 vs Node.js 对比

| 特性 | 浏览器 | Node.js |
|------|--------|---------|
| 微任务 | Promise.then, queueMicrotask | Promise.then, process.nextTick |
| 宏任务 | setTimeout, setInterval, I/O | setTimeout, setInterval, I/O, setImmediate |
| 渲染 | 有 (每 16.7ms) | 无 |
| 阶段划分 | 简单 | 6 个阶段 |

### 经典面试题：Node.js 顺序

```javascript
const fs = require('fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
```

**✅ 参考答案：**

```
immediate → timeout
```

**🎯 回答要点：**

因为 `fs.readFile` 的回调在 **Poll 阶段**执行，执行完后会进入 **Check 阶段**，而 Check 阶段会先执行 setImmediate，然后再执行 Timer 阶段的 setTimeout。

---

## 五、面试官追问预测

### Q1: 为什么微任务要先于宏任务执行？

> "你提到了微任务队列会在宏任务之前执行，那你知道为什么设计成这样的吗？"

**✅ 参考答案：**

设计原因：
1. **效率更高**：微任务通常是当前任务的副产物（如 Promise 回调），在当前任务后立即处理可以避免不必要的等待
2. **优先级更高**：异步操作的结果应该尽快处理，提高响应性
3. **减少闪烁**：UI 更新相关的微任务可以尽快执行，提供更流畅的用户体验

---

### Q2: setTimeout(fn, 0) 是立即执行吗？

> "setTimeout(fn, 0) 会立即执行吗？"

**✅ 参考答案：**

不会立即执行。

实际执行时机：
- 浏览器：最短 4ms（HTML5 标准），超过 0 会按实际延迟执行
- Node.js：进入 Timer 阶段后执行

```javascript
setTimeout(() => console.log('1'), 0);
// 实际上不是立即执行，而是：
// 1. 加入 Timer 队列
// 2. 等待主线程空闲
// 3. 至少等待 4ms
// 4. 执行
```

---

### Q3: 如何实现一个满足 Promise A+ 规范的 Promise？

> "你提到了 Promise 的实现原理，那你能简单说一下 Promise A+ 规范的核心要点吗？"

**✅ 参考答案：**

Promise A+ 规范核心要点：

1. **三种状态**：pending, fulfilled, rejected
2. **状态不可变**：一旦状态改变，不能再迁移到其他状态
3. **then 方法**：返回新的 Promise，支持链式调用
4. **值穿透**：如果 then 的回调返回的值是一个 Promise，会自动展开
5. **错误处理**：支持 catch 方法捕获错误

```javascript
// 简化版实现
class Promise {
  constructor(executor) {
    this.state = 'pending';
    this.value = undefined;
    this.onFulfilledCallbacks = [];
    this.onRejectedCallbacks = [];

    const resolve = (value) => {
      if (this.state === 'pending') {
        this.state = 'fulfilled';
        this.value = value;
        this.onFulfilledCallbacks.forEach(cb => cb(this.value));
      }
    };
    
    executor(resolve, (reason) => {
      if (this.state === 'pending') {
        this.state = 'rejected';
        this.reason = reason;
        this.onRejectedCallbacks.forEach(cb => cb(this.reason));
      }
    });
  }

  then(onFulfilled, onRejected) {
    return new Promise((resolve, reject) => {
      const handle = (fn, value) => {
        try {
          const result = fn(value);
          resolve(result);
        } catch (e) {
          reject(e);
        }
      };

      if (this.state === 'fulfilled') {
        handle(onFulfilled, this.value);
      } else if (this.state === 'rejected') {
        handle(onRejected, this.reason);
      } else {
        this.onFulfilledCallbacks.push(() => handle(onFulfilled, this.value));
        this.onRejectedCallbacks.push(() => handle(onRejected, this.reason));
      }
    });
  }
}
```

---

## 六、回答技巧总结

### STAR 法则回答

```
S - Situation: 描述场景
  "在浏览器中，JavaScript 是单线程执行的..."

T - Task: 说明任务
  "需要处理异步操作，确保执行顺序..."

A - Action: 你的做法
  "我通过理解事件循环的机制，
   区分微任务和宏任务..."

R - Result: 最终结果
  "能够准确预测异步代码的执行顺序，
   解决实际问题"
```

### 关键得分点

1. ✅ 能画出完整的事件循环流程图
2. ✅ 能准确说出微任务和宏任务的区别
3. ✅ 能解释 async/await 的本质
4. ✅ 能对比浏览器和 Node.js 的差异
5. ✅ 能回答追问的原理性问题

### 常见扣分点

1. ❌ 说"setTimeout 是异步的，所以后执行"（太浅）
2. ❌ 分不清微任务和宏任务
3. ❌ 不知道 async/await 底层原理
4. ❌ 不了解 Node.js 事件循环阶段

---

## 七、自检清单

- [ ] 能画出浏览器事件循环流程图
- [ ] 能说出微任务和宏任务的区别
- [ ] 能准确分析 async/await 执行顺序
- [ ] 能对比浏览器和 Node.js 事件循环
- [ ] 能回答 setTimeout(fn, 0) 是否立即执行
- [ ] 能解释为什么需要区分微任务和宏任务
