// Checks that the sample menu follows the written schema. Run: npm run test:schema
import Ajv from 'ajv/dist/2020.js';
import fs from 'node:fs';
const ajv = new Ajv({ allErrors: true });
const schema = JSON.parse(fs.readFileSync('spec/menu.schema.json', 'utf8'));
const menu = JSON.parse(fs.readFileSync('menus/sample-menu.json', 'utf8'));
const ok = ajv.validate(schema, menu);
if (!ok) { console.error(ajv.errors); process.exit(1); }
console.log('SCHEMA OK: sample menu follows the spec');
