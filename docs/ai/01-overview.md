# AI 在前端的应用

## AI 辅助开发工具

### 主流工具

| 工具 | 特点 | 适用场景 |
|------|------|----------|
| GitHub Copilot | 实时代码补全 | IDE 集成 |
| Cursor | AI 代码编辑 | 完整开发流程 |
| Claude Code | 代码审查、重构 | 复杂任务 |
| 通义灵码 | 阿里生态 | 国内项目 |

### 使用场景

```javascript
// 1. 代码生成
// 输入：生成一个防抖函数
// 输出：完整的函数实现

// 2. 代码解释
// 输入：解释这段代码
// 输出：详细的解释

// 3. Bug 修复
// 输入：这段代码报错
// 输出：修复方案

// 4. 单元测试
// 输入：生成这个函数的测试
// 输出：完整的测试用例
```

### 面试回答技巧

```javascript
// 常见面试问题：
// "你平时使用 AI 编程吗？"

// 回答示例：
/*
  我平时工作中会使用 AI 编程工具来提升效率，主要使用 Cursor 和 GitHub Copilot。
  
  具体使用场景：
  1. 代码生成：对于重复性的模板代码，让 AI 生成基础框架
  2. Bug 排查：遇到报错时，让 AI 分析报错原因
  3. 代码优化：对现有代码进行重构和性能优化
  4. 文档生成：自动生成 JSDoc 注释
  
  使用效果：
  - 日常开发中约 30-40% 的代码由 AI 辅助完成
  - 代码审查效率提升 50%
  - 文档编写时间减少 60%
*/
```

## 大模型 API 集成

### REST API 调用

```javascript
// OpenAI API 示例
async function chatWithAI(messages) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: messages,
      temperature: 0.7
    })
  });
  
  const data = await response.json();
  return data.choices[0].message.content;
}
```

### 流式响应 (SSE)

```javascript
async function* streamChat(messages) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: messages,
      stream: true
    })
  });
  
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      const data = line.replace('data: ', '');
      if (data === '[DONE]') return;
      
      try {
        const json = JSON.parse(data);
        const content = json.choices[0]?.delta?.content;
        if (content) yield content;
      } catch (e) {}
    }
  }
}

// 使用
for await (const chunk of streamChat(messages)) {
  console.log(chunk); // 流式输出
}
```

## AI 应用前端架构

### 多轮对话

```javascript
class ChatManager {
  constructor() {
    this.messages = [
      { role: 'system', content: '你是一个专业的助手' }
    ];
  }
  
  addUserMessage(content) {
    this.messages.push({ role: 'user', content });
  }
  
  addAssistantMessage(content) {
    this.messages.push({ role: 'assistant', content });
  }
  
  getMessages() {
    return this.messages;
  }
  
  async send() {
    const response = await chatWithAI(this.messages);
    this.addAssistantMessage(response);
    return response;
  }
}
```

### 流式打字机效果

```javascript
function useTypingEffect(element, text, speed = 50) {
  let index = 0;
  element.textContent = '';
  
  return new Promise(resolve => {
    function type() {
      if (index < text.length) {
        element.textContent += text.charAt(index);
        index++;
        setTimeout(type, speed);
      } else {
        resolve();
      }
    }
    type();
  });
}
```

## RAG (检索增强生成)

### 基本概念

```
用户查询 → 向量检索 → 相关文档 → LLM 生成 → 回答
```

### 前端实现

```javascript
// 使用向量数据库
import { MilvusClient } from '@milvus.io/milvus-sdk';

// 1. 文档向量化
async function embedText(text) {
  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'text-embedding-ada-002',
      input: text
    })
  });
  return response.json().data[0].embedding;
}

// 2. 存储向量
async function storeDocument(doc) {
  const embedding = await embedText(doc.content);
  await milvusClient.insert({
    collection_name: 'documents',
    fields: [
      { name: 'id', value: doc.id },
      { name: 'content', value: doc.content },
      { name: 'embedding', value: embedding }
    ]
  });
}

// 3. 检索
async function search(query) {
  const queryEmbedding = await embedText(query);
  const results = await milvusClient.search({
    collection_name: 'documents',
    query: queryEmbedding,
    limit: 3
  });
  return results.results;
}
```

## 面试常考点

### 1. AI 工具使用经验

```javascript
// 回答框架：
/*
1. 使用什么工具？
   - Cursor、Copilot、通义等

2. 使用在哪些场景？
   - 代码生成、审查、优化

3. 解决了什么问题？
   - 效率提升 xx%

4. 有什么心得？
   - AI 是辅助，不是替代
   - 需要人工审核
*/
```

### 2. AI 应用场景题

```javascript
// 题目：如何实现一个智能搜索？
/*
方案：
1. 使用 Embedding 将文本向量化
2. 使用向量数据库存储和检索
3. 结合关键词匹配和语义检索
4. 使用 LLM 生成搜索结果摘要
*/
```

## MCP (Model Context Protocol)

### 什么是 MCP？

```
MCP = AI 模型的 "USB-C 接口"
统一标准，让 AI 模型可以连接外部工具和数据源

┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   AI 模型    │────▶│    MCP      │ 外部工具  ────▶│  │
│  (Claude)   │     │   Client    │     │ (数据库等)  │
└─────────────┘     └─────────────┘     └─────────────┘
```

### MCP vs 传统 API

| 特性 | 传统 API | MCP |
|------|----------|-----|
| 调用方式 | REST/GraphQL | JSON-RPC 2.0 |
| 标准化 | 无标准 | 统一协议 |
| 开发 | 每个工具单独开发 | 一次开发多处运行 |

### MCP Server 示例

```javascript
// 创建 MCP Server
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const server = new McpServer({
  name: "weather-server",
  version: "1.0.0"
});

// 定义工具
server.tool(
  "get_weather",
  "获取城市天气",
  { city: z.string() },
  async ({ city }) => {
    const res = await fetch(`https://api.weather.com?q=${city}`);
    return { content: [{ type: "text", text: await res.text() }] };
  }
);
```

### 前端集成 MCP

```javascript
// 通过后端代理
app.post('/api/mcp', async (req, res) => {
  const { tool, args } = req.body;
  const client = await getMcpClient();
  const result = await client.callTool({ name: tool, arguments: args });
  res.json(result);
});
```

## Agent Skill

### Skill vs MCP

```
MCP = 工具 (厨房的刀、锅)
Skill = 菜谱 (如何使用工具做菜)

MCP 告诉 AI 能做什么
Skill 告诉 AI 怎么做
```

### SKILL.md 结构

```yaml
# SKILL.md 示例
name: 代码审查技能
description: 对代码变更进行安全和质量审查

steps:
  - name: 获取变更
    tool: github_get_changes
    
  - name: 分析代码
    tool: analyze_code
    
  - name: 生成报告
    tool: generate_report

constraints:
  - 安全性问题必须标记为 blocking
  - 每个问题必须包含修复建议
```

### Skill vs MCP vs Function Calling

| 概念 | 层次 | 作用 |
|------|------|------|
| Function Calling | 底层 | 模型可调用的函数 |
| MCP | 能力层 | 标准化工具连接 |
| Skill | 方法层 | 使用工具的指导 |

## 面试常考点
