// Entry point. Vercel uses the default export. On a laptop or Render, it starts a normal server.
import { fileURLToPath } from 'node:url';
import { createApp } from './http.js';

const app = createApp();
export default app;

if (!process.env.VERCEL && process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Duzo reference server on port ${port}`));
}
