# Duzo

An open menu and ordering spec so a restaurant can take orders from AI agents (Claude, ChatGPT and others) directly, with no platform in the middle and no commission. This repo holds the spec, a reference MCP server, an open registry, the website and four sample menus.

Duzo is an open project (MIT) by Omprakash Jha, who looks after it through SmartBozo Labs, his one-person sole proprietorship, until a working group of restaurants takes it over. Through SmartBozo Labs he will also offer optional hosted services; nothing in the open spec depends on them.

Status: v0.2 demo, December 2026. Built for the Mozilla Foundation Fellowship 2027-28 application. Developed in the open.

Website and live demo: https://duzo.now (also https://duzo.vercel.app)
MCP endpoint: https://duzo.now/mcp

## Try it in 60 seconds

1. In Claude (claude.ai), add a custom connector: Explore, Plugins, Add, Add custom connector. Name: Duzo. URL: https://duzo.now/mcp. No sign-in needed.
2. Start a new chat, switch Duzo on, and ask: "Find a veg place open now in Kandivali and show me the menu." Or: "Order 2 Veg Thali and 1 Butter Naan from Sample Kitchen for pickup, name Test."
3. Claude searches the registry, reads the restaurant's own menu, asks you to confirm, then places the order and gives you an order number and a UPI payment link. Do not pay: the demo UPI IDs are made up.
4. The restaurant's side is at https://duzo.now/orders. It is locked with a password because it is for restaurant staff only. The demo video shows an order arriving: https://youtu.be/OC25Mudnusc

Any MCP client that supports remote servers works the same way. Please use a made-up name.

![Order list after an AI agent placed an order and the restaurant marked it paid](docs/order-list-paid.png)

## What is real today

- Menu spec v0.1 with registry and discovery (`spec/`), and a JSON schema
- Four menus for made-up sample restaurants in different Mumbai areas (`menus/`), each marked `sample: true`
- An MCP server with four tools: `find_restaurants`, `get_menu`, `check_availability`, `place_order`
- `place_order` returns an order number and a UPI payment link that opens the customer's UPI app with the amount filled in
- An open registry (`/registry.json`) and discovery files (`/.well-known/duzo.json`, `/llms.txt`)
- An order screen for each restaurant, behind a password, where the restaurant marks orders paid, ready or collected
- A website with a co-design sign-up form for restaurants, Terms and Privacy pages
- Orders and sign-ups saved in a Postgres database (Neon) when one is connected, with a limit of 20 orders an hour per visitor and 200 a day in total
- Automated tests (`npm test`): schema check, an end-to-end MCP and restaurant-side test, a limit test and a page test

## What is not real yet

- No real restaurant uses Duzo yet. All four restaurants are made up. Restaurant conversations started in December 2026.
- Payment confirmation. A UPI link cannot tell the server that money arrived. For now the restaurant checks its own UPI app and presses "Mark paid". Automatic confirmation is planned.
- Delivery. Pickup only.
- One password for all order screens. Per-restaurant sign-in is planned.
- Without a database connected (for example on your laptop), orders are kept in memory and vanish on restart.
- POS connections (Petpooja, Posist, Rista), Hinglish voice, a registry shared across many servers, ONDC mapping, taxes and GST. All planned, none built.

## Try it

Run it on your computer (needs Node 20 or newer):

    npm install
    npm start

Then open http://localhost:3000 for the website, http://localhost:3000/demo for the demo and http://localhost:3000/orders for the order screens. On your laptop the order screens are open unless you set `ORDERS_PASSWORD`.

Connect an AI agent: add `http://localhost:3000/mcp` (or the live URL above) as a remote MCP server in a client that supports it, then ask: "Find a South Indian place and order two masala dosas for pickup."

Run the tests:

    npm test

## Hosting

The live site runs on Vercel (Mumbai region) with a free Neon Postgres database, at duzo.now. Vercel finds `src/server.js` on its own; `vercel.json` pins the region; files in `public/` (fonts, images) are served as they are. The server reads the database address from `DATABASE_URL` (or `POSTGRES_URL`) and creates its tables on first use. The order screens need `ORDERS_PASSWORD` set as a Vercel setting; on Vercel they stay locked for everyone until it is set. `render.yaml` is kept as a backup way to host it on Render.

Never upload a `.env` file or any key to this repo.

## Plan

1. Spec v0.5 with 10 restaurants as co-designers, who decide what is in it
2. A first real pickup order, then an open delivery adapter (a fixed delivery fee and a rider request) tested with one on-demand delivery partner
3. A plug-and-play POS connector, Petpooja first (subject to their partner approval), then ONDC mapping so restaurants can export to that network
4. Hinglish voice bridge and an open registry
5. Spec v1.0, a working group and a handbook for restaurants

## What this is for

Zomato and Swiggy now run MCP servers, so agent ordering is real, but it goes through aggregators that take a commission. Duzo is the open, restaurant-owned alternative: the restaurant owns its menu file, its UPI ID and its customer. It sits alongside the aggregators, not against them, and aims to be compatible with ONDC.

## Contributing

Open an issue or a pull request. Restaurant owners are especially welcome. Tell me what the menu file is missing.

## Licence

MIT. See `LICENSE`. The code is free to use. The Duzo name is held by Omprakash Jha (SmartBozo Labs, his one-person sole proprietorship). The fonts in `public/fonts` (Bricolage Grotesque, IBM Plex Sans) are under the SIL Open Font License; their licence files sit next to them.
