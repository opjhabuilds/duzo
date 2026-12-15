import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getMenu, checkAvailability, placeOrder } from './tools.js';

const asText = (obj) => ({ content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] });

export function buildMcpServer(ctx = {}) {
  const server = new McpServer({ name: 'duzo-reference-server', version: '0.1.0' });

  server.registerTool(
    'get_menu',
    {
      description: 'Get the restaurant menu: items, prices in INR, veg or non-veg, availability, and the restaurant terms (no commission).',
      inputSchema: {},
    },
    async () => asText(getMenu())
  );

  server.registerTool(
    'check_availability',
    {
      description: 'Check whether one or more menu items are available right now. Pass item ids from get_menu.',
      inputSchema: { item_ids: z.array(z.string()).min(1).describe('Item ids, for example ["veg-thali"]') },
    },
    async ({ item_ids }) => asText(checkAvailability(item_ids))
  );

  server.registerTool(
    'place_order',
    {
      description: 'Place a pickup order. Returns an order number and a UPI payment link. Show the link to the person so they can pay the restaurant directly. Ask the person to confirm the items and total before calling this.',
      inputSchema: {
        items: z.array(z.object({ item_id: z.string(), quantity: z.number().int().min(1).max(20) })).min(1),
        customer_name: z.string().max(60).optional(),
        fulfilment: z.enum(['pickup', 'delivery']).optional(),
      },
    },
    async (args) => asText(await placeOrder(args, ctx))
  );

  return server;
}
