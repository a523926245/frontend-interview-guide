# 创建型模式

## 单例模式

```javascript
class Singleton {
  static instance;
  
  constructor() {
    if (Singleton.instance) {
      return Singleton.instance;
    }
    Singleton.instance = this;
  }
}

// 使用
const s1 = new Singleton();
const s2 = new Singleton();
s1 === s2; // true
```

## 工厂模式

```javascript
function createUser(type) {
  switch (type) {
    case 'admin':
      return new Admin();
    case 'guest':
      return new Guest();
    default:
      return new User();
  }
}
```
