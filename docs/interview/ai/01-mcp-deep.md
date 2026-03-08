# MCP 深入面试模拟

## 一、面试官可能的提问方式

> "你了解 MCP 吗？能说一下是什么吗？"

> "MCP 和传统的 API 调用有什么区别？"

> "能说一下 MCP 的架构吗？有哪些核心概念？"

> "如何开发一个 MCP Server？前端如何集成？"

> "MCP 和 Function Calling 有什么区别？"

---

## 二、核心知识点速览

### 什么是 MCP？

```
┌─────────────────────────────────────────────────────────────────┐
│                    MCP (Model Context Protocol)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   MCP = AI 模型的 "USB-C 接口"                                   │
│                                                                  │
│   统一标准，让 AI 模型可以连接外部工具和数据源                    │
│                                                                  │
│   ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│   │   AI 模型    │────▶│    MCP      │────▶│  外部工具   │   │
│   │  (Claude)   │     │   Client    │     │ (数据库等)  │   │
│   └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                                  │
│   特点：                                                         │
│   - 标准化协议                                                   │
│   - 一次开发，处处运行                                           │
│   - 支持工具、资源、提示                                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### MCP 架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         MCP 架构                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌──────────────────────────────────────────────────────────┐  │
│   │                      MCP Host (宿主)                       │  │
│   │   - Claude Desktop / VS Code / Cursor / ChatGPT          │  │
│   │   - 发起请求的 AI 应用                                   │  │
│   └─────────────────────────┬────────────────────────────────┘  │
│                             │                                      │
│   ┌─────────────────────────▼────────────────────────────────┐  │
│   │                    MCP Client (客户端)                    │  │
│   │   - 连接到 MCP Server                                     │  │
│   │   - 发送请求、接收响应                                    │  │
│   └─────────────────────────┬────────────────────────────────┘  │
│                             │                                      │
│   ┌─────────────────────────▼────────────────────────────────┐  │
│   │                   MCP Server (服务器)                      │  │
│   │   ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │  │
│   │   │   Tools    │ │ Resources  │ │     Prompts     │   │  │
│   │   │  (工具)     │ │  (资源)     │ │    (提示)       │   │  │
│   │   └─────────────┘ └─────────────┘ └─────────────────┘   │  │
│   └──────────────────────────────────────────────────────────┘  │
│                             │                                      │
│   ┌─────────────────────────▼────────────────────────────────┐  │
│   │                    外部系统                                │  │
│   │   - 文件系统      - GitHub        - 数据库               │  │
│   │   - APIs         - Slack         - 企业内部系统          │  │
│   └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 三、经典面试题

### 题目一：MCP 基础概念

> "能解释一下什么是 MCP 吗？"

**✅ 参考答案：**

**MCP 定义：**

MCP (Model Context Protocol) 是一个开放标准，用于连接 AI 模型和外部工具/数据源。

**解决的问题：**

```javascript
// 之前：每个 AI 工具都要单独适配
Claude → GitHub API (需要单独开发)
Cursor → Figma API (需要单独开发)
ChatGPT → 数据库 (需要单独开发)

// 之后：统一协议
Claude → MCP Client → MCP Server → 任何外部工具
Cursor → MCP Client → MCP Server → 任何外部工具
ChatGPT → MCP Client → MCP Server → 任何外部工具
```

**类比：**

```
MCP 就像 USB-C：
- 统一的接口标准
- 任何设备都可以用
- 开发者只需要开发一次
```

**核心能力：**

| 能力 | 说明 | 示例 |
|------|------|------|
| Tools | AI 可以调用的函数 | 查询天气、读写文件 |
| Resources | AI 可以读取的数据 | 数据库内容、文件 |
| Prompts | 预定义的提示模板 | 代码审查模板 |

---

### 题目二：MCP vs 传统 API

> "MCP 和传统的 API 调用有什么区别？"

**✅ 参考答案：**

**对比表：**

| 特性 | 传统 API | MCP |
|------|----------|-----|
| 调用方式 | REST/GraphQL | JSON-RPC 2.0 |
| 标准化 | 无标准 | 统一协议 |
| 发现机制 | 文档查阅 | 自动发现 |
| 认证 | 各自实现 | 统一处理 |
| 开发工作量 | 每个工具单独开发 | 一次开发多处运行 |

**MCP 的优势：**

```javascript
// 传统方式：为每个工具开发独立 API
// GitHub API → 需要单独开发适配器
// Figma API → 需要单独开发适配器
// Slack API → 需要单独开发适配器

// MCP 方式：一次开发，处处运行
// 开发一个 GitHub MCP Server
// → Claude 可以用
// → Cursor 可以用
// → VS Code 可以用
// → 任何 MCP Client 都可以用
```

---

### 题目三：MCP Server 开发

> "如何开发一个 MCP Server？"

**✅ 参考答案：**

**基础实现：**

```typescript
// 1. 安装 SDK
npm install @modelcontextprotocol/sdk

// 2. 创建 MCP Server
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "my-mcp-server",
  version: "1.0.0"
});

// 3. 定义工具
server.tool(
  "get_weather",
  "获取指定城市的天气",
  {
    city: z.string().describe("城市名称")
  },
  async ({ city }) => {
    const response = await fetch(
      `https://api.weather.com/v3/weather?city=${city}`
    );
    const data = await response.json();
    return {
      content: [{
        type: "text",
        text: JSON.stringify(data)
      }]
    };
  }
);

// 4. 启动服务器
const transport = new StdioServerTransport();
await server.run(transport, {
  capabilities: {
    tools: {}
  }
});
```

**使用配置：**

```json
// .cursor/mcp.json
{
  "mcpServers": {
    "my-weather-server": {
      "command": "node",
      "args": ["/path/to/server.js"]
    }
  }
}
```

---

### 题目四：前端集成 MCP

> "前端如何集成 MCP？"

**✅ 参考答案：**

**方式一：使用 MCP SDK**

```typescript
// 前端 MCP Client
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// 创建客户端
const client = new Client({
  name: "my-frontend-app",
  version: "1.0.0"
});

// 连接服务器
const transport = new StdioClientTransport({
  command: "node",
  args: ["mcp-server.js"]
});

await client.connect(transport);

// 调用工具
const result = await client.callTool({
  name: "get_weather",
  arguments: { city: "Beijing" }
});
```

**方式二：通过后端代理**

```typescript
// 后端 Express 服务
app.post('/api/mcp', async (req, res) => {
  const { tool, args } = req.body;
  
  // 后端连接 MCP Server
  const client = await getMcpClient();
  const result = await client.callTool({
    name: tool,
    arguments: args
  });
  
  res.json(result);
});

// 前端调用
async function callMcpTool(toolName, args) {
  const response = await fetch('/api/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool: toolName, args })
  });
  return response.json();
}
```

**Next.js 集成示例：**

```typescript
// app/api/mcp/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { messages, context } = await request.json();
  
  // 调用 MCP Server
  const response = await fetch('https://api.ai-provider.com/v1/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4-turbo',
      messages,
      tools: getMcpTools() // 注入 MCP 工具
    })
  });
  
  return NextResponse.json(await response.json());
}
```

---

### 题目五：MCP vs Function Calling

> "MCP 和大模型的 Function Calling 有什么区别？"

**✅ 参考答案：**

**对比：**

| 特性 | Function Calling | MCP |
|------|------------------|-----|
| 标准化 | 无，每个模型不同 | 统一标准 |
| 发现机制 | 静态定义 | 动态发现 |
| 范围 | 单个模型 | 跨应用 |
| 持久化 | 每次请求传输 | 一次配置持续使用 |

**使用场景：**

```javascript
// Function Calling：适合简单场景
// - 一次性的工具调用
// - 不需要跨应用共享

// MCP：适合复杂场景
// - 多个 AI 应用共享工具
// - 需要持久化配置
// - 需要动态发现能力

// 实际使用中，两者可以结合：
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [...],
  tools: [
    // MCP 工具作为 Function Calling 的一部分
    ...mcpToolsAsFunctions()
  ]
});
```

---

## 四、面试官追问预测

### Q1: MCP 的传输方式

> "MCP 支持哪些传输方式？"

**✅ 参考答案：**

**两种主要传输方式：**

```typescript
// 1. STDIO（本地进程）
// 适合命令行工具和本地集成
const stdioTransport = new StdioClientTransport({
  command: "./mcp-server",
  args: []
});

// 2. Streamable HTTP（远程服务）
// 适合云端部署和远程访问
const httpTransport = new StreamableHttpClientTransport(
  new URL("https://api.example.com/mcp")
);
```

---

### Q2: MCP 的安全性

> "MCP 有什么安全考虑？"

**✅ 参考答案：**

**安全最佳实践：**

```typescript
// 1. 认证和授权
server.tool(
  "secure_data",
  "获取安全数据",
  {
    // 验证用户权限
  },
  async ({ userId }) => {
    if (!await checkPermission(userId)) {
      throw new Error("Unauthorized");
    }
    return { /* data */ };
  }
);

// 2. 输入验证
server.tool(
  "query",
  "执行查询",
  {
    sql: z.string().refine(
      val => !val.toLowerCase().includes('drop'),
      "不允许删除操作"
    )
  },
  async ({ sql }) => { /* ... */ }
);

// 3. 审计日志
server.on('tool_call', (tool, args) => {
  console.log(`Tool ${tool} called with:`, args);
});
```

---

### Q3: MCP 的实际应用场景

> "MCP 可以用在哪里？"

**✅ 参考答案：**

**典型应用场景：**

```javascript
// 1. IDE 集成
// - Cursor、VS Code、JetBrains
// - AI 编程助手可以访问项目文件、Git

// 2. 数据查询
// - 连接数据库
// - 自然语言查询

// 3. 企业应用
// - 连接内部系统
// - 访问知识库

// 4. 自动化工作流
// - 定时执行任务
// - 跨应用数据同步
```

---

## 五、回答技巧总结

### 核心得分点

1. ✅ 能解释 MCP 是什么，解决了什么问题
2. ✅ 能说明 MCP 的架构和核心概念
3. ✅ 能区分 MCP 和传统 API
4. ✅ 能说明 MCP 和 Function Calling 的区别
5. ✅ 能简单描述 MCP Server 开发流程

### 常见扣分点

1. ❌ 只知道 MCP 是协议，说不清具体内容
2. ❌ 分不清 Client 和 Server 的角色
3. ❌ 说不清 MCP 的优势
4. ❌ 不知道 MCP 支持的传输方式

---

## 六、自检清单

- [ ] 能解释 MCP 的定义和作用
- [ ] 能画出 MCP 架构图
- [ ] 能说明 Tools、Resources、Prompts 的区别
- [ ] 能对比 MCP 和传统 API
- [ ] 能区分 MCP 和 Function Calling
- [ ] 能简单描述 MCP Server 开发流程
