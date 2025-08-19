import React from 'react';
import { FlatJsonObject, DashboardData } from '../types/schema';
import { createSmartPrompt } from '../engine/smart-prompt';
import { parseSchema } from '../engine/browser-validator';
import { renderComponent } from '../engine/renderer';

export interface GenerateUIOptions {
  llmFunction: (prompt: string) => Promise<string>;
}

export async function generateUI(
  data: FlatJsonObject[] | DashboardData, 
  options: GenerateUIOptions
): Promise<React.ReactElement> {
  if (!data) {
    throw new Error('Data cannot be empty');
  }

  if (Array.isArray(data) && data.length === 0) {
    throw new Error('Data array cannot be empty');
  }

  const prompt = createSmartPrompt(data);
  
  const llmResponse = await options.llmFunction(prompt);
  
  const validationResult = parseSchema(llmResponse.trim());
  
  if (!validationResult.success) {
    const errorMessages = validationResult.errors?.map(e => e.message).join(', ') || 'Unknown validation error';
    throw new Error(`Schema validation failed: ${errorMessages}`);
  }
  
  if (!validationResult.schema) {
    throw new Error('No schema generated');
  }
  
  return renderComponent({
    schema: validationResult.schema,
    data
  });
}

export { parseSchema } from '../engine/browser-validator';
export { renderComponent } from '../engine/renderer';
export { createSmartPrompt } from '../engine/smart-prompt';
export * from '../types/schema';