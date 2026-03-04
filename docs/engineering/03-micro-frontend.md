# 微前端

## 概念

将大型应用拆分为多个独立的小应用

## qiankun

```javascript
// 主应用
import { registerMicroApps, start } from 'qiankun';

registerMicroApps([
  {
    name: 'app1',
    entry: '//localhost:3001',
    container: '#container',
    activeRule: '/app1',
  },
]);

start();

// 子应用
export function bootstrap() {}
export function mount(props) {
  ReactDOM.render(<App />, props.container);
}
export function unmount() {}
```

## 沙箱

- 快照沙箱
- es 代理沙箱
