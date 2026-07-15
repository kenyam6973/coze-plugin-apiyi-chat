/**
 * APIYI Chat Plugin - Example: Basic Chat
 * 基础对话示例
 *
 * Usage: node examples/basic-chat.js
 * Set environment variable APIYI_API_KEY or replace the placeholder below.
 */

const { chat } = require('../handler');

const API_KEY = process.env.APIYI_API_KEY || 'sk-your-api-key-here';

async function main() {
  console.log('=== APIYI Basic Chat Example ===\n');

  // Example 1: Simple single-turn conversation
  console.log('--- Example 1: Simple Q&A ---');
  const result1 = await chat({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'user', content: 'What are the three laws of robotics?' }
    ],
    temperature: 0.7,
    max_tokens: 512
  }, API_KEY);

  if (result1.success) {
    console.log('Model:', result1.model);
    console.log('Response:', result1.content);
    console.log('Tokens used:', result1.usage);
  } else {
    console.error('Error:', result1.error, '-', result1.message);
  }

  console.log('\n--- Example 2: Multi-turn conversation ---');
  // Example 2: Multi-turn conversation with system prompt
  const result2 = await chat({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a concise science tutor. Answer in under 100 words.' },
      { role: 'user', content: 'What is a black hole?' },
      { role: 'assistant', content: 'A black hole is a region of spacetime where gravity is so strong that nothing can escape, including light.' },
      { role: 'user', content: 'How are they formed?' }
    ],
    temperature: 0.5,
    max_tokens: 256
  }, API_KEY);

  if (result2.success) {
    console.log('Model:', result2.model);
    console.log('Response:', result2.content);
  } else {
    console.error('Error:', result2.error, '-', result2.message);
  }

  // Example 3: Using a different model (DeepSeek)
  console.log('\n--- Example 3: Using DeepSeek model ---');
  const result3 = await chat({
    model: 'deepseek-chat',
    messages: [
      { role: 'user', content: '用中文写一句关于编程的名言。' }
    ],
    temperature: 0.9
  }, API_KEY);

  if (result3.success) {
    console.log('Model:', result3.model);
    console.log('Response:', result3.content);
  } else {
    console.error('Error:', result3.error, '-', result3.message);
  }
}

main().catch(console.error);