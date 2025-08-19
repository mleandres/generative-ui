import { FlatJsonObject, DashboardData } from '../types/schema';
import { generateComponentsSection } from '../components/component-registry';

export function createSmartPrompt(data: FlatJsonObject[] | DashboardData): string {
  return `Analyze this data and generate the most appropriate UI component schema.

Data:
${JSON.stringify(data, null, 2)}

Available Components:

${generateComponentsSection()}

Rules:
- Use unique data-uuid for each component
- Only reference fields that exist in the data
- For Dashboard sections, data-key must match object keys
- Choose the most appropriate component(s) for the data structure
- Use the SIMPLEST component that fits the data - prefer single components over complex layouts
- Only use Dashboard when you have multiple distinct data categories (objects with different keys)

IMPORTANT: Respond with ONLY the XML component schema. Do not include any explanatory text, introductions, or conclusions. Start your response directly with the XML element.

Component:`;
}