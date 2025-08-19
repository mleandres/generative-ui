import React from 'react';
import { DashboardData } from '../types/schema';
import { createDashboardPrompt } from '../engine/dashboard-prompt';
import { parseSchema } from '../engine/browser-validator';
import { renderComponent } from '../engine/renderer';

export interface GenerateDashboardOptions {
  llmFunction: (prompt: string) => Promise<string>;
}

export async function generateDashboard(
  data: DashboardData,
  options: GenerateDashboardOptions
): Promise<React.ReactElement> {
  if (!data || Object.keys(data).length === 0) {
    throw new Error('Dashboard data cannot be empty');
  }

  const prompt = createDashboardPrompt(data);
  
  const llmResponse = await options.llmFunction(prompt);
  
  const validationResult = parseSchema(llmResponse.trim());
  
  if (!validationResult.success) {
    const errorMessages = validationResult.errors?.map(e => e.message).join(', ') || 'Unknown validation error';
    throw new Error(`Dashboard schema validation failed: ${errorMessages}`);
  }
  
  if (!validationResult.schema) {
    throw new Error('No dashboard schema generated');
  }

  if (validationResult.schema.type !== 'Dashboard') {
    throw new Error('Expected Dashboard schema but got: ' + validationResult.schema.type);
  }
  
  return renderComponent({
    schema: validationResult.schema,
    data
  });
}