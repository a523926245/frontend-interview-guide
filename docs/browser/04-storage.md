# 浏览器存储

## Cookie vs LocalStorage vs SessionStorage

| 特性 | Cookie | LocalStorage | SessionStorage |
|------|--------|--------------|----------------|
| 大小 | 4KB | 5MB | 5MB |
| 有效期 | 手动设置 | 永久 | 关闭标签页 |
| 服务端通信 | 自动发送 | 不发送 | 不发送 |
| API | 原始 | 简洁 | 简洁 |

## 使用示例

```javascript
// Cookie
document.cookie = 'name=Tom; path=/; max-age=3600';

// LocalStorage
localStorage.setItem('user', JSON.stringify({ name: 'Tom' }));
const user = JSON.parse(localStorage.getItem('user'));

// SessionStorage
sessionStorage.setItem('token', 'xxx');
```
