import { request } from 'undici';

/**
 * Monday.com GraphQL API client
 */
export class MondayClient {
  private token: string;
  private apiUrl: string;

  constructor(token: string, apiUrl: string = 'https://api.monday.com/v2') {
    this.token = token;
    this.apiUrl = apiUrl;
  }

  /**
   * Execute a GraphQL query
   */
  async query<T = unknown>(query: string, variables?: Record<string, unknown>): Promise<T> {
    const body = JSON.stringify({
      query,
      variables: variables || {},
    });

    const response = await request(this.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        'API-Version': '2023-10',
      },
      body,
    });

    if (response.statusCode !== 200) {
      throw new Error(`HTTP ${response.statusCode}: ${await response.body.text()}`);
    }

    const result = (await response.body.json()) as {
      data?: T;
      errors?: Array<{ message: string; extensions?: unknown }>;
    };

    if (result.errors) {
      throw new Error(`GraphQL errors: ${result.errors.map(e => e.message).join(', ')}`);
    }

    if (!result.data) {
      throw new Error('No data returned from GraphQL query');
    }

    return result.data;
  }

  /**
   * Get account information
   */
  async getAccount(): Promise<unknown> {
    const query = `
      query {
        account {
          id
          name
          slug
        }
        me {
          id
          name
          email
        }
      }
    `;
    return this.query(query);
  }

  /**
   * Get all boards
   */
  async getBoards(limit = 25): Promise<unknown> {
    const query = `
      query GetBoards($limit: Int!) {
        boards(limit: $limit) {
          id
          name
          description
          state
          board_folder_id
          board_kind
          creator {
            id
            name
            email
          }
          owners {
            id
            name
            email
          }
          columns {
            id
            title
            type
            settings_str
          }
          groups {
            id
            title
            color
          }
        }
      }
    `;
    return this.query(query, { limit });
  }

  /**
   * Get a specific board by ID
   */
  async getBoard(boardId: string): Promise<unknown> {
    const query = `
      query GetBoard($boardId: [ID!]!) {
        boards(ids: $boardId) {
          id
          name
          description
          state
          board_folder_id
          board_kind
          creator {
            id
            name
            email
          }
          owners {
            id
            name
            email
          }
          columns {
            id
            title
            type
            settings_str
          }
          groups {
            id
            title
            color
            items {
              id
              name
              state
              column_values {
                id
                text
                value
              }
            }
          }
        }
      }
    `;
    return this.query(query, { boardId: [boardId] });
  }

  /**
   * Get items from a board
   */
  async getBoardItems(boardId: string, limit = 50): Promise<unknown> {
    // Get all items from all boards, then filter by board
    const allItemsQuery = `
      query {
        items(limit: ${limit}) {
          id
          name
          state
          board {
            id
            name
          }
          group {
            id
            title
          }
          column_values {
            id
            text
            value
            type
          }
        }
      }
    `;

    const result = await this.query(allItemsQuery);
    const items = (result as { items: Array<{ board: { id: string } }> }).items;

    // Filter items by board ID
    const boardItems = items.filter(item => item.board.id === boardId);

    return { items: boardItems };
  }

  /**
   * Create a new item
   */
  async createItem(
    boardId: string,
    groupId: string,
    itemName: string,
    columnValues?: Record<string, unknown>
  ): Promise<unknown> {
    const query = `
      mutation CreateItem($boardId: ID!, $groupId: String!, $itemName: String!, $columnValues: JSON) {
        create_item(
          board_id: $boardId
          group_id: $groupId
          item_name: $itemName
          column_values: $columnValues
        ) {
          id
          name
          state
          column_values {
            id
            title
            text
            value
          }
        }
      }
    `;
    return this.query(query, {
      boardId,
      groupId,
      itemName,
      columnValues: columnValues ? JSON.stringify(columnValues) : undefined,
    });
  }

  /**
   * Update an item
   */
  async updateItem(itemId: string, columnValues: Record<string, unknown>): Promise<unknown> {
    const query = `
      mutation UpdateItem($itemId: ID!, $columnValues: JSON!) {
        change_multiple_column_values(
          item_id: $itemId
          board_id: null
          column_values: $columnValues
        ) {
          id
          name
          column_values {
            id
            title
            text
            value
          }
        }
      }
    `;
    return this.query(query, {
      itemId,
      columnValues: JSON.stringify(columnValues),
    });
  }

  /**
   * Delete an item
   */
  async deleteItem(itemId: string): Promise<unknown> {
    const query = `
      mutation DeleteItem($itemId: ID!) {
        delete_item(item_id: $itemId) {
          id
        }
      }
    `;
    return this.query(query, { itemId });
  }

  /**
   * Get users
   */
  async getUsers(limit = 50): Promise<unknown> {
    const query = `
      query GetUsers($limit: Int!) {
        users(limit: $limit) {
          id
          name
          email
          enabled
          is_admin
          is_guest
          created_at
          last_activity
          title
          phone
          location
          time_zone_identifier
        }
      }
    `;
    return this.query(query, { limit });
  }

  /**
   * Get teams
   */
  async getTeams(): Promise<unknown> {
    const query = `
      query GetTeams {
        teams {
          id
          name
          users {
            id
            name
            email
          }
        }
      }
    `;
    return this.query(query);
  }

  /**
   * Search items
   */
  async searchItems(query: string, limit = 25): Promise<unknown> {
    // Use the basic items search with complexity limit
    const searchQuery = `
      query {
        items(limit: 100) {
          id
          name
          board {
            id
            name
          }
          group {
            id
            title
          }
        }
      }
    `;

    try {
      const result = await this.query(searchQuery);
      const items = (result as { items?: Array<{ name?: string }> }).items || [];
      const searchTerm = query.toLowerCase();

      // Filter items by name
      const matchingItems = items.filter(
        item => item.name && item.name.toLowerCase().includes(searchTerm)
      );

      return {
        items: matchingItems.slice(0, limit),
        total_found: matchingItems.length,
      };
    } catch (error) {
      // console.log(`Search error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return { items: [], total_found: 0 };
    }
  }

  /**
   * Get updates (activity log)
   */
  async getUpdates(itemId?: string, limit = 25): Promise<unknown> {
    const query = `
      query GetUpdates($itemId: ID, $limit: Int!) {
        items(ids: [$itemId]) {
          updates(limit: $limit) {
            id
            body
            created_at
            creator {
              id
              name
              email
            }
            replies {
              id
              body
              created_at
              creator {
                id
                name
                email
              }
            }
          }
        }
      }
    `;
    return this.query(query, { itemId, limit });
  }
}
