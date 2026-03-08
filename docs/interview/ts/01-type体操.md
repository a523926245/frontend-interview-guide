# TypeScript 类型体操面试模拟

## 一、面试官可能的提问方式

> "你熟悉 TypeScript 吗？了解类型体操吗？"

> "能手写几个 TypeScript 的 Utility Types 吗？比如 Partial、Required、Pick、Omit"

> "如何实现一个类型，把数组的每个元素变成可选？"

> "TypeScript 的 infer 关键字了解吗？能说一下吗？"

---

## 二、核心知识点速览

### TypeScript 类型系统

```
┌─────────────────────────────────────────────────────────────────┐
│                      TypeScript 类型系统                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   基础类型：                                                     │
│   string, number, boolean, null, undefined, void, never         │
│                                                                  │
│   复合类型：                                                     │
│   Array, Tuple, Object, Union, Intersection, Enum              │
│                                                                  │
│   特殊类型：                                                     │
│   any, unknown, never                                           │
│                                                                  │
│   关键字：                                                       │
│   type, interface, extends, infer, as, keyof, typeof           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 常用 Utility Types 原理

```
┌─────────────────────────────────────────────────────────────────┐
│                     内置工具类型原理                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Partial<T>        →  T 所有属性变为可选                        │
│   Required<T>      →  T 所有属性变为必填                        │
│   Pick<T, K>       →  从 T 选取 K 属性                         │
│   Omit<T, K>       →  从 T 排除 K 属性                        │
│   Record<K, T>     →  创建键类型 K，值类型 T 的对象           │
│   Exclude<T, U>    →  从 T 中排除 U                           │
│   Extract<T, U>    →  从 T 中提取 U                            │
│   NonNullable<T>   →  排除 null 和 undefined                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 三、经典面试题

### 题目一：手写 Partial

> "能实现一个 Partial 类型吗？"

**✅ 参考答案：**

**实现：**

```typescript
// 内置实现
type Partial<T> = {
  [P in keyof T]?: T[P];
};

// 逐字解析：
// [P in keyof T]  - 遍历 T 的所有键
// ?               - 键变为可选
// T[P]            - 保持原来的值类型

// 使用示例
interface User {
  id: number;
  name: string;
  age: number;
}

// 原始类型
type UserPartial = Partial<User>;
// 等价于
type UserPartial = {
  id?: number;
  name?: string;
  age?: number;
};

// 进阶：深度 Partial
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

interface Company {
  name: string;
  address: {
    city: string;
    street: string;
  };
}

type CompanyPartial = DeepPartial<Company>;
// address 及其内部属性都变为可选
```

**🎯 回答要点：**

- 利用映射类型 `keyof` 遍历所有键
- 利用条件类型判断是否需要深度递归

---

### 题目二：手写 Pick 和 Omit

> "能实现 Pick 和 Omit 吗？"

**✅ 参考答案：**

**Pick 实现：**

```typescript
// 从 T 中选取指定键 K
type Pick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// 使用
interface User {
  id: number;
  name: string;
  age: number;
  email: string;
}

type UserPreview = Pick<User, 'id' | 'name'>;
// 结果：
type UserPreview = {
  id: number;
  name: string;
};
```

**Omit 实现：**

```typescript
// 从 T 中排除指定键 K
type Omit<T, K extends keyof any> = {
  [P in Exclude<keyof T, K>]: T[P];
};

// Exclude 的实现
type Exclude<T, U> = T extends U ? never : T;

// 逐字解析 Omit：
// Exclude<keyof T, K> - 排除 K 后的键
// [P in ...]           - 遍历剩余的键
// T[P]                 - 保持原来的值类型

// 使用
type UserWithoutEmail = Omit<User, 'email'>;
// 结果：
type UserWithoutEmail = {
  id: number;
  name: string;
  age: number;
};
```

**对比：**

```typescript
// Pick: "我要哪些"
type A = Pick<User, 'id' | 'name'>;

// Omit: "我不要哪些"
type B = Omit<User, 'email'>;

// Pick + Omit 组合
type C = Pick<User, Exclude<keyof User, 'email'>>;
```

---

### 题目三：手写条件类型

> "能实现一个条件类型吗？比如判断两个类型是否相同？"

**✅ 参考答案：**

**IsEqual 实现：**

```typescript
// 判断两个类型是否相等
type IsEqual<A, B> =
  (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2) ? true : false;

// 原理：利用函数类型协变
// 如果 A 和 B 相等，两个函数类型相同

// 使用
type Test1 = IsEqual<string, string>;  // true
type Test2 = IsEqual<string, number>;  // false
type Test3 = IsEqual<{ a: 1 }, { a: 1 }>;  // true
```

**进阶：Flatten 实现**

```typescript
// 把数组类型扁平化为元素类型
type Flatten<T> = T extends (infer R)[] ? R : T;

// 使用
type Str = Flatten<string[]>;        // string
type Num = Flatten<number[]>;        // number
type Mixed = Flatten<string>;        // string (非数组不变)
```

---

### 题目四：infer 关键字

> "infer 关键字是做什么的？"

**✅ 参考答案：**

**infer 作用：**

在条件类型中推断类型

```typescript
// 基本语法
type Infer<T> = T extends infer R ? R : never;

// infer R 会尝试推断 R 的类型
// 如果推断成功，返回推断的类型

// 示例 1：提取数组元素类型
type ArrayElement<T> = T extends (infer E)[] ? E : never;

type A = ArrayElement<string[]>;  // string
type B = ArrayElement<number[]>; // number

// 示例 2：提取函数返回值
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : any;

function getData() {
  return { id: 1, name: 'Tom' };
}

type Data = ReturnType<typeof getData>;
// { id: number; name: string }

// 示例 3：提取函数参数
type Parameters<T> = T extends (...args: infer P) => any ? P : never;

type Params = Parameters<(name: string, age: number) => void>;
// [string, number]
```

**infer 只能用在 extends 条件的 true 分支**

```typescript
// ❌ 错误
type Wrong<T> = infer T extends string ? T : never;

// ✅ 正确
type Right<T> = T extends string ? infer R : never;
```

---

### 题目五：实现高级工具类型

> "能实现一个把数组所有元素转为可选的类型吗？"

**✅ 参考答案：**

**ArrayToOptional：**

```typescript
// 数组元素变为可选
type ArrayToOptional<T extends any[]> = {
  [K in keyof T]?: T[K];
};

// 使用
type Arr = [string, number, boolean];
type Optional = ArrayToOptional<Arr>;
// { 0?: string; 1?: number; 2?: boolean; }
```

**DeepReadonly：**

```typescript
// 深度只读
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object 
    ? DeepReadonly<T[P]> 
    : T[P];
};

// 使用
interface Company {
  name: string;
  employees: {
    name: string;
    age: number;
  }[];
}

type ReadonlyCompany = DeepReadonly<Company>;
// {
//   readonly name: string;
//   readonly employees: readonly {
//     readonly name: string;
//     readonly age: number;
//   }[];
// }
```

**RequiredKeys & OptionalKeys：**

```typescript
// 获取必填键
type RequiredKeys<T> = {
  [K in keyof T]: T extends { [P in K]: any } ? K : never
}[keyof T];

// 获取可选键
type OptionalKeys<T> = {
  [K in keyof T]: T extends { [P in K]: any } ? never : K
}[keyof T];

// 使用
interface User {
  id: number;
  name?: string;
  age: number;
}

type Req = RequiredKeys<User>;  // "id" | "age"
type Opt = OptionalKeys<User>;  // "name"
```

---

### 题目六：实际面试题

> "手写一个链式调用的类型"

**✅ 参考答案：**

**Chainable：**

```typescript
// 实现链式调用的类型
type Chainable<T = {}> = {
  option<K extends string, V>(
    key: K, 
    value: V
  ): Chainable<T & { [P in K]: V }>;
  get(): T;
};

// 使用
const config = new Chainable()
  .option('host', 'localhost')
  .option('port', 3000)
  .option('ssl', false)
  .get();

// config 类型：{ host: string; port: number; ssl: boolean }

// 简化版（不使用类）
declare function chain<T = {}>(obj?: Partial<T>): Chainable<T>;

const config = chain()
  .option('name', 'test')
  .option('age', 18)
  .get();

// 类型自动推断
```

---

## 四、面试官追问预测

### Q1: TypeScript 类型系统有什么限制？

> "TypeScript 的类型系统有什么局限？"

**✅ 参考答案：**

**类型系统的局限：**

```typescript
// 1. 类型不是运行时值
type If<T extends boolean, A, B> = T extends true ? A : B;

// ❌ 错误：类型不能用于运行时判断
const result = If<true, 'a', 'b'>; // 编译后不存在

// 2. 不能递归推断无限类型
type Infinite<T> = { item: T; rest: Infinite<T> };
// ❌ 错误：递归类型无限大

// 3. 无法表达某些复杂类型
// 比如：函数参数个数可变时难以精确描述

// 4. 条件类型不能完美匹配所有情况
type Foo<T> = T extends string ? string : 
              T extends number ? number : any;
```

---

### Q2: TypeScript 4.0+ 新特性

> "TypeScript 4.0+ 有哪些新特性？"

**✅ 参考答案：**

**主要新特性：**

```typescript
// 1. 模板字面量类型
type World = 'world';
type Greeting = `hello ${World}`; // "hello world"

// 2. 关键元组
type Tuple = [string, number, boolean];
type First = Tuple[0]; // string

// 3. 构造函数参数类型推断
class C {
  constructor(public x: number, public y: number) {}
}
type CtorParams = ConstructorParameters<typeof C>; // [number, number]

// 4. 任意键
type Key = string | number | symbol;

// 5. 标签模板
const Tagged = (strs: TemplateStringsArray, ...keys: any[]) => {
  // ...
};
```

---

### Q3: 如何调试复杂类型？

> "类型太复杂了，怎么调试？"

**✅ 参考答案：**

**调试技巧：**

```typescript
// 1. 利用错误信息
// TypeScript 会显示当前推断的类型

// 2. 使用辅助类型
type Debug<T> = { __debug: T } & T;
type Result = Debug<MyComplexType>;

// 3. 逐步分解
type Step1 = MyType extends infer R ? R : never;
// 先看 Step1 的类型

// 4. 使用在线工具
// https://www.typescriptlang.org/play
```

---

## 五、回答技巧总结

### 核心得分点

1. ✅ 能手写 Partial、Pick、Omit
2. ✅ 能解释 infer 关键字
3. ✅ 能实现条件类型
4. ✅ 能实现深度类型转换

### 常见扣分点

1. ❌ 说不清 keyof 作用
2. ❌ 不理解条件类型
3. ❌ infer 用法错误
4. ❌ 写不出基础工具类型

---

## 六、自检清单

- [ ] 能手写 Partial、Required、Pick、Omit
- [ ] 能解释 infer 关键字的作用
- [ ] 能实现简单的条件类型
- [ ] 能实现深度类型转换
- [ ] 能说明类型系统的局限
