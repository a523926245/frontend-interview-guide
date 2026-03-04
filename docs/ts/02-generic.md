# TypeScript 泛型

## 泛型基础

```typescript
// 泛型函数
function identity<T>(arg: T): T {
  return arg;
}

// 使用
identity<string>('hello');
identity('hello'); // 类型推断

// 泛型接口
interface Container<T> {
  value: T;
  getValue(): T;
}

const box: Container<string> = {
  value: 'hello',
  getValue() { return this.value; }
};
```

## 泛型约束

```typescript
// 约束为某种类型
interface Lengthwise {
  length: number;
}

function logLength<T extends Lengthwise>(arg: T): number {
  return arg.length;
}

logLength('hello'); // ✓
logLength([1, 2, 3]); // ✓
logLength({ length: 10 }); // ✓

// 约束继承接口
interface Person {
  name: string;
}

function fn<T extends Person>(arg: T): string {
  return arg.name;
}
```

## 高级类型

### Utility Types

```typescript
// Partial - 所有属性可选
interface Person {
  name: string;
  age: number;
}
type PartialPerson = Partial<Person>;
// { name?: string; age?: number; }

// Required - 所有属性必需
type RequiredPerson = Required<PartialPerson>;

// Readonly - 只读
type ReadonlyPerson = Readonly<Person>;

// Pick - 选择属性
type PersonName = Pick<Person, 'name'>;

// Omit - 排除属性
type PersonAge = Omit<Person, 'name'>;

// Record - 对象类型
type User = Record<string, number>;
// { [key: string]: number }

// Exclude - 排除类型
type T = Exclude<string | number, string>; // number

// Extract - 提取类型
type T = Extract<string | number, string>; // string
```

### 条件类型

```typescript
// 基本用法
type IsString<T> = T extends string ? true : false;
type A = IsString<string>; // true
type B = IsString<number>; // false

// 高级用法
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
```

### 映射类型

```typescript
type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

type Partial<T> = {
  [P in keyof T]?: T[P];
};
```
