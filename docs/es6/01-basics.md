# ES6 基础

## let/const

```javascript
// let - 块级作用域
if (true) {
  let x = 1;
}
console.log(x); // ReferenceError

// const - 常量
const PI = 3.14;
// PI = 3.15; // TypeError
```

## 解构赋值

```javascript
// 数组解构
const [a, b, ...rest] = [1, 2, 3, 4, 5];
// a=1, b=2, rest=[3,4,5]

// 对象解构
const { name, age } = { name: 'Tom', age: 20 };

// 函数参数解构
function fn({ x, y }) {
  return x + y;
}
fn({ x: 1, y: 2 });
```

## 扩展运算符

```javascript
// 数组
const arr1 = [1, 2, 3];
const arr2 = [...arr1, 4, 5]; // [1,2,3,4,5]

// 对象
const obj1 = { a: 1 };
const obj2 = { ...obj1, b: 2 };
```
