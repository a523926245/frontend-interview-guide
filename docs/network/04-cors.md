# 跨域

## 同源策略

协议 + 域名 + 端口相同

## 解决方案

### CORS

```javascript
// 服务器设置
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});
```

### JSONP

```javascript
// 只能用于 GET
function jsonp(url, callback) {
  const script = document.createElement('script');
  script.src = `${url}?callback=${callback}`;
  document.body.appendChild(script);
}
```

### proxy

```nginx
# Nginx 配置
location /api {
  proxy_pass http://backend.com;
}
```
