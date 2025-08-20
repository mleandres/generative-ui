import { FlatJsonObject } from '../types/schema';
import { generateComponentsSection } from './component-registry';

export function createPrompt(data: FlatJsonObject[] | Record<string, FlatJsonObject[]>): string {
  return `Analyze this data and generate the most appropriate UI component schema.

Data:
${JSON.stringify(data, null, 2)}

STEP 1: Analyze your data structure
- Is this a single array/list of items, or multiple distinct categories?
- Are the items uniform in structure (same fields) or varied?
- What's the primary use case: browsing, comparison, configuration, or organization?

STEP 2: Choose component type using this decision tree

FOR SINGLE ARRAYS/LISTS:
→ Need direct comparison across items (users, transactions, logs)? → Table
→ Content-rich items with hierarchy (articles, products, profiles)? → Card  
→ Settings/configuration or mixed content? → List (with KeyValue + Text components)

WHEN TO USE EACH COMPONENT TYPE:

ATOMIC COMPONENTS (building blocks):
- Text: For displaying individual field values
- KeyValue: For labeled attribute pairs

DATA COMPONENTS (organize atomic components):
- Table: When users need to compare values across rows (user management, transaction logs)
- Card: When each item has rich content or needs individual focus (articles, product details)
- List: When organizing atomic components vertically (settings, tags, attributes)

LAYOUT COMPONENTS (organize data components):
→ Want to arrange data components in grid? → Grid (contains Cards/Lists)
→ Want tabbed organization? → Tabs (contains any data components)

STEP 3: Apply compositional principle
- Use ATOMIC components (Text, KeyValue) as building blocks
- Organize atomic components with DATA components (Card, List, Table)
- Use LAYOUT components (Grid, Tabs) only when you need spatial organization

Available Components:

${generateComponentsSection()}

Rules:
- Use unique data-uuid for each component
- Only reference fields that exist in the data
- For Tabs, data-key must match object keys
- Choose the SIMPLEST composition that effectively displays the data
- ATOMIC COMPONENTS: Text, KeyValue (building blocks)
- DATA COMPONENTS: Table, Card, List (organize atomic components)
- LAYOUT COMPONENTS: Grid, Tabs (organize data components)

IMPORTANT: Respond with ONLY the XML component schema. Do not include any explanatory text, introductions, or conclusions. Start your response directly with the XML element.

Component:`;
}