# Proxy 与 Reflect

## Proxy

```javascript
const obj = new Proxy({}, {
  get(target, key, receiver) {
    console.log(`get: ${key}`);
    return Reflect.get(target, key, receiver);
  },
  set(target, key, value, receiver) {
    console.log(`set: ${key} = ${value}`);
    return Reflect.set(target, key, value, receiver);
  }
});

obj.name = 'Tom'; // set: name = Tom
console.log(obj.name); // get: name -> Tom
```

## Reflect

```javascript
// 替代 Object 方法
Reflect.get(obj, 'name');
Reflect.set(obj, 'name', 'Tom');
Reflect.has(obj, 'name');
Reflect.deleteProperty(obj, 'name');
Reflect.ownKeys(obj);
```
