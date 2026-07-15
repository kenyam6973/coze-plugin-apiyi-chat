# APIYI Chat & Tool Calling Plugin

> A Coze plugin powered by APIYI API, supporting 400+ mainstream AI models for chat completions, function calling, and streaming.

[中文文档](./README.md)

## 📌 Overview

**APIYI Chat & Tool Calling** is a Coze plugin that provides access to 400+ AI models through APIYI's OpenAI-compatible API. The plugin supports basic chat, function calling (tool use), streaming output (SSE), and model listing, with comprehensive error handling.

### ✨ Features

| Feature | Tool Name | Description |
|---------|-----------|-------------|
| Basic Chat | `chat` | Multi-turn conversations with temperature, max_tokens, top_p support |
| Function Calling | `chat_with_tools` | OpenAI-format tools parameter and tool_choice control |
| Streaming | `stream_chat` | SSE streaming for real-time content generation |
| Model Listing | `list_models` | Query all available models |

### 🤖 Supported Models

The plugin supports 400+ models. Key models include:

| Provider | Models |
|----------|--------|
| OpenAI | gpt-4o, gpt-4o-mini, gpt-5-chat-latest, o3, o4-mini |
| Anthropic | claude-sonnet-4-5, claude-opus-4-5, claude-haiku-4-5 |
| Google | gemini-2.5-pro, gemini-2.5-flash, gemini-3-pro-preview |
| DeepSeek | deepseek-chat, deepseek-r1, deepseek-coder |
| xAI | grok-4, grok-3 |
| Alibaba | qwen-max |
| Zhipu AI | glm-4 |

## 📦 Installation & Configuration

### 1. Get Your API Key

Visit [APIYI](https://api.apiyi.com) to register and obtain your API Key (starts with `sk-`).

### 2. Configure Plugin Credentials

Set the `api_key` credential in your Coze plugin configuration:

```json
{
  "credentials": {
    "api_key": "sk-your-api-key-here"
  }
}
```

### 3. API Endpoints

| Endpoint | URL |
|----------|-----|
| Primary | `https://api.apiyi.com/v1` |
| Fallback | `https://vip.apiyi.com/v1` |

The plugin automatically falls back to the alternate URL when the primary is unavailable.

## 🚀 Usage Examples

### Example 1: Basic Chat

```javascript
const { chat } = require('./handler');

const result = await chat({
  model: 'gpt-4o-mini',
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Explain quantum computing in three sentences.' }
  ],
  temperature: 0.7,
  max_tokens: 1024
}, 'sk-your-api-key');

console.log(result.content);
// Output: Quantum computing is a technology that leverages quantum mechanics...
```

### Example 2: Function Calling

```javascript
const { chat_with_tools } = require('./handler');

const result = await chat_with_tools({
  model: 'gpt-4o',
  messages: [
    { role: 'user', content: 'What is the weather in Beijing today?' }
  ],
  tools: [{
    type: 'function',
    function: {
      name: 'get_weather',
      description: 'Get weather information for a given city',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: 'City name' }
        },
        required: ['city']
      }
    }
  }],
  tool_choice: 'auto'
}, 'sk-your-api-key');

if (result.has_tool_calls) {
  console.log('Model requested function call:', result.tool_calls);
  // Handle the tool call...
} else {
  console.log('Model response:', result.content);
}
```

### Example 3: Streaming Chat

```javascript
const { stream_chat } = require('./handler');

const result = await stream_chat({
  model: 'claude-sonnet-4-5',
  messages: [
    { role: 'user', content: 'Write a poem about autumn.' }
  ],
  temperature: 0.9
}, 'sk-your-api-key');

if (result.success) {
  console.log('Full content:', result.content);
  console.log('Chunk count:', result.chunk_count);
}
```

### Example 4: List Available Models

```javascript
const { list_models } = require('./handler');

const result = await list_models({}, 'sk-your-api-key');

if (result.success) {
  console.log(`${result.count} models available`);
  result.models.forEach(m => console.log(`- ${m.id}`));
}
```

For more examples, see the [examples/](./examples/) directory.

## 🔧 Error Handling

The plugin includes comprehensive error handling. All errors return a unified response format:

### Error Response Format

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

### Error Types

| Error Type | Description | Resolution |
|------------|-------------|------------|
| `missing_api_key` | API Key not configured | Check credential configuration |
| `missing_model` | No model specified | Check the model parameter |
| `missing_messages` | Messages array is empty | Check the messages parameter |
| `timeout` | Request timed out | Plugin auto-retries; check network if persistent |
| `rate_limited` | Rate limit exceeded | Plugin auto-retries (respects retry-after) |
| `api_error` | API returned an error | Check status and detail fields |
| `network_error` | Network connection failed | Plugin auto-retries and switches to fallback URL |
| `unknown_tool` | Unknown tool name | Check the tool_name parameter |

### Auto-Retry Mechanism

- **429 Rate Limiting**: Automatically waits for `retry-after` then retries (max 2 attempts)
- **5xx Server Errors**: Retries after 2-second delay (max 2 attempts)
- **Network Errors**: Retries after 2-second delay, automatically switches to fallback URL

## 📁 Project Structure

```
apiyi-chat-plugin/
├── plugin.json           # Coze plugin configuration
├── handler.js            # Core handler logic
├── README.md             # Chinese documentation
├── README_EN.md          # English documentation
├── LICENSE               # MIT License
├── SUBMISSION.md         # Bounty submission notes
└── examples/
    ├── basic-chat.js     # Basic chat example
    ├── tool-calling.js   # Function calling example
    └── stream-chat.js    # Streaming chat example
```

## 📄 License

[MIT License](./LICENSE) © 2025 kenyam6973