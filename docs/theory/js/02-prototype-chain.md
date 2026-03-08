# 原型链与继承深入原理

## 一、原型的本质

### 1.1 什么是原型

原型（Prototype）是 JavaScript 中对象继承的基础。每个 JavaScript 对象（null 除外）都有一个内部属性 `[[Prototype]]`，指向另一个对象，这个对象就是原型。

```javascript
// 创建一个普通对象
var obj = {};

// 对象的原型
obj.__proto__ === Object.prototype // true

// 原型链示意图：
obj
  │
  │ __proto__
  ▼
Object.prototype
  │
  │ __proto__
  ▼
null
```

### 1.2 prototype 属性

每个函数（除箭头函数）都有一个 `prototype` 属性，它是一个对象。

```javascript
function Person(name) {
  this.name = name;
}

// Person.prototype 是构造函数创建的对象的原型
var p1 = new Person('Tom');
p1.__proto__ === Person.prototype // true

// prototype 属性的结构：
Person.prototype = {
  constructor: Person,    // 指回构造函数
  __proto__: Object.prototype
};
```

### 1.3 三种获取原型的方法

```javascript
var obj = {};

// 方法 1：__proto__ (非标准，但浏览器普遍支持)
obj.__proto__ // Object.prototype

// 方法 2：Object.getPrototypeOf() (标准方法)
Object.getPrototypeOf(obj) // Object.prototype

// 方法 3：constructor.prototype
obj.constructor.prototype // Object.prototype
```

---

## 二、原型链的工作原理

### 2.1 原型链的定义

原型链是由对象与其原型层层链接形成的链式结构。当访问对象的属性时，如果对象本身没有该属性，JavaScript 会沿着原型链向上查找，直到找到或到达原型链末端。

```javascript
// 原型链示例
function Animal(name) {
  this.name = name;
}

Animal.prototype.say = function() {
  console.log('Hello');
};

function Dog(breed) {
  this.breed = breed;
}

// 原型链继承
Dog.prototype = new Animal();
Dog.prototype.constructor = Dog;

var dog = new Dog('Golden Retriever');

console.log(dog.name);       // undefined (Dog 自身属性)
console.log(dog.breed);     // "Golden Retriever" (Dog 自身属性)
console.log(dog.say());     // "Hello" (从 Animal.prototype 继承)

// 原型链结构：
dog
  │
  │ __proto__ (Dog.prototype = new Animal())
  ▼
Animal { name: undefined }  // new Animal() 创建的实例
  │
  │ __proto__ (Animal.prototype)
  ▼
Animal.prototype { say: function }
  │
  │ __proto__
  ▼
Object.prototype
  │
  │ __proto__
  ▼
null
```

### 2.2 属性查找过程

```javascript
var obj = { a: 1 };
var proto = { b: 2 };
Object.setPrototypeOf(obj, proto); // 设置 obj 的原型为 proto

console.log(obj.a); // 1 - 自身属性
console.log(obj.b); // 2 - 原型属性
console.log(obj.c); // undefined - 查找到 null 仍未找到

// 详细查找过程：
// 1. obj.a: 在 obj 自身找到，返回 1
// 2. obj.b: obj 没有 b，沿 __proto__ 找到 proto.b，返回 2
// 3. obj.c: obj 没有 c，proto 没有 c，沿 __proto__ 找到 Object.prototype，仍没有，返回 undefined
```

---

## 三、原型链与继承

### 3.1 原型链继承的实现

```javascript
// 父类
function Parent() {
  this.name = 'Parent';
}

Parent.prototype.getName = function() {
  return this.name;
};

// 子类
function Child() {
  this.childName = 'Child';
}

// 原型链继承：子类的原型指向父类的实例
Child.prototype = new Parent();
Child.prototype.constructor = Child;

// 添加子类特有方法
Child.prototype.getChildName = function() {
  return this.childName;
};

var child = new Child();
console.log(child.getName());     // "Parent" - 继承自 Parent.prototype
console.log(child.getChildName()); // "Child" - 子类自身方法
console.log(child instanceof Child); // true
console.log(child instanceof Parent); // true
console.log(child instanceof Object); // true
```

### 3.2 原型链继承的优缺点

```javascript
// 优点：
// 1. 简单易实现
// 2. 方法复用：所有实例共享同一个方法对象
// 3. instanceof 检查正常

// 缺点：
// 1. 父类属性变成原型属性，所有实例共享
// 2. 无法向父类构造函数传参
// 3. 修改一个实例会影响所有实例

function Parent() {}
Parent.prototype.colors = ['red', 'blue'];

var c1 = new Child();
var c2 = new Child();

c1.colors.push('green');
console.log(c2.colors); // ['red', 'blue', 'green'] - 被影响了！
```

### 3.3 其他继承方式

#### 构造函数继承

```javascript
function Parent(name) {
  this.name = name;
  this.colors = ['red', 'blue'];
}

function Child(name) {
  Parent.call(this, name); // 调用父类构造函数
}

var c1 = new Child('Tom');
var c2 = new Child('Jerry');

c1.colors.push('green');
console.log(c1.colors); // ['red', 'blue', 'green']
console.log(c2.colors); // ['red', 'blue'] - 独立

// 缺点：方法不能复用，每个实例都创建新的方法
```

#### 组合继承

```javascript
function Parent(name) {
  this.name = name;
  this.colors = ['red', 'blue'];
}

Parent.prototype.getName = function() {
  return this.name;
};

function Child(name, age) {
  Parent.call(this, name); // 构造函数继承
  this.age = age;
}

Child.prototype = new Parent(); // 原型链继承
Child.prototype.constructor = Child;

Child.prototype.getAge = function() {
  return this.age;
};

var c1 = new Child('Tom', 20);
var c2 = new Child('Jerry', 25);

// 优点：
// 1. 父类属性独立
// 2. 方法共享
// 3. 可以向父类传参
```

#### 原型继承

```javascript
function createObject(o) {
  function F() {}
  F.prototype = o;
  return new F();
}

var parent = {
  name: 'Parent',
  colors: ['red', 'blue']
};

var child = createObject(parent);
child.name = 'Child';
child.colors.push('green');

// 缺点：共享引用类型
console.log(parent.colors); // ['red', 'blue', 'green']
```

#### 寄生组合继承（最推荐）

```javascript
function Parent(name) {
  this.name = name;
}

Parent.prototype.getName = function() {
  return this.name;
};

function Child(name, age) {
  Parent.call(this, name); // 继承父类属性
  this.age = age;
}

// 寄生组合继承
Child.prototype = Object.create(Parent.prototype);
Child.prototype.constructor = Child;

Child.prototype.getAge = function() {
  return this.age;
};

// 优点：
// 1. 只调用一次父类构造函数
// 2. 原型链保持正确
// 3. instanceof 正常工作
```

---

## 四、instanceof 的工作原理

### 4.1 instanceof 运算符

`instanceof` 运算符用于检测构造函数的 prototype 属性是否出现在对象的原型链中。

```javascript
function Person() {}
var p = new Person();

p instanceof Person; // true
p instanceof Object; // true
p instanceof Array; // false

// 内部实现原理：
function myInstanceof(obj, Constructor) {
  var proto = Object.getPrototypeOf(obj);
  
  while (proto !== null) {
    if (proto === Constructor.prototype) {
      return true;
    }
    proto = Object.getPrototypeOf(proto);
  }
  
  return false;
}
```

### 4.2 new 操作符的工作原理

```javascript
function myNew(Constructor, ...args) {
  // 1. 创建新对象
  var obj = {};
  
  // 2. 设置原型
  Object.setPrototypeOf(obj, Constructor.prototype);
  
  // 3. 执行构造函数
  var result = Constructor.apply(obj, args);
  
  // 4. 返回结果
  // 如果构造函数返回对象，则返回该对象
  // 否则返回新创建的对象
  return result instanceof Object ? result : obj;
}

// 使用
function Person(name) {
  this.name = name;
}

var p = myNew(Person, 'Tom');
console.log(p.name); // "Tom"
console.log(p instanceof Person); // true
```

---

## 五、ES6 Class 与原型

### 5.1 Class 的本质

ES6 的 class 语法仅仅是原型继承的语法糖。

```javascript
class Person {
  constructor(name) {
    this.name = name;
  }
  
  sayHello() {
    console.log(`Hello, I'm ${this.name}`);
  }
  
  // 静态方法
  static create(name) {
    return new Person(name);
  }
}

// 等价于原型实现：
function Person(name) {
  this.name = name;
}

Person.prototype.sayHello = function() {
  console.log(`Hello, I'm ${this.name}`);
};

Person.create = function(name) {
  return new Person(name);
};

// 验证
var p = new Person('Tom');
p.sayHello(); // "Hello, I'm Tom"
Person.create('Jerry'); // Person { name: 'Jerry' }
```

### 5.2 Class 继承

```javascript
class Person {
  constructor(name) {
    this.name = name;
  }
  
  sayHello() {
    console.log(`Hello, I'm ${this.name}`);
  }
}

class Student extends Person {
  constructor(name, grade) {
    super(name); // 调用父类构造函数
    this.grade = grade;
  }
  
  // 重写方法
  sayHello() {
    console.log(`Hello, I'm ${this.name}, grade ${this.grade}`);
  }
}

var s = new Student('Tom', 3);
s.sayHello(); // "Hello, I'm Tom, grade 3"

// 继承的内部实现：
Student.prototype.__proto__ = Person.prototype;
```

---

## 六、面试常考点总结

### 6.1 原型链核心要点

1. **prototype vs __proto__**：函数有 prototype，普通对象有 __proto__
2. **原型链查找**：属性查找沿原型链向上，直到 null
3. **继承实现**：通过原型链实现属性和方法共享

### 6.2 继承方式核心要点

1. **原型链继承**：简单但属性共享问题
2. **构造函数继承**：属性独立但方法不共享
3. **组合继承**：常用方式，兼顾优缺点
4. **寄生组合继承**：最佳实践

### 6.3 new 操作符核心要点

1. 创建新对象
2. 设置原型
3. 执行构造函数
4. 返回结果

### 6.4 instanceof 核心要点

检查构造函数的 prototype 是否在对象的原型链中
