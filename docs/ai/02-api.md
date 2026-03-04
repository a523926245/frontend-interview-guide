# 大模型 API 集成

## API 调用示例

```javascript
// 通义千问
async function qwenChat(messages) {
  const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'qwen-turbo',
      messages: messages
    })
  });
  return response.json();
}

// 文心一言
async function wenxinChat(messages) {
  const response = await fetch('https://qianfan.baidubce.com/v2/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'ernie-4.0-8k',
      messages: messages
    })
  });
  return response.json();
}
```
