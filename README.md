# Recipe Box

Save your favourite recipes and find what to cook.
Assignment 1 (Server-Side Programming Fundamentals with Node.js), group SE-2506.

A small web server written **without Express**, using only Node.js built-in modules
(`node:http`, `node:fs/promises`, `node:path`, `node:url`, `node:crypto`).

## Run

```bash
npm start      # node server.js
npm run dev    # node --watch server.js (restarts on changes)
```

Open http://localhost:3000. Port can be changed: `PORT=4000 npm start`
(PowerShell: `$env:PORT=4000; npm start`). Requires Node.js 20.11+ (LTS).

## Structure

```
recipe-box/
├── server.js            creates the server, connects modules, catches errors (500)
├── modules/
│   ├── router.js        manual routing by method + path, reading the POST body
│   ├── storage.js       getAll / getById / create with fs/promises
│   ├── validator.js     validation of a new recipe
│   ├── logger.js        request log -> terminal + logs/requests.log
│   ├── static.js        serves public/ files with correct Content-Type
│   └── response.js      sendJson / sendError / sendHtml helpers
├── data/recipes.json    10 recipes
├── public/              index.html, style.css, app.js
└── logs/                requests.log is created here
```

## API

| Method | Path | Response |
|---|---|---|
| GET | `/` | index.html |
| GET | `/style.css`, `/app.js` | static file |
| GET | `/api/recipes` | all recipes (200) |
| GET | `/api/recipes?cuisine=Italian` | filtered recipes (200, `[]` if none) |
| GET | `/api/recipes/:id` | one recipe (200) or 404 |
| POST | `/api/recipes` | creates a recipe (201) or 400 |
| other method on a known path | | 405 + `Allow` header |
| unknown path | | 404 (JSON for `/api/...`, HTML otherwise) |

Recipe fields: `name` (string), `cuisine` (string), `cookTimeMin` (number),
`ingredients` (array of strings), `isVegetarian` (boolean). `id` and `createdAt`
are set by the server.

Error format: `{ "error": "Recipe with id 42 not found" }`
