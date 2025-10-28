import { describe, it, expect } from 'vitest';
import { MondayClient } from '../monday-client.js';

describe('MondayClient', () => {
  it('should create an instance with token and API URL', () => {
    const client = new MondayClient('test-token', 'https://api.monday.com/v2');
    expect(client).toBeInstanceOf(MondayClient);
  });

  it('should use default API URL when not provided', () => {
    const client = new MondayClient('test-token');
    expect(client).toBeInstanceOf(MondayClient);
  });
});
