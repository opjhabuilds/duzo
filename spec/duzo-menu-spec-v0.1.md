# Duzo menu spec v0.1 (draft)

Duzo is an open way for a restaurant to publish its menu and take orders from AI agents, without a platform in the middle. The restaurant owns the file, the UPI ID and the customer. The spec and the reference server are MIT licensed. Anyone can build their own implementation.

Stewardship: SmartBozo Labs looks after the spec until a working group of restaurants takes it over. SmartBozo Labs also offers optional hosted services; nothing in this spec depends on them.

Status: draft v0.1, written December 2026. Expect breaking changes before v0.5.

## 1. The menu file

One JSON file per restaurant. The machine-readable rules are in `menu.schema.json`. A full example is in `../menus/sample-menu.json`.

| Field | Meaning |
|---|---|
| `spec` | Always `duzo-menu/0.1` |
| `restaurant` | id, name, address, pincode, city, phone, hours, cuisine |
| `currency` | Always `INR` in v0.1 |
| `payment` | `upi_id`, `payee_name`, and `confirmation` (`manual` or `webhook`) |
| `fulfilment` | List of `pickup` and/or `delivery` |
| `terms` | `commission` (for example `none`) and a plain-language `statement` shown to the customer |
| `items` | id, name, description, price (rupees), `diet` (`veg`, `non-veg`, `egg`), `available` |

## 2. The three tools

An agent talks to a Duzo server through three tools. In the reference server they are MCP tools. The same three actions can be offered as plain web calls.

1. `get_menu`: returns the menu file (items, prices, terms).
2. `check_availability(item_ids)`: says if each item can be ordered right now.
3. `place_order(items, customer_name?, fulfilment?)`: creates an order, returns an order number and a UPI payment link.

## 3. Payment, honestly

The payment link is a UPI intent link (`upi://pay?...`). It opens the customer's UPI app with the restaurant's UPI ID, the amount and the order number filled in. Money moves directly from customer to restaurant. Nobody in between holds it.

A UPI intent link cannot tell the server that payment happened. In v0.1 the restaurant checks its own UPI app and marks the order paid. Automatic confirmation (`webhook`) is planned, not built.

## 4. What v0.1 does not cover

Delivery, menu modifiers and add-ons, taxes and GST, opening hours enforcement, authentication of the restaurant, a registry of restaurants, ONDC mapping, POS connectors, voice. Several are planned. None are built.

## 5. How this spec will be built

In the open, with restaurants as co-designers. Changes are proposed as GitHub issues and pull requests. Restaurant owners who test it get a say in what v0.5 contains.
