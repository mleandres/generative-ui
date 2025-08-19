import { FlatJsonObject } from '../types/schema';

export function createPrompt(data: FlatJsonObject[]): string {
  const sampleData = data.slice(0, 3);
  const allFields = Array.from(new Set(data.flatMap(Object.keys)));
  
  return `Analyze this JSON data and generate a UI component schema. Return only valid XML.

Data sample (${data.length} total items):
${JSON.stringify(sampleData, null, 2)}

Available fields: ${allFields.join(', ')}

Choose ONE component type:

1. Table - for tabular data
<Table data-uuid="uuid">
  <columns>
    <column>field1</column>
    <column>field2</column>
  </columns>
</Table>

2. Card - for rich object display
<Card data-uuid="uuid" title-field="name">
  <fields>
    <field>field1</field>
    <field>field2</field>
  </fields>
</Card>

3. KeyValueList - for simple key-value pairs
<KeyValueList data-uuid="uuid">
  <pairs>
    <pair key="Label 1" value-field="field1"/>
    <pair key="Label 2" value-field="field2"/>
  </pairs>
</KeyValueList>

Rules:
- Use a unique data-uuid
- Only reference fields that exist in the data
- Choose the most appropriate component for the data structure
- Return only the XML, no explanation

Component:`;
}