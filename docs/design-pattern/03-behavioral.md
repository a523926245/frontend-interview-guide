# 行为型模式

## 观察者模式

```javascript
class Subject {
  constructor() {
    this.observers = [];
  }
  
  attach(observer) {
    this.observers.push(observer);
  }
  
  detach(observer) {
    this.observers = this.observers.filter(o => o !== observer);
  }
  
  notify() {
    this.observers.forEach(o => o.update());
  }
}

class Observer {
  update() {
    console.log('Observer: 收到通知');
  }
}
```

## 策略模式

```javascript
const strategies = {
  A: () => console.log('策略A'),
  B: () => console.log('策略B'),
};

function execute(strategy) {
  strategies[strategy]();
}
```
