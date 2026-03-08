# JavaScript 执行上下文与调用栈深入原理

## 一、执行上下文的本质

### 1.1 什么是执行上下文

执行上下文（Execution Context）是 JavaScript 引擎管理代码执行的一种机制，它是代码运行时环境的抽象表示。每当 JavaScript 代码开始执行，都会创建一个执行上下文。

```
执行上下文 = 代码运行时的完整环境
           = 变量环境 + 词法环境 + this 绑定
```

### 1.2 执行上下文的组成

```javascript
ExecutionContext = {
  // 词法环境：存储 let/const 声明的变量
  LexicalEnvironment: {
    EnvironmentRecord: {
      // 函数环境记录
      // 模块环境记录
      // 对象环境记录
    },
    // 外部引用（指向父作用域）
    outer: <lexical environment reference>
  },
  
  // 变量环境：存储 var 声明的变量
  VariableEnvironment: {
    EnvironmentRecord: {...},
    outer: <lexical environment reference>
  },
  
  // this 绑定
  ThisBinding: <this value>
}
```

### 1.3 执行上下文的类型

JavaScript 中有三种执行上下文：

```javascript
// 1. 全局执行上下文
// - 最外层的执行上下文
// - 在浏览器中指向 window 对象
// - 在 Node.js 中指向 module.exports
console.log(this); // window (浏览器环境)

// 2. 函数执行上下文
// - 每次函数调用时创建
// - 相互独立，互不影响
function foo() {
  console.log(this); // 独立的函数上下文
}
function bar() {
  console.log(this); // 另一个独立的函数上下文
}

// 3. Eval 执行上下文（不推荐使用）
// - eval() 函数内部的代码
eval("console.log('eval context')");
```

---

## 二、执行上下文的创建过程

### 2.1 创建阶段的详细步骤

当函数被调用但尚未执行时，JavaScript 引擎会经历以下创建阶段：

```javascript
functionExecutionContext = {
  // 步骤 1: 确定 this 绑定
  ThisBinding: determineThis(),
  
  // 步骤 2: 创建词法环境
  LexicalEnvironment: {
    EnvironmentRecord: {
      // 2.1 声明函数声明
      // function foo() {} → foo: <function>
      
      // 2.2 声明 let/const 变量
      // let a = 1 → a: <uninitialized> (暂死区)
      // const b = 2 → b: <uninitialized> (暂死区)
      
      // 2.3 不处理 var 声明
    },
    outer: <parent environment>
  },
  
  // 步骤 3: 创建变量环境
  VariableEnvironment: {
    EnvironmentRecord: {
      // 只处理 var 声明
      // var c = 3 → c: undefined (提升)
    },
    outer: <parent environment>
  }
}
```

### 2.2 具体示例解析

```javascript
// 代码示例
let a = 1;
const b = 2;
var c = 3;

function foo(d) {
  let e = 4;
  const f = 5;
  var g = 6;
  
  function bar() {
    console.log(a, b, c, d, e, f, g);
  }
  bar();
}

foo(10);

// 执行上下文创建过程：

// 全局上下文创建：
GlobalContext = {
  LexicalEnvironment: {
    EnvironmentRecord: {
      a: <uninitialized>,  // let 声明，初始化为 uninitialized
      b: <uninitialized>     // const 声明，初始化为 uninitialized
    },
    outer: null
  },
  VariableEnvironment: {
    EnvironmentRecord: {
      c: undefined          // var 声明，提升为 undefined
    },
    outer: null
  },
  ThisBinding: window
}

// foo 函数上下文创建：
fooContext = {
  LexicalEnvironment: {
    EnvironmentRecord: {
      d: 10,              // 参数
      e: <uninitialized>,  // let 声明
      f: <uninitialized>   // const 声明
    },
    outer: GlobalContext
  },
  VariableEnvironment: {
    EnvironmentRecord: {
      g: undefined         // var 声明
    },
    outer: GlobalContext
  },
  ThisBinding: window
}

// bar 函数上下文创建：
barContext = {
  LexicalEnvironment: {
    EnvironmentRecord: {},
    outer: fooContext      // 指向父作用域
  },
  VariableEnvironment: {
    EnvironmentRecord: {},
    outer: fooContext
  },
  ThisBinding: window
}
```

---

## 三、执行上下文栈（调用栈）

### 3.1 调用栈的工作原理

调用栈是一个后进先出（LIFO）的栈结构，用于存储代码执行过程中的所有执行上下文。

```javascript
// 调用栈示例
function A() {
  console.log('A 开始');
  B();
  console.log('A 结束');
}

function B() {
  console.log('B 开始');
  C();
  console.log('B 结束');
}

function C() {
  console.log('C 执行');
}

A();

// 调用栈变化过程：
// 1. [] - 程序开始
// 2. [GlobalContext] - 进入全局上下文
// 3. [GlobalContext, A] - 调用 A
// 4. [GlobalContext, A, B] - 调用 B
// 5. [GlobalContext, A, B, C] - 调用 C
// 6. [GlobalContext, A, B] - C 执行完毕出栈
// 7. [GlobalContext, A] - B 执行完毕出栈
// 8. [GlobalContext] - A 执行完毕出栈
// 9. [] - 程序结束

// 输出：
// A 开始
// B 开始
// C 执行
// B 结束
// A 结束
```

### 3.2 调用栈溢出

当调用栈达到最大限制时，会发生栈溢出错误。

```javascript
// 递归导致栈溢出
function recursive() {
  return recursive();
}

try {
  recursive();
} catch (e) {
  console.log(e.message); // Maximum call stack size exceeded
}

// 浏览器中的调用栈大小约为 10000-20000 层
// 超出这个限制就会抛出 RangeError
```

---

## 四、作用域与作用域链

### 4.1 作用域的定义

作用域（Scope）是指变量和函数的可访问范围。JavaScript 中有三种作用域类型：

```javascript
// 1. 全局作用域
var globalVar = '全局变量';

function globalScope() {
  console.log(globalVar); // 可访问
}

// 2. 函数作用域
function functionScope() {
  var functionVar = '函数变量';
  console.log(functionVar); // 可访问
}
console.log(functionVar); // ReferenceError: functionVar is not defined

// 3. 块级作用域
{
  let blockVar = '块级变量';
  const constVar = '常量';
  console.log(blockVar); // 可访问
}
console.log(blockVar); // ReferenceError
```

### 4.2 作用域链的工作原理

作用域链（Scope Chain）是由多个作用域组成的链表，用于解析变量。当访问一个变量时，JavaScript 会沿着作用域链从内到外查找。

```javascript
var a = 1;

function outer() {
  var b = 2;
  
  function middle() {
    var c = 3;
    
    function inner() {
      var d = 4;
      console.log(a, b, c, d); // 1, 2, 3, 4
    }
    
    inner();
  }
  
  middle();
}

outer();

// 作用域链解析过程：
// inner 的作用域链：inner → middle → outer → global
// 
// 查找变量 d：在 inner 的作用域找到
// 查找变量 c：在 middle 的作用域找到
// 查找变量 b：在 outer 的作用域找到
// 查找变量 a：在 global 的作用域找到

// 内部实现：
innerScopeChain = [
  { d: 4 },           // inner 的变量环境
  { c: 3 },           // middle 的变量环境
  { b: 2 },           // outer 的变量环境
  { a: 1, ... }       // global 的变量环境
];
```

### 4.3 词法作用域与动态作用域

```javascript
// 词法作用域（静态作用域）- JavaScript 采用
// 作用域在代码编写时就已经确定

function foo() {
  console.log(x); // 词法作用域：查找外层的 x
}

function bar() {
  var x = 'bar';
  foo(); // 输出: "global"
}

var x = 'global';
bar();


// 对比：动态作用域（shell 脚本等采用）
// 作用域在运行时确定
// foo() 会输出 "bar"
```

---

## 五、变量提升与暂时性死区

### 5.1 var 声明的提升

```javascript
// var 声明会被提升到函数或全局作用域的顶部
console.log(a); // undefined（不是 ReferenceError）
var a = 1;

// 实际执行顺序：
var a;           // 提升声明
console.log(a); // undefined
a = 1;          // 赋值保留在原位

// 函数声明提升
console.log(foo()); // "foo"
function foo() {
  return "foo";
}

// 函数表达式提升
console.log(bar()); // TypeError: bar is not a function
var bar = function() {
  return "bar";
};
```

### 5.2 let/const 的暂时性死区

```javascript
// let/const 存在暂时性死区（Temporal Dead Zone）
// 在声明之前的区域访问会报错

{
  console.log(x); // ReferenceError
  let x = 1;     // TDZ 从块开始到 let 声明处
}

// 详细过程：
{
  // TDZ 开始
  // x 不存在，访问会报错
  let x = 1;     // TDZ 结束
  console.log(x); // 1
}

// 常见错误场景
if (true) {
  // TDZ 开始
  typeof y; // "undefined" (未声明的变量可以安全使用 typeof)
  let y;    // TDZ 结束
}

if (true) {
  typeof z; // ReferenceError
  let z;    // TDZ 结束
}
```

---

## 六、闭包的核心原理

### 6.1 闭包的本质

闭包（Closure）是指函数能够记住其创建时的词法环境，即使函数在其定义环境之外执行。

```javascript
function outer() {
  var outerVar = 'outer';
  
  function inner() {
    console.log(outerVar); // 引用外层变量
  }
  
  return inner; // 返回函数本身
}

var closure = outer(); // outer 执行完毕
closure(); // 仍然可以访问 outerVar - 这就是闭包

// 闭包形成的条件：
// 1. 函数嵌套
// 2. 内层函数引用外层变量
// 3. 内层函数被返回并在外部执行
```

### 6.2 闭包与执行上下文的关系

```javascript
function outer() {
  var outerVar = 'outer';
  
  function inner() {
    var innerVar = 'inner';
    console.log(outerVar, innerVar);
  }
  
  return inner;
}

var fn = outer();

// 当 outer() 执行完毕后：
// outer 的执行上下文已经弹出
// 但是 inner 函数仍然保留着对 outer 作用域的引用
// 这个引用就是闭包

// 执行上下文栈变化：
// 1. [Global] - 全局上下文
// 2. [Global, outer] - outer 上下文入栈
// 3. [Global, outer, inner] - inner 上下文入栈
// 4. [Global, outer] - inner 上下文出栈
// 5. [Global] - outer 上下文出栈
// 6. [] - 全局上下文保留

// 闭包保存的内容：
// inner 的 [[Scope]] = outer 的词法环境
// 这个引用在 inner 函数存在期间一直保留
```

### 6.3 多个闭包共享变量

```javascript
function createCounter() {
  var count = 0;
  
  return {
    increment: function() {
      count++;
      return count;
    },
    decrement: function() {
      count--;
      return count;
    },
    getCount: function() {
      return count;
    }
  };
}

var counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
console.log(counter.decrement()); // 1
console.log(counter.getCount()); // 1

// 解释：
// increment 和 decrement 两个函数共享同一个 count 变量
// 它们形成了闭包，共享 outer() 的词法环境
```

---

## 七、经典面试题深度解析

### 7.1 循环闭包问题详解

```javascript
// 经典问题
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// 输出: 3, 3, 3

// 问题分析：
// var 声明的 i 在全局作用域
// setTimeout 是异步的，循环早已结束
// 当回调执行时，i 已经变成 3

// 解决方案 1：使用 IIFE 创建新作用域
for (var i = 0; i < 3; i++) {
  ((j) => {
    setTimeout(() => console.log(j), 100);
  })(i);
}
// 输出: 0, 1, 2

// 解决方案 2：使用 let
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// 输出: 0, 1, 2
// let 每次循环创建新的块级作用域

// 解决方案 3：使用 bind
for (var i = 0; i < 3; i++) {
  setTimeout(console.log.bind(null, i), 100);
}
// 输出: 0, 1, 2
```

### 7.2 作用域链面试题

```javascript
var x = 10;

function foo() {
  console.log(x); // 10
}

function bar() {
  var x = 20;
  foo(); // 输出什么？
}

bar(); // 10

// 解释：
// foo 的作用域链在定义时就确定了
// foo 定义在全局作用域
// 所以 foo 中的 x 指向全局的 x = 10
// 即使在 bar 中调用，x 仍然是全局的

// 如果要输出 20，需要：
function foo() {
  console.log(this.x); // 如果 this 指向 bar 的上下文
}

// 或者使用词法作用域
function createFn() {
  var x = 20;
  return function() {
    console.log(x);
  };
}
var fn = createFn();
fn(); // 20
```

---

## 八、面试常考点总结

### 8.1 执行上下文核心要点

1. **执行上下文类型**：全局、函数、Eval
2. **创建阶段**：确定 this、创建词法环境、创建变量环境
3. **执行阶段**：变量赋值、代码执行

### 8.2 作用域核心要点

1. **三种作用域**：全局、函数、块级
2. **作用域链**：从内到外的变量查找链
3. **词法作用域**：定义时确定，静态作用域

### 8.3 闭包核心要点

1. **形成条件**：函数嵌套 + 引用外层变量 + 返回内部函数
2. **应用场景**：数据私有化、函数柯里化、模块化
3. **内存问题**：可能导致内存泄漏

### 8.4 提升机制核心要点

1. **var 提升**：声明提升，赋值不提升
2. **函数提升**：函数声明整体提升
3. **let/const**：存在暂时性死区
