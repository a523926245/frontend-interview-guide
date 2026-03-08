# JavaScript 数据类型

## 知识点一：JavaScript 数据类型体系

### 理论知识

JavaScript 数据类型分为两大类：基本数据类型）和引用数据类型（（Primitive TypesReference Types）。

**为什么区分基本类型和引用类型？**

这种区分源于 JavaScript 的内存管理机制：

1. **基本数据类型**：存储在栈（Stack）内存中，访问时直接获取值
2. **引用数据类型**：存储在堆（Heap）内存中，访问时通过引用（指针）获取

这种设计的原因：
- 基本类型大小固定，直接存储值效率更高
- 引用类型大小不确定，存储在堆中更灵活
- 栈的访问速度比堆快，适合频繁访问的小数据

**7 种基本数据类型 + 1 种引用类型：**

| 类别 | 类型 | 栈/堆 | 面试考点 |
|------|------|-------|---------|
| 基本 | String | 栈 | 不可变性 |
| 基本 | Number | 栈 | IEEE 754 精度问题 |
| 基本 | Boolean | 栈 | 隐式转换 |
| 基本 | Null | 栈 | typeof null === 'object' |
| 基本 | Undefined | 栈 | 声明未赋值 |
| 基本 | Symbol | 栈 | 唯一值 |
| 基本 | BigInt | 栈 | 大整数运算 |
| 引用 | Object | 堆 | 引用传递 |

### 实际例子

```javascript
// 基本数据类型 - 栈内存
let a = 10;
let b = a;  // 复制值
b = 20;
console.log(a); // 10，a 不受影响

// 引用数据类型 - 堆内存
let obj1 = { name: 'Tom' };
let obj2 = obj1;  // 复制引用（指针）
obj2.name = 'Jerry';
console.log(obj1.name); // 'Jerry'，obj1 也被修改

// 面试题：为什么？
// 基本类型：a 和 b 是独立的值
// 引用类型：obj1 和 obj2 指向同一个对象
```

```javascript
// Symbol 的唯一性
const s1 = Symbol('key');
const s2 = Symbol('key');
console.log(s1 === s2); // false

// 常用于对象属性名
const obj = {
  [Symbol('id')]: 1,
  name: 'test'
};
```

```javascript
// BigInt 大整数
const bigNum = BigInt(9007199254740991);
console.log(bigNum); // 9007199254740991n

// 超过 Number 安全整数范围时必须使用 BigInt
const maxSafe = Number.MAX_SAFE_INTEGER; // 9007199254740991
console.log(maxSafe + 1 === maxSafe + 2); // true，精度丢失！
```

---

## 知识点二：数据类型判断方法

### 理论知识

JavaScript 提供了多种判断数据类型的方法，每种方法都有其适用场景和局限性。

**1. typeof 操作符**

- 简单快速，适合基本类型判断
- 局限性：null 返回 'object'，数组返回 'object'
- 原理：typeof 通过机器码中的类型标记判断

**2. instanceof 操作符**

- 检查对象的原型链
- 适合判断引用类型
- 局限性：跨 iframe 无效，原型链可能被修改

**3. Object.prototype.toString.call()**

- 最准确的方法
- 返回格式：[object Type]
- 可以通过 Symbol.toStringTag 自定义

**4. Array.isArray()**

- ES5 新增，专用于数组判断
- 比 instanceof 更可靠

### 实际例子

```javascript
// typeof 的所有返回值
console.log(typeof undefined);     // 'undefined'
console.log(typeof 'hello');      // 'string'
console.log(typeof 123);          // 'number'
console.log(typeof true);         // 'boolean'
console.log(typeof Symbol('id')); // 'symbol'
console.log(typeof 123n);         // 'bigint'
console.log(typeof {});           // 'object'
console.log(typeof []);           // 'object'
console.log(typeof function(){}); // 'function'
console.log(typeof null);         // 'object'  历史遗留bug

// 面试题：为什么 typeof null === 'object'？
// JavaScript 最初版本中，所有对象都使用 000 开头
// null 被设计为全0，被误判为 object
```

```javascript
// instanceof 的使用
console.log([] instanceof Array);           // true
console.log([] instanceof Object);         // true
console.log({} instanceof Object);         // true
console.log(new Date() instanceof Date);   // true
console.log(/\d/ instanceof RegExp);       // true

// instanceof 的原理
// 实际上检查对象的原型链中是否存在构造函数的 prototype
console.log([].__proto__ === Array.prototype); // true

// 手写 instanceof
function myInstanceof(obj, Constructor) {
  let proto = obj.__proto__;
  while (proto) {
    if (proto === Constructor.prototype) {
      return true;
    }
    proto = proto.__proto__;
  }
  return false;
}
```

```javascript
// Object.prototype.toString.call() 最准确
function getType(obj) {
  return Object.prototype.toString.call(obj).slice(8, -1);
}

console.log(getType(undefined));   // 'Undefined'
console.log(getType(null));        // 'Null'
console.log(getType('hello'));     // 'String'
console.log(getType(123));         // 'Number'
console.log(getType(true));        // 'Boolean'
console.log(getType({}));         // 'Object'
console.log(getType([]));         // 'Array'
console.log(getType(new Date()));  // 'Date'
console.log(getType(/\d/));       // 'RegExp'
console.log(getType(function(){})); // 'Function'
```

```javascript
// Array.isArray 最佳实践
console.log(Array.isArray([]));        // true
console.log(Array.isArray({}));        // false
console.log(Array.isArray(new Array())); // true

// 兼容性处理
if (!Array.isArray) {
  Array.isArray = function(arg) {
    return Object.prototype.toString.call(arg) === '[object Array]';
  };
}
```

---

## 知识点三：类型转换深度剖析

### 理论知识

JavaScript 的类型转换是面试重点，分为隐式转换和显式转换。

**隐式转换触发场景：**

1. 比较运算：==、>、<、>=、<=
2. 算术运算：+、-、*、/、%
3. 逻辑运算：!!、&&、||

**ToPrimitive 算法：**

对象转换为基本类型时，会调用 ToPrimitive：
1. 先调用 valueOf()
2. 再调用 toString()
3. 返回结果的基本类型值

**ToNumber / ToString 规则：**

- undefined → NaN
- null → 0
- true → 1, false → 0
- 字符串 → 解析数字或 NaN
- 对象 → 先 ToPrimitive

### 实际例子

```javascript
// 算术运算中的隐式转换
console.log('1' + 2);        // '12'  + 优先转字符串
console.log('1' - 2);        // -1    - 优先转数字
console.log('1' * '2');      // 2
console.log('1' / '2');      // 0.5
console.log('5' % '2');      // 1

// 特殊：加法的双重身份
console.log([] + []);        // ''    空数组转 ''
console.log([] + {});        // '[object Object]'
console.log({} + []);        // '[object Object]'
console.log({} + {});        // '[object Object][object Object]'

// 面试题解析
// [] + []：两边都是数组，都转toString()，都是''，相加为''
// [] + {}：[]转''，{}转'[object Object]'，结果'[object Object]'
// {} + []：{}被解析为空代码块，+ [] 等于 + '' = 0
```

```javascript
// 比较运算中的隐式转换
console.log('2' > 1);         // true   字符串转数字
console.log('2' > '1');      // true   字符ASCII比较
console.log('10' > '9');     // false  字符逐个比较，'1' < '9'

// 宽松相等 == 的转换规则
console.log(null == undefined); // true  特殊
console.log(0 == false);        // true  都转0
console.log('' == false);      // true  都转0
console.log('0' == false);    // true  '0'转0
console.log([] == false);      // true  []转''转0
console.log([1] == true);      // true  [1]转'1'转1
console.log([1,2] == '1,2');   // true  [1,2]转'1,2'

// 严格相等 === 的建议
// 始终使用 === 避免隐式转换的困惑
```

```javascript
// 逻辑运算中的隐式转换
console.log(!!null);          // false
console.log(!!undefined);     // false
console.log(!!0);             // false
console.log(!!'');            // false
console.log(!!NaN);           // false
console.log(!!'hello');      // true
console.log(!!123);           // true

// && 和 || 的返回值
console.log(0 && 'hello');    // 0     返回第一个 falsy 值
console.log(1 && 'hello');    // 'hello'  返回最后一个
console.log(0 || 'hello');    // 'hello'  返回第一个 truthy 值
console.log(1 || 'hello');    // 1

// 实际应用：默认值
const name = '';
const displayName = name || 'Guest';
console.log(displayName);     // 'Guest'

// 实际应用：条件执行
isLogin && showUserInfo();
```

```javascript
// 显式转换
// 转数字
Number('123');        // 123
Number('12.3');        // 12.3
Number('12.3.4');      // NaN
Number('');           // 0
Number('hello');      // NaN

parseInt('123');       // 123
parseInt('12.3');     // 12
parseInt('123px');    // 123
parseInt('px123');    // NaN

parseFloat('12.3');   // 12.3

// 转字符串
String(123);          // '123'
(123).toString();     // '123'
null.toString();      // 报错！
String(null);         // 'null'

// 转布尔值
Boolean(1);           // true
Boolean(0);           // false
Boolean('');          // false
Boolean('0');         // true !!'0' 为 true
Boolean([]);          // true !![] 为 true
Boolean({});          // true !!{} 为 true
```

---

## 知识点四：null 和 undefined 深度理解

### 理论知识

null 和 undefined 是 JavaScript 中两个特殊的值，代表"空"的含义，但使用场景不同。

**历史背景：**

- undefined：JavaScript 原始类型，表示"未定义"
- null：被设计用来表示"空对象"，但 typeof null === 'object' 是历史 bug

**核心区别：**

1. **语义不同**：undefined 表示"未赋值"，null 表示"有意为空"
2. **typeof 结果不同**：undefined → 'undefined'，null → 'object'
3. **Number 转换不同**：Number(undefined) → NaN，Number(null) → 0
4. **使用场景**：undefined 用于变量未赋值，null 用于对象空 实际例子

值

###```javascript
// undefined 的场景
let a;
console.log(a);              // undefined，声明未赋值

const b = {};
console.log(b.c);            // undefined，属性不存在

function fn() {}
console.log(fn());            // undefined，函数无返回值

function fn2(x) {
  return x;
}
console.log(fn2());          // undefined，参数未传
```

```javascript
// null 的场景
let obj = null;              // 刻意表示暂无对象

// JSON 序列化
console.log(JSON.stringify({a: null})); // {"a":null}
console.log(JSON.stringify({a: undefined})); // {}

// 内存回收
let largeObj = { data: new Array(1000) };
largeObj = null;             // 解除引用，帮助 GC
```

```javascript
// 类型转换差异
console.log(Number(undefined)); // NaN
console.log(Number(null));      // 0
console.log(parseInt(undefined)); // NaN
console.log(parseInt(null));    // NaN

// 运算中的表现
console.log(undefined + 1);    // NaN
console.log(null + 1);         // 1
```

```javascript
// 面试题：null == undefined 为 true？
// 这是语言设计的规定，方便 == 比较时自动转换
// 但 === 时为 false

// 最佳实践
// 1. 声明变量时暂时无值 → undefined
// 2. 对象属性暂时没有 → undefined
// 3. 函数参数未传 → undefined
// 4. 明确表示"没有对象" → null
```

---

## 知识点五：浮点数精度问题

### 理论知识

JavaScript 的 Number 类型采用 IEEE 754 双精度浮点数标准，这导致了经典的 0.1 + 0.2 !== 0.3 问题。

**原因：**

- 二进制无法精确表示某些十进制小数
- 0.1 和 0.2 转换为二进制后是无限循环小数
- 存储时截断，产生精度丢失

**解决思路：**

1. 使用整数计算（扩大倍数）
2. 使用 BigInt
3. 使用第三方库（decimal.js）
4. 使用 toFixed/toPrecision 格式化

### 实际例子

```javascript
// 经典面试题
console.log(0.1 + 0.2);      // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3); // false

// 更多例子
console.log(0.7 + 0.1);      // 0.7999999999999999
console.log(0.3 - 0.1);     // 0.19999999999999998
console.log(1.1 + 1.1);     // 2.2
console.log(0.1 * 0.2);      // 0.020000000000000004
```

```javascript
// 解决方案1：使用整数
function add(a, b, precision = 10) {
  const multiplier = Math.pow(10, precision);
  return (Math.round(a * multiplier) + Math.round(b * multiplier)) / multiplier;
}

console.log(add(0.1, 0.2));  // 0.3

// 解决方案2：使用 BigInt（适合大数）
function addBigInt(a, b) {
  const precision = 100000000000000; // 固定精度
  return (BigInt(Math.round(a * precision)) + 
          BigInt(Math.round(b * precision))) / BigInt(precision);
}

console.log(Number(addBigInt(0.1, 0.2))); // 0.3
```

```javascript
// 解决方案3：使用 toFixed/toPrecision
console.log((0.1 + 0.2).toFixed(1));  // '0.3' 返回字符串

// 解决方案4：使用 Math.round 避免误差
function addRounded(a, b) {
  return Math.round((a + b) * 100) / 100;
}
console.log(addRounded(0.1, 0.2));    // 0.3
```

```javascript
// 面试建议：回答时说明原理
// 1. IEEE 754 浮点数精度限制
// 2. 二进制无法精确表示某些小数
// 3. 实际解决方案根据场景选择
```

---

## 面试模拟

### 问题一：JavaScript 有哪些数据类型？

**参考回答：**

JavaScript 有 7 种基本数据类型：String、Number、Boolean、Null、Undefined、Symbol、BigInt，以及 1 种引用类型 Object。

基本类型存储在栈内存，访问时直接获取值；引用类型存储在堆内存，通过引用访问。

### 问题二：null 和 undefined 的区别？

**参考回答：**

1. 语义上：undefined 表示变量声明但未赋值，null 表示刻意为空的对象
2. typeof 结果：undefined 返回 'undefined'，null 返回 'object'（历史 bug）
3. Number 转换：Number(undefined) 是 NaN，Number(null) 是 0
4. 使用场景：变量未赋值用 undefined，对象暂时为空用 null

### 问题三：0.1 + 0.2 !== 0.3 的原因？

**参考回答：**

JavaScript 使用 IEEE 754 双精度浮点数，0.1 和 0.2 转换为二进制是无限循环小数，存储时被截断产生精度丢失。

解决方法是使用整数计算、BigInt，或使用 toFixed 格式化。

### 问题四：typeof null 为什么是 'object'？

**参考回答：**

这是 JavaScript 最早版本的设计 bug。最初所有对象在内存中都以 000 开头表示对象指针，null 被设计为全 0，typeof 检测到 000 前缀就返回 'object'。这个 bug 已经被使用了几十年，为了兼容性一直保留。

### 问题五：== 和 === 的区别？

**参考回答：**

=== 是严格相等，不进行隐式类型转换；== 是宽松相等，会进行隐式类型转换。

建议始终使用 ===，避免 == 带来的意外类型转换。== 的转换规则复杂，容易产生难以理解的结果。
