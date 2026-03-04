# 面向对象

## 原型与原型链

### prototype 和 __proto__

```javascript
function Person(name) {
  this.name = name;
}

Person.prototype.sayHello = function() {
  console.log(`Hello, I'm ${this.name}`);
};

const p = new Person('Tom');

// 实例属性
console.log(p.name); // 'Tom'

// 原型链
console.log(p.__proto__ === Person.prototype); // true
console.log(Person.prototype.__proto__ === Object.prototype); // true
console.log(Object.prototype.__proto__); // null
```

### 原型链图示

```
┌─────────────────────────────────────────────────────────┐
│                        Object.prototype                  │
│                   toString, valueOf, hasOwnProperty     │
└─────────────────────────────────────────────────────────┘
                              ↑
┌─────────────────────────────────────────────────────────┐
│                    Person.prototype                      │
│                      sayHello                           │
└─────────────────────────────────────────────────────────┘
                              ↑
┌─────────────────────────────────────────────────────────┐
│                          p                               │
│                        name: 'Tom'                       │
└─────────────────────────────────────────────────────────┘
```

## 继承实现

### 1. 原型链继承

```javascript
function Parent() {
  this.name = 'Parent';
}
Parent.prototype.say = function() {
  console.log(this.name);
};

function Child() {}
Child.prototype = new Parent();
Child.prototype.constructor = Child;

const child = new Child();
child.say(); // 'Parent'
```

### 2. 构造函数继承

```javascript
function Parent(name) {
  this.name = name;
}
function Child(name) {
  Parent.call(this, name);
}

const child = new Child('Tom');
console.log(child.name); // 'Tom'
```

### 3. 组合继承

```javascript
function Parent(name) {
  this.name = name;
}
Parent.prototype.say = function() {
  console.log(this.name);
};

function Child(name, age) {
  Parent.call(this, name);
  this.age = age;
}
Child.prototype = new Parent();
Child.prototype.constructor = Child;

const child = new Child('Tom', 20);
child.say(); // 'Tom'
```

### 4. 原型式继承

```javascript
function createObj(o) {
  function F() {}
  F.prototype = o;
  return new F();
}

const parent = { name: 'Parent' };
const child = createObj(parent);
console.log(child.name); // 'Parent'
```

### 5. 寄生式继承

```javascript
function createChild(parent) {
  const child = Object.create(parent);
  child.sayHello = function() {
    console.log('Hello');
  };
  return child;
}
```

### 6. 寄生组合式继承（最完美）

```javascript
function Parent(name) {
  this.name = name;
}
Parent.prototype.say = function() {
  console.log(this.name);
};

function Child(name, age) {
  Parent.call(this, name);
  this.age = age;
}

// 关键：使用 Object.create 而不是 new Parent()
Child.prototype = Object.create(Parent.prototype);
Child.prototype.constructor = Child;
Child.prototype.getAge = function() {
  return this.age;
};

const child = new Child('Tom', 20);
```

### 7. ES6 Class 继承

```javascript
class Parent {
  constructor(name) {
    this.name = name;
  }
  
  say() {
    console.log(this.name);
  }
  
  static staticMethod() {
    console.log('static');
  }
}

class Child extends Parent {
  constructor(name, age) {
    super(name);
    this.age = age;
  }
  
  say() {
    super.say();
    console.log(`Age: ${this.age}`);
  }
}

const child = new Child('Tom', 20);
child.say();
Child.staticMethod();
```

## new 操作符原理

```javascript
function myNew(constructor, ...args) {
  // 1. 创建空对象
  const obj = {};
  
  // 2. 设置原型
  obj.__proto__ = constructor.prototype;
  
  // 3. 执行构造函数
  const result = constructor.apply(obj, args);
  
  // 4. 返回对象
  return typeof result === 'object' ? result : obj;
}

// 使用
function Person(name) {
  this.name = name;
}
const p = myNew(Person, 'Tom');
console.log(p.name); // 'Tom'
```

## instanceof 原理

```javascript
function myInstanceof(left, right) {
  let proto = left.__proto__;
  const prototype = right.prototype;
  
  while (proto) {
    if (proto === prototype) {
      return true;
    }
    proto = proto.__proto__;
  }
  return false;
}

// 测试
[] instanceof Array;           // true
[] instanceof Object;          // true
({}) instanceof Object;        // true
```

## 面试常考点

### 1. 原型链顶端

```javascript
console.log(Object.prototype.__proto__); // null
console.log(Function.prototype.__proto__); // Object.prototype
```

### 2. Function 和 Object 的关系

```javascript
console.log(Function instanceof Object); // true
console.log(Object instanceof Function); // true

console.log(Object.__proto__ === Function.prototype); // true
console.log(Function.__proto__ === Function.prototype); // true (函数是函数的实例)
```

### 3. 完整原型链

```javascript
function Foo() {}
const f = new Foo();

console.log(f instanceof Foo);           // true
console.log(f instanceof Object);         // true
console.log(f instanceof Function);      // false

console.log(Foo instanceof Function);    // true
console.log(Foo instanceof Object);       // true
```
