# ES6 基础

## 知识点一：let 和 const 命令

### 理论知识

ES6 引入了 let 和 const 两个新的变量声明命令，解决了 var 的诸多问题。

**var 的问题：**

1. **函数作用域**：var 声明的变量在整个函数内有效
2. **变量提升**：声明会自动提升到作用域顶部，但值为 undefined
3. **可以重复声明**：容易造成变量被覆盖
4. **全局污染**：在全局作用域声明的 var 会污染全局对象

**let 的特性：**

1. **块级作用域**：只在 {} 内部有效
2. **不存在变量提升**：实际上有提升，但存在"暂时性死区"（TDZ）
3. **不能重复声明**：同一作用域内只能声明一次
4. **不污染全局对象**：不会成为 window 的属性

**const 的特性：**

1. **块级作用域**：同 let
2. **声明时必须赋值**：const a; // 报错
3. **值不可改变**：但如果是对象/数组，内部属性可以修改
4. **本质**：const 保证的是变量指向的内存地址不变

### 实际例子

```javascript
// var 的问题：变量提升
console.log(a); // undefined（不是报错！）
var a = 1;

// 实际执行顺序（提升后）
var a;
console.log(a); // undefined
a = 1;
```

```javascript
// var 的问题：循环中的闭包
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// 输出：3, 3, 3（而非 0, 1, 2）
// 原因：var i 是函数作用域，三个 setTimeout 共享同一个 i

// 解决方案：使用 let
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// 输出：0, 1, 2
// 原因：let i 是块级作用域，每次循环创建新的 i
```

```javascript
// let 的暂时性死区（TDZ）
{
  // TDZ 开始
  // console.log(a); // ReferenceError
  let a = 1;
  console.log(a); // 1
}
// TDZ 结束
```

```javascript
// const 的使用
const PI = 3.14159;
// PI = 3.14; // TypeError: 赋值常量

// const 对象：内部属性可以修改
const obj = { name: 'Tom' };
obj.name = 'Jerry'; // OK
// obj = {}; // TypeError

// 冻结对象（真正不可变）
const frozenObj = Object.freeze({ name: 'Tom' });
// frozenObj.name = 'Jerry'; // 严格模式下报错
```

```javascript
// 实际开发建议
// 1. 优先使用 const
// 2. 需要重新赋值时使用 let
// 3. 避免使用 var

// 最佳实践
const CONFIG = { apiUrl: 'xxx' };
let count = 0;
count++;
```

---

## 知识点二：解构赋值

### 理论知识

解构赋值是 ES6 的一种表达式，允许从数组或对象中提取值，按照位置或键名进行赋值。

**数组解构：**

- 按位置匹配，顺序重要
- 可以使用 ...rest 收集剩余值
- 可以设置默认值
- 交换变量不需要临时变量

**对象解构：**

- 按属性名匹配，顺序不重要
- 可以重命名：{ name: newName }
- 可以设置默认值
- 嵌套解构

**函数参数解构：**

- 解构作为函数参数
- 可以设置默认值
- 常用语 React Props

### 实际例子

```javascript
// 数组解构
const [a, b, c] = [1, 2, 3];
// a=1, b=2, c=3

// 跳过元素
const [first, , third] = [1, 2, 3];
// first=1, third=3

// rest 收集
const [head, ...tail] = [1, 2, 3, 4];
// head=1, tail=[2,3,4]

// 默认值
const [x = 1, y = 2] = [5];
// x=5, y=2

// 交换变量（不用临时变量）
let a = 1, b = 2;
[a, b] = [b, a];
// a=2, b=1
```

```javascript
// 对象解构
const { name, age } = { name: 'Tom', age: 20 };
// name='Tom', age=20

// 重命名
const { name: userName, age: userAge } = { name: 'Tom', age: 20 };
// userName='Tom', userAge=20

// 默认值
const { gender = 'unknown' } = { name: 'Tom' };
// gender='unknown'

// 嵌套解构
const data = {
  user: {
    profile: { name: 'Tom' }
  }
};
const { user: { profile: { name } } } = data;
// name='Tom'
```

```javascript
// 函数参数解构
function fn({ x, y = 10 }) {
  return x + y;
}

fn({ x: 1 });         // 11
fn({ x: 1, y: 5 });   // 6
fn({});               // NaN (x=undefined)

// 常见场景：React Props
function Button({ text, onClick, disabled = false }) {
  return <button onClick={onClick} disabled={disabled}>{text}</button>;
}
```

```javascript
// 实际开发场景
// 1. 从配置对象中提取值
const config = { apiUrl: 'xxx', timeout: 5000 };
const { apiUrl, timeout } = config;

// 2. 从函数返回数组中提取
function getPosition() {
  return [x: 100, y: 200];
}
const [x, y] = getPosition();

// 3. 导入模块时使用
// import { useState, useEffect } from 'react';
// import { Component as C } from './Component';
```

---

## 知识点三：扩展运算符

### 理论知识

扩展运算符 ...（Spread Operator）是三个点 ...，可以将可迭代对象展开为单独的元素。

**可迭代对象：**

- 数组
- 字符串
- Set/Map
- arguments（类数组）

**主要用途：**

1. 数组展开：合并数组、复制数组
2. 对象展开（ES2018）：合并对象、复制对象
3. 函数参数：剩余参数
4. 替代 apply

### 实际例子

```javascript
// 数组展开：合并数组
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const merged = [...arr1, ...arr2];
// [1,2,3,4,5,6]

// 数组展开：复制数组（浅拷贝）
const original = [1, 2, 3];
const copy = [...original];
// copy !== original

// 数组展开：在中间插入
const nums = [1, 2, 5];
const result = [1, 2, ...[3, 4], 5];
// [1,2,3,4,5]
```

```javascript
// 字符串展开
const str = 'hello';
const chars = [...str];
// ['h','e','l','l','o']

// 类数组转数组
function fn() {
  const args = [...arguments];
  console.log(args);
}
fn(1, 2, 3); // [1,2,3]
```

```javascript
// 对象展开：合并对象（ES2018+）
const obj1 = { a: 1, b: 2 };
const obj2 = { b: 3, c: 4 };
const merged = { ...obj1, ...obj2 };
// { a:1, b:3, c:4 }，后面的 b 覆盖前面的

// 对象展开：复制对象
const original = { name: 'Tom' };
const copy = { ...original };
// copy !== original

// 对象展开：添加属性
const user = { name: 'Tom' };
const admin = { ...user, role: 'admin' };
```

```javascript
// 剩余参数
function fn(a, b, ...rest) {
  console.log(a, b); // 1, 2
  console.log(rest); // [3,4,5]
}
fn(1, 2, 3, 4, 5);

// 替代 apply
const arr = [1, 2, 3];
Math.max(...arr);
// 等价于 Math.max.apply(null, arr)
```

```javascript
// 实际开发场景
// 1. 数组去重
const arr = [1, 2, 2, 3, 3, 3];
const unique = [...new Set(arr)];
// [1,2,3]

// 2. 组件 Props 透传
function Wrapper({ children, ...props }) {
  return <div {...props}>{children}</div>;
}

// 3. State 更新（不可变性）
const state = { count: 0, name: 'Tom' };
const newState = { ...state, count: state.count + 1 };
```

---

## 知识点四：模板字符串

### 理论知识

模板字符串是 ES6 提供的新的字符串字面量，使用反引号 ` 定义。

**核心特性：**

1. **多行文本**：支持直接换行
2. **嵌入表达式**：使用 ${} 嵌入变量或表达式
3. **标签模板**：可作为函数标签使用

**${} 内部可以是：**

- 变量
- 表达式
- 函数调用
- 嵌套模板字符串

### 实际例子

```javascript
// 基本使用
const name = 'Tom';
const age = 20;
const greeting = `Hello, ${name}!`;
// 'Hello, Tom!'

// 嵌入表达式
const a = 1, b = 2;
console.log(`${a} + ${b} = ${a + b}`);
// '1 + 2 = 3'

// 多行文本
const poem = `床前明月光，
疑是地上霜，
举头望明月，
低头思故乡。`;

// 函数调用
function fn() { return 'result'; }
console.log(`Value: ${fn()}`);
// 'Value: result'
```

```javascript
// 标签模板
function tag(strings, ...values) {
  console.log(strings);  // ['Hello, ', '!']
  console.log(values);   // ['Tom']
  return strings[0] + values[0].toUpperCase() + strings[1];
}

const result = tag`Hello, ${name}!`;
// 'Hello, TOM!'
```

```javascript
// 实际开发场景
// 1. React/JSX 中使用
const user = { name: 'Tom', age: 20 };
const element = <div>Name: {user.name}, Age: {user.age}</div>;

// 2. SQL 构建
const table = 'users';
const id = 1;
const sql = `SELECT * FROM ${table} WHERE id = ${id}`;

// 3. 生成复杂 HTML
const items = ['a', 'b', 'c'];
const html = `
<ul>
  ${items.map(item => `<li>${item}</li>`).join('')}
</ul>
`;
```

---

## 知识点五：Symbol

### 理论知识

Symbol 是 ES6 引入的原始数据类型，表示唯一的标识符。

**特性：**

1. **唯一性**：每次调用 Symbol() 创建的值都不相等
2. **不可枚举**：不会出现在 for...in、Object.keys() 中
3. **可描述性**：可以添加描述参数
4. **全局共享**：Symbol.for() 创建全局可共享的 Symbol

**使用场景：**

1. 对象属性名：确保属性名唯一
2. 私有属性：模拟私有成员
3. 避免属性冲突：库/模块间安全扩展对象

### 实际例子

```javascript
// 创建 Symbol
const s1 = Symbol('description');
const s2 = Symbol('description');
console.log(s1 === s2); // false

// 作为对象属性
const obj = {
  [Symbol('id')]: 1,
  name: 'Tom'
};
console.log(Object.keys(obj)); // ['name']
// Symbol 属性不会被普通方法获取
```

```javascript
// Symbol.for 全局共享
const s1 = Symbol.for('key');
const s2 = Symbol.for('key');
console.log(s1 === s2); // true

// 获取 Symbol 描述
console.log(Symbol('test').description); // 'test'

// 全局 Symbol 注册表
console.log(Symbol.for('foo') === Symbol.for('foo')); // true
```

```javascript
// 内置 Symbol
// Symbol.iterator：自定义迭代器
const arr = [1, 2, 3];
const iterator = arr[Symbol.iterator]();
console.log(iterator.next()); // { value: 1, done: false }

// Symbol.toStringTag：自定义 toString 结果
const obj = {
  [Symbol.toStringTag]: 'MyObject'
};
console.log(obj.toString()); // '[object MyObject]'
```

```javascript
// 实际开发场景
// 1. 定义类的私有属性（模拟）
const _privateField = Symbol('private');
class MyClass {
  constructor() {
    this[_privateField] = 'secret';
  }
  getPrivate() {
    return this[_privateField];
  }
}

// 2. 避免第三方库属性冲突
const ThirdPartyLib = { data: {} };
ThirdPartyLib.data[Symbol('id')] = 123;
```

---

## 知识点六：Promise

### 理论知识

Promise 是 ES6 提供的异步编程解决方案，代表一个异步操作的最终结果。

**三种状态：**

1. pending（进行中）
2. fulfilled（已成功）
3. rejected（已失败）

**特点：**

1. 状态只能从 pending 变为 fulfilled 或 rejected 一次
2. then/catch/finally 会返回新的 Promise，支持链式调用
3. Promise.all、Promise.race、Promise.allSettled 等静态方法

### 实际例子

```javascript
// 基本使用
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    const success = true;
    if (success) {
      resolve('Success!');
    } else {
      reject('Error!');
    }
  }, 1000);
});

promise
  .then(result => console.log(result))
  .catch(error => console.error(error));

// 链式调用
fetch('/api/user')
  .then(response => response.json())
  .then(user => user.name)
  .then(name => console.log(name))
  .catch(error => console.error(error));
```

```javascript
// Promise.all：所有 Promise 都成功才成功
const p1 = Promise.resolve(1);
const p2 = Promise.resolve(2);
const p3 = Promise.resolve(3);

Promise.all([p1, p2, p3])
  .then(values => console.log(values)); // [1,2,3]

// 一个失败就失败
const pFail = Promise.reject('error');
Promise.all([p1, pFail])
  .catch(err => console.error(err)); // 'error'
```

```javascript
// Promise.race：返回最先完成的结果
const p1 = new Promise(r => setTimeout(() => r(1), 100));
const p2 = new Promise(r => setTimeout(() => r(2), 50));

Promise.race([p1, p2])
  .then(value => console.log(value)); // 2

// Promise.allSettled：所有 Promise 都完成（无论成功失败）
Promise.allSettled([p1, p2])
  .then(results => console.log(results));
// [{status: 'fulfilled', value: 1}, {status: 'fulfilled', value: 2}]
```

```javascript
// async/await（Promise 的语法糖）
async function fetchUser() {
  try {
    const response = await fetch('/api/user');
    const user = await response.json();
    return user;
  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## 面试模拟

### 问题一：let、const、var 的区别？

**参考回答：**

1. 作用域：var 是函数作用域，let/const 是块级作用域
2. 变量提升：var 有变量提升，let/const 有暂时性死区（TDZ）
3. 重复声明：var 可以重复声明，let/const 不可以
4. 全局属性：var 在全局作用域会污染 window，let/const 不会

建议：优先使用 const，其次 let，避免使用 var。

### 问题二：模板字符串有哪些特性？

**参考回答：**

1. 使用反引号 ` 定义
2. 支持多行文本，直接换行
3. 使用 ${} 嵌入变量、表达式、函数调用
4. 支持标签模板，作为函数参数

### 问题三：扩展运算符和 arguments 的区别？

**参考回答：**

1. arguments 是类数组对象，扩展运算符是真正的数组
2. 扩展运算符只能展开可迭代对象
3. 扩展运算符更简洁直观
4. 扩展运算符可以用于对象（ES2018），arguments 不可以

### 问题四：Symbol 的使用场景？

**参考回答：**

1. 作为对象唯一属性名，避免属性冲突
2. 模拟类的私有属性
3. 自定义迭代器 Symbol.iterator
4. 自定义 toString 结果 Symbol.toStringTag

### 问题五：Promise 的状态有哪些？

**参考回答：**

Promise 有三种状态：
- pending（进行中）
- fulfilled（已成功）
- rejected（已失败）

状态只能从 pending 变为 fulfilled 或 rejected 一次，且不可逆。
