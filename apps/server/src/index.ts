import { existsSync, readFileSync } from 'node:fs';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono, type Context } from 'hono';
import { app } from './app';
import { env } from './env';
import { startScheduler } from './scheduler';

// In production the server also serves the built web app (WEB_DIST); in dev, Vite does.
const root = new Hono();
const webDist = env.WEB_DIST;
if (webDist && existsSync(`${webDist}/index.html`)) {
  const indexHtml = readFileSync(`${webDist}/index.html`, 'utf8');
  // The shell names hashed asset files, so it must never be cached.
  const shell = (c: Context) => {
    c.header('Cache-Control', 'no-cache');
    return c.html(indexHtml);
  };
  root
    .use('/assets/*', serveStatic({ root: webDist, onFound: (_p, c) => c.header('Cache-Control', 'public, max-age=31536000, immutable') }))
    .get('/assets/*', (c) => c.notFound())
    .route('/', app)
    .get('/', shell)
    .get('/index.html', shell)
    .use('*', serveStatic({ root: webDist }))
    .get('*', (c) => (c.req.path.startsWith('/api/') ? c.notFound() : shell(c)));
  console.log(`serving web app from ${webDist}`);
} else {
  root.route('/', app);
}

if (env.SYNC) startScheduler();
else console.log('SYNC=0: serving the database as is');

serve({ fetch: root.fetch, hostname: env.HOST, port: env.PORT }, (info) => {
  console.log(`ygg-nfl server on http://${info.address}:${info.port}`);
});
