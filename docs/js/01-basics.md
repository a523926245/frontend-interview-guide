# JavaScript 数据类型

## 基本数据类型

JavaScript 中有 7 种基本数据类型：

| 类型 | 说明 | 示例 |
|------|------|------|
| String | 字符串 | `'hello'`, `"world"` |
| Number | 数字 | `123`, `3.14` |
| Boolean | 布尔值 | `true`, `false` |
| Null | 空值 | `null` |
| Undefined | 未定义 | `undefined` |
| Symbol | 唯一标识 | `Symbol('id')` |
| BigInt | 大整数 | `BigInt(9007199254740991)` |

## 引用数据类型

- Object（对象）
- Array（数组）
- Function（函数）
- Date（日期）
- RegExp（正则）
- Map、Set、WeakMap、WeakSet

## 数据类型判断

### 1. typeof

```javascript
typeof 'hello'        // 'string'
typeof 123           // 'number'
typeof true          // 'boolean'
typeof undefined     // 'undefined'
typeof null          // 'object'  ⚠️ 历史遗留问题
typeof {}            // 'object'
typeof []            // 'object'  ⚠️
typeof function(){} // 'function'
```

### 2. instanceof

```javascript
[] instanceof Array           // true
{} instanceof Object          // true
new Date() instanceof Date    // true
```

### 3. Object.prototype.toString.call()

```javascript
Object.prototype.toString.call('hello')  // '[object String]'
Object.prototype.toString.call(123)       // '[object Number]'
Object.prototype.toString.call(true)      // '[object Boolean]'
Object.prototype.toString.call(null)     // '[object Null]'
Object.prototype.toString.call(undefined) // '[object Undefined]'
Object.prototype.toString.call({})        // '[object Object]'
Object.prototype.toString.call([])        // '[object Array]'
```

## 类型转换

### 隐式转换

```javascript
// 转字符串
'1' + 2        // '12'
1 + {}         // '1[object Object]'

// 转数字
'5' - 2        // 3
'5' * 2        // 10
+'5'           // 5
Number('5')    // 5

// 转布尔值
!!'hello'      // true
!!0            // false
!!null         // false

// 特殊情况
[] == false    // true
'' == false    // true
0 == false     // true
```

### 显式转换

```javascript
// 转字符串
String(123)    // '123'
(123).toString()

// 转数字
Number('123')  // 123
parseInt('123') // 123
parseFloat('123.45') // 123.45

// 转布尔值
Boolean(1)     // true
Boolean(0)     // false
```

## 面试常考点

### 1. null 和 undefined 的区别

```javascript
typeof null        // 'object'
typeof undefined   // 'undefined'

null == undefined  // true (宽松相等)
null === undefined // false (严格相等)

// 使用场景
// null - 手动赋值表示空值
// undefined - 变量声明未赋值
```

### 2. 类型转换经典题

```javascript
// 题目1
[] + [] = ''           // 空数组转空字符串
[] + {} = '[object Object]'
{} + [] = 0            // {}被解析为空代码块
{} + {} = '[object Object][object Object]'

// 题目2
'1' > '2' = false     // 字符串比较ASCII码
'10' > '9' = false    // 字符串比较

// 题目3
0.1 + 0.2 = 0.30000000000000004  // 浮点数精度问题
```
