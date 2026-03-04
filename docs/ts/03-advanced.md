# TypeScript 高级类型

## 类型守卫

```typescript
function fn(x: string | number) {
  if (typeof x === 'string') {
    // x 是 string
  }
  
  if (x instanceof Array) {
    // x 是 Array
  }
}
```

## 关键字

```typescript
// infer - 推断类型
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// never - 从不返回
type Exclude<T, U> = T extends U ? never : T;
```
