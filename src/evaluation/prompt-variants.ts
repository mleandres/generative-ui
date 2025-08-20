import { FlatJsonObject } from '../types/schema';

export interface PromptVariant {
  name: string;
  description: string;
  createPrompt: (data: FlatJsonObject[] | Record<string, FlatJsonObject[]>) => string;
}

export const PROMPT_VARIANTS: PromptVariant[] = [
  {
    name: 'current',
    description: 'Current smart prompt implementation',
    createPrompt: (data) => {
      return `Analyze this data and generate the most appropriate UI component schema. Return only valid XML.

Data:
${JSON.stringify(data, null, 2)}

Available Components:

<Table data-uuid="unique-id">
  <columns>
    <column>fieldName</column>
  </columns>
</Table>

<Card data-uuid="unique-id" title-field="fieldName">
  <fields>
    <field>fieldName</field>
  </fields>
</Card>

<KeyValueList data-uuid="unique-id">
  <pairs>
    <pair key="Display Label" value-field="fieldName"/>
  </pairs>
</KeyValueList>

<Dashboard data-uuid="unique-id" title="Dashboard Title">
  <sections>
    <section title="Section Name" data-key="dataKey">
      <!-- Any of the above components -->
    </section>
  </sections>
</Dashboard>

Rules:
- Use unique data-uuid for each component
- Only reference fields that exist in the data
- For Dashboard sections, data-key must match object keys
- Choose the most appropriate component(s) for the data structure

Component:`;
    }
  },

  {
    name: 'enhanced-guidance',
    description: 'Enhanced with component selection guidance',
    createPrompt: (data) => {
      return `Analyze this data and generate the most appropriate UI component schema. Return only valid XML.

Data:
${JSON.stringify(data, null, 2)}

Component Selection Guidelines:
- Table: Best for structured data with consistent fields (users, transactions, logs)
- Card: Best for content-rich items that benefit from visual hierarchy (products, articles, profiles)
- KeyValueList: Best for configuration/settings data or simple key-value pairs
- Dashboard: Use when data contains multiple categories (object with array properties)

Available Components:

<Table data-uuid="unique-id">
  <columns>
    <column>fieldName</column>
  </columns>
</Table>

<Card data-uuid="unique-id" title-field="fieldName">
  <fields>
    <field>fieldName</field>
  </fields>
</Card>

<KeyValueList data-uuid="unique-id">
  <pairs>
    <pair key="Display Label" value-field="fieldName"/>
  </pairs>
</KeyValueList>

<Dashboard data-uuid="unique-id" title="Dashboard Title">
  <sections>
    <section title="Section Name" data-key="dataKey">
      <!-- Any of the above components -->
    </section>
  </sections>
</Dashboard>

Requirements:
- Use unique data-uuid for each component
- Only reference fields that exist in the data
- For Dashboard sections, data-key must match object keys exactly
- Choose the component that best represents the data's intended use

Component:`;
    }
  },

  {
    name: 'minimal',
    description: 'Minimal prompt with just component definitions',
    createPrompt: (data) => {
      return `Generate UI component schema for this data:

${JSON.stringify(data, null, 2)}

Components:
<Table data-uuid="id"><columns><column>field</column></columns></Table>
<Card data-uuid="id" title-field="field"><fields><field>field</field></fields></Card>
<KeyValueList data-uuid="id"><pairs><pair key="Label" value-field="field"/></pairs></KeyValueList>
<Dashboard data-uuid="id" title="Title"><sections><section title="Name" data-key="key"><!-- component --></section></sections></Dashboard>

Component:`;
    }
  },

  {
    name: 'examples-based',
    description: 'Prompt with concrete examples for each component type',
    createPrompt: (data) => {
      return `Analyze this data and generate the most appropriate UI component schema. Return only valid XML.

Data:
${JSON.stringify(data, null, 2)}

Available Components with Examples:

Table - for structured data like user lists:
<Table data-uuid="users-table-123">
  <columns>
    <column>name</column>
    <column>email</column>
    <column>status</column>
  </columns>
</Table>

Card - for rich content like products or articles:
<Card data-uuid="products-card-456" title-field="name">
  <fields>
    <field>name</field>
    <field>price</field>
    <field>description</field>
  </fields>
</Card>

KeyValueList - for settings or configuration:
<KeyValueList data-uuid="settings-list-789">
  <pairs>
    <pair key="Theme" value-field="theme"/>
    <pair key="Language" value-field="language"/>
  </pairs>
</KeyValueList>

Dashboard - for multiple data categories:
<Dashboard data-uuid="admin-dashboard-999" title="Admin Panel">
  <sections>
    <section title="Users" data-key="users">
      <Table data-uuid="dashboard-users">
        <columns><column>name</column><column>role</column></columns>
      </Table>
    </section>
    <section title="Products" data-key="products">
      <Card data-uuid="dashboard-products" title-field="name">
        <fields><field>name</field><field>price</field></fields>
      </Card>
    </section>
  </sections>
</Dashboard>

Generate the most appropriate component for the given data:`;
    }
  },

  {
    name: 'reasoning-focused',
    description: 'Encourages explicit reasoning about component choice',
    createPrompt: (data) => {
      return `You are a UI/UX expert. Analyze this data and choose the best component to display it.

Data:
${JSON.stringify(data, null, 2)}

First, consider:
1. Data structure (array vs object with arrays)
2. Content type (tabular, rich content, key-value pairs)
3. User intent (browsing, managing, configuring)

Then choose from these components:

<Table data-uuid="unique-id">
  <columns><column>fieldName</column></columns>
</Table>

<Card data-uuid="unique-id" title-field="fieldName">
  <fields><field>fieldName</field></fields>
</Card>

<KeyValueList data-uuid="unique-id">
  <pairs><pair key="Display Label" value-field="fieldName"/></pairs>
</KeyValueList>

<Dashboard data-uuid="unique-id" title="Dashboard Title">
  <sections>
    <section title="Section Name" data-key="dataKey">
      <!-- component for this data category -->
    </section>
  </sections>
</Dashboard>

Return only the XML component that best fits the data:`;
    }
  },

  {
    name: 'constraint-focused',
    description: 'Emphasizes constraints and validation rules',
    createPrompt: (data) => {
      return `Generate a valid UI component schema for this data. Follow all constraints strictly.

Data:
${JSON.stringify(data, null, 2)}

CONSTRAINTS:
1. data-uuid must be unique and descriptive
2. field names must exactly match data properties
3. Dashboard data-key must match object keys
4. Card title-field must exist in the data
5. Return only valid XML with no extra text

Components:
<Table data-uuid="unique-id"><columns><column>fieldName</column></columns></Table>
<Card data-uuid="unique-id" title-field="fieldName"><fields><field>fieldName</field></fields></Card>
<KeyValueList data-uuid="unique-id"><pairs><pair key="Label" value-field="fieldName"/></pairs></KeyValueList>
<Dashboard data-uuid="unique-id" title="Title"><sections><section title="Name" data-key="dataKey"><!-- component --></section></sections></Dashboard>

Component:`;
    }
  }
];

export function getPromptVariant(name: string): PromptVariant | undefined {
  return PROMPT_VARIANTS.find(pv => pv.name === name);
}