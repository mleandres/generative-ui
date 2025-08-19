import Anthropic from '@anthropic-ai/sdk';

export interface ClaudeConfig {
  apiKey: string;
  model?: string;
  maxTokens?: number;
}

export function createClaudeFunction(config: ClaudeConfig) {
  const anthropic = new Anthropic({
    apiKey: config.apiKey,
  });

  return async (prompt: string): Promise<string> => {
    try {
      const response = await anthropic.messages.create({
        model: config.model || 'claude-3-haiku-20240307',
        max_tokens: config.maxTokens || 300,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return content.text;
      } else {
        throw new Error('Unexpected response type from Claude');
      }
    } catch (error) {
      throw new Error(`Claude API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };
}