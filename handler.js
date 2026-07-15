/**
 * APIYI Chat & Tool Calling Plugin - Handler
 * Version: 1.0.0
 * Author: kenyam6973
 *
 * Supports 400+ models via APIYI API (OpenAI-compatible).
 * Features: Chat completions, function calling, streaming (SSE), model listing.
 * Error handling: network errors, API errors, timeouts, rate limiting, retries.
 */

'use strict';

const BASE_URL = 'https://api.apiyi.com/v1';
const FALLBACK_URL = 'https://vip.apiyi.com/v1';
const DEFAULT_TIMEOUT = 60000;
const STREAM_TIMEOUT = 120000;
const RATE_LIMIT_STATUS = 429;
const MAX_RETRIES = 2;
const RETRY_DELAY = 2000;

// ============================================================
// Utilities
// ============================================================

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function buildHeaders(apiKey) {
  if (!apiKey) {
    throw {
      error: 'missing_api_key',
      message: 'API Key is required. / API Key 不能为空。',
      message_en: 'API Key is required.',
      message_zh: 'API Key 不能为空。'
    };
  }
  return {
    'Authorization': 'Bearer ' + apiKey,
    'Content-Type': 'application/json'
  };
}

/**
 * Enhanced fetch with timeout, retry, and structured error handling.
 * Retries on 429 (rate limit) and 5xx (server errors) and network failures.
 */
async function fetchWithRetry(url, options, timeout, retries) {
  const controller = new AbortController();
  const timeoutId = setTimeout(function () { controller.abort(); }, timeout);

  try {
    const response = await fetch(url, Object.assign({}, options, {
      signal: controller.signal
    }));
    clearTimeout(timeoutId);

    // Rate limited (429) — retry with backoff
    if (response.status === RATE_LIMIT_STATUS && retries > 0) {
      var retryAfter = parseInt(response.headers.get('retry-after') || '5', 10);
      await sleep(retryAfter * 1000);
      return fetchWithRetry(url, options, timeout, retries - 1);
    }

    // Server errors (5xx) — retry
    if (response.status >= 500 && retries > 0) {
      await sleep(RETRY_DELAY);
      return fetchWithRetry(url, options, timeout, retries - 1);
    }

    // Non-OK responses that aren't retryable
    if (!response.ok) {
      var errorBody;
      try { errorBody = await response.json(); }
      catch (e) { errorBody = { error: { message: response.statusText } }; }
      throw {
        error: 'api_error',
        status: response.status,
        message: 'API Error (' + response.status + '): ' +
          (errorBody.error ? errorBody.error.message : response.statusText) +
          ' / 接口错误 (' + response.status + ')',
        message_en: 'API Error (' + response.status + '): ' +
          (errorBody.error ? errorBody.error.message : response.statusText),
        message_zh: '接口错误 (' + response.status + ')：' +
          (errorBody.error ? errorBody.error.message : response.statusText),
        detail: errorBody
      };
    }

    return response;
  } catch (err) {
    clearTimeout(timeoutId);

    // Timeout
    if (err.name === 'AbortError') {
      throw {
        error: 'timeout',
        message: 'Request timed out after ' + timeout + 'ms. / 请求超时（' + timeout + 'ms）。',
        message_en: 'Request timed out after ' + timeout + 'ms.',
        message_zh: '请求超时（' + timeout + 'ms）。'
      };
    }

    // Already structured errors (from above throws)
    if (err.error) throw err;

    // Network errors — retry if possible
    if (retries > 0 && err instanceof TypeError) {
      await sleep(RETRY_DELAY);
      return fetchWithRetry(url, options, timeout, retries - 1);
    }

    throw {
      error: 'network_error',
      message: 'Network error: ' + err.message + ' / 网络错误：' + err.message,
      message_en: 'Network error: ' + err.message,
      message_zh: '网络错误：' + err.message,
      detail: err.message
    };
  }
}

/**
 * Execute a request with automatic fallback to backup URL.
 */
async function executeRequest(path, options, apiKey, timeout) {
  var primaryUrl = BASE_URL + path;
  try {
    return await fetchWithRetry(primaryUrl, options, timeout, MAX_RETRIES);
  } catch (err) {
    // Only try fallback for network/timeout errors (not API errors)
    if (err.error === 'timeout' || err.error === 'network_error') {
      var fallbackUrl = FALLBACK_URL + path;
      return fetchWithRetry(fallbackUrl, options, timeout, 0);
    }
    throw err;
  }
}

/**
 * Format an error into a standard response object.
 */
function formatError(err) {
  return {
    success: false,
    error: err.error || 'unknown_error',
    status: err.status || null,
    message: err.message || 'Unknown error occurred.',
    message_en: err.message_en || 'Unknown error occurred.',
    message_zh: err.message_zh || '发生未知错误。',
    detail: err.detail || null
  };
}

/**
 * Validate required parameters.
 */
function validateParams(model, messages) {
  if (!model) {
    return {
      error: 'missing_model',
      message: 'Model is required. / 模型不能为空。',
      message_en: 'Model is required.',
      message_zh: '模型不能为空。'
    };
  }
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return {
      error: 'missing_messages',
      message: 'Messages array is required and must not be empty. / 消息数组不能为空。',
      message_en: 'Messages array is required and must not be empty.',
      message_zh: '消息数组不能为空。'
    };
  }
  return null;
}

// ============================================================
// Tool 1: chat — Basic chat completion
// ============================================================

async function chat(args, apiKey) {
  var model = args.model;
  var messages = args.messages;

  var validation = validateParams(model, messages);
  if (validation) return Object.assign({ success: false }, validation);

  var body = { model: model, messages: messages };
  if (args.temperature !== undefined) body.temperature = args.temperature;
  if (args.max_tokens !== undefined) body.max_tokens = args.max_tokens;
  if (args.top_p !== undefined) body.top_p = args.top_p;

  try {
    var response = await executeRequest('/chat/completions', {
      method: 'POST',
      headers: buildHeaders(apiKey),
      body: JSON.stringify(body)
    }, apiKey, DEFAULT_TIMEOUT);

    var data = await response.json();
    var msg = (data.choices && data.choices[0] && data.choices[0].message) || {};

    return {
      success: true,
      model: data.model,
      content: msg.content || '',
      role: msg.role || 'assistant',
      finish_reason: (data.choices && data.choices[0] && data.choices[0].finish_reason) || null,
      usage: data.usage || null,
      raw: data
    };
  } catch (err) {
    return formatError(err);
  }
}

// ============================================================
// Tool 2: chat_with_tools — Chat with function calling
// ============================================================

async function chat_with_tools(args, apiKey) {
  var model = args.model;
  var messages = args.messages;

  var validation = validateParams(model, messages);
  if (validation) return Object.assign({ success: false }, validation);

  var body = { model: model, messages: messages };
  if (args.tools) body.tools = args.tools;
  if (args.tool_choice !== undefined) body.tool_choice = args.tool_choice;
  if (args.temperature !== undefined) body.temperature = args.temperature;
  if (args.max_tokens !== undefined) body.max_tokens = args.max_tokens;

  try {
    var response = await executeRequest('/chat/completions', {
      method: 'POST',
      headers: buildHeaders(apiKey),
      body: JSON.stringify(body)
    }, apiKey, DEFAULT_TIMEOUT);

    var data = await response.json();
    var msg = (data.choices && data.choices[0] && data.choices[0].message) || {};

    // Parse tool_calls if present
    var rawToolCalls = msg.tool_calls || [];
    var parsedToolCalls = rawToolCalls.map(function (tc) {
      return {
        id: tc.id,
        type: tc.type || 'function',
        function: {
          name: tc.function ? tc.function.name : null,
          arguments: tc.function ? tc.function.arguments : null
        }
      };
    });

    return {
      success: true,
      model: data.model,
      content: msg.content || '',
      role: msg.role || 'assistant',
      finish_reason: (data.choices && data.choices[0] && data.choices[0].finish_reason) || null,
      tool_calls: parsedToolCalls,
      has_tool_calls: parsedToolCalls.length > 0,
      usage: data.usage || null,
      raw: data
    };
  } catch (err) {
    return formatError(err);
  }
}

// ============================================================
// Tool 3: list_models — List available models
// ============================================================

async function list_models(args, apiKey) {
  try {
    var response = await executeRequest('/models', {
      method: 'GET',
      headers: buildHeaders(apiKey)
    }, apiKey, 30000);

    var data = await response.json();
    var models = (data.data || []).map(function (m) {
      return {
        id: m.id,
        object: m.object,
        created: m.created,
        owned_by: m.owned_by
      };
    });

    return {
      success: true,
      count: models.length,
      models: models,
      raw: data
    };
  } catch (err) {
    return formatError(err);
  }
}

// ============================================================
// Tool 4: stream_chat — Streaming chat completion (SSE)
// ============================================================

async function stream_chat(args, apiKey) {
  var model = args.model;
  var messages = args.messages;

  var validation = validateParams(model, messages);
  if (validation) return Object.assign({ success: false }, validation);

  var body = { model: model, messages: messages, stream: true };
  if (args.temperature !== undefined) body.temperature = args.temperature;
  if (args.max_tokens !== undefined) body.max_tokens = args.max_tokens;
  if (args.top_p !== undefined) body.top_p = args.top_p;

  try {
    var response = await executeRequest('/chat/completions', {
      method: 'POST',
      headers: buildHeaders(apiKey),
      body: JSON.stringify(body)
    }, apiKey, STREAM_TIMEOUT);

    // If no stream body, fall back to regular JSON response
    if (!response.body) {
      var fallbackData = await response.json();
      return {
        success: true,
        model: fallbackData.model,
        content: (fallbackData.choices && fallbackData.choices[0] && fallbackData.choices[0].message && fallbackData.choices[0].message.content) || '',
        finish_reason: (fallbackData.choices && fallbackData.choices[0] && fallbackData.choices[0].finish_reason) || null,
        streamed: false,
        message: 'Stream not available, returned as regular response. / 流式不可用，已返回常规响应。',
        raw: fallbackData
      };
    }

    // Read and parse SSE stream
    var reader = response.body.getReader();
    var decoder = new TextDecoder();
    var fullContent = '';
    var buffer = '';
    var finishReason = null;
    var modelUsed = model;
    var chunks = [];

    while (true) {
      var readResult = await reader.read();
      if (readResult.done) break;

      buffer += decoder.decode(readResult.value, { stream: true });
      var lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (var i = 0; i < lines.length; i++) {
        var trimmed = lines[i].trim();
        if (!trimmed || trimmed.charAt(0) === ':') continue;

        if (trimmed.indexOf('data: ') === 0) {
          var dataStr = trimmed.slice(6);
          if (dataStr === '[DONE]') continue;
          try {
            var chunk = JSON.parse(dataStr);
            if (chunk.model) modelUsed = chunk.model;
            var delta = chunk.choices && chunk.choices[0] && chunk.choices[0].delta;
            if (delta && delta.content) {
              fullContent += delta.content;
              chunks.push(delta.content);
            }
            if (chunk.choices && chunk.choices[0] && chunk.choices[0].finish_reason) {
              finishReason = chunk.choices[0].finish_reason;
            }
          } catch (e) {
            // Skip malformed JSON chunks
            continue;
          }
        }
      }
    }

    // Process any remaining buffer
    if (buffer.trim().indexOf('data: ') === 0) {
      var remaining = buffer.trim().slice(6);
      if (remaining !== '[DONE]') {
        try {
          var lastChunk = JSON.parse(remaining);
          var lastDelta = lastChunk.choices && lastChunk.choices[0] && lastChunk.choices[0].delta;
          if (lastDelta && lastDelta.content) {
            fullContent += lastDelta.content;
            chunks.push(lastDelta.content);
          }
          if (lastChunk.choices && lastChunk.choices[0] && lastChunk.choices[0].finish_reason) {
            finishReason = lastChunk.choices[0].finish_reason;
          }
        } catch (e) {
          // Skip
        }
      }
    }

    return {
      success: true,
      model: modelUsed,
      content: fullContent,
      chunks: chunks,
      chunk_count: chunks.length,
      finish_reason: finishReason,
      streamed: true
    };
  } catch (err) {
    return formatError(err);
  }
}

// ============================================================
// Main handler — Routes tool calls by name
// ============================================================

async function handler(args, apiKey) {
  var toolName = args.tool_name;

  switch (toolName) {
    case 'chat':
      return await chat(args, apiKey);
    case 'chat_with_tools':
      return await chat_with_tools(args, apiKey);
    case 'list_models':
      return await list_models(args, apiKey);
    case 'stream_chat':
      return await stream_chat(args, apiKey);
    default:
      return {
        success: false,
        error: 'unknown_tool',
        message: 'Unknown tool: ' + toolName +
          '. Available: chat, chat_with_tools, list_models, stream_chat' +
          ' / 未知工具：' + toolName + '。可用工具：chat, chat_with_tools, list_models, stream_chat',
        message_en: 'Unknown tool: ' + toolName +
          '. Available: chat, chat_with_tools, list_models, stream_chat',
        message_zh: '未知工具：' + toolName +
          '。可用工具：chat, chat_with_tools, list_models, stream_chat'
      };
  }
}

module.exports = { handler: handler, chat: chat, chat_with_tools: chat_with_tools, list_models: list_models, stream_chat: stream_chat };