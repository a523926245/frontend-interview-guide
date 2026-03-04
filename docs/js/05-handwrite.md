# 手写代码

## 防抖与节流

### 防抖 (Debounce)

```javascript
/**
 * 防抖函数 - 等待停止后执行
 * @param {Function} fn 要执行的函数
 * @param {number} delay 延迟时间(ms)
 */
function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// 使用示例
const handleSearch = debounce((keyword) => {
  console.log('搜索:', keyword);
}, 300);
```

### 节流 (Throttle)

```javascript
/**
 * 节流函数 - 固定间隔执行
 * @param {Function} fn 要执行的函数
 * @param {number} interval 间隔时间(ms)
 */
function throttle(fn, interval) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= interval) {
      lastTime = now;
      fn.apply(this, args);
    }
  };
}

// 使用示例
const handleScroll = throttle(() => {
  console.log('滚动位置:', window.scrollY);
}, 100);
```

## 深拷贝

```javascript
/**
 * 深拷贝
 * @param {*} obj 要拷贝的对象
 * @param {WeakMap} hash 解决循环引用
 */
function deepClone(obj, hash = new WeakMap()) {
  // 基础类型直接返回
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  // 处理日期
  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }
  
  // 处理正则
  if (obj instanceof RegExp) {
    return new RegExp(obj.source, obj.flags);
  }
  
  // 处理循环引用
  if (hash.has(obj)) {
    return hash.get(obj);
  }
  
  // 处理数组和对象
  const cloneObj = Array.isArray(obj) ? [] : {};
  hash.set(obj, cloneObj);
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloneObj[key] = deepClone(obj[key], hash);
    }
  }
  
  return cloneObj;
}

// 使用示例
const original = {
  name: 'Tom',
  age: 20,
  hobby: ['reading', 'coding'],
  info: { city: 'Beijing' }
};
const cloned = deepClone(original);
console.log(cloned);
console.log(cloned !== original); // true
```

## 数组方法手写

### map

```javascript
Array.prototype.myMap = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  
  const result = [];
  for (let i = 0; i < this.length; i++) {
    result.push(callback.call(thisArg, this[i], i, this));
  }
  return result;
};

// 使用
[1, 2, 3].myMap(x => x * 2); // [2, 4, 6]
```

### filter

```javascript
Array.prototype.myFilter = function(callback, thisArg) {
  const result = [];
  for (let i = 0; i < this.length; i++) {
    if (callback.call(thisArg, this[i], i, this)) {
      result.push(this[i]);
    }
  }
  return result;
};

// 使用
[1, 2, 3, 4].myFilter(x => x > 2); // [3, 4]
```

### reduce

```javascript
Array.prototype.myReduce = function(callback, initialValue) {
  let accumulator = initialValue;
  for (let i = 0; i < this.length; i++) {
    if (accumulator !== undefined) {
      accumulator = callback(accumulator, this[i], i, this);
    } else {
      accumulator = this[i];
    }
  }
  return accumulator;
};

// 使用
[1, 2, 3].myReduce((acc, cur) => acc + cur, 0); // 6
```

## Promise.all

```javascript
Promise.myAll = function(promises) {
  return new Promise((resolve, reject) => {
    if (!Array.isArray(promises)) {
      return reject(new TypeError('promises must be an array'));
    }
    
    if (promises.length === 0) {
      return resolve([]);
    }
    
    const results = [];
    let count = 0;
    
    promises.forEach((p, index) => {
      Promise.resolve(p).then(
        (value) => {
          results[index] = value;
          count++;
          if (count === promises.length) {
            resolve(results);
          }
        },
        (reason) => reject(reason)
      );
    });
  });
};
```

## LRU 缓存

```javascript
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }
  
  get(key) {
    if (!this.cache.has(key)) return -1;
    
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }
  
  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

## 事件总线 (EventBus)

```javascript
class EventBus {
  constructor() {
    this.events = {};
  }
  
  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }
  
  off(event, callback) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }
  
  emit(event, ...args) {
    if (!this.events[event]) return;
    this.events[event].forEach(cb => cb(...args));
  }
  
  once(event, callback) {
    const wrapper = (...args) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }
}
```

## 函数柯里化

```javascript
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function(...args2) {
      return curried.apply(this, args.concat(args2));
    };
  };
}

// 使用
function add(a, b, c) {
  return a + b + c;
}
const curriedAdd = curry(add);
curriedAdd(1)(2)(3);     // 6
curriedAdd(1, 2)(3);     // 6
curriedAdd(1)(2, 3);     // 6
```

## 面试常考题

### 1. 数组去重

```javascript
// 方法1: Set
[...new Set([1, 2, 2, 3])]; // [1, 2, 3]

// 方法2: indexOf
function unique1(arr) {
  return arr.filter((item, index) => arr.indexOf(item) === index);
}

// 方法3: reduce
function unique2(arr) {
  return arr.reduce((acc, cur) => {
    if (!acc.includes(cur)) {
      acc.push(cur);
    }
    return acc;
  }, []);
}
```

### 2. 数组扁平化

```javascript
// 方法1: flat
[1, [2, [3]]].flat(Infinity); // [1, 2, 3]

// 方法2: reduce
function flatten(arr) {
  return arr.reduce((acc, cur) => {
    return Array.isArray(cur) 
      ? acc.concat(flatten(cur)) 
      : acc.concat(cur);
  }, []);
}
```

### 3. 字符串出现次数最多

```javascript
function maxChar(str) {
  const charMap = {};
  let maxChar = '';
  let maxCount = 0;
  
  for (const char of str) {
    charMap[char] = (charMap[char] || 0) + 1;
    if (charMap[char] > maxCount) {
      maxCount = charMap[char];
      maxChar = char;
    }
  }
  return { char: maxChar, count: maxCount };
}
```
