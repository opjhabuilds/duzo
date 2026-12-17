# Duzo menu spec v0.1 (draft)

Duzo is an open way for a restaurant to publish its menu and take orders from AI agents, without a platform in the middle. The restaurant owns the file, the UPI ID and the customer. The spec and the reference server are MIT licensed. Anyone can build their own implementation.

Stewardship: Omprakash Jha (SmartBozo Labs, his one-person sole proprietorship) looks after the spec until a working group of restaurants takes it over. Through SmartBozo Labs he will offer optional hosted services; nothing in this spec depends on them.

Status: draft v0.1, written December 2026. Section 6 (registry and discovery) added on 17 December 2026 without breaking older files. Expect breaking changes before v0.5.

## 1. The menu file

One JSON file per restaurant. The machine-readable rules are in `menu.schema.json`. Examples are in `../menus/`. All four are made-up sample restaurants.

| Field | Meaning |
|---|---|
| `spec` | Always `duzo-menu/0.1` |
| `restaurant` | id, name, address, area, pincode, city, phone, hours (`HH:MM-HH:MM` in local time, then words), cuisine, and `sample: true` for made-up demo restaurants |
| `currency` | Always `INR` in v0.1 |
| `payment` | `upi_id`, `payee_name`, and `confirmation` (`manual` or `webhook`) |
| `fulfilment` | List of `pickup` and/or `delivery` |
| `terms` | `commission` (for example `none`) and a plain-language `statement` shown to the customer |
| `items` | id, name, description, price (rupees), `diet` (`veg`, `non-veg`, `egg`), `available` |

## 2. The tools

An agent talks to a Duzo server through four tools. In the reference server they are MCP tools. The same actions can be offered as plain web calls.

1. `find_restaurants(query?, area?, cuisine?, veg_only?, open_now?)`: searches the restaurants this server knows and returns a short card for each, with a link to its menu.
2. `get_menu(restaurant_id?)`: returns one restaurant's menu file (items, prices, terms).
3. `check_availability(restaurant_id?, item_ids)`: says if each item can be ordered right now.
4. `place_order(restaurant_id?, items, customer_name?, fulfilment?)`: creates an order, returns an order number and a UPI payment link.

When `restaurant_id` is left out, a server answers for its first restaurant, so v0.1 clients that know nothing about restaurant ids keep working. An agent should always ask the person to confirm the items and the total before `place_order`.

## 3. Payment, honestly

The payment link is a UPI intent link (`upi://pay?...`). It opens the customer's UPI app with the restaurant's UPI ID, the amount and the order number filled in. Money moves directly from customer to restaurant. Nobody in between holds it.

A UPI intent link cannot tell the server that payment happened. In v0.1 the restaurant checks its own UPI app and marks the order paid. Automatic confirmation (`webhook`) is planned, not built.

## 4. What v0.1 does not cover

Delivery, menu modifiers and add-ons, taxes and GST, opening hours enforcement at order time, a shared registry across many servers, ONDC mapping, POS connectors, voice. Several are planned. None are built.

## 6. Registry and discovery

A Duzo server lists every restaurant it serves, so agents can find them without being told:

| Path | What it holds |
|---|---|
| `/registry.json` | `spec: duzo-registry/0.1`, the MCP endpoint, and one card per restaurant: id, name, sample, area, city, pincode, cuisine, hours, open_now (India time), fulfilment, veg_only, dishes, dishes_available, commission, menu_url, page_url |
| `/r/{restaurant_id}/menu.json` | That restaurant's menu file |
| `/.well-known/duzo.json` | Where the MCP endpoint, registry and menus are, and the spec version |
| `/llms.txt` | The same, in plain words for language models |

Today each server keeps its own registry. An open registry shared across many servers is planned for the Fellowship's third quarter.

## 7. The restaurant side

Orders are shown to the restaurant on an order screen where it marks them paid, ready and collected. The reference server protects these screens with one password, set by the host as `ORDERS_PASSWORD`. Menus, the registry and the MCP endpoint stay open, because agents cannot type passwords. Per-restaurant sign-in is planned.

## 8. How this spec will be built

In the open, with restaurants as co-designers. Changes are proposed as GitHub issues and pull requests. Restaurant owners who test it get a say in what v0.5 contains.
