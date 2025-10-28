import type { MondayClient } from '../monday-client.js';

export interface Tool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  handler: (client: MondayClient, args: Record<string, unknown>) => Promise<unknown>;
}

// Account Tools
export const getAccountTool: Tool = {
  name: 'get_account',
  description: 'Get account information including plan details and users',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  handler: async (client: MondayClient) => {
    return await client.getAccount();
  },
};

// Board Tools
export const getBoardsTool: Tool = {
  name: 'get_boards',
  description: 'Get all boards with their basic information',
  inputSchema: {
    type: 'object',
    properties: {
      limit: {
        type: 'number',
        description: 'Maximum number of boards to return (default: 25)',
        default: 25,
      },
    },
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    const limit = typeof args['limit'] === 'number' ? args['limit'] : 25;
    return await client.getBoards(limit);
  },
};

export const getBoardTool: Tool = {
  name: 'get_board',
  description: 'Get detailed information about a specific board',
  inputSchema: {
    type: 'object',
    properties: {
      boardId: {
        type: 'string',
        description: 'ID of the board to retrieve',
      },
    },
    required: ['boardId'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['boardId'] !== 'string') {
      throw new Error('boardId must be a string');
    }
    return await client.getBoard(args['boardId']);
  },
};

export const getBoardItemsTool: Tool = {
  name: 'get_board_items',
  description: 'Get all items from a specific board',
  inputSchema: {
    type: 'object',
    properties: {
      boardId: {
        type: 'string',
        description: 'ID of the board to get items from',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of items to return (default: 50)',
        default: 50,
      },
    },
    required: ['boardId'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['boardId'] !== 'string') {
      throw new Error('boardId must be a string');
    }
    const limit = typeof args['limit'] === 'number' ? args['limit'] : 50;
    return await client.getBoardItems(args['boardId'], limit);
  },
};

// Item Tools
export const createItemTool: Tool = {
  name: 'create_item',
  description: 'Create a new item in a board group',
  inputSchema: {
    type: 'object',
    properties: {
      boardId: {
        type: 'string',
        description: 'ID of the board to create the item in',
      },
      groupId: {
        type: 'string',
        description: 'ID of the group to create the item in',
      },
      itemName: {
        type: 'string',
        description: 'Name of the new item',
      },
      columnValues: {
        type: 'object',
        description: 'Optional column values to set on the new item',
      },
    },
    required: ['boardId', 'groupId', 'itemName'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['boardId'] !== 'string') {
      throw new Error('boardId must be a string');
    }
    if (typeof args['groupId'] !== 'string') {
      throw new Error('groupId must be a string');
    }
    if (typeof args['itemName'] !== 'string') {
      throw new Error('itemName must be a string');
    }

    const columnValues = args['columnValues'] as Record<string, unknown> | undefined;
    return await client.createItem(
      args['boardId'],
      args['groupId'],
      args['itemName'],
      columnValues
    );
  },
};

export const updateItemTool: Tool = {
  name: 'update_item',
  description: 'Update column values of an existing item',
  inputSchema: {
    type: 'object',
    properties: {
      itemId: {
        type: 'string',
        description: 'ID of the item to update',
      },
      columnValues: {
        type: 'object',
        description: 'Column values to update',
      },
    },
    required: ['itemId', 'columnValues'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['itemId'] !== 'string') {
      throw new Error('itemId must be a string');
    }
    if (typeof args['columnValues'] !== 'object' || args['columnValues'] === null) {
      throw new Error('columnValues must be an object');
    }
    return await client.updateItem(args['itemId'], args['columnValues'] as Record<string, unknown>);
  },
};

export const deleteItemTool: Tool = {
  name: 'delete_item',
  description: 'Delete an item from a board',
  inputSchema: {
    type: 'object',
    properties: {
      itemId: {
        type: 'string',
        description: 'ID of the item to delete',
      },
    },
    required: ['itemId'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['itemId'] !== 'string') {
      throw new Error('itemId must be a string');
    }
    return await client.deleteItem(args['itemId']);
  },
};

// User Tools
export const getUsersTool: Tool = {
  name: 'get_users',
  description: 'Get all users in the account',
  inputSchema: {
    type: 'object',
    properties: {
      limit: {
        type: 'number',
        description: 'Maximum number of users to return (default: 50)',
        default: 50,
      },
    },
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    const limit = typeof args['limit'] === 'number' ? args['limit'] : 50;
    return await client.getUsers(limit);
  },
};

export const getTeamsTool: Tool = {
  name: 'get_teams',
  description: 'Get all teams in the account',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  handler: async (client: MondayClient) => {
    return await client.getTeams();
  },
};

// Search Tools
export const searchItemsTool: Tool = {
  name: 'search_items',
  description: 'Search for items by column values across all boards',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Search query string',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of results to return (default: 25)',
        default: 25,
      },
    },
    required: ['query'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['query'] !== 'string') {
      throw new Error('query must be a string');
    }
    const limit = typeof args['limit'] === 'number' ? args['limit'] : 25;
    return await client.searchItems(args['query'], limit);
  },
};

// Updates Tools
export const getUpdatesTool: Tool = {
  name: 'get_updates',
  description: 'Get updates (activity log) for an item',
  inputSchema: {
    type: 'object',
    properties: {
      itemId: {
        type: 'string',
        description: 'ID of the item to get updates for',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of updates to return (default: 25)',
        default: 25,
      },
    },
    required: ['itemId'],
  },
  handler: async (client: MondayClient, args: Record<string, unknown>) => {
    if (typeof args['itemId'] !== 'string') {
      throw new Error('itemId must be a string');
    }
    const limit = typeof args['limit'] === 'number' ? args['limit'] : 25;
    return await client.getUpdates(args['itemId'], limit);
  },
};

// Export all tools
export const mondayTools: Tool[] = [
  getAccountTool,
  getBoardsTool,
  getBoardTool,
  getBoardItemsTool,
  createItemTool,
  updateItemTool,
  deleteItemTool,
  getUsersTool,
  getTeamsTool,
  searchItemsTool,
  getUpdatesTool,
];
