// router.js — decides which handler runs for a request
import { getAll, getById, create } from './storage.js';
import { validateRecipe } from './validator.js';
import { serveStatic, STATIC_FILES } from './static.js';
import { sendJson, sendError, sendHtml } from './response.js';

const MAX_BODY_SIZE = 1_000_000; // 1 MB

// Reads the request body from the stream and parses JSON
async function readJsonBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > MAX_BODY_SIZE) {
      const err = new Error('Request body is too large');
      err.status = 413;
      throw err;
    }
  }
  try {
    return JSON.parse(body);
  } catch {
    const err = new Error('Request body is not valid JSON');
    err.status = 400;
    throw err;
  }
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  // remove a trailing slash: /api/recipes/ -> /api/recipes
  const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
  const method = req.method;

  // ---------- Static pages ----------
  if (pathname === '/' || STATIC_FILES.includes(pathname)) {
    if (method !== 'GET') {
      return sendError(res, 405, `Method ${method} is not allowed for ${pathname}`, { Allow: 'GET' });
    }
    return serveStatic(res, pathname === '/' ? 'index.html' : pathname.slice(1));
  }

  // ---------- /api/recipes ----------
  if (pathname === '/api/recipes') {
    if (method === 'GET') {
      const cuisine = url.searchParams.get('cuisine');
      const recipes = await getAll({ cuisine });
      return sendJson(res, 200, recipes);
    }

    if (method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        if (err.status) return sendError(res, err.status, err.message);
        throw err;
      }
      const { errors, value } = validateRecipe(body);
      if (errors) return sendError(res, 400, errors.join('; '));
      const recipe = await create(value);
      return sendJson(res, 201, recipe);
    }

    return sendError(res, 405, `Method ${method} is not allowed for /api/recipes`, { Allow: 'GET, POST' });
  }

  // ---------- /api/recipes/:id ----------
  const match = pathname.match(/^\/api\/recipes\/([^/]+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    if (method !== 'GET') {
      return sendError(res, 405, `Method ${method} is not allowed for /api/recipes/:id`, { Allow: 'GET' });
    }
    const recipe = await getById(id);
    if (!recipe) return sendError(res, 404, `Recipe with id ${id} not found`);
    return sendJson(res, 200, recipe);
  }

  // ---------- 404 ----------
  if (pathname.startsWith('/api')) {
    return sendError(res, 404, `Route ${method} ${pathname} not found`);
  }

  return sendHtml(
    res,
    404,
    `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>404 Not Found</title>
<style>body{font-family:system-ui,sans-serif;text-align:center;padding:60px;color:#3d2c1e;background:#fdf8f2}a{color:#c0582b}</style>
</head>
<body><h1>404 — Not Found</h1><p>The page <code>${escapeHtml(pathname)}</code> does not exist.</p><a href="/">Back to Recipe Box</a></body>
</html>`
  );
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
