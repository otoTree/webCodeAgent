export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string | any[];
}

export interface Tool {
  name: string;
  description: string;
  parameters: any; // JSON Schema
  execute(args: any, context: AgentContext): Promise<string>;
}

export interface AgentContext {
  userId: string;
  projectId: string;
  sandboxId?: string;
  endpoint?: string;
}

export interface AgentConfig {
  agentId?: string;
  model?: string;
  apiKey?: string;
  baseUrl?: string;
  systemPrompt?: string;
}
