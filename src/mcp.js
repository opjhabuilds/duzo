import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { find, getMenu, checkAvailability, placeOrder } from './tools.js';

const asText = (obj) => ({ content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] });
const rid = z.string().max(60).optional().describe('Restaurant id from find_restaurants, for example "sample-udupi-cafe". Leave out to use the first restaurant (Sample Kitchen).');

export function buildMcpServer(ctx = {}) {
  const server = new McpServer({ name: 'duzo-reference-server', version: '0.2.0' });

  server.registerTool(
    'find_restaurants',
    {
      description: 'Find restaurants on Duzo that take orders directly, with no commission. Filter by area or pincode, cuisine, veg only, or open now; or pass a free-text query such as "dosa" or "biryani Malad". All restaurants on this demo server are made-up samples.',
      inputSchema: {
        query: z.string().max(80).optional().describe('Free text: a dish, cuisine, area or name'),
        area: z.string().max(60).optional().describe('Area or pincode, for example "Andheri West" or "400058"'),
        cuisine: z.string().max(40).optional(),
        veg_only: z.boolean().optional().describe('Only restaurants whose whole menu is vegetarian'),
        open_now: z.boolean().optional().describe('Only restaurants open now, in India time'),
      },
    },
    async (args) => asText(find(args, ctx.base || ''))
  );

  server.registerTool(
    'get_menu',
    {
      description: "Get one restaurant's menu: items, prices in INR, veg, non-veg or egg, what is available now, and the restaurant's terms (no commission).",
      inputSchema: { restaurant_id: rid },
    },
    async ({ restaurant_id }) => asText(getMenu(restaurant_id))
  );

  server.registerTool(
    'check_availability',
    {
      description: 'Check whether one or more menu items are available right now. Pass item ids from get_menu.',
      inputSchema: { restaurant_id: rid, item_ids: z.array(z.string()).min(1).describe('Item ids, for example ["veg-thali"]') },
    },
    async ({ restaurant_id, item_ids }) => asText(checkAvailability(item_ids, restaurant_id))
  );

  server.registerTool(
    'place_order',
    {
      description: 'Place a pickup order with one restaurant. Returns an order number and a UPI payment link. Ask the person to confirm the items and total before calling this, then show them the link so they can pay the restaurant directly.',
      inputSchema: {
        restaurant_id: rid,
        items: z.array(z.object({ item_id: z.string(), quantity: z.number().int().min(1).max(20) })).min(1),
        customer_name: z.string().max(60).optional(),
        fulfilment: z.enum(['pickup', 'delivery']).optional(),
      },
    },
    async (args) => asText(await placeOrder(args, ctx))
  );

  return server;
}
