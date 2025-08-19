import { TestCase } from './test-cases';
import { createSmartPrompt } from '../engine/smart-prompt';
import { parseSchema } from '../engine/validator';
import { ComponentSchema, DashboardSchema } from '../types/schema';
import fs from 'fs';
import path from 'path';

export interface EvaluationResult {
  testCase: string;
  success: boolean;
  actualComponentType?: string;
  expectedComponentType: string;
  validSchema: boolean;
  featuresFound: string[];
  featuresExpected: string[];
  score: number; // 0-100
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
    
    if (prompt.includes('iPhone') || prompt.includes('product-catalog')) {
      return `<Dashboard data-uuid="dashboard-1" title="Product Catalog">
  <sections>
    <section title="Featured Products" data-key="products">
      <Grid data-uuid="grid-1" title-field="name">
        <fields>
          <field>name</field>
          <field>price</field>
          <field>inStock</field>
        </fields>
      </Grid>
    </section>
  </sections>
</Dashboard>`;
    }
    
    if (prompt.includes('setting') || prompt.includes('configuration')) {
      return `<KeyValueList data-uuid="settings-list">
  <pairs>
    <pair key="Theme" value-field="theme"/>
    <pair key="Language" value-field="language"/>
    <pair key="Notifications" value-field="notifications"/>
  </pairs>
</KeyValueList>`;
    }
    
    // Default mock response
    return `<Card data-uuid="default-card" title-field="title">
  <fields>
    <field>title</field>
    <field>author</field>
    <field>summary</field>
  </fields>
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
      errors: [],
      executionTime: 0
    };

    let logData: any;

    try {
      // Generate prompt and get LLM response
      const prompt = createSmartPrompt(testCase.data);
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

      // Calculate score
      result.score = this.calculateScore(testCase, validation.schema, result.featuresFound);
      result.success = result.score >= 70; // 70% threshold for success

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
        features.push(...schema.fields);
        if (schema.titleField) {
          features.push('title-field');
        }
        break;
      case 'KeyValueList':
        features.push(...schema.pairs.map(p => p.valueField));
        break;
      case 'Dashboard':
        const dashboardSchema = schema as DashboardSchema;
        features.push(...dashboardSchema.sections.map(s => s.dataKey));
        features.push('sections');
        break;
    }

    return features;
  }

  private calculateScore(testCase: TestCase, schema: ComponentSchema, featuresFound: string[]): number {
    let score = 0;

    // Component type correctness (60% of score)
    if (schema.type === testCase.expectedComponentType) {
      score += 60;
    }

    // Feature coverage (25% of score)
    if (testCase.expectedFeatures && testCase.expectedFeatures.length > 0) {
      const expectedSet = new Set(testCase.expectedFeatures);
      const foundSet = new Set(featuresFound);
      const intersection = new Set([...expectedSet].filter(x => foundSet.has(x)));
      const coverage = intersection.size / expectedSet.size;
      score += coverage * 25;
    } else {
      // If no expected features specified, give full credit
      score += 25;
    }

    // Schema validity and structure (15% of score)
    if (schema.dataUuid && schema.dataUuid.length > 0) {
      score += 5;
    }
    
    // Additional structural checks
    if (schema.type === 'Dashboard') {
      const dashboardSchema = schema as DashboardSchema;
      if (dashboardSchema.sections && dashboardSchema.sections.length > 0) {
        score += 10;
      }
    } else {
      score += 10; // Single component bonus
    }

    return Math.round(score);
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