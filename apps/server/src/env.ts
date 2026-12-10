import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The repo root, so relative paths in .env mean the same thing from any workspace. */
const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../..');
const path = (p: string) => resolve(root, p);

export const env = {
  HOST: process.env.HOST ?? '127.0.0.1',
  PORT: Number(process.env.PORT ?? 4002),
  DB_PATH: path(process.env.DB_PATH ?? 'data/ygg-nfl.sqlite'),
  SYNC: process.env.SYNC !== '0',
  WEB_DIST: process.env.WEB_DIST ? path(process.env.WEB_DIST) : null,
  /** Optional. Lets highlights reach back through the season; without it only new uploads are seen. */
  YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY || null,
};
