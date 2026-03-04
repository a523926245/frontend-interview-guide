# Vue Composition API

## setup

```vue
<script>
import { ref, onMounted, computed } from 'vue';

export default {
  setup() {
    const count = ref(0);
    
    const double = computed(() => count.value * 2);
    
    const increment = () => count.value++;
    
    onMounted(() => {
      console.log('mounted');
    });
    
    return { count, double, increment };
  }
}
</script>

<template>
  <div>{{ count }} x 2 = {{ double }}</div>
  <button @click="increment">+</button>
</template>
```

## 响应式

```javascript
import { reactive, ref, toRefs } from 'vue';

// reactive - 对象
const state = reactive({
  name: 'Tom',
  age: 20
});

// ref - 基础类型
const count = ref(0);

// toRefs - 保持响应式
const { name, age } = toRefs(state);
```
