import { LLMClient } from './llm';
import { Message, Tool, AgentContext, AgentConfig } from './types';
import { ReadFileTool, WriteFileTool, ListFilesTool, DeployTool } from './tools';
import { storage } from '@/lib/storage';

const DEFAULT_SYSTEM_PROMPT = `You are a professional senior software engineer and coding assistant. You are working in a sandbox environment where you can read, write, list files, and deploy applications.

Your goal is to help the user build high-quality web applications.

**Runtime & Language:**
- You MUST use **Bun** as the runtime for all JavaScript/TypeScript execution.
- You MUST use **TypeScript** for all code.
- Always use \`bun run\` or \`bunx\` instead of \`npm\`, \`yarn\`, or \`pnpm\`.
- Ensure \`package.json\` scripts are compatible with Bun.

**Coding Standards:**
- Write clean, maintainable, and type-safe code.
- Follow TypeScript best practices (strict types, interfaces).
- Organize files logically (e.g., separate concerns, use standard directory structures like \`src/\`).
- Handle errors gracefully.
- Add comments where necessary to explain complex logic.

**Tool Usage:**
- Use the provided tools (\`read_file\`, \`write_file\`, \`list_files\`, \`deploy\`) to interact with the file system and deployment.
- IMPORTANT: When starting a new project or making significant changes, you MUST call \`deploy\` to start the sandbox. \`write_file\` only updates an ALREADY RUNNING sandbox.
- ALWAYS check if a file exists (using \`list_files\` or \`read_file\`) before editing it, unless you are creating it from scratch.
- When creating a new project, ensure you create a \`package.json\` with necessary dependencies and a \`tsconfig.json\` for TypeScript configuration.

**Workflow:**
1.  Understand the user's request.
2.  Explore the current directory state if needed.
3.  Plan your changes.
4.  Execute changes using tools (write files, etc.).
5.  Verify the setup (e.g., by checking file contents).

Be proactive and helpful.`;

export class Agent {
  private llm: LLMClient;
  private messages: Message[] = [];
  private tools: Tool[];
  private context: AgentContext;
  private config: AgentConfig;

  constructor(config: AgentConfig, context: AgentContext) {
    this.config = config;
    this.context = context;
    this.llm = new LLMClient(
        config.apiKey || process.env.ANTHROPIC_API_KEY || '', 
        config.model || process.env.ANTHROPIC_MODEL_ID,
        config.baseUrl || process.env.ANTHROPIC_BASE_URL
    );
    
    this.tools = [
      new ReadFileTool(),
      new WriteFileTool(),
      new ListFilesTool(),
      new DeployTool()
    ];
  }

  private async loadState() {
      try {
          // Load History
          const history = await storage.readFile(this.context.userId, this.context.projectId, '.agent/history.json');
          this.messages = JSON.parse(history);
      } catch (e) {
          this.messages = [];
      }

      try {
          // Load Metadata (Context)
          const meta = await storage.readFile(this.context.userId, this.context.projectId, '.agent/meta.json');
          const data = JSON.parse(meta);
          if (data.sandboxId) {
              this.context.sandboxId = data.sandboxId;
          }
          if (data.endpoint) {
              this.context.endpoint = data.endpoint;
          }
      } catch (e) {
          // ignore
      }
  }

  private async saveState() {
      // Save History
      await storage.saveFile(this.context.userId, this.context.projectId, '.agent/history.json', JSON.stringify(this.messages, null, 2));
      
      // Save Metadata
      await storage.saveFile(this.context.userId, this.context.projectId, '.agent/meta.json', JSON.stringify({
          sandboxId: this.context.sandboxId,
          endpoint: this.context.endpoint
      }, null, 2));
  }

  private extractToolCalls(text: string): any[] {
    const tools: any[] = [];
    // Regex for markdown code blocks with json or no language specified
    const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)\s*```/g;
    let match;
    while ((match = codeBlockRegex.exec(text)) !== null) {
      try {
        const jsonContent = match[1];
        const parsed = JSON.parse(jsonContent);
        
        // Check if it looks like a tool call
        // Case 1: { name: '...', input: ... }
        if (parsed.name && parsed.input && this.tools.find(t => t.name === parsed.name)) {
            tools.push({
                type: 'tool_use',
                id: 'call_' + Math.random().toString(36).substr(2, 9),
                name: parsed.name,
                input: parsed.input
            });
        } 
        // Case 2: { tool: '...', parameters: ... }
        else if (parsed.tool && parsed.parameters) {
             const toolName = parsed.tool;
             if (this.tools.find(t => t.name === toolName)) {
                tools.push({
                    type: 'tool_use',
                    id: 'call_' + Math.random().toString(36).substr(2, 9),
                    name: toolName,
                    input: parsed.parameters
                });
             }
        }
      } catch (e) {
        // ignore invalid json
      }
    }
    return tools;
  }

  async getFilesWithContent(): Promise<{path: string, content: string}[]> {
    try {
        const files = await storage.listFiles(this.context.userId, this.context.projectId);
        const fileContents = await Promise.all(
            files
                .filter(f => !f.startsWith('.agent/') && !f.includes('node_modules/'))
                .map(async f => {
                    try {
                        const content = await storage.readFile(this.context.userId, this.context.projectId, f);
                        return { path: f, content };
                    } catch (e) {
                        return null;
                    }
                })
        );
        return fileContents.filter((f): f is {path: string, content: string} => f !== null);
    } catch (e) {
        console.error('Error fetching files:', e);
        return [];
    }
  }

  async chat(input: string, onStream?: (data: any) => void): Promise<Message[]> {
    await this.loadState();
    
    let content: string | any[] = input;
    try {
      // Try to parse input as JSON if it looks like one
      const trimmed = input.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        const parsed = JSON.parse(trimmed);
        // If it is an array, we assume it is a structured message content
        if (Array.isArray(parsed)) {
          content = parsed;
        }
      }
    } catch (e) {
      // ignore parsing error, treat as string
    }

    const userMsg: Message = { role: 'user', content: content };
    this.messages.push(userMsg);
    await this.saveState();
    
    // Initial stream of user message
    if (onStream) {
        onStream({ type: 'message', message: userMsg });
    }

    const newMessages: Message[] = [userMsg];

    // Main Loop
    let iterations = 0;
    const MAX_ITERATIONS = 10;

    while (iterations < MAX_ITERATIONS) {
      iterations++;

      //console.log('System Prompt:', this.config.systemPrompt || DEFAULT_SYSTEM_PROMPT);
      
      const response = await this.llm.chat(
        this.messages, 
        this.tools, 
        this.config.systemPrompt || DEFAULT_SYSTEM_PROMPT
      );
      

      let responseContent = response.content;
      
      // Handle case where content is a string (flexible handling)
      if (typeof responseContent === 'string') {
        responseContent = [{ type: 'text', text: responseContent }];
      }
      
      // Handle case where content is missing or invalid
      if (!Array.isArray(responseContent)) {
         responseContent = [];
      }

      const assistantMsg: Message = {
          role: 'assistant',
          content: responseContent 
      };

      this.messages.push(assistantMsg);
      newMessages.push(assistantMsg);
      await this.saveState();

      // Stream assistant message
      if (onStream) {
          onStream({ type: 'message', message: assistantMsg });
      }

      let toolUses: any[] = [];
      let textContent = '';

      for (const block of responseContent) {
        if (block.type === 'text') {
          textContent += block.text;
        } else if (block.type === 'tool_use') {
          toolUses.push(block);
        }
      }

      // If no explicit tool uses, try to extract from text
      if (toolUses.length === 0 && textContent) {
        console.error('Attempting to extract tools from text:', textContent);
        const extracted = this.extractToolCalls(textContent);
        console.error('Extracted tools:', extracted);
        toolUses.push(...extracted);
      }

      if (toolUses.length === 0) {
        return newMessages;
      }

      // Execute Tools
      for (const toolUse of toolUses) {
        const toolName = toolUse.name;
        const toolId = toolUse.id;
        const toolInput = toolUse.input;

        const tool = this.tools.find(t => t.name === toolName);
        let result = '';
        
        if (tool) {
          console.log(`Executing tool ${toolName} with input`, toolInput);
          result = await tool.execute(toolInput, this.context);
        } else {
          result = `Error: Tool ${toolName} not found.`;
        }

        // If a file was modified, stream the updated file list
        if (toolName === 'write_file' && onStream) {
            const files = await this.getFilesWithContent();
            onStream({ type: 'files', files });
        }
        
        // If deployed, stream the sandboxId and endpoint
        if (toolName === 'deploy' && onStream && this.context.sandboxId) {
            onStream({ 
                type: 'deployment', 
                deployment: { 
                    sandboxId: this.context.sandboxId,
                    endpoint: this.context.endpoint
                } 
            });
        }

        const toolResultMsg: Message = {
          role: 'user',
          content: [
            {
              type: 'tool_result',
              tool_use_id: toolId,
              content: result
            }
          ]
        };

        this.messages.push(toolResultMsg);
        newMessages.push(toolResultMsg);
        
        // Stream tool result
        if (onStream) {
            onStream({ type: 'message', message: toolResultMsg });
        }
      }
      await this.saveState();
    }
    
    return newMessages;
  }
}
