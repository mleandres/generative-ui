import { TestCase } from './test-cases';
import { createPrompt } from '../engine/prompt';
import { parseSchema } from '../engine/validator';
import { ComponentSchema, CardSchema, ListSchema, GridSchema } from '../types/schema';
import fs from 'fs';
import path from 'path';

export interface DetailedScore {
  appropriateness: number;    // Right component for data type (0-100)
  efficiency: number;         // Simplest solution that works (0-100)
  usability: number;         // Good UX patterns (0-100)
  architecture: number;      // Proper composition (0-100)
  overall: number;           // Weighted average
}

export interface EvaluationResult {
  testCase: string;
  success: boolean;
  actualComponentType?: string;
  expectedComponentType: string;
  validSchema: boolean;
  featuresFound: string[];
  featuresExpected: string[];
  score: number; // 0-100
  detailedScore: DetailedScore;
  errors: string[];
  llmResponse?: string;
  executionTime: number;
}

export interface EvaluationSummary {
  totalTests: number;
  passed: number;
  failed: number;
  averageScore: number;
  categoryBreakdown: Record<string, { passed: number; total: number; avgScore: number }>;
  results: EvaluationResult[];
}

export class UISchemaEvaluator {
  private llmFunction: (prompt: string) => Promise<string>;
  private logDir: string;
  private useMockLLM: boolean;

  constructor(llmFunction: (prompt: string) => Promise<string>, options: { useMockLLM?: boolean } = {}) {
    this.llmFunction = llmFunction;
    this.useMockLLM = options.useMockLLM || false;
    this.logDir = path.join(process.cwd(), 'evaluation-logs');
    
    // Ensure log directory exists
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private writeLog(testCase: string, data: any) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${testCase}_${timestamp}.json`;
    const filepath = path.join(this.logDir, filename);
    
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
    console.log(`📝 Log saved: ${filename}`);
  }

  private async mockLLMFunction(prompt: string): Promise<string> {
    console.log('🤖 Mock LLM called');
    
    // Return different mock responses based on test case data
    // Check for specific patterns first, then generic ones
    if (prompt.includes('product-grid') || (prompt.includes('iPhone') && prompt.includes('MacBook'))) {
      return `<Grid data-uuid="product-grid" columns="2">
  <Card data-uuid="card-1" title-field="name">
    <Text>name</Text>
    <Text>price</Text>
    <Text>category</Text>
  </Card>
  <Card data-uuid="card-2" title-field="name">
    <Text>name</Text>
    <Text>price</Text>
    <Text>category</Text>
  </Card>
</Grid>`;
    }
    
    if (prompt.includes('profile-tabs') || (prompt.includes('personal') && prompt.includes('activity'))) {
      return `<Tabs data-uuid="profile-tabs">
  <tab title="Personal" data-key="personal">
    <List data-uuid="personal-info">
      <KeyValue key="Name" value-field="field"/>
      <KeyValue key="Email" value-field="value"/>
    </List>
  </tab>
  <tab title="Activity" data-key="activity">
    <Table data-uuid="activity-table">
      <columns>
        <column>action</column>
        <column>timestamp</column>
      </columns>
    </Table>
  </tab>
</Tabs>`;
    }
    
    if (prompt.includes('John Doe') || prompt.includes('simple-user-list')) {
      return `<Table data-uuid="users-table">
  <columns>
    <column>name</column>
    <column>email</column>
    <column>role</column>
    <column>status</column>
  </columns>
</Table>`;
    }
    
    
    if (prompt.includes('setting') || prompt.includes('configuration')) {
      return `<List data-uuid="settings-list">
  <KeyValue key="Theme" value-field="theme"/>
  <KeyValue key="Language" value-field="language"/>
  <KeyValue key="Notifications" value-field="notifications"/>
</List>`;
    }
    
    if (prompt.includes('tag') || prompt.includes('React') || prompt.includes('simple-tags')) {
      return `<List data-uuid="tags-list">
  <Text>tag</Text>
  <Text>tag</Text>
  <Text>tag</Text>
</List>`;
    }
    
    if (prompt.includes('article-cards') || prompt.includes('articles') || prompt.includes('rich-content')) {
      return `<Card data-uuid="article-card" title-field="title">
  <Text>title</Text>
  <Text>author</Text>
  <Text>summary</Text>
  <Text>category</Text>
</Card>`;
    }
    
    
    // Default mock response
    return `<Card data-uuid="default-card" title-field="title">
  <Text>title</Text>
  <Text>author</Text>
  <Text>summary</Text>
</Card>`;
  }

  async evaluateTestCase(testCase: TestCase): Promise<EvaluationResult> {
    const startTime = Date.now();
    const result: EvaluationResult = {
      testCase: testCase.name,
      success: false,
      expectedComponentType: testCase.expectedComponentType,
      validSchema: false,
      featuresFound: [],
      featuresExpected: testCase.expectedFeatures || [],
      score: 0,
      detailedScore: {
        appropriateness: 0,
        efficiency: 0,
        usability: 0,
        architecture: 0,
        overall: 0
      },
      errors: [],
      executionTime: 0
    };

    let logData: any;

    try {
      // Generate prompt and get LLM response
      const prompt = createPrompt(testCase.data);
      const llmResponse = this.useMockLLM 
        ? await this.mockLLMFunction(prompt)
        : await this.llmFunction(prompt);
      result.llmResponse = llmResponse;

      // Log the evaluation data
      logData = {
        testCase: testCase.name,
        description: testCase.description,
        expectedComponentType: testCase.expectedComponentType,
        expectedFeatures: testCase.expectedFeatures,
        inputData: testCase.data,
        prompt: prompt,
        llmResponse: llmResponse,
        timestamp: new Date().toISOString()
      };

      // Validate schema
      const validation = parseSchema(llmResponse.trim());
      result.validSchema = validation.success;
      
      // Add validation results to log
      logData.validation = validation;

      if (!validation.success) {
        result.errors.push(...(validation.errors?.map(e => e.message) || ['Unknown validation error']));
        result.score = 0;
        return result;
      }

      if (!validation.schema) {
        result.errors.push('No schema generated');
        return result;
      }

      // Extract component type and features
      result.actualComponentType = validation.schema.type;
      result.featuresFound = this.extractFeatures(validation.schema);

      // Calculate detailed scores
      result.detailedScore = this.calculateDetailedScore(testCase, validation.schema, result.featuresFound);
      result.score = result.detailedScore.overall;
      result.success = result.score >= 65; // 65% threshold for success

      // Add final results to log
      logData.evaluationResult = result;

    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : 'Unknown error');
      result.score = 0;
      
      // Add error to log if logData exists
      if (typeof logData !== 'undefined') {
        logData.error = error instanceof Error ? error.message : 'Unknown error';
        logData.evaluationResult = result;
      }
    } finally {
      result.executionTime = Date.now() - startTime;
      
      // Write log file if logData exists
      if (typeof logData !== 'undefined') {
        logData.evaluationResult = { ...logData.evaluationResult, executionTime: result.executionTime };
        this.writeLog(testCase.name, logData);
      }
    }

    return result;
  }

  async evaluateMultiple(testCases: TestCase[]): Promise<EvaluationSummary> {
    console.log(`🧪 Running ${testCases.length} evaluation tests...\n`);
    
    const results: EvaluationResult[] = [];
    
    for (const testCase of testCases) {
      console.log(`Testing: ${testCase.name} (${testCase.description})`);
      const result = await this.evaluateTestCase(testCase);
      results.push(result);
      
      const status = result.success ? '✅' : '❌';
      console.log(`${status} ${result.actualComponentType} (Score: ${result.score}%)`);
      if (result.errors.length > 0) {
        console.log(`   Errors: ${result.errors.join(', ')}`);
      }
      console.log('');
    }

    return this.generateSummary(testCases, results);
  }

  private extractFeatures(schema: ComponentSchema): string[] {
    const features: string[] = [];

    switch (schema.type) {
      case 'Table':
        features.push(...schema.columns);
        break;
      case 'Card':
        const cardSchema = schema as CardSchema;
        features.push(...cardSchema.components.map(c => c.type === 'Text' ? c.field : c.key));
        if (cardSchema.titleField) {
          features.push('title-field');
        }
        break;
      case 'List':
        const listSchema = schema as ListSchema;
        features.push(...listSchema.components.map(c => c.type === 'Text' ? c.field : c.key));
        break;
      case 'Grid':
        const gridSchema = schema as any;
        if (gridSchema.components) {
          // Extract features from nested components
          for (const component of gridSchema.components) {
            features.push(...this.extractFeatures(component));
          }
        }
        break;
      case 'Tabs':
        const tabsSchema = schema as any;
        if (tabsSchema.tabs) {
          // Extract data keys from tabs
          features.push(...tabsSchema.tabs.map((tab: any) => tab.dataKey));
        }
        break;
    }

    return features;
  }

  private calculateDetailedScore(testCase: TestCase, schema: ComponentSchema, _featuresFound: string[]): DetailedScore {
    // 1. Appropriateness: How well does this component fit the data?
    const appropriateness = this.evaluateAppropriateness(testCase, schema);
    
    // 2. Efficiency: Is this the simplest solution that works?
    const efficiency = this.evaluateEfficiency(testCase, schema);
    
    // 3. Usability: Does this follow good UX patterns?
    const usability = this.evaluateUsability(testCase, schema);
    
    // 4. Architecture: Is the component composition well-designed?
    const architecture = this.evaluateArchitecture(schema);
    
    // Weighted average (appropriateness is most important)
    const overall = Math.round(
      appropriateness * 0.4 +  // 40% - most important
      efficiency * 0.25 +      // 25% - keep it simple
      usability * 0.20 +       // 20% - good UX
      architecture * 0.15      // 15% - proper composition
    );
    
    return {
      appropriateness: Math.round(appropriateness),
      efficiency: Math.round(efficiency),
      usability: Math.round(usability),
      architecture: Math.round(architecture),
      overall
    };
  }

  private evaluateAppropriateness(testCase: TestCase, schema: ComponentSchema): number {
    const expectedType = testCase.expectedComponentType;
    
    // Perfect match
    if (schema.type === expectedType) {
      return 100;
    }
    
    // Good composition: Layout + expected data component
    if (schema.type === 'Grid') {
      const gridSchema = schema as any;
      if (gridSchema.components && gridSchema.components.length > 0) {
        const dataComponentType = gridSchema.components[0].type;
        if (dataComponentType === expectedType) {
          return 90; // Grid + correct data component is great
        }
      }
    }
    
    if (schema.type === 'Tabs') {
      if (expectedType === 'Tabs') {
        return 100; // Perfect match for tabs expectation
      }
      // Tabs organizing data components is good but not as direct
      return 80;
    }
    
    if (schema.type === 'Grid') {
      const gridSchema = schema as GridSchema;
      if (gridSchema.components && gridSchema.components.length > 0) {
        const dataComponentType = gridSchema.components[0].type;
        if (dataComponentType === expectedType) {
          return 75; // Grid can be over-engineered for simple data
        }
      }
    }
    
    // Related but not ideal
    if ((expectedType === 'Card' && (schema.type === 'Grid' || schema.type === 'List')) ||
        (expectedType === 'Table' && schema.type === 'Card')) {
      return 60;
    }
    
    return 30; // Some credit for valid component
  }

  private evaluateEfficiency(_testCase: TestCase, schema: ComponentSchema): number {
    // Efficiency favors simpler solutions
    if (schema.type === 'Text' || schema.type === 'KeyValue') {
      return 100; // Atomic components are most efficient
    }
    
    if (schema.type === 'Table' || schema.type === 'Card' || 
        schema.type === 'List') {
      return 95; // Direct data components are very efficient
    }
    
    if (schema.type === 'Grid') {
      const gridSchema = schema as any;
      if (gridSchema.components && gridSchema.components.length <= 3) {
        return 85; // Grid with few items is reasonable
      }
      return 70; // More complex grid layouts
    }
    
    if (schema.type === 'Tabs') {
      return 80; // Good for organization but more complex
    }
    
    return 50; // Complex but functional
  }

  private evaluateUsability(testCase: TestCase, schema: ComponentSchema): number {
    // Usability considers how well the component serves user needs
    
    // Check if component choice matches expected user behavior
    if (testCase.description.includes('comparison') && schema.type === 'Table') {
      return 100; // Perfect for comparison needs
    }
    
    if (testCase.description.includes('browsing') && 
        (schema.type === 'Grid' || schema.type === 'Card')) {
      return 95; // Great for browsing
    }
    
    if (testCase.description.includes('settings') && schema.type === 'List') {
      return 100; // Perfect for settings
    }
    
    // Generic usability scoring
    if (schema.type === 'Card') {
      return 90; // Cards are generally user-friendly
    }
    
    if (schema.type === 'Grid') {
      return 85; // Grid layouts are modern and usable
    }
    
    if (schema.type === 'Table') {
      return 80; // Tables are functional but less visual
    }
    
    if (schema.type === 'List') {
      return 85; // Good for displaying attributes
    }
    
    return 70; // Default usability score
  }

  private evaluateArchitecture(schema: ComponentSchema): number {
    // Architecture scoring based on composition quality
    if (schema.type === 'Grid') {
      const gridSchema = schema as any;
      if (gridSchema.components && gridSchema.components.length > 0) {
        return 95; // Good use of layout + data composition
      }
      return 70; // Grid without proper components
    }
    
    
    if (schema.type === 'Tabs') {
      return 85; // Good for organizing multiple views
    }
    
    // Data components get good architecture scores for simplicity
    if (schema.type === 'Table' || schema.type === 'Card' || 
        schema.type === 'List') {
      return 85; // Clean, simple architecture
    }
    
    return 70; // Default architecture score
  }

  private generateSummary(testCases: TestCase[], results: EvaluationResult[]): EvaluationSummary {
    const passed = results.filter(r => r.success).length;
    const failed = results.length - passed;
    const averageScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;

    // Category breakdown
    const categoryBreakdown: Record<string, { passed: number; total: number; avgScore: number }> = {};
    
    for (const testCase of testCases) {
      const category = testCase.category;
      if (!categoryBreakdown[category]) {
        categoryBreakdown[category] = { passed: 0, total: 0, avgScore: 0 };
      }
      categoryBreakdown[category].total++;
    }

    for (const result of results) {
      const testCase = testCases.find(tc => tc.name === result.testCase)!;
      const category = testCase.category;
      if (result.success) {
        categoryBreakdown[category].passed++;
      }
    }

    // Calculate average scores by category
    for (const category of Object.keys(categoryBreakdown)) {
      const categoryResults = results.filter(r => {
        const testCase = testCases.find(tc => tc.name === r.testCase)!;
        return testCase.category === category;
      });
      categoryBreakdown[category].avgScore = Math.round(
        categoryResults.reduce((sum, r) => sum + r.score, 0) / categoryResults.length
      );
    }

    return {
      totalTests: results.length,
      passed,
      failed,
      averageScore: Math.round(averageScore),
      categoryBreakdown,
      results
    };
  }
}