interface ComponentDefinition {
  name: string;
  description: string;
  schema: string;
  examples?: string[];
  category: 'atomic' | 'data' | 'layout';
}

// Atomic Components
const TextComponent: ComponentDefinition = {
  name: 'Text',
  description: 'Displays a single field value as text content.',
  schema: `<Text>fieldName</Text>`,
  examples: ['name', 'title', 'description'],
  category: 'atomic'
};

const KeyValueComponent: ComponentDefinition = {
  name: 'KeyValue',
  description: 'Displays a labeled key-value pair.',
  schema: `<KeyValue key="Display Label" value-field="fieldName"/>`,
  examples: ['settings', 'metadata', 'attributes'],
  category: 'atomic'
};

// Table Component
const TableComponent: ComponentDefinition = {
  name: 'Table',
  description: 'Use for structured data comparison where rows can be compared side-by-side (users, transactions, logs). Best for uniform data with consistent fields.',
  schema: `<Table data-uuid="unique-id">
  <columns>
    <column>fieldName</column>
  </columns>
</Table>`,
  examples: ['user lists', 'transaction records', 'log entries'],
  category: 'data'
};

// Card Component
const CardComponent: ComponentDefinition = {
  name: 'Card',
  description: 'Use for content-rich items that benefit from visual hierarchy and individual focus (products, articles, profiles). Contains atomic components.',
  schema: `<Card data-uuid="unique-id" title-field="fieldName">
  <Text>fieldName</Text>
  <Text>anotherField</Text>
  <KeyValue key="Label" value-field="fieldName"/>
</Card>`,
  examples: ['product catalogs', 'article previews', 'user profiles'],
  category: 'data'
};

// List Component
const ListComponent: ComponentDefinition = {
  name: 'List',
  description: 'Use for organizing atomic components vertically. Perfect for settings, tags, or any repeated items. Contains atomic components.',
  schema: `<List data-uuid="unique-id">
  <Text>fieldName</Text>
  <KeyValue key="Setting" value-field="fieldName"/>
  <KeyValue key="Option" value-field="anotherField"/>
</List>`,
  examples: ['settings lists', 'tag collections', 'attribute groups'],
  category: 'data'
};

// Grid Component
const GridComponent: ComponentDefinition = {
  name: 'Grid',
  description: 'Use for arranging data components in a grid layout for space-efficient browsing. Contains other data components.',
  schema: `<Grid data-uuid="unique-id" columns="2">
  <Card data-uuid="card-1" title-field="name">
    <Text>name</Text>
    <Text>description</Text>
  </Card>
  <Card data-uuid="card-2" title-field="name">
    <Text>name</Text>
    <Text>description</Text>
  </Card>
</Grid>`,
  examples: ['arranging cards in grid', 'compact layouts', 'responsive grids'],
  category: 'layout'
};

// Tabs Component
const TabsComponent: ComponentDefinition = {
  name: 'Tabs',
  description: 'Use for organizing different data types into separate tabbed views. Contains other components in tabs.',
  schema: `<Tabs data-uuid="unique-id">
  <tab title="Tab Name" data-key="dataKey">
    <!-- Any data or layout component -->
  </tab>
</Tabs>`,
  examples: ['user profile sections', 'product details tabs', 'organized categories'],
  category: 'layout'
};


// Component Registry
const COMPONENT_REGISTRY: ComponentDefinition[] = [
  // Atomic components
  TextComponent,
  KeyValueComponent,
  // Data components
  TableComponent,
  CardComponent,
  ListComponent,
  // Layout components
  GridComponent,
  TabsComponent
];

export function getComponentByName(name: string): ComponentDefinition | undefined {
  return COMPONENT_REGISTRY.find(comp => comp.name === name);
}

export function getAtomicComponents(): ComponentDefinition[] {
  return COMPONENT_REGISTRY.filter(comp => comp.category === 'atomic');
}

export function getDataComponents(): ComponentDefinition[] {
  return COMPONENT_REGISTRY.filter(comp => comp.category === 'data');
}

export function getLayoutComponents(): ComponentDefinition[] {
  return COMPONENT_REGISTRY.filter(comp => comp.category === 'layout');
}

export function generateComponentsSection(): string {
  const atomicComponents = getAtomicComponents();
  const dataComponents = getDataComponents();
  const layoutComponents = getLayoutComponents();
  
  const atomicSection = atomicComponents.map(comp => 
    `${comp.name} - ${comp.description}:\n${comp.schema}`
  ).join('\n\n');
  
  const dataSection = dataComponents.map(comp => 
    `${comp.name} - ${comp.description}:\n${comp.schema}`
  ).join('\n\n');
  
  const layoutSection = layoutComponents.map(comp => 
    `${comp.name} - ${comp.description}:\n${comp.schema}`
  ).join('\n\n');
  
  return `ATOMIC COMPONENTS (building blocks for content):\n\n${atomicSection}\n\nDATA COMPONENTS (organize atomic components):\n\n${dataSection}\n\nLAYOUT COMPONENTS (organize data components):\n\n${layoutSection}`;
}