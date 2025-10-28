# MCP Monday.com Server

A Model Context Protocol (MCP) server that provides tools for interacting with Monday.com's GraphQL v2 API. This server enables AI assistants to manage boards, items, users, and perform various operations on your Monday.com workspace.

## Features

### 🔧 Available Tools

- **Account Management**
  - `get_account` - Get account information including plan details and users

- **Board Operations**
  - `get_boards` - List all boards with basic information
  - `get_board` - Get detailed information about a specific board
  - `get_board_items` - Get all items from a specific board

- **Item Management**
  - `create_item` - Create new items in board groups
  - `update_item` - Update column values of existing items
  - `delete_item` - Delete items from boards

- **User & Team Management**
  - `get_users` - Get all users in the account
  - `get_teams` - Get all teams in the account

- **Search & Discovery**
  - `search_items` - Search for items by column values across boards

- **Activity Tracking**
  - `get_updates` - Get activity log/updates for items

## Quick Start

### Prerequisites

- Node.js 20+ installed
- A Monday.com account with API access
- Monday.com API token

### Installation

1. Clone this repository:

```bash
git clone https://github.com/your-username/mcp-monday.git
cd mcp-monday
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

4. Edit `.env` and add your Monday.com API token:

```env
MONDAY_TOKEN=your_monday_api_token_here
MONDAY_API_URL=https://api.monday.com/v2
```

### Getting Your Monday.com API Token

1. Go to your Monday.com account
2. Click on your profile picture (bottom left)
3. Select "Admin" → "API"
4. Generate a new API token
5. Copy the token to your `.env` file

### Development

Build the project:

```bash
npm run build
```

Start in development mode:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

Lint and format code:

```bash
npm run lint
npm run format
```

## Usage with MCP Clients

### Claude Desktop

Add this server to your Claude Desktop configuration:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "mcp-monday": {
      "command": "node",
      "args": ["path/to/mcp-monday/dist/index.js"],
      "env": {
        "MONDAY_TOKEN": "your_monday_api_token_here"
      }
    }
  }
}
```

### Visual Studio Code

Create an `mcp.json` file in your VS Code workspace:

```json
{
  "mcpServers": {
    "mcp-monday": {
      "command": "node",
      "args": ["path/to/mcp-monday/dist/index.js"],
      "env": {
        "MONDAY_TOKEN": "your_monday_api_token_here"
      }
    }
  }
}
```

Then use Ctrl+Shift+P and select "MCP: Restart Server" to load the configuration.

## Example Tool Calls

### Get Account Information

```json
{
  "tool": "get_account"
}
```

### List All Boards

```json
{
  "tool": "get_boards",
  "parameters": {
    "limit": 10
  }
}
```

### Get Board Details

```json
{
  "tool": "get_board",
  "parameters": {
    "boardId": "1234567890"
  }
}
```

### Create a New Item

```json
{
  "tool": "create_item",
  "parameters": {
    "boardId": "1234567890",
    "groupId": "topics",
    "itemName": "New Task",
    "columnValues": {
      "status": "Working on it",
      "text": "This is a description"
    }
  }
}
```

### Search Items

```json
{
  "tool": "search_items",
  "parameters": {
    "query": "urgent",
    "limit": 5
  }
}
```

### Update an Item

```json
{
  "tool": "update_item",
  "parameters": {
    "itemId": "987654321",
    "columnValues": {
      "status": "Done",
      "text": "Task completed successfully"
    }
  }
}
```

## Environment Variables

| Variable         | Description               | Default                     |
| ---------------- | ------------------------- | --------------------------- |
| `MONDAY_TOKEN`   | Your Monday.com API token | Required                    |
| `MONDAY_API_URL` | Monday.com API endpoint   | `https://api.monday.com/v2` |

## Security

- Always keep your Monday.com API token secure
- Never commit your `.env` file to version control
- Use environment-specific tokens for different deployments
- The API token has the same permissions as your Monday.com user account

## Development

### Project Structure

```
mcp-monday/
├── src/
│   ├── index.ts           # Main MCP server
│   ├── monday-client.ts   # Monday.com API client
│   └── tools/
│       └── index.ts       # Tool definitions
├── dist/                  # Compiled JavaScript
├── .env.example          # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

### Scripts

- `npm start` - Run the compiled server
- `npm run dev` - Development mode with auto-reload
- `npm run build` - Build TypeScript to JavaScript
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier
- `npm run type-check` - Type check without emitting

### Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm test`
5. Run linting: `npm run lint`
6. Commit your changes: `git commit -m 'Add amazing feature'`
7. Push to the branch: `git push origin feature/amazing-feature`
8. Open a Pull Request

## Monday.com GraphQL API

This server uses Monday.com's GraphQL v2 API. For more information about available queries and mutations, refer to:

- [Monday.com API Documentation](https://developer.monday.com/api-reference/docs)
- [GraphQL API Reference](https://api.monday.com/v2/docs)
- [Monday.com Developer Community](https://community.monday.com/c/developers/10)

## Troubleshooting

### Common Issues

**Error: "MONDAY_TOKEN environment variable is required"**

- Make sure you've created a `.env` file with your API token
- Verify the token is correctly formatted without extra spaces

**Error: "GraphQL errors: ..."**

- Check if your API token has the required permissions
- Verify the board/item IDs exist and you have access to them
- Review the Monday.com API documentation for the specific query

**Error: "Cannot find module '@modelcontextprotocol/sdk'"**

- Run `npm install` to install dependencies
- Make sure you're using Node.js 20+

### Debug Mode

Run with additional logging:

```bash
DEBUG=mcp-monday npm start
```

### API Rate Limits

Monday.com has API rate limits. If you encounter rate limiting:

- Reduce the frequency of requests
- Use pagination with smaller `limit` values
- Implement exponential backoff in your client

## License

MIT License - see LICENSE file for details.

## Support

- [GitHub Issues](https://github.com/your-username/mcp-monday/issues)
- [MCP Documentation](https://modelcontextprotocol.io)
- [Monday.com API Support](https://support.monday.com)

---

Built with ❤️ using the [Model Context Protocol](https://modelcontextprotocol.io)
