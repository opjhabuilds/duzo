const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const css = `
body{font-family:system-ui,sans-serif;max-width:760px;margin:0 auto;padding:16px;color:#1a1a1a;line-height:1.5}
h1{margin-bottom:0} .sub{color:#555;margin-top:4px}
table{border-collapse:collapse;width:100%;margin:12px 0} th,td{text-align:left;padding:8px;border-bottom:1px solid #ddd;vertical-align:top}
.veg{color:#0a7d2c;font-weight:600} .nonveg{color:#b3261e;font-weight:600} .off{color:#888}
code{background:#f2f2f2;padding:2px 6px;border-radius:4px} .box{background:#f7f7f2;border:1px solid #e3e3d8;border-radius:8px;padding:12px;margin:16px 0}
button{padding:6px 10px;margin:2px;cursor:pointer} .pill{display:inline-block;padding:2px 8px;border-radius:99px;background:#efefef;color:#444;font-size:13px}
.st-awaiting_payment{background:#FAEEDA;color:#633806} .st-paid{background:#E1F5EE;color:#085041} .st-ready{background:#E6F1FB;color:#0C447C}
.st-collected{background:#EFEFEF;color:#444444} .st-cancelled{background:#FCEBEB;color:#791F1F}
@media (prefers-color-scheme: dark){body{background:#111;color:#eee} .sub{color:#aaa} th,td{border-color:#333} code{background:#222} .box{background:#1b1b17;border-color:#333}}
`;

export function homePage(menu) {
  const rows = menu.items
    .map(
      (i) => `<tr class="${i.available ? '' : 'off'}"><td>${esc(i.name)}<br><small>${esc(i.description || '')}</small></td>
<td class="${i.diet === 'veg' ? 'veg' : 'nonveg'}">${esc(i.diet)}</td><td>₹${i.price}</td><td>${i.available ? 'Available' : 'Sold out'}</td></tr>`
    )
    .join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Duzo reference server</title><style>${css}</style></head><body>
<h1>Duzo reference server</h1>
<p class="sub">An open menu and ordering spec for restaurant-owned agent ordering. MIT licensed, stewarded by SmartBozo Labs. Version 0.1, demo data.</p>
<div class="box"><strong>${esc(menu.restaurant.name)}</strong> (${esc(menu.restaurant.pincode)}, ${esc(menu.restaurant.city)})<br>
<small>${esc(menu.restaurant.note || '')}</small><br><br>${esc(menu.terms.statement)}</div>
<table><thead><tr><th>Item</th><th>Type</th><th>Price</th><th>Now</th></tr></thead><tbody>${rows}</tbody></table>
<div class="box"><strong>For AI agents</strong><br>MCP endpoint: <code>/mcp</code> (Streamable HTTP). Tools: <code>get_menu</code>, <code>check_availability</code>, <code>place_order</code>.<br>
Plain JSON menu: <a href="/menu.json">/menu.json</a><br>Restaurant order list: <a href="/orders">/orders</a></div>
<p class="sub">Real today: menu spec, three tools, order list. Not real yet: payment confirmation (the restaurant confirms by hand), delivery, POS connection, voice.</p>
</body></html>`;
}

export function ordersPage(orders) {
  const rows = orders.length
    ? orders
        .map((o) => {
          const items = o.lines.map((l) => `${l.quantity} x ${esc(l.name)}`).join('<br>');
          const btn = (s, label) => `<button onclick="setStatus('${o.order_number}','${s}')">${label}</button>`;
          return `<tr><td><strong>${o.order_number}</strong><br><small>${new Date(o.created_at).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })}</small></td>
<td>${items}</td><td>₹${o.total}<br><small>${esc(o.fulfilment)}</small></td><td>${esc(o.customer_name)}</td>
<td><span class="pill st-${esc(o.status)}">${esc(o.status.replaceAll('_', ' '))}</span><br>${btn('paid', 'Mark paid')}${btn('ready', 'Ready')}${btn('collected', 'Collected')}</td></tr>`;
        })
        .join('')
    : '<tr><td colspan="5">No orders yet. Place one through an AI agent or the test script.</td></tr>';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="5"><title>Order list</title><style>${css}</style></head><body>
<h1>Order list</h1><p class="sub">Updates every 5 seconds. Check your UPI app, then press Mark paid.</p>
<table><thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Name</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
<p><a href="/">Back to menu</a></p>
<script>function setStatus(n,s){fetch('/api/orders/'+n+'/status',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({status:s})}).then(()=>location.reload())}</script>
</body></html>`;
}
