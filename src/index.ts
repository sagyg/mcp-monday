#!/usr/bin/env node

import 'dotenv/config';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { MondayClient } from './monday-client.js';
import { mondayTools } from './tools/index.js';

/**
 * MCP Server for Monday.com GraphQL v2 API
 */
class MCPMondayServer {
  private server: Server;
  private mondayClient: MondayClient;

  constructor() {
    this.server = new Server(
      {
        name: 'mcp-monday',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Initialize Monday.com client
    const token = process.env['MONDAY_TOKEN'];
    const apiUrl = process.env['MONDAY_API_URL'] || 'https://api.monday.com/v2';

    if (!token) {
      throw new Error('MONDAY_TOKEN environment variable is required');
    }

    this.mondayClient = new MondayClient(token, apiUrl);
    this.setupToolHandlers();
  }

  private setupToolHandlers(): void {
    // Handle tool listing
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: mondayTools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async request => {
      const { name, arguments: args } = request.params;

      const tool = mondayTools.find(t => t.name === name);
      if (!tool) {
        throw new Error(`Unknown tool: ${name}`);
      }

      try {
        const result = await tool.handler(this.mondayClient, args || {});
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{ type: 'text', text: `Error: ${errorMessage}` }],
          isError: true,
        };
      }
    });
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    // Log to stderr (stdout is reserved for MCP protocol)
    console.error('MCP Monday.com server running on stdio');
  }
}

// Start the server
const server = new MCPMondayServer();
server.run().catch((error: unknown) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
