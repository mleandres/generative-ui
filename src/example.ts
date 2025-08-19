import { generateUI, FlatJsonObject } from './generative-ui';

const mockLLM = async (prompt: string): Promise<string> => {
  console.log('=== LLM PROMPT ===');
  console.log(prompt);
  console.log('=== LLM RESPONSE ===');
  
  const response = `<Table data-uuid="users-table-123">
  <columns>
    <column>name</column>
    <column>email</column>
    <column>role</column>
  </columns>
</Table>`;
  
  console.log(response);
  return response;
};

const sampleData: FlatJsonObject[] = [
  { name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  { name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
  { name: 'Bob Johnson', email: 'bob@example.com', role: 'User' }
];

async function runExample() {
  try {
    console.log('=== SAMPLE DATA ===');
    console.log(JSON.stringify(sampleData, null, 2));
    
    const component = await generateUI(sampleData, { llmFunction: mockLLM });
    
    console.log('=== GENERATED COMPONENT ===');
    console.log(component);
    console.log('✅ Success! Component generated successfully');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  runExample();
}