/**
 * APIYI Chat Plugin - Example: Streaming Chat
 * 流式输出示例
 *
 * Usage: node examples/stream-chat.js
 * Set environment variable APIYI_API_KEY or replace the placeholder below.
 */

const { stream_chat } = require('../handler');

const API_KEY = process.env.APIYI_API_KEY || 'sk-your-api-key-here';

async function main() {
  console.log('=== APIYI Streaming Chat Example ===\n');

  // Example 1: Stream a story generation
  console.log('--- Example 1: Story Generation (Streaming) ---');
  const result1 = await stream_chat({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a creative storyteller.' },
      { role: 'user', content: 'Write a short story about a robot learning to paint.' }
    ],
    temperature: 0.9,
    max_tokens: 1024
  }, API_KEY);

  if (result1.success) {
    console.log('Model:', result1.model);
    console.log('Streamed:', result1.streamed);
    console.log('Chunk count:', result1.chunk_count);
    console.log('Finish reason:', result1.finish_reason);
    console.log('\n--- Full Content ---');
    console.log(result1.content);
    console.log('--- End ---\n');
  } else {
    console.error('Error:', result1.error, '-', result1.message);
  }

  // Example 2: Stream with Claude model
  console.log('--- Example 2: Claude Streaming ---');
  const result2 = await stream_chat({
    model: 'claude-sonnet-4-5',
    messages: [
      { role: 'user', content: 'Explain the concept of recursion in programming with a simple example.' }
    ],
    temperature: 0.5,
    max_tokens: 512
  }, API_KEY);

  if (result2.success) {
    console.log('Model:', result2.model);
    console.log('Chunk count:', result2.chunk_count);
    console.log('\n--- Full Content ---');
    console.log(result2.content);
    console.log('--- End ---\n');
  } else {
    console.error('Error:', result2.error, '-', result2.message);
  }

  // Example 3: Stream with Gemini model
  console.log('--- Example 3: Gemini Streaming ---');
  const result3 = await stream_chat({
    model: 'gemini-2.5-flash',
    messages: [
      { role: 'user', content: 'List 5 interesting facts about the ocean.' }
    ],
    temperature: 0.7,
    max_tokens: 256
  }, API_KEY);

  if (result3.success) {
    console.log('Model:', result3.model);
    console.log('Chunk count:', result3.chunk_count);
    console.log('\n--- Full Content ---');
    console.log(result3.content);
    console.log('--- End ---\n');
  } else {
    console.error('Error:', result3.error, '-', result3.message);
  }
}

main().catch(console.error);