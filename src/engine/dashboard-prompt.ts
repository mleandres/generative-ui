import { DashboardData } from '../types/schema';

export function createDashboardPrompt(data: DashboardData): string {
  const dataKeys = Object.keys(data);
  const dataSummary = dataKeys.map(key => {
    const items = data[key];
    const sampleItem = items[0] || {};
    const fields = Object.keys(sampleItem);
    return `"${key}": ${items.length} items with fields: ${fields.join(', ')}`;
  }).join('\n');

  const sampleData = Object.fromEntries(
    dataKeys.map(key => [key, data[key].slice(0, 2)])
  );

  return `Analyze this multi-category dashboard data and generate a Dashboard component schema. Return only valid XML.

Data structure:
${dataSummary}

Sample data (first 2 items from each category):
${JSON.stringify(sampleData, null, 2)}

Create a Dashboard with multiple sections, each using the most appropriate component type:

<Dashboard data-uuid="dashboard-uuid" title="Dashboard Title">
  <sections>
    <section title="Section Title" data-key="dataKey1">
      <Table data-uuid="section1-uuid">
        <columns>
          <column>field1</column>
          <column>field2</column>
        </columns>
      </Table>
    </section>
    <section title="Another Section" data-key="dataKey2">
      <Card data-uuid="section2-uuid" title-field="name">
        <fields>
          <field>field1</field>
          <field>field2</field>
        </fields>
      </Card>
    </section>
  </sections>
</Dashboard>

Available component types:
- Table: Best for tabular/list data with consistent fields
- Card: Best for rich objects that need prominent display  
- KeyValueList: Best for settings, configurations, or simple key-value data

Rules:
- Use unique data-uuids for dashboard and each section
- data-key must match the exact keys from the data object
- Choose the most appropriate component for each data category
- Only reference fields that exist in each data category
- Create descriptive section titles
- Return only the XML, no explanation

Dashboard:`;
}