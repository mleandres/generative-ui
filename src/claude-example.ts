import { generateUI, FlatJsonObject } from './generative-ui';
import { createClaudeFunction } from './claude-integration';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.error('❌ Error: ANTHROPIC_API_KEY environment variable is required');
  console.log('1. Copy .env.example to .env: cp .env.example .env');
  console.log('2. Edit .env and add your API key');
  process.exit(1);
}

const claudeFunction = createClaudeFunction({
  apiKey: API_KEY,
  model: 'claude-3-haiku-20240307',
  maxTokens: 300
});

const userData: FlatJsonObject[] = [
  { name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  { name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
  { name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Inactive' }
];

const productData: FlatJsonObject[] = [
  { name: 'iPhone 15', price: 999, category: 'Electronics', inStock: true },
  { name: 'MacBook Pro', price: 2499, category: 'Electronics', inStock: false },
  { name: 'iPad Air', price: 599, category: 'Electronics', inStock: true }
];

const settingsData: FlatJsonObject[] = [
  { setting: 'Dark Mode', value: 'enabled', type: 'boolean' },
  { setting: 'Language', value: 'English', type: 'string' },
  { setting: 'Max Upload Size', value: '10MB', type: 'string' }
];

async function testGenerativeUI() {
  console.log('🚀 Testing Generative UI with Claude Integration\n');

  const testCases = [
    { name: 'User Data', data: userData },
    { name: 'Product Data', data: productData },
    { name: 'Settings Data', data: settingsData }
  ];

  for (const testCase of testCases) {
    console.log(`=== Testing ${testCase.name} ===`);
    console.log('Data:', JSON.stringify(testCase.data, null, 2));
    
    try {
      const component = await generateUI(testCase.data, { llmFunction: claudeFunction });
      console.log('✅ Success! Generated component:', typeof component.type === 'string' ? component.type : component.type.name);
      console.log('Props:', Object.keys(component.props));
      console.log('');
    } catch (error) {
      console.error('❌ Error:', error instanceof Error ? error.message : error);
      console.log('');
    }
  }
}

// ES module entry point check
if (import.meta.url === `file://${process.argv[1]}`) {
  testGenerativeUI().then(() => {
    console.log('🎉 All tests completed!');
    process.exit(0);
  }).catch((error) => {
    console.error('💥 Test runner failed:', error);
    process.exit(1);
  });
}