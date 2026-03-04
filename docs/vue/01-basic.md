# Vue 基础

## Vue2 vs Vue3

| 特性 | Vue2 | Vue3 |
|------|------|------|
| 响应式 | Object.defineProperty | Proxy |
| 组件写法 | Options API | Composition API |
| 打包 | Rollup | Vite |
| 生命周期 | created/mounted | setup |

## 响应式原理

### Vue2 - Object.defineProperty

```javascript
function defineReactive(obj, key, val) {
  Object.defineProperty(obj, key, {
    enumerable: true,
    configurable: true,
    get() {
      return val;
    },
    set(newVal) {
      if (newVal !== val) {
        val = newVal;
        // 触发更新
        update();
      }
    }
  });
}

// 问题：数组方法不能监听
// 解决方案：重写数组方法
const arrayProto = Array.prototype;
const arrayMethods = Object.create(arrayProto);
['push', 'pop', 'shift', 'unshift'].forEach(method => {
  arrayMethods[method] = function(...args) {
    const result = arrayProto[method].apply(this, args);
    update();
    return result;
  };
});
```

### Vue3 - Proxy

```javascript
function reactive(obj) {
  return new Proxy(obj, {
    get(target, key) {
      track(target, key);
      return Reflect.get(target, key);
    },
    set(target, key, value) {
      const result = Reflect.set(target, key, value);
      trigger(target, key);
      return result;
    },
    deleteProperty(target, key) {
      const result = Reflect.deleteProperty(target, key);
      trigger(target, key);
      return result;
    }
  });
}
```

## 指令系统

### v-if vs v-show

```vue
<!-- v-if: 条件渲染，不渲染DOM -->
<div v-if="show">Content</div>

<!-- v-show: CSS 显示隐藏 -->
<div v-show="show">Content</div>

<!-- 使用场景 -->
<!-- v-if: 切换频率低 -->
<!-- v-show: 切换频率高 -->
```

### v-for

```vue
<!-- 遍历数组 -->
<li v-for="(item, index) in items" :key="item.id">
  {{ index }} - {{ item.name }}
</li>

<!-- 遍历对象 -->
<li v-for="(value, key, index) in obj" :key="key">
  {{ key }}: {{ value }}
</li>

<!-- key 的作用 -->
<!-- 1. 复用 DOM 元素 -->
<!-- 2. 列表排序时保持元素状态 -->
```

### v-model

```vue
<!-- 基础用法 -->
<input v-model="message" />

<!-- 相当于 -->
<input 
  :value="message"
  @input="message = $event.target.value"
 />

<!-- 修饰符 -->
<input v-model.lazy="msg" />    <!-- lazy: 失焦时更新 -->
<input v-model.number="num" />  <!-- number: 转数字 -->
<input v-model.trim="str" />    <!-- trim: 去除空格 -->
```

## 组件通信

### Props / $emit

```vue
// 父组件
<Child :name="name" @update="handleUpdate" />

// 子组件
<script>
export default {
  props: {
    name: {
      type: String,
      required: true,
      default: 'Default'
    }
  },
  methods: {
    handleClick() {
      this.$emit('update', 'new value');
    }
  }
}
</script>
```

### provide / inject

```javascript
// 父组件
provide: {
  theme: 'dark'
}

// 子组件
inject: ['theme']
```

### Event Bus

```javascript
// EventBus.js
export default new Vue();

// A 组件
EventBus.$emit('event', data);

// B 组件
EventBus.$on('event', (data) => {
  console.log(data);
});
```

## 面试常考点

### 1. Vue 响应式原理

```javascript
// Vue2 响应式
// 1. data 遍历每个属性
// 2. Object.defineProperty 监听
// 3. 数组通过重写方法

// Vue3 响应式
// 1. Proxy 监听整个对象
// 2. Reflect 保证 this 正确
// 3. 懒代理（使用时才代理）
```

### 2. nextTick 原理

```javascript
// 原理：异步队列
function nextTick(cb) {
  if (typeof Promise !== 'undefined') {
    Promise.resolve().then(cb);
  } else if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(cb);
    observer.observe(document.createTextNode('1'), { characterData: true });
  } else {
    setTimeout(cb, 0);
  }
}

// 使用场景
this.name = 'Tom';
this.$nextTick(() => {
  // DOM 已更新完成
  this.$refs.input.focus();
});
```

### 3. computed vs watch

```javascript
// computed - 计算属性，缓存结果
computed: {
  fullName() {
    return this.firstName + ' ' + this.lastName;
  }
}

// watch - 监听数据变化，执行异步操作
watch: {
  name(newVal, oldVal) {
    console.log(newVal, oldVal);
  },
  // 深度监听
  obj: {
    handler() {},
    deep: true
  }
}
```
