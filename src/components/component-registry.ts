export interface ComponentDefinition {
  name: string;
  description: string;
  schema: string;
  examples?: string[];
}

// Table Component
export const TableComponent: ComponentDefinition = {
  name: 'Table',
  description: 'Use for structured data comparison where rows can be compared side-by-side (users, transactions, logs). Best for uniform data with consistent fields.',
  schema: `<Table data-uuid="unique-id">
  <columns>
    <column>fieldName</column>
  </columns>
</Table>`,
  examples: ['user lists', 'transaction records', 'log entries']
};

// Card Component
export const CardComponent: ComponentDefinition = {
  name: 'Card',
  description: 'Use for content-rich items that benefit from visual hierarchy and individual focus (products, articles, profiles). Ideal when each item has substantial content or varying field importance.',
  schema: `<Card data-uuid="unique-id" title-field="fieldName">
  <fields>
    <field>fieldName</field>
  </fields>
</Card>`,
  examples: ['product catalogs', 'article previews', 'user profiles']
};

// KeyValueList Component
export const KeyValueListComponent: ComponentDefinition = {
  name: 'KeyValueList',
  description: 'Use for settings/configuration data or simple attribute pairs where you want labeled key-value relationships. Best for heterogeneous data that doesn\'t fit tabular format.',
  schema: `<KeyValueList data-uuid="unique-id">
  <pairs>
    <pair key="Display Label" value-field="fieldName"/>
  </pairs>
</KeyValueList>`,
  examples: ['app settings', 'configuration options', 'metadata']
};

// List Component
export const ListComponent: ComponentDefinition = {
  name: 'List',
  description: 'Use for simple item enumeration without complex structure (tags, categories, names). Best for minimal data that just needs to be listed sequentially.',
  schema: `<List data-uuid="unique-id" item-field="fieldName">
  <display>
    <field>fieldName</field>
  </display>
</List>`,
  examples: ['tag lists', 'category names', 'simple item collections']
};

// Grid Component
export const GridComponent: ComponentDefinition = {
  name: 'Grid',
  description: 'Use for compact display of many similar items in a grid layout (thumbnails, previews, tiles). Prioritizes space efficiency and visual browsing over detailed comparison.',
  schema: `<Grid data-uuid="unique-id" title-field="fieldName">
  <fields>
    <field>fieldName</field>
  </fields>
</Grid>`,
  examples: ['image galleries', 'product thumbnails', 'compact previews']
};

// Tabs Component
export const TabsComponent: ComponentDefinition = {
  name: 'Tabs',
  description: 'Use for organizing different data types into separate views (multi-category single items)',
  schema: `<Tabs data-uuid="unique-id">
  <tab title="Tab Name" data-key="dataKey">
    <!-- Any single component -->
  </tab>
</Tabs>`,
  examples: ['user profile sections', 'product details tabs', 'organized categories']
};

// Dashboard Component
export const DashboardComponent: ComponentDefinition = {
  name: 'Dashboard',
  description: 'Use for multiple related data categories that should be organized into separate sections. Best when you have distinct data types that benefit from grouped presentation.',
  schema: `<Dashboard data-uuid="unique-id" title="Dashboard Title">
  <sections>
    <section title="Section Name" data-key="dataKey">
      <!-- Any of the above components -->
    </section>
  </sections>
</Dashboard>`,
  examples: ['admin panels', 'analytics dashboards', 'overview screens']
};

// Component Registry
export const COMPONENT_REGISTRY: ComponentDefinition[] = [
  TableComponent,
  CardComponent,
  KeyValueListComponent,
  ListComponent,
  GridComponent,
  TabsComponent,
  DashboardComponent
];

export function getComponentByName(name: string): ComponentDefinition | undefined {
  return COMPONENT_REGISTRY.find(comp => comp.name === name);
}

export function generateComponentsSection(): string {
  return COMPONENT_REGISTRY.map(comp => 
    `${comp.name} - ${comp.description}:\n${comp.schema}`
  ).join('\n\n');
}