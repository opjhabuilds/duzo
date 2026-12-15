# Duzo

An open menu and ordering spec so a restaurant can take orders from AI agents (Claude, ChatGPT and others) directly, with no platform in the middle and no commission. This repo holds the spec, a reference MCP server and a sample menu.

Duzo is an open project (MIT), stewarded by SmartBozo Labs until a working group of restaurants takes it over. SmartBozo Labs offers optional hosted services; nothing in the open spec depends on them.

Status: v0.1 demo, December 2026. Built for the Mozilla Foundation Fellowship 2027-28 application. Developed in the open.

Live demo: https://duzo.vercel.app
MCP endpoint: https://duzo.vercel.app/mcp

## Try it in 60 seconds

1. In Claude (claude.ai), add a custom connector: Explore, Plugins, Add, Add custom connector. Name: Duzo. URL: https://duzo.vercel.app/mcp. No sign-in needed.
2. Start a new chat, switch Duzo on, and ask: "Show me the Duzo menu. Then order 2 Veg Thali and 1 Butter Naan for pickup, name Test."
3. Claude reads the restaurant's own menu, asks you to confirm, then places the order and gives you an order number and a UPI payment link. Do not pay: the demo UPI ID is made up.
4. Open https://duzo.vercel.app/orders to see the restaurant's side. The restaurant marks the order paid after checking its own UPI app.

Any MCP client that supports remote servers works the same way. Please use a made-up name: the demo order list is public.

![Order list after an AI agent placed an order and the restaurant marked it paid](docs/order-list-paid.png)

## What is real today

- Menu spec v0.1 and JSON schema (`spec/`)
- One sample menu for a made-up restaurant (`menus/sample-menu.json`)
- A small MCP server with three tools: `get_menu`, `check_availability`, `place_order`
- `place_order` returns an order number and a UPI payment link that opens the customer's UPI app with the amount filled in
- A restaurant order list at `/orders` where the restaurant can mark orders paid, ready or collected
- Orders saved in a Postgres database (Neon) when one is connected, with a limit of 20 orders an hour per visitor and 200 a day in total so the public demo cannot be flooded
- Automated tests (`npm test`): schema check, an end-to-end MCP test and a limit test

## What is not real yet

- Payment confirmation. A UPI link cannot tell the server that money arrived. For now the restaurant checks its own UPI app and presses "Mark paid". Automatic confirmation is planned.
- The UPI ID in the sample menu is a made-up one. A real order needs a real UPI ID in the menu file.
- Delivery. Pickup only.
- Without a database connected (for example on your laptop), orders are kept in memory and vanish on restart.
- The order list at `/orders` has no password yet. Anyone with the link can see demo orders and mark them paid.
- POS connections (Petpooja, Posist, Rista), Hinglish voice, a registry of restaurants, ONDC mapping, taxes and GST. All planned, none built.
- No real restaurant is using this yet. Restaurant conversations are starting.

## Try it

Run it on your computer (needs Node 20 or newer):

    npm install
    npm start

Then open http://localhost:3000 for the menu and http://localhost:3000/orders for the order list.

Connect an AI agent: add `http://localhost:3000/mcp` (or the live URL above) as a remote MCP server in a client that supports it, then ask: "Show me the menu and order two Veg Thalis for pickup."

Run the tests:

    npm test

## Hosting

The live demo runs on Vercel (Mumbai region) with a free Neon Postgres database. Vercel finds `src/server.js` on its own; `vercel.json` pins the region. The server reads the database address from `DATABASE_URL` (or `POSTGRES_URL`) and creates its one table on first use. `render.yaml` is kept as a backup way to host it on Render.

Never upload a `.env` file or any key to this repo.

## Plan

1. Spec v0.5 with 10 restaurants as co-designers, who decide what is in it
2. A first real pickup order, then one tested delivery route
3. A POS connector, then ONDC mapping so restaurants can export to that network
4. Hinglish voice bridge and an open registry
5. Spec v1.0, a working group and a handbook for restaurants

## What this is for

Zomato and Swiggy now run MCP servers, so agent ordering is real, but it goes through aggregators that take a commission. Duzo is the open, restaurant-owned alternative: the restaurant owns its menu file, its UPI ID and its customer. It sits alongside the aggregators, not against them, and aims to be compatible with ONDC.

## Contributing

Open an issue or a pull request. Restaurant owners are especially welcome. Tell us what the menu file is missing.

## Licence

MIT. See `LICENSE`. The code is free to use. The Duzo name is a product brand of SmartBozo Labs.
