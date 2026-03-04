# async/await

## 基础用法

```javascript
async function fetchData() {
  try {
    const res = await fetch('/api/data');
    const data = await res.json();
    return data;
  } catch (error) {
    console.error(error);
  }
}
```

## 错误处理

```javascript
// 方法1: try/catch
async function fn() {
  try {
    const data = await promise();
  } catch (e) {
    console.error(e);
  }
}

// 方法2: Promise.catch
async function fn() {
  const data = await promise().catch(e => console.error(e));
}
```
