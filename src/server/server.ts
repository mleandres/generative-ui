import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { FlatJsonObject, DashboardData } from '../generative-ui';
import { createClaudeFunction } from '../claude-integration';
import { createSmartPrompt } from '../engine/smart-prompt';
import { parseSchema } from '../engine/validator';
import { renderComponent } from '../engine/renderer';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Claude function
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
  maxTokens: 500
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Generative UI API Server' });
});

// Smart UI generation endpoint
app.post('/api/generate-ui', async (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data) {
      return res.status(400).json({ 
        error: 'Invalid request: data is required' 
      });
    }

    console.log(`🧠 Smart UI generation for data structure`);
    
    // Use unified smart prompt that lets LLM decide
    const prompt = createSmartPrompt(data);
    const llmResponse = await claudeFunction(prompt);
    
    // Parse and validate the response
    const validationResult = parseSchema(llmResponse.trim());
    
    if (!validationResult.success) {
      const errorMessages = validationResult.errors?.map(e => e.message).join(', ') || 'Unknown validation error';
      throw new Error(`Schema validation failed: ${errorMessages}`);
    }
    
    if (!validationResult.schema) {
      throw new Error('No schema generated');
    }

    // Generate the actual component
    const result = renderComponent({
      schema: validationResult.schema,
      data: data as any // Type assertion since we handle both cases
    });

    // Extract result info based on component type
    let resultType;
    if (validationResult.schema.type === 'Dashboard') {
      const dashboardSchema = validationResult.schema as any;
      resultType = {
        type: 'Dashboard',
        dataUuid: dashboardSchema.dataUuid,
        sections: dashboardSchema.sections.length,
        categories: dashboardSchema.sections.map((s: any) => s.dataKey)
      };
    } else {
      resultType = {
        type: validationResult.schema.type,
        props: Object.keys(result.props),
        dataUuid: validationResult.schema.dataUuid
      };
    }
    
    res.json({ 
      success: true,
      ui: resultType,
      message: `Generated ${resultType.type} successfully`
    });
    
  } catch (error) {
    console.error('❌ UI generation error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Generative UI API Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🎨 Smart UI API: POST http://localhost:${PORT}/api/generate-ui`);
  console.log(`   - Single component: send array of objects`);
  console.log(`   - Dashboard: send object with array values`);
});