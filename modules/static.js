// static.js — serves files from the public/ folder with the correct Content-Type
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const PUBLIC_DIR = path.join(import.meta.dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

// Only these files can be requested
export const STATIC_FILES = ['/index.html', '/style.css', '/app.js'];

export async function serveStatic(res, fileName) {
  const filePath = path.join(PUBLIC_DIR, fileName);
  const content = await readFile(filePath);
  const type = MIME_TYPES[path.extname(filePath)] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type });
  res.end(content);
}
