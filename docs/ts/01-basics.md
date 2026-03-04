# TypeScript 基础类型

## 基础类型

```typescript
// 布尔
let isDone: boolean = false;

// 数字
let num: number = 123;

// 字符串
let str: string = 'hello';

// 数组
let arr1: number[] = [1, 2, 3];
let arr2: Array<number> = [1, 2, 3];

// 元组
let tuple: [string, number] = ['Tom', 20];

// 枚举
enum Color { Red, Green, Blue }
let c: Color = Color.Red;

// Any
let any: any = 123;
any = 'hello';

// Void
function fn(): void {}

// Null 和 Undefined
let u: undefined = undefined;
let n: null = null;

// Never
function error(): never {
  throw new Error('error');
}

// Object
let obj: object = { name: 'Tom' };
```

## 接口 vs 类型别名

```typescript
// 接口
interface Person {
  name: string;
  age: number;
}

// 类型别名
type Person = {
  name: string;
  age: number;
};

// 区别
// 1. 接口可扩展（extends）
interface Student extends Person {
  grade: number;
}

// 2. 类型别名可用交叉类型
type Student = Person & { grade: number };

// 3. 接口可声明合并
interface Person {
  gender: string;
}
```

## 函数

```typescript
// 函数类型
function fn(x: number, y: number): number {
  return x + y;
}

// 函数表达式
const fn: (x: number, y: number) => number = (x, y) => x + y;

// 可选参数
function fn(x?: number): number {
  return x || 0;
}

// 默认参数
function fn(x: number = 10): number {
  return x;
}

// 剩余参数
function fn(...args: number[]): void {}

// 重载
function fn(x: number): number;
function fn(x: string): string;
function fn(x: any): any {
  return x;
}
```
