# 结构型模式

## 代理模式

```javascript
class RealSubject {
  request() {
    console.log('RealSubject: 处理请求');
  }
}

class ProxySubject {
  constructor(realSubject) {
    this.realSubject = realSubject;
  }
  
  request() {
    if (this.checkAccess()) {
      this.realSubject.request();
      this.logAccess();
    }
  }
  
  checkAccess() {
    console.log('Proxy: 检查权限');
    return true;
  }
  
  logAccess() {
    console.log('Proxy: 记录日志');
  }
}
```

## 装饰器模式

```javascript
function log(target, name, descriptor) {
  const original = descriptor.value;
  descriptor.value = function(...args) {
    console.log(`调用 ${name} 参数:`, args);
    return original.apply(this, args);
  };
  return descriptor;
}

class Math {
  @log
  add(a, b) {
    return a + b;
  }
}
```
