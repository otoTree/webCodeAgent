import { Tool, AgentContext } from './types';
import { storage } from '@/lib/storage';
import { sandbox } from '@/lib/sandbox';

export class ReadFileTool implements Tool {
  name = 'read_file';
  description = 'Read the content of a file';
  parameters = {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Path to the file' }
    },
    required: ['path']
  };

  async execute(args: any, ctx: AgentContext) {
    try {
      return await storage.readFile(ctx.userId, ctx.projectId, args.path);
    } catch (e: any) {
      return `Error reading file: ${e.message}`;
    }
  }
}

export class WriteFileTool implements Tool {
  name = 'write_file';
  description = 'Write content to a file. If the sandbox is running, it will be updated. If not, you must call deploy after writing files.';
  parameters = {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Path to the file' },
      content: { type: 'string', description: 'Content to write' }
    },
    required: ['path', 'content']
  };

  async execute(args: any, ctx: AgentContext) {
    try {
      const url = await storage.saveFile(ctx.userId, ctx.projectId, args.path, args.content);
      
      if (ctx.sandboxId) {
          await sandbox.patch(ctx.sandboxId, [{
              type: 'modify', 
              path: args.path,
              url: url
          }]);
          return `File ${args.path} saved and synced to sandbox.`;
      }
      return `File ${args.path} saved. Sandbox is NOT running. You must call 'deploy' to run the code.`;
    } catch (e: any) {
      return `Error writing file: ${e.message}`;
    }
  }
}

export class ListFilesTool implements Tool {
  name = 'list_files';
  description = 'List files in the project';
  parameters = {
    type: 'object',
    properties: {
      prefix: { type: 'string', description: 'Directory prefix to list' }
    }
  };

  async execute(args: any, ctx: AgentContext) {
    try {
      const files = await storage.listFiles(ctx.userId, ctx.projectId, args.prefix || '');
      return files.join('\n');
    } catch (e: any) {
      return `Error listing files: ${e.message}`;
    }
  }
}

export class DeployTool implements Tool {
    name = 'deploy';
    description = 'Deploy the project to the sandbox. Call this when you want to run the code or if the sandbox is not running.';
    parameters = { type: 'object', properties: {} };
    
    async execute(args: any, ctx: AgentContext) {
        try {
            const files = await storage.listFiles(ctx.userId, ctx.projectId);
            const fileEntries = files.map(f => ({
                path: f,
                url: storage.getProjectFileUrl(ctx.userId, ctx.projectId, f)
            }));
            
            const metaUrl = await storage.saveProjectMeta(ctx.userId, ctx.projectId, fileEntries);
            const res = await sandbox.deploy(metaUrl);
            
            // Assuming res contains the sandbox ID. 
            // We'll assume it's in `id` or `sandboxId`.
            const sandboxId = res.id || res.sandboxId;
            const endpoint = res.endpoint;

            if (sandboxId) {
                ctx.sandboxId = sandboxId;
                if (endpoint) {
                    ctx.endpoint = endpoint;
                }
                return `Deployed successfully. Sandbox ID: ${sandboxId}, Endpoint: ${endpoint}`;
            }
            return `Deployed, but could not parse Sandbox ID from response: ${JSON.stringify(res)}`;
        } catch (e: any) {
            return `Error deploying: ${e.message}`;
        }
    }
}
