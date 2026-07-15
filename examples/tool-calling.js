/**
 * APIYI Chat Plugin - Example: Function Calling (Tool Use)
 * 函数调用示例
 *
 * Usage: node examples/tool-calling.js
 * Set environment variable APIYI_API_KEY or replace the placeholder below.
 */

const { chat_with_tools } = require('../handler');

const API_KEY = process.env.APIYI_API_KEY || 'sk-your-api-key-here';

// Define tools that the model can call
const tools = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: 'Get current weather for a given city',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: 'City name, e.g. "Beijing", "New York"' },
          unit: { type: 'string', enum: ['celsius', 'fahrenheit'], description: 'Temperature unit' }
        },
        required: ['city']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'calculate',
      description: 'Perform a mathematical calculation',
      parameters: {
        type: 'object',
        properties: {
          expression: { type: 'string', description: 'Mathematical expression, e.g. "2 + 3 * 4"' }
        },
        required: ['expression']
      }
    }
  }
];

// Simulated tool implementations
function executeTool(toolCall) {
  const name = toolCall.function.name;
  const args = JSON.parse(toolCall.function.arguments || '{}');

  switch (name) {
    case 'get_weather':
      return JSON.stringify({
        city: args.city,
        temperature: 22,
        unit: args.unit || 'celsius',
        condition: 'Sunny',
        humidity: 45
      });
    case 'calculate':
      try {
        var result = Function('"use strict"; return (' + args.expression + ')')();
        return JSON.stringify({ expression: args.expression, result: result });
      } catch (e) {
        return JSON.stringify({ error: 'Invalid expression: ' + e.message });
      }
    default:
      return JSON.stringify({ error: 'Unknown function: ' + name });
  }
}

async function main() {
  console.log('=== APIYI Function Calling Example ===\n');

  // Example 1: Weather query — model should call get_weather
  console.log('--- Example 1: Weather Query ---');
  const result1 = await chat_with_tools({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are a helpful assistant. Use tools when appropriate.' },
      { role: 'user', content: 'What is the weather in Beijing?' }
    ],
    tools: tools,
    tool_choice: 'auto'
  }, API_KEY);

  if (result1.success) {
    console.log('Model:', result1.model);
    console.log('Has tool calls:', result1.has_tool_calls);

    if (result1.has_tool_calls) {
      // Execute the tool calls
      for (var i = 0; i < result1.tool_calls.length; i++) {
        var tc = result1.tool_calls[i];
        console.log('Tool call:', tc.function.name, tc.function.arguments);
        var toolResult = executeTool(tc);
        console.log('Tool result:', toolResult);
      }

      // Continue the conversation with tool results
      console.log('\n--- Continuing conversation with tool results ---');
      var followupMessages = [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'What is the weather in Beijing?' }
      ];
      // Add assistant's tool call message
      followupMessages.push({
        role: 'assistant',
        content: null,
        tool_calls: result1.tool_calls
      });
      // Add tool response messages
      for (var j = 0; j < result1.tool_calls.length; j++) {
        followupMessages.push({
          role: 'tool',
          tool_call_id: result1.tool_calls[j].id,
          content: executeTool(result1.tool_calls[j])
        });
      }

      const result1b = await chat_with_tools({
        model: 'gpt-4o',
        messages: followupMessages,
        tools: tools,
        tool_choice: 'auto'
      }, API_KEY);

      if (result1b.success) {
        console.log('Final response:', result1b.content);
      } else {
        console.error('Error:', result1b.error, '-', result1b.message);
      }
    } else {
      console.log('Direct response:', result1.content);
    }
  } else {
    console.error('Error:', result1.error, '-', result1.message);
  }

  // Example 2: Math calculation
  console.log('\n--- Example 2: Math Calculation ---');
  const result2 = await chat_with_tools({
    model: 'gpt-4o',
    messages: [
      { role: 'user', content: 'What is 15 * 37 + 100?' }
    ],
    tools: tools,
    tool_choice: 'required'
  }, API_KEY);

  if (result2.success) {
    console.log('Has tool calls:', result2.has_tool_calls);
    if (result2.has_tool_calls) {
      result2.tool_calls.forEach(function (tc) {
        console.log('Tool:', tc.function.name, '| Args:', tc.function.arguments);
        console.log('Result:', executeTool(tc));
      });
    }
  } else {
    console.error('Error:', result2.error, '-', result2.message);
  }
}

main().catch(console.error);