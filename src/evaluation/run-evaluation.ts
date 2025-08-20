import dotenv from 'dotenv';
import { createClaudeFunction } from '../claude-integration';
import { UISchemaEvaluator } from './evaluator';
import { TEST_CASES, getTestCasesByCategory } from './test-cases';

dotenv.config();

async function runEvaluation() {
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

  // Get command line arguments
  const args = process.argv.slice(2);
  const command = args[0];
  const useMockLLM = args.includes('--mock');

  if (useMockLLM) {
    console.log('🤖 Using mock LLM for testing\n');
  }

  const evaluator = new UISchemaEvaluator(claudeFunction, { useMockLLM });

  switch (command) {
    case 'single':
      await runSingleComponent(evaluator);
      break;
    case 'layout':
      await runLayoutComponent(evaluator);
      break;
    case 'layouts':
      await runLayoutTests(evaluator);
      break;
    case 'edge':
      await runEdgeCases(evaluator);
      break;
    case 'all':
    default:
      await runAllTests(evaluator);
      break;
  }
}

async function runSingleComponent(evaluator: UISchemaEvaluator) {
  console.log('🎯 Running Data Component Tests\n');
  const testCases = getTestCasesByCategory('data-component');
  const summary = await evaluator.evaluateMultiple(testCases);
  printSummary(summary);
}

async function runLayoutComponent(evaluator: UISchemaEvaluator) {
  console.log('🔲 Running Layout Component Tests\n');
  const testCases = getTestCasesByCategory('layout-component');
  const summary = await evaluator.evaluateMultiple(testCases);
  printSummary(summary);
}

async function runLayoutTests(evaluator: UISchemaEvaluator) {
  console.log('🗄️ Running Layout Tests\n');
  const testCases = getTestCasesByCategory('layout-component');
  const summary = await evaluator.evaluateMultiple(testCases);
  printSummary(summary);
}

async function runEdgeCases(evaluator: UISchemaEvaluator) {
  console.log('🔍 Running Edge Case Tests\n');
  const testCases = getTestCasesByCategory('edge-case');
  const summary = await evaluator.evaluateMultiple(testCases);
  printSummary(summary);
}

async function runAllTests(evaluator: UISchemaEvaluator) {
  console.log('🚀 Running All Evaluation Tests\n');
  const summary = await evaluator.evaluateMultiple(TEST_CASES);
  printSummary(summary);
  printDetailedResults(summary);
}

function printSummary(summary: any) {
  console.log('📊 EVALUATION SUMMARY');
  console.log('=====================');
  console.log(`Total Tests: ${summary.totalTests}`);
  console.log(`Passed: ${summary.passed} (${Math.round(summary.passed/summary.totalTests*100)}%)`);
  console.log(`Failed: ${summary.failed} (${Math.round(summary.failed/summary.totalTests*100)}%)`);
  console.log(`Average Score: ${summary.averageScore}%`);
  console.log('');

  console.log('📈 BY CATEGORY');
  console.log('===============');
  for (const [category, stats] of Object.entries(summary.categoryBreakdown)) {
    const breakdown = stats as any;
    console.log(`${category}: ${breakdown.passed}/${breakdown.total} (${breakdown.avgScore}% avg)`);
  }
  console.log('');
}

function printDetailedResults(summary: any) {
  console.log('🔍 DETAILED RESULTS');
  console.log('===================');
  
  for (const result of summary.results) {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} ${result.testCase}`);
    console.log(`   Expected: ${result.expectedComponentType}, Got: ${result.actualComponentType || 'FAILED'}`);
    console.log(`   Score: ${result.score}%, Time: ${result.executionTime}ms`);
    
    if (result.errors.length > 0) {
      console.log(`   Errors: ${result.errors.join(', ')}`);
    }
    
    if (result.featuresExpected.length > 0) {
      const foundFeatures = result.featuresFound.filter((f: any) => result.featuresExpected.includes(f));
      const missingFeatures = result.featuresExpected.filter((f: any) => !result.featuresFound.includes(f));
      
      if (foundFeatures.length > 0) {
        console.log(`   ✓ Found: ${foundFeatures.join(', ')}`);
      }
      if (missingFeatures.length > 0) {
        console.log(`   ✗ Missing: ${missingFeatures.join(', ')}`);
      }
    }
    console.log('');
  }
}

function printUsage() {
  console.log('Usage: tsx src/evaluation/run-evaluation.ts [command]');
  console.log('');
  console.log('Commands:');
  console.log('  all      - Run all tests (default)');
  console.log('  single   - Run data component tests only');
  console.log('  layout   - Run layout component tests only');
  console.log('  dashboard- Run dashboard tests only');
  console.log('  edge     - Run edge case tests only');
  console.log('');
  console.log('Examples:');
  console.log('  npm run eval');
  console.log('  npm run eval single');
  console.log('  npm run eval dashboard');
}

// ES module entry point check
if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    printUsage();
  } else {
    runEvaluation().catch(console.error);
  }
}