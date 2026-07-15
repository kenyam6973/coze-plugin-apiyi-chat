# APIYI Chat & Tool Calling 插件

> 基于 APIYI API 的 Coze 插件，支持 400+ 主流 AI 模型的对话补全、函数调用与流式输出。

[English Documentation](./README_EN.md)

## 📌 简介

**APIYI Chat & Tool Calling** 是一个 Coze 插件，通过 APIYI 的 OpenAI 兼容 API 提供 400+ 个 AI 模型的访问能力。插件支持基础对话、函数调用（Function Calling）、流式输出（SSE）和模型列表查询，并具备完善的错误处理机制。

### ✨ 功能列表

| 功能 | 工具名 | 说明 |
|------|--------|------|
| 基础对话 | `chat` | 支持多轮对话，可配置 temperature、max_tokens、top_p |
| 函数调用 | `chat_with_tools` | 支持 OpenAI 格式的 tools 参数和 tool_choice 控制 |
| 流式输出 | `stream_chat` | SSE 流式返回，实时获取生成内容 |
| 模型列表 | `list_models` | 查询所有可用模型 |

### 🤖 支持的模型

插件支持 400+ 个模型，以下是主要模型：

| 厂商 | 模型 |
|------|------|
| OpenAI | gpt-4o, gpt-4o-mini, gpt-5-chat-latest, o3, o4-mini |
| Anthropic | claude-sonnet-4-5, claude-opus-4-5, claude-haiku-4-5 |
| Google | gemini-2.5-pro, gemini-2.5-flash, gemini-3-pro-preview |
| DeepSeek | deepseek-chat, deepseek-r1, deepseek-coder |
| xAI | grok-4, grok-3 |
| 阿里巴巴 | qwen-max |
| 智谱AI | glm-4 |

## 📦 安装配置

### 1. 获取 API Key

前往 [APIYI 官网](https://api.apiyi.com) 注册并获取 API Key（以 `sk-` 开头）。

### 2. 配置插件凭证

在 Coze 插件配置中，将 `api_key` 凭证设置为您获取的 APIYI API Key。

```json
{
  "credentials": {
    "api_key": "sk-your-api-key-here"
  }
}
```

### 3. API 端点

| 端点 | URL |
|------|-----|
| 主地址 | `https://api.apiyi.com/v1` |
| 备用地址 | `https://vip.apiyi.com/v1` |

插件会自动在主地址不可用时切换到备用地址。

## 🚀 使用示例

### 示例 1：基础对话

```javascript
const { chat } = require('./handler');

const result = await chat({
  model: 'gpt-4o-mini',
  messages: [
    { role: 'system', content: '你是一个友好的助手。' },
    { role: 'user', content: '用三句话介绍一下量子计算。' }
  ],
  temperature: 0.7,
  max_tokens: 1024
}, 'sk-your-api-key');

console.log(result.content);
// 输出: 量子计算是一种利用量子力学原理进行计算的技术...
```

### 示例 2：函数调用（Function Calling）

```javascript
const { chat_with_tools } = require('./handler');

const result = await chat_with_tools({
  model: 'gpt-4o',
  messages: [
    { role: 'user', content: '北京今天天气怎么样？' }
  ],
  tools: [{
    type: 'function',
    function: {
      name: 'get_weather',
      description: '获取指定城市的天气信息',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: '城市名称' }
        },
        required: ['city']
      }
    }
  }],
  tool_choice: 'auto'
}, 'sk-your-api-key');

if (result.has_tool_calls) {
  console.log('模型请求调用函数:', result.tool_calls);
  // 处理函数调用...
} else {
  console.log('模型回复:', result.content);
}
```

### 示例 3：流式输出

```javascript
const { stream_chat } = require('./handler');

const result = await stream_chat({
  model: 'claude-sonnet-4-5',
  messages: [
    { role: 'user', content: '写一首关于秋天的诗。' }
  ],
  temperature: 0.9
}, 'sk-your-api-key');

if (result.success) {
  console.log('完整内容:', result.content);
  console.log('分块数量:', result.chunk_count);
}
```

### 示例 4：列出可用模型

```javascript
const { list_models } = require('./handler');

const result = await list_models({}, 'sk-your-api-key');

if (result.success) {
  console.log(`共 ${result.count} 个可用模型`);
  result.models.forEach(m => console.log(`- ${m.id}`));
}
```

更多示例请查看 [examples/](./examples/) 目录。

## 🔧 错误处理

插件内置完善的错误处理机制，所有错误均返回统一格式的响应：

### 错误响应格式

```json
{
  "success": false,
  "error": "error_type",
  "status": 429,
  "message": "Rate limited. Please retry after a few seconds. / 请求过于频繁，请稍后重试。",
  "message_en": "Rate limited. Please retry after a few seconds.",
  "message_zh": "请求过于频繁，请稍后重试。",
  "detail": { ... }
}
```

### 错误类型

| 错误类型 | 说明 | 处理方式 |
|----------|------|----------|
| `missing_api_key` | API Key 未配置 | 检查凭证配置 |
| `missing_model` | 未指定模型 | 检查 model 参数 |
| `missing_messages` | 消息数组为空 | 检查 messages 参数 |
| `timeout` | 请求超时 | 插件自动重试，仍失败请检查网络 |
| `rate_limited` | 请求频率超限 | 插件自动重试（遵守 retry-after） |
| `api_error` | API 返回错误 | 查看 status 和 detail 字段 |
| `network_error` | 网络连接失败 | 插件自动重试和切换备用地址 |
| `unknown_tool` | 未知工具名 | 检查 tool_name 参数 |

### 自动重试机制

- **429 限流**：自动等待 `retry-after` 后重试（最多 2 次）
- **5xx 服务器错误**：延迟 2 秒后重试（最多 2 次）
- **网络错误**：延迟 2 秒后重试，并自动切换到备用地址

## 📁 项目结构

```
apiyi-chat-plugin/
├── plugin.json           # Coze 插件配置
├── handler.js            # 核心处理逻辑
├── README.md             # 中文文档
├── README_EN.md          # 英文文档
├── LICENSE               # MIT 许可证
├── SUBMISSION.md         # 悬赏提交说明
└── examples/
    ├── basic-chat.js     # 基础对话示例
    ├── tool-calling.js   # 函数调用示例
    └── stream-chat.js    # 流式输出示例
```

## 📄 许可证

[MIT License](./LICENSE) © 2025 kenyam6973