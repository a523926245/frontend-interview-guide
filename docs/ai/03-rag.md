# RAG 知识

## RAG 流程

```
1. 文档加载
2. 文档分块
3. 向量化（Embedding）
4. 存储向量
5. 用户查询向量化
6. 向量检索
7. LLM 生成答案
```

## 前端实现框架

```javascript
// LangChain.js
import { ChatOpenAI } from 'langchain/chat_models/openai';
import { RetrievalQAChain } from 'langchain/chains';

const chain = RetrievalQAChain.fromLLM(
  new ChatOpenAI(),
  vectorStore.asRetriever()
);
```
