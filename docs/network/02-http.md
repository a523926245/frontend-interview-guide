# HTTP 协议

## HTTP 状态码

| 状态码 | 含义 | 说明 |
|--------|------|------|
| 200 | OK | 成功 |
| 201 | Created | 创建成功 |
| 204 | No Content | 成功，无返回内容 |
| 301 | Moved Permanently | 永久重定向 |
| 302 | Found | 临时重定向 |
| 304 | Not Modified | 缓存 |
| 400 | Bad Request | 请求错误 |
| 401 | Unauthorized | 未授权 |
| 403 | Forbidden | 禁止访问 |
| 404 | Not Found | 未找到 |
| 500 | Internal Server Error | 服务器错误 |
| 502 | Bad Gateway | 网关错误 |
| 503 | Service Unavailable | 服务不可用 |
| 504 | Gateway Timeout | 网关超时 |

## HTTP 请求方法

| 方法 | 说明 | 幂等 |
|------|------|------|
| GET | 获取资源 | ✓ |
| POST | 创建资源 | ✗ |
| PUT | 完整替换 | ✓ |
| PATCH | 部分修改 | ✗ |
| DELETE | 删除资源 | ✓ |
| HEAD | 获取头部 | ✓ |
| OPTIONS | 获取支持的方法 | ✓ |

## GET vs POST

| 区别 | GET | POST |
|------|-----|------|
| 参数位置 | URL 查询参数 | 请求体 |
| 缓存 | 可缓存 | 不可缓存 |
| 长度限制 | URL 长度限制 | 无限制 |
| 安全性 | 参数暴露 URL | 相对安全 |
| 幂等性 | 幂等 | 非幂等 |

## HTTP 缓存

### 强缓存

```
浏览器                          服务器
   |                              |
   |----------- 请求 ----------->|
   |                              |
   |<-- Cache-Control: max-age=3600 --
   |                              |
   |  (3600秒内直接使用缓存)       |
```

```http
# 响应头设置
Cache-Control: max-age=3600        # 3600秒内有效
Cache-Control: no-cache            # 需要协商缓存
Cache-Control: no-store           # 不缓存
Cache-Control: public             # 可被 CDN 缓存
Cache-Control: private           # 仅浏览器缓存
Expires: Wed, 21 Oct 2025 07:28:00 GMT
```

### 协商缓存

```http
# 第一次请求
Last-Modified: Wed, 21 Oct 2025 07:28:00 GMT
ETag: "abc123"

# 第二次请求
If-Modified-Since: Wed, 21 Oct 2025 07:28:00 GMT
If-None-Match: "abc123"

# 服务器判断
# 资源未变化 -> 304 Not Modified
# 资源变化 -> 200 + 新资源
```

### 缓存流程

```
           请求资源
              ↓
        强缓存有效?
         ↙      ↘
        是       否
         ↓         ↓
    直接使用      发送请求
    缓存资源      (带 ETag/Last-Modified)
         ↓              ↓
                   服务器判断
                    ↙      ↘
                  304      200
                   ↓        ↓
              使用缓存    更新缓存
```

## HTTP/1.1 vs HTTP/2 vs HTTP/3

### HTTP/1.1

```http
# 优点
- 持久连接 (Keep-Alive)
- 管道化 (Pipelining)
- 缓存

# 缺点
- 队头阻塞
- 头部未压缩
- 只能并发 6-8 个连接
```

### HTTP/2

```http
# 优点
- 多路复用 (一个 TCP 连接多个请求)
- 头部压缩 (HPACK)
- 服务器推送 (Server Push)
- 二进制分帧

# 缺点
- TCP 队头阻塞 (一个丢包全部等待)
```

### HTTP/3

```http
# 基于 QUIC (UDP)
- 0-RTT 连接建立
- 多路复用 (无队头阻塞)
- 连接迁移
- 内置 TLS
```

## 面试常考点

### 1. 为什么 HTTP/2 需要多路复用

```javascript
// HTTP/1.1 队头阻塞
// 请求1: -------->
// 请求2:           ---------->
请求2 必须等待请求1 完成

// HTTP/2 多路复用
// 请求1: ->
// 请求2: ---->
// 请求3:     ----->
// 所有请求并行，不阻塞
```

### 2. HTTPS 握手过程

```
浏览器                      服务器
   |                        |
   |------ ClientHello ---->|
   |  (支持的TLS版本、加密套件)
   |                        |
   |<--- ServerHello ------|
   |  (证书、加密套件)
   |                        |
   |<---- 证书 ----|
   |                        |
   |--- 预主密钥(公钥加密) -->|
   |                        |
   |   (双方生成会话密钥)    |
   |                        |
   |------ 加密数据 ------>|
   |<----- 加密数据 --------|
```
