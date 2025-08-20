# Generative UI System

A system that uses LLM analysis to automatically generate appropriate UI components from JSON data.

## Quick Start

### Prerequisites

- Node.js and npm installed
- Anthropic API key

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set up environment:
   ```bash
   cp .env.example .env
   # Edit .env and add your ANTHROPIC_API_KEY
   ```

## Testing Instructions

### Evaluation System

The evaluation system tests how well the LLM chooses appropriate UI components for different data types.

#### Run Evaluations

**Single Component Tests (recommended for development):**

```bash
# With real Claude API
npm run eval:single

# With mock LLM (no API usage)
npm run eval:single -- --mock
```

**All Tests:**

```bash
# Run all test categories
npm run eval

# Specific categories
npm run eval dashboard  # Dashboard tests only
npm run eval edge      # Edge case tests only
```

#### Understanding Results

- **Pass threshold**: 70%+ score
- **Scoring**: 60% component type + 25% features + 15% structure
- **Logs**: All results saved to `evaluation-logs/` as JSON files

#### Test Categories

1. **Single Component**: Basic component selection (Table, Card, KeyValueList)
2. **Dashboard**: Multi-category data requiring dashboard layout
3. **Edge Cases**: Unusual data patterns and edge conditions

### Analyzing Results

Each test run creates detailed log files in `evaluation-logs/` containing:

- Input data and test expectations
- Full prompt sent to LLM
- Complete LLM response (XML)
- Validation results and parsed schema
- Evaluation scores and feature analysis
- Execution timing

Example log examination:

```bash
# View latest logs
ls -la evaluation-logs/

# Check specific test result
cat evaluation-logs/product-catalog_*.json | jq '.llmResponse'
```

### Development Workflow

1. **Mock testing** for rapid iteration:

   ```bash
   npm run eval:single -- --mock
   ```

2. **Real API testing** when ready:

   ```bash
   npm run eval:single
   ```

3. **Analyze logs** to understand LLM behavior
4. **Adjust prompts/scoring** based on findings
5. **Repeat** until satisfied with results

### Component Testing

Test individual components:

```bash
# Start web interface
npm run dev

# Or use API directly
npm run server
```

## Architecture

### Core Components

- **Engine**: Prompt generation and schema validation
- **Components**: React UI components with TypeScript schemas
- **Evaluation**: Automated testing and scoring system
- **Logging**: Detailed evaluation result tracking

### Current Components

- **Table**: Structured data comparison (users, transactions)
- **Card**: Content-rich items (products, articles, profiles)
- **KeyValueList**: Settings/configuration data
- **List**: Simple item enumeration
- **Grid**: Compact item display
- **Tabs**: Organized multi-category views
- **Dashboard**: Multiple related data sections

## TODO

### High Priority

- [ ] **Server-side rendering (SSR)** - Currently using client-side rendering engine, would be nice to have server-side rendered components for better performance and SEO
- [ ] **Update Grid to be a layout component** instead of a data component
- [ ] **Separate data components vs layout components**
  - [ ] Update prompt structure to distinguish between them
  - [ ] Reorganize internal code architecture
  - [ ] Follow real design system patterns
- [ ] **Rework Dashboard component** to be more of a Flex container
  - [ ] Introduce additional layout components
  - [ ] Better composition patterns
  - [ ] Instead of KeyValueList, maybe we have KeyValue and a List layout component
- [ ] **Improve feature extraction logic** to better handle nested component scenarios
- [ ] **Add prompt variants testing** using the existing `compare-prompts.ts` system
- [ ] **Implement component composition validation** - verify nested components are valid
  - [ ] we'll have to recursively parse the schema component tree when we validate/render
- [ ] **Add performance metrics** - track LLM response times and token usage
  - medium priority

### TODO from Claude

- [ ] **Add more test cases** for Grid, List, and Tabs components (currently untested)
- [ ] **Create component usage analytics** to understand which components are chosen most frequently
- [ ] **Add validation for Dashboard data-key matching** - ensure LLM uses correct object keys
  - this might be irrelevant later
- [ ] **Create visual diff tool** for comparing expected vs actual component renders
  - this would be amazing but low priority right now
- [ ] **Add schema migration system** for when component definitions change
  - good idea!
- [ ] **Implement component complexity scoring** to prefer simpler layouts when appropriate
  - really good idea!
- [ ] **Add real-world data test cases** from actual applications
  - can likely hook up some finance api or random data api
- [ ] **Create component recommendation confidence scoring** based on data characteristics
  - good idea but lower priority

### Future Enhancements

- [ ] Support for custom component definitions
  - waaaaay future
- [ ] Visual component preview generation
- [ ] Integration with design system tokens
  - i like this! but way in the future
- [ ] Accessibility validation for generated components
- [ ] Performance optimization for large datasets
  - i have some ideas here
- [ ] Layout caching for the same data sets
  - hash sorted data keys and compare with existing database of schemas, if a hash already exists then we just pull that schema instead of calling the llm to potentially save big on usage.
  - might be some cases where you want a new schema (i.e. if the layout isn't ideal) maybe schemas get purged after a while or we randomly rarely generate a new one and then replace an old one if it has a higher "score"
  - very low priority but a scalability issue later on

## Contributing

1. Run mock evaluations to test changes quickly
2. Use detailed logging to understand LLM behavior
3. Update test expectations when component definitions change
4. Maintain backward compatibility where possible

## Files Structure

```
src/
├── components/          # React components + schemas
├── engine/             # Prompt generation + validation
├── evaluation/         # Testing framework
├── types/              # TypeScript definitions
├── web/               # Web interface
└── server/            # API server
```
