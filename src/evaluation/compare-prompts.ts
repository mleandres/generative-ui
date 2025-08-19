import dotenv from 'dotenv';
import { createClaudeFunction } from '../claude-integration';
import { UISchemaEvaluator } from './evaluator';
import { TEST_CASES, TestCase } from './test-cases';
import { PROMPT_VARIANTS, PromptVariant } from './prompt-variants';

dotenv.config();

interface PromptComparison {
  prompt: string;
  variant: PromptVariant;
  totalScore: number;
  passedTests: number;
  totalTests: number;
  averageTime: number;
  categoryScores: Record<string, number>;
}

async function comparePrompts() {
  const API_KEY = process.env.ANTHROPIC_API_KEY;
  
  if (!API_KEY) {
    console.error('❌ Error: ANTHROPIC_API_KEY environment variable is required');
    process.exit(1);
  }

  const claudeFunction = createClaudeFunction({
    apiKey: API_KEY,
    model: 'claude-3-haiku-20240307',
    maxTokens: 500
  });

  // Get subset of test cases for comparison (to save API costs)
  const args = process.argv.slice(2);
  const testSubset = args.includes('--full') ? TEST_CASES : getRepresentativeTestCases();
  
  console.log(`🔄 Comparing ${PROMPT_VARIANTS.length} prompt variants on ${testSubset.length} test cases...\n`);

  const results: PromptComparison[] = [];

  for (const variant of PROMPT_VARIANTS) {
    console.log(`📝 Testing prompt variant: ${variant.name}`);
    console.log(`   Description: ${variant.description}\n`);

    // Create custom evaluator with this prompt variant
    const customLLMFunction = async (originalPrompt: string) => {
      // Extract data from the original prompt (this is a bit hacky but works for comparison)
      const dataMatch = originalPrompt.match(/Data:\n([\s\S]*?)\n\nAvailable Components:/);
      if (!dataMatch) {
        throw new Error('Could not extract data from prompt');
      }
      const data = JSON.parse(dataMatch[1]);
      
      // Use the variant's prompt creation function
      const customPrompt = variant.createPrompt(data);
      return claudeFunction(customPrompt);
    };

    const evaluator = new UISchemaEvaluator(customLLMFunction);
    const summary = await evaluator.evaluateMultiple(testSubset);

    // Calculate category scores
    const categoryScores: Record<string, number> = {};
    for (const [category, stats] of Object.entries(summary.categoryBreakdown)) {
      categoryScores[category] = (stats as any).avgScore;
    }

    results.push({
      prompt: variant.name,
      variant,
      totalScore: summary.averageScore,
      passedTests: summary.passed,
      totalTests: summary.totalTests,
      averageTime: Math.round(summary.results.reduce((sum, r) => sum + r.executionTime, 0) / summary.results.length),
      categoryScores
    });

    console.log(`   Overall Score: ${summary.averageScore}%`);
    console.log(`   Passed: ${summary.passed}/${summary.totalTests} tests\n`);
  }

  printComparison(results);
}

function getRepresentativeTestCases(): TestCase[] {
  // Select a representative subset to save on API costs
  return [
    TEST_CASES.find(tc => tc.name === 'simple-user-list')!,
    TEST_CASES.find(tc => tc.name === 'product-catalog')!,
    TEST_CASES.find(tc => tc.name === 'app-settings')!,
    TEST_CASES.find(tc => tc.name === 'admin-dashboard')!,
    TEST_CASES.find(tc => tc.name === 'single-item')!,
    TEST_CASES.find(tc => tc.name === 'rich-content')!
  ].filter(Boolean);
}

function printComparison(results: PromptComparison[]) {
  console.log('🏆 PROMPT COMPARISON RESULTS');
  console.log('============================\n');

  // Sort by total score
  results.sort((a, b) => b.totalScore - a.totalScore);

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const rank = i + 1;
    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '  ';
    
    console.log(`${medal} #${rank}: ${result.prompt}`);
    console.log(`   Description: ${result.variant.description}`);
    console.log(`   Overall Score: ${result.totalScore}%`);
    console.log(`   Success Rate: ${result.passedTests}/${result.totalTests} (${Math.round(result.passedTests/result.totalTests*100)}%)`);
    console.log(`   Avg Response Time: ${result.averageTime}ms`);
    
    // Show category breakdown
    console.log('   Category Scores:');
    for (const [category, score] of Object.entries(result.categoryScores)) {
      console.log(`     ${category}: ${score}%`);
    }
    console.log('');
  }

  console.log('📊 INSIGHTS');
  console.log('===========');
  
  const best = results[0];
  const worst = results[results.length - 1];
  
  console.log(`Best performing prompt: "${best.prompt}" (${best.totalScore}%)`);
  console.log(`Worst performing prompt: "${worst.prompt}" (${worst.totalScore}%)`);
  console.log(`Performance gap: ${best.totalScore - worst.totalScore} percentage points`);
  
  // Find best category performers
  const categories = Object.keys(results[0].categoryScores);
  for (const category of categories) {
    const bestInCategory = results.reduce((prev, curr) => 
      curr.categoryScores[category] > prev.categoryScores[category] ? curr : prev
    );
    console.log(`Best for ${category}: "${bestInCategory.prompt}" (${bestInCategory.categoryScores[category]}%)`);
  }
}

// ES module entry point check
if (import.meta.url === `file://${process.argv[1]}`) {
  comparePrompts().catch(console.error);
}