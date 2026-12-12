import { serve } from '@hono/node-server';
import { existsSync } from 'node:fs';
import { createApp } from './app';
import { loadConfig } from './config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const config = loadConfig();
const app = createApp(config);

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Coach64 server listening on http://localhost:${info.port}`);
});
