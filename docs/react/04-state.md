# React 状态管理

## Redux

```javascript
// action
const increment = () => ({ type: 'INCREMENT' });

// reducer
function counter(state = 0, action) {
  switch (action.type) {
    case 'INCREMENT':
      return state + 1;
    default:
      return state;
  }
}

// store
import { createStore } from 'redux';
const store = createStore(counter);

// 使用
store.dispatch(increment());
store.getState();
```

## Zustand

```javascript
import { create } from 'zustand';

const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));

// 使用
const { count, increment } = useStore();
```
