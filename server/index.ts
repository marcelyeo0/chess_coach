import { serve } from '@hono/node-server';
import { existsSync } from 'node:fs';
import { createApp } from './app';
import { loadConfig } from './config';
import { anthropicProviderFactory } from './context';
import { openDatabase } from './db/database';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const config = loadConfig();
const db = openDatabase(config.databasePath);
const app = createApp({ config, db, providerFor: anthropicProviderFactory(config) });

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Coach64 server listening on http://localhost:${info.port}`);
});
