# MCP Monday.com Server - Development Guidelines

This is a Model Context Protocol (MCP) server for Monday.com GraphQL v2 API integration.

## Project Overview

- **Language**: TypeScript with ESM modules
- **Target**: Node.js 20+
- **Architecture**: MCP stdio server with Monday.com GraphQL client
- **API**: Monday.com GraphQL v2

## Key Technologies

- `@modelcontextprotocol/sdk` - MCP server SDK
- `undici` - HTTP client for GraphQL requests
- `zod` - Runtime type validation
- `dotenv` - Environment variable management

## Development Standards

### Code Style

- Use TypeScript strict mode
- Prefer explicit return types for functions
- Use proper error handling with descriptive messages
- Follow ESLint and Prettier configurations
- Use bracket notation for dynamic property access to satisfy TypeScript strict checks

### File Structure

- `src/index.ts` - Main MCP server entry point
- `src/monday-client.ts` - Monday.com GraphQL API client
- `src/tools/` - MCP tool definitions
- Environment configuration via `.env` file

### MCP Conventions

- All tools should have descriptive names and schemas
- Use proper JSON schema validation in tool definitions
- Handle GraphQL errors gracefully
- Log errors to stderr (stdout reserved for MCP protocol)

### Monday.com API

- Use GraphQL v2 API endpoints
- Include proper API versioning headers
- Handle rate limiting and authentication errors
- Support both queries and mutations

### Security

- Never commit API tokens
- Use environment variables for configuration
- Validate all input parameters
- Follow Monday.com API best practices

### Testing

- Write unit tests for core functionality
- Test error scenarios
- Mock external API calls in tests

## Common Patterns

### Tool Handler Pattern

```typescript
export const toolName: Tool = {
  name: 'tool_name',
  description: 'Clear description of what the tool does',
  inputSchema: {
    type: 'object',
    properties: {
      param: {
        type: 'string',
        description: 'Parameter description',
      },
    },
    required: ['param'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    // Validate parameters using bracket notation
    if (typeof args['param'] !== 'string') {
      throw new Error('param must be a string');
    }

    // Call Monday.com API
    return await client.someMethod(args['param']);
  },
};
```

### GraphQL Query Pattern

```typescript
async someMethod(param: string): Promise<unknown> {
  const query = `
    query SomeQuery($param: String!) {
      // GraphQL query
    }
  `;
  return this.query(query, { param });
}
```

## Environment Setup

Required environment variables:

- `MONDAY_TOKEN` - Monday.com API token
- `MONDAY_API_URL` - API endpoint (optional, defaults to Monday.com v2)

## Build and Deploy

- `npm run build` - Compile TypeScript
- `npm start` - Run compiled server
- `npm run dev` - Development mode with auto-reload
- Pre-commit hooks ensure code quality

When adding new features, ensure they follow MCP standards and Monday.com API conventions.
