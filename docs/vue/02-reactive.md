# Vue3 响应式原理

## Proxy vs Object.defineProperty

### Object.defineProperty (Vue2)

```javascript
// 只能监听对象属性的 getter/setter
const obj = {};
let temp;
Object.defineProperty(obj, 'name', {
  get() {
    console.log('get:', temp);
    return temp;
  },
  set(value) {
    console.log('set:', value);
    temp = value;
  }
});

obj.name = 'Tom'; // set: Tom
console.log(obj.name); // get: Tom

// ❌ 缺点
// 1. 不能监听数组变化
// 2. 需要遍历每个属性
// 3. 不能监听新增/删除属性
```

### Proxy (Vue3)

```javascript
// 可以监听整个对象
const obj = new Proxy({}, {
  get(target, key, receiver) {
    console.log('get:', key);
    return Reflect.get(target, key, receiver);
  },
  set(target, key, value, receiver) {
    console.log('set:', key, value);
    return Reflect.set(target, key, value, receiver);
  },
  deleteProperty(target, key) {
    console.log('delete:', key);
    return Reflect.deleteProperty(target, key);
  }
});

obj.name = 'Tom'; // set: name Tom
console.log(obj.name); // get: name -> Tom

// ✅ 优点
// 1. 监听数组变化
// 2. 监听新增/删除属性
// 3. 不需要遍历
```

## Vue3 响应式系统

### reactive

```javascript
import { reactive, effect } from 'vue';

// 创建响应式对象
const state = reactive({
  count: 0,
  user: {
    name: 'Tom'
  }
});

// 等价于
const state = new Proxy(
  { count: 0, user: { name: 'Tom' } },
  {
    get(target, key, receiver) {
      track(target, key);
      return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
      Reflect.set(target, key, value);
      trigger(target, key);
      return true;
    }
  }
);
```

### ref

```javascript
import { ref } from 'vue';

// ref 处理基础类型
const count = ref(0);
count.value = 1;

// 原理
class RefImpl {
  constructor(value) {
    this._value = value;
  }
  get value() {
    track(this, 'value');
    return this._value;
  }
  set value(newValue) {
    this._value = newValue;
    trigger(this, 'value');
  }
}
```

### track / trigger

```javascript
// 依赖收集
let activeEffect;
function track(target, key) {
  if (activeEffect) {
    // 收集依赖到 target[key] 的 dep 中
    const depsMap = targetMap.get(target) || new Map();
    const dep = depsMap.get(key) || new Set();
    dep.add(activeEffect);
    depsMap.set(key, dep);
    targetMap.set(target, depsMap);
  }
}

// 触发更新
function trigger(target, key) {
  const depsMap = targetMap.get(target);
  if (!depsMap) return;
  
  const dep = depsMap.get(key);
  if (dep) {
    dep.forEach(effect => effect());
  }
}
```

## Composition API

### setup

```vue
<script>
import { ref, onMounted, computed } from 'vue';

export default {
  setup() {
    // 响应式数据
    const count = ref(0);
    const list = ref([]);
    
    // 计算属性
    const doubleCount = computed(() => count.value * 2);
    
    // 方法
    function increment() {
      count.value++;
    }
    
    // 生命周期
    onMounted(() => {
      console.log('mounted');
    });
    
    // 返回模板中使用的变量和方法
    return {
      count,
      doubleCount,
      increment
    };
  }
}
</script>

<template>
  <div>{{ count }} x 2 = {{ doubleCount }}</div>
  <button @click="increment">+1</button>
</template>
```

### 生命周期对应

| Options API | Composition API |
|-------------|-----------------|
| created | setup() |
| mounted | onMounted |
| updated | onUpdated |
| unmounted | onUnmounted |
| beforeDestroy | onBeforeUnmount |

## 面试常考点

### 1. Vue2 响应式问题

```javascript
// 1. 数组问题
this.arr[0] = 1;      // ❌ 不触发
this.arr.length = 0;  // ❌ 不触发
this.arr.push(1);     // ✅ 重写的方法触发

// 2. 对象问题
this.obj.newProp = 1;    // ❌ 不触发
Vue.set(this.obj, 'newProp', 1); // ✅

delete this.obj.prop;   // ❌ 不触发
Vue.delete(this.obj, 'prop'); // ✅
```

### 2. Vue3 性能提升

```javascript
// 1. 懒代理
// Vue2: 递归遍历所有属性
// Vue3: Proxy，按需代理

// 2. 事件缓存
// Vue2: 每次渲染生成新的函数
// Vue3: 缓存事件处理函数

// 3. 静态提升
// 不需要响应式的属性提升到渲染函数外
```

### 3. reactive vs ref

```javascript
// reactive - 对象类型
const state = reactive({ count: 0 });
state.count = 1; // 直接修改

// ref - 基础类型（内部使用 reactive）
const count = ref(0);
count.value = 1; // 需要 .value

// 模板中自动解包
// <div>{{ count }}</div> <!-- 不需要 count.value -->
```

## computed 和 watch 原理

### computed 计算属性

```javascript
// computed 源码简化实现
class ComputedRefImpl {
  constructor(getter) {
    this._getter = getter;
    this._value = undefined;
    this._dirty = true; // 缓存标志
    this.effect = effect(getter, {
      scheduler: () => {
        this._dirty = true; // 依赖变化时标记脏
        trigger(this, 'value'); // 触发更新
      }
    });
  }

  get value() {
    if (this._dirty) {
      this._value = this.effect(); // 重新计算
      this._dirty = false;
    }
    track(this, 'value'); // 收集依赖
    return this._value;
  }
}

// 使用
const double = computed(() => count.value * 2);

// 特点：
// 1. 缓存结果，依赖不变不重算
// 2. 懒计算，只有访问时才计算
// 3. 依赖收集，依赖变化时标记为脏
```

### watch 监听器

```javascript
// watch 源码简化实现
function watch(source, callback, options = {}) {
  let oldValue;
  
  // 收集依赖
  const getter = () => {
    return source(); // 执行 source，收集依赖
  };
  
  const job = () => {
    const newValue = getter();
    callback(newValue, oldValue);
    oldValue = newValue;
  };
  
  // 创建 effect
  const effect = effect(getter, {
    scheduler: () => {
      job(); // 依赖变化时执行
    }
  });
  
  // 立即执行（immediate 选项）
  if (options.immediate) {
    job();
  } else {
    oldValue = effect(); // 获取初始值
  }
}

// 使用
watch(
  () => state.count,
  (newVal, oldVal) => {
    console.log('count 变化了', newVal, oldVal);
  },
  { immediate: true }
);

// watchEffect 自动收集依赖
function watchEffect(effect) {
  const getter = () => {
    effect(); // 执行副作用，自动收集依赖
  };
  
  const scheduler = () => {
    effect(); // 依赖变化时重新执行
  };
  
  effect(getter, { scheduler });
}

// 使用
watchEffect(() => {
  console.log('count 变化了', state.count);
});
```

### computed vs watch 对比

| 特性 | computed | watch |
|------|----------|-------|
| 用途 | 计算新值 | 监听变化 |
| 缓存 | 有缓存 | 无缓存 |
| 执行时机 | 访问时 | 依赖变化时 |
| 返回值 | 值 | 无（执行回调）|
