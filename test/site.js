// Checks every public page loads, says what is real, and has no long dashes. Run: npm test
import assert from 'node:assert/strict';
delete process.env.ORDERS_PASSWORD;
const { createApp } = await import('../src/http.js');
const { closeStore } = await import('../src/store.js');
const server = createApp().listen(0);
const base = `http://localhost:${server.address().port}`;
const pagesToCheck = {
  '/': ['Let AI assistants order from your restaurant directly', 'Coming soon', 'No real restaurant takes orders through Duzo yet', '/terms', '/privacy', 'SmartBozo Labs', 'how-it-works.mp4'],
  '/demo': ['This is a demo', 'Sample Udupi Cafe', 'Sample Biryani Co.', 'Sample Bakehouse', 'Sample Kitchen', '/mcp'],
  '/r/sample-udupi-cafe': ['Sample restaurant', 'Masala Dosa', 'sampleudupi@examplebank'],
  '/terms': ['Terms of use', 'operated by SmartBozo Labs', 'MIT'],
  '/privacy': ['Privacy policy', 'Neon', 'Vercel', 'Digital Personal Data Protection Act'],
};
for (const [p, words] of Object.entries(pagesToCheck)) {
  const res = await fetch(base + p);
  assert.equal(res.status, 200, p);
  const text = await res.text();
  for (const w of words) assert.ok(text.includes(w), `${p} should mention "${w}"`);
  assert.ok(!/[–—]/.test(text), `${p} has a long dash`);
}
for (const f of ['/favicon.svg', '/fonts/ibm-plex-sans-latin-400-normal.woff2', '/img/real-chat.jpg', '/img/order-list-paid.png']) {
  assert.equal((await fetch(base + f)).status, 200, f);
}
assert.equal((await fetch(base + '/r/nowhere')).status, 404);
console.log('SITE CHECK PASSED');
server.close();
await closeStore();
