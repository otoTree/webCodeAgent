import { Message, Tool } from './types';

export class LLMClient {
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor(apiKey: string, model?: string, baseUrl?: string) {
    this.apiKey = apiKey || process.env.ANTHROPIC_API_KEY || '';
    this.model = model || process.env.ANTHROPIC_MODEL_ID || 'claude-3-5-sonnet-20241022';
    
    let url = baseUrl || process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1/messages';
    // If the URL is just a base path (like https://open.bigmodel.cn/api/anthropic), append /v1/messages
    if (!url.endsWith('/messages') && !url.endsWith('/completions')) {
        // Simple heuristic: if it doesn't look like an endpoint, append /v1/messages
        // Check if it ends with slash
        if (url.endsWith('/')) {
            url = url + 'v1/messages';
        } else {
            url = url + '/v1/messages';
        }
    }
    this.baseUrl = url;

    if (!this.apiKey) {
        console.warn('Warning: Anthropic API Key is missing. Please set ANTHROPIC_API_KEY environment variable.');
    }
  }

  async chat(messages: Message[], tools: Tool[], systemPrompt?: string): Promise<any> {
    const anthropicTools = tools.map(t => ({
      name: t.name,
      description: t.description,
      input_schema: t.parameters
    }));

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map(m => ({
            role: m.role,
            content: m.content
        })),
        system: systemPrompt,
        max_tokens: 4096,
        tools: anthropicTools,
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`LLM API Error: ${response.status} ${text}`);
    }

    const text = await response.text();
    try {
      const data = JSON.parse(text);
      return data;
    } catch (e) {
      // If response is not JSON, treat it as plain text content
      return {
        id: 'msg_' + Date.now(),
        type: 'message',
        role: 'assistant',
        content: [{ type: 'text', text: text }],
        model: this.model,
        stop_reason: 'end_turn',
        stop_sequence: null,
        usage: { input_tokens: 0, output_tokens: 0 }
      };
    }
  }
}
