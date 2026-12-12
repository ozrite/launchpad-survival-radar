#!/usr/bin/env node
/**
 * serve — minimal static server for the radar. No dependencies, no build step.
 *
 *   node projects/long-tail/serve.mjs --port 4173
 *
 * Serves public/ for the UI, plus /data and /notes from the project folder.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values: a } = parseArgs({ options: { port: { type: 'string', default: '4173' } } });
const PORT = Number(a.port);
const ROOT = path.dirname(new URL(import.meta.url).pathname);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    let file;
    if (rel.startsWith('/data/')) file = path.join(ROOT, rel);
    else if (rel.startsWith('/notes/')) file = path.join(ROOT, rel);
    else file = path.join(ROOT, 'public', rel);

    if (!path.resolve(file).startsWith(ROOT)) {
      res.writeHead(403).end('forbidden');
      return;
    }
    fs.readFile(file, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
        return;
      }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(buf);
    });
  })
  .listen(PORT, '127.0.0.1', () => console.log(`radar on http://127.0.0.1:${PORT}`));
