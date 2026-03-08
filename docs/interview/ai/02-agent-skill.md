# Agent Skill 深入面试模拟

## 一、面试官可能的提问方式

> "你了解 Agent Skill 吗？和 MCP 有什么区别？"

> "什么是 SKILL.md？它有什么用？"

> "为什么需要 Skill？MCP 工具不够用吗？"

> "如何设计一个 Agent Skill？"

---

## 二、核心知识点速览

### Skill vs MCP

```
┌─────────────────────────────────────────────────────────────────┐
│                      Skill vs MCP                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   MCP = 工具 (Tools)                                            │
│   ────────────────────                                          │
│   AI 能调用的外部能力                                            │
│   - 读写文件                                                    │
│   - 调用 API                                                    │
│   - 查询数据库                                                  │
│                                                                  │
│   Skill = 方法论 (How-to)                                       │
│   ────────────────────                                          │
│   AI 应该如何使用工具                                           │
│   - 何时调用哪个工具                                            │
│   - 调用顺序是什么                                              │
│   - 预期结果是什么                                              │
│                                                                  │
│   类比：                                                         │
│   MCP = 厨房工具（刀、锅、炉灶）                                │
│   Skill = 菜谱（如何用工具做菜）                                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Skill 的组成

```
┌─────────────────────────────────────────────────────────────────┐
│                      Skill 结构                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   skill-name/                                                   │
│   ├── SKILL.md           # 主文件：技能说明                      │
│   ├── scripts/           # 可执行脚本                           │
│   ├── templates/         # 输出模板                             │
│   ├── rules/            # 约束规则                             │
│   └── references/       # 参考资料                             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 三、经典面试题

### 题目一：为什么需要 Skill？

> "有了 MCP 工具，为什么还需要 Skill？"

**✅ 参考答案：**

**问题分析：**

```javascript
// MCP 工具示例
// 假设我们有 50 个工具：
tools = [
  "read_file", "write_file", "search_database",
  "call_api", "send_email", "create_issue",
  // ... 40 more
];

// 问题：AI 知道有哪些工具
// 但不知道：
// 1. 何时用哪个工具？
// 2. 按什么顺序调用？
// 3. 结果如何处理？
```

**Skill 的作用：**

```markdown
# SKILL.md 示例

## 目标
完成代码审查

## 步骤
1. 使用 github_get_changes 获取 PR 变更
2. 使用 github_get_comments 获取现有评论
3. 对每个文件调用 analyze_code 进行分析
4. 使用 github_create_review 提交审查意见

## 注意事项
- 优先关注安全性问题
- 不要重复已有的评论
- 遵循团队的代码规范
```

**类比解释：**

```
MCP = 给厨师的厨房工具（刀、锅、炉灶）
Skill = 教厨师怎么做菜的菜谱

有工具不会用 = 有厨房工具但不会做菜
有 Skill = 有菜谱，会做菜
```

---

### 题目二：Skill 核心概念

> "能解释一下 Skill 的核心概念吗？"

**✅ 参考答案：**

**Skill 的组成要素：**

```yaml
# SKILL.md 结构
name: 代码审查技能
description: 对代码变更进行安全和质量审查

# 1. 触发条件
trigger:
  - type: PR 创建
  - type: PR 更新

# 2. 执行步骤
steps:
  - name: 获取变更
    tool: github_get_changes
    output: changes[]
  
  - name: 分析代码
    tool: analyze_code
    input: changes[]
    output: issues[]
  
  - name: 生成报告
    tool: generate_report
    input: issues[]
    output: review_comment

# 3. 约束规则
constraints:
  - 安全性问题必须标记为 blocking
  - 每个问题必须包含修复建议
  - 禁止修改生产代码

# 4. 输出模板
output_template: |
  ## 代码审查报告
  
  ### 发现问题
  {{#each issues}}
  - {{severity}}: {{description}}
    - 文件: {{file}}
    - 建议: {{suggestion}}
  {{/each}}
```

---

### 题目三：Skill vs MCP vs Function Calling

> "Skill、MCP、Function Calling 有什么区别？"

**✅ 参考答案：**

**对比表：**

| 概念 | 层次 | 作用 | 示例 |
|------|------|------|------|
| Function Calling | 底层 | 模型可调用的函数 | `getWeather(city)` |
| MCP | 能力层 | 标准化工具连接 | 读写文件、调用 API |
| Skill | 方法层 | 使用工具的指导 | 何时用什么工具 |

**层级关系：**

```
┌─────────────────────────────────────────────────────┐
│                     Skill (方法论)                   │
│   何时用什么工具，按什么顺序，结果如何处理            │
├─────────────────────────────────────────────────────┤
│                    MCP (能力)                        │
│   标准化工具：文件、API、数据库                       │
├─────────────────────────────────────────────────────┤
│               Function Calling (底层)                │
│   模型可调用的函数                                   │
└─────────────────────────────────────────────────────┘
```

---

### 题目四：设计一个 Skill

> "如何设计一个「UI 生成」的 Skill？"

**✅ 参考答案：**

**Skill 设计示例：**

```yaml
# UI 生成技能
name: UI Generation Skill
description: 根据需求生成可用的 UI 代码

# 触发条件
trigger:
  - 用户请求创建 UI 组件
  - 用户提供 Figma 设计链接

# 执行步骤
steps:
  - name: 理解需求
    action: 解析用户需求，提取关键信息
    output: requirements{}

  - name: 获取设计
    tool: figma_get_design
    input: design_link
    output: design_data{}

  - name: 生成代码
    tool: generate_ui_code
    input: design_data, requirements
    output: code_files{}

  - name: 验证实现
    tool: validate_against_design
    input: code_files, design_data
    output: validation_results{}

# 约束规则
constraints:
  - 使用 React + TypeScript
  - 遵循设计系统的 token
  - 确保响应式布局
  - 包含必要的无障碍属性

# 输出模板
output:
  files: 代码文件列表
  preview: 预览链接
  tests: 测试用例

# 成功标准
success_criteria:
  - 设计还原度 > 95%
  - 通过所有自动化测试
  - 符合无障碍标准
```

---

### 题目五：Skill 的实际应用

> "Skill 可以用在哪里？"

**✅ 参考答案：**

**典型应用场景：**

```yaml
# 1. 代码审查技能
skill: Code Review
tools: [github_api, code_analyzer, linter]
workflow: 获取变更 → 分析代码 → 生成报告

# 2. 数据分析技能
skill: Data Analysis  
tools: [database_query, chart_generator, pdf_exporter]
workflow: 查询数据 → 统计分析 → 生成图表

# 3. 客户支持技能
skill: Customer Support
tools: [crm_api, knowledge_base, ticket_system]
workflow: 理解问题 → 搜索知识库 → 创建工单

# 4. 部署上线技能
skill: Deployment
tools: [ci_api, cloud_provider, notification]
workflow: 验证代码 → 运行测试 → 部署 → 通知
```

---

## 四、面试官追问预测

### Q1: Skill 的 token 优化

> "Skill 会不会消耗太多 token？"

**✅ 参考答案：**

**Token 优化策略：**

```yaml
# 优化前：一个详细的 Skill 文档
# 可能 5000+ tokens

# 优化后：
skill:
  # 1. 精简描述
  description: < 200 tokens
  
  # 2. 动态加载
  load_strategy:
    # 只加载需要的部分
    on_demand: true
    
  # 3. 引用外部资源
  references:
    - external_doc: 详细规范（不计入 prompt）
      brief: 简短摘要（计入 prompt）
```

**MCP 的官方建议：**

- SKILL.md 建议 < 5000 tokens
- 使用外部引用减少主 prompt 大小
- 善用 `load_strategy` 按需加载

---

### Q2: Skill vs System Prompt

> "Skill 和 System Prompt 有什么区别？"

**✅ 参考答案：**

**对比：**

| 特性 | System Prompt | Skill |
|------|---------------|-------|
| 粒度 | 全局 | 任务级 |
| 加载方式 | 每次请求 | 按需加载 |
| 复用性 | 低 | 高 |
| 可组合性 | 差 | 好 |

**使用场景：**

```typescript
// System Prompt：基础角色定义
const systemPrompt = `你是一个专业的前端工程师。`;

// Skill：特定任务指导
const codeReviewSkill = `
## 代码审查步骤
1. 获取 PR 变更
2. 检查安全性
3. 检查性能
4. 生成报告
`;

const deploymentSkill = `
## 部署步骤
1. 验证测试
2. 构建镜像
3. 部署到 K8s
4. 验证服务
`;

// 按需加载 Skill
const selectedSkill = userWantsDeployment ? deploymentSkill : codeReviewSkill;
```

---

### Q3: 如何管理多个 Skill？

> "如果有几十个 Skill，如何管理？"

**✅ 参考答案：**

**Skill 管理策略：**

```typescript
// Skill 注册中心
class SkillRegistry {
  private skills = new Map<string, Skill>();
  
  // 注册 Skill
  register(skill: Skill) {
    this.skills.set(skill.id, skill);
  }
  
  // 发现可用 Skill
  async discover(task: Task): Promise<Skill[]> {
    const relevant = [];
    for (const skill of this.skills.values()) {
      if (await skill.matches(task)) {
        relevant.push(skill);
      }
    }
    return relevant;
  }
  
  // 动态加载
  async load(skillId: string): Promise<LoadedSkill> {
    const skill = this.skills.get(skillId);
    return skill.load();
  }
}
```

**搜索 Skill 的工具：**

- skills.sh：85k+ 开源 Skill 仓库
- MCP Market：MCP Server 搜索

---

## 五、回答技巧总结

### 核心得分点

1. ✅ 能解释 Skill 是什么，为什么需要
2. ✅ 能说明 Skill 和 MCP 的区别
3. ✅ 能描述 Skill 的核心组成
4. ✅ 能设计简单的 Skill
5. ✅ 能说明 Skill 的使用场景

### 常见扣分点

1. ❌ 把 Skill 和 MCP 混为一谈
2. ❌ 说不清 Skill 的作用
3. ❌ 不知道 SKILL.md 的结构
4. ❌ 不知道何时用 Skill

---

## 六、自检清单

- [ ] 能解释 Skill 和 MCP 的区别
- [ ] 能说明为什么需要 Skill
- [ ] 能描述 SKILL.md 的基本结构
- [ ] 能设计一个简单的 Skill
- [ ] 能说明 Skill 的使用场景
- [ ] 能区分 Skill 和 System Prompt
