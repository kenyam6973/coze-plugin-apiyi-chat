# APIYI Chat & Tool Calling — 悬赏提交说明 / Bounty Submission

## 📋 提交信息

- **悬赏方向**: Direction 3 — Chat and Tool Calling Plugins
- **插件名称**: apiyi-chat-generator
- **版本**: 1.0.0
- **作者**: kenyam6973
- **仓库链接**: https://github.com/kenyam6973/coze-plugin-apiyi-chat

## ✅ 功能清单

### 工具函数（4个）

| # | 工具 | 功能 | 状态 |
|---|------|------|------|
| 1 | `chat` | 基础对话补全，支持 system/user/assistant 多轮消息，可配置 temperature、max_tokens、top_p | ✅ 完成 |
| 2 | `chat_with_tools` | 带函数调用的对话，支持 OpenAI 格式的 tools 参数和 tool_choice 控制，解析 tool_calls 响应 | ✅ 完成 |
| 3 | `list_models` | 查询 APIYI 所有可用模型列表（GET /v1/models） | ✅ 完成 |
| 4 | `stream_chat` | 流式输出对话，解析 SSE 格式数据，返回完整内容和分块数组 | ✅ 完成 |

### 支持的模型（5+ 主流模型 ✅）

| 厂商 | 模型数 | 主要模型 |
|------|--------|----------|
| OpenAI | 5+ | gpt-4o, gpt-4o-mini, gpt-5-chat-latest, o3, o4-mini |
| Anthropic | 3 | claude-sonnet-4-5, claude-opus-4-5, claude-haiku-4-5 |
| Google | 3 | gemini-2.5-pro, gemini-2.5-flash, gemini-3-pro-preview |
| DeepSeek | 3 | deepseek-chat, deepseek-r1, deepseek-coder |
| xAI | 2 | grok-4, grok-3 |
| Alibaba | 1 | qwen-max |
| Zhipu AI | 1 | glm-4 |
| **总计** | **18+** | (APIYI 支持 400+ 模型) |

### 错误处理

| 错误类型 | 处理方式 | 状态 |
|----------|----------|------|
| 网络错误 | 自动重试 + 切换备用地址 | ✅ |
| API 错误 | 结构化错误响应，包含状态码和详情 | ✅ |
| 超时处理 | AbortController 超时控制，自动重试 | ✅ |
| 限流处理 (429) | 遵守 retry-after 头，自动延迟重试 | ✅ |
| 参数错误 | 输入验证，友好错误提示 | ✅ |
| 服务器错误 (5xx) | 自动延迟重试（最多2次） | ✅ |
| 双语错误信息 | 所有错误消息同时包含中英文 | ✅ |

## 📁 文件清单

| 文件 | 说明 | 行数 |
|------|------|------|
| `plugin.json` | Coze 插件配置，含4个工具定义和18个模型选项 | ~272 |
| `handler.js` | 核心处理逻辑，单文件实现4个工具 | ~451 |
| `README.md` | 中文文档 | ~206 |
| `README_EN.md` | 英文文档 | ~206 |
| `LICENSE` | MIT 开源许可证 | ~21 |
| `examples/basic-chat.js` | 基础对话示例 | ~74 |
| `examples/tool-calling.js` | 函数调用示例 | ~164 |
| `examples/stream-chat.js` | 流式输出示例 | ~83 |

## 📝 自评 Checklist

### Premium 级要求

- [x] 支持 5+ 主流模型（实际支持 18+ 预配置模型，APIYI 支持 400+）
- [x] 健壮的错误处理（超时、限流、参数错误、网络错误、API错误）
- [x] 中英双语 README（README.md + README_EN.md）
- [x] 3+ 使用示例（4个示例 + 3个独立示例文件）
- [x] MIT 开源许可证
- [x] 单文件代码 < 500 行（handler.js 451 行）

### 技术质量

- [x] API Key 使用 credential 变量，未硬编码
- [x] 所有 fetch 调用均有 try-catch
- [x] 错误信息友好，返回中文 + 英文提示
- [x] 模型列表在 plugin.json 中作为 options 提供
- [x] 支持多轮对话（messages 数组）
- [x] 支持函数调用（tools 参数 + tool_calls 解析）
- [x] 支持流式输出（SSE 解析）
- [x] 自动重试机制（429/5xx/网络错误）
- [x] 备用地址自动切换
- [x] 参数输入验证

### 代码规范

- [x] 统一的响应格式（success/error/message/message_en/message_zh/detail）
- [x] 清晰的代码注释（中英文）
- [x] 模块化导出（module.exports = { handler, chat, chat_with_tools, list_models, stream_chat }）
- [x] 'use strict' 模式
- [x] 无外部依赖（纯 fetch API）

## 🚀 快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/kenyam6973/coze-plugin-apiyi-chat.git
cd coze-plugin-apiyi-chat

# 2. 设置 API Key（在 Coze 插件配置中设置 credential）

# 3. 运行示例
node examples/basic-chat.js
node examples/tool-calling.js
node examples/stream-chat.js
```

## 📄 许可证

MIT License © 2025 kenyam6973