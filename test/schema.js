// Checks that every menu file follows the written schema. Run: npm test
import Ajv from 'ajv/dist/2020.js';
import fs from 'node:fs';
const ajv = new Ajv({ allErrors: true });
const schema = JSON.parse(fs.readFileSync('spec/menu.schema.json', 'utf8'));
const files = fs.readdirSync('menus').filter((f) => f.endsWith('.json'));
const ids = new Set();
for (const f of files) {
  const menu = JSON.parse(fs.readFileSync('menus/' + f, 'utf8'));
  if (!ajv.validate(schema, menu)) { console.error(f, ajv.errors); process.exit(1); }
  if (ids.has(menu.restaurant.id)) { console.error('Duplicate restaurant id', menu.restaurant.id); process.exit(1); }
  ids.add(menu.restaurant.id);
}
const listed = fs.readFileSync('src/menu.js', 'utf8');
for (const f of files) if (!listed.includes(`../menus/${f}`)) { console.error(`menus/${f} is not listed in src/menu.js`); process.exit(1); }
console.log(`SCHEMA OK: ${files.length} menus follow the spec and are all listed`);
