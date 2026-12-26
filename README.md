# Assignment 2 – Products API (Express, MVC)

The Products API from Assignment 1, rebuilt with Express 5 in an MVC structure. Logging, request IDs, validation and error handling are custom middleware. Express is the only dependency, and products are saved in `data/products.json`.

| | |
|---|---|
| Full name | Merey Yeskabyl |
| Group | SE-2531 |
| Last digit of student ID | 4 |
| Variant | 4 – Products, `/api/products` |

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start        # node src/server.js
npm run dev      # node --watch src/server.js, restarts on file changes
```

The server listens on `process.env.PORT`, or on port 3000 if it is not set.

## Endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/` | 200, API info | — |
| GET | `/api/products` | 200, list | — |
| GET | `/api/products?category=<value>` | 200, filtered list | — |
| GET | `/api/products/:id` | 200 | 404 |
| POST | `/api/products` | 201 + `Location` header | 400 |
| PUT | `/api/products/:id` | 200 | 400, 404 |
| PATCH | `/api/products/:id` | 200 | 400, 404 |
| DELETE | `/api/products/:id` | 204, empty body | 404 |

- The `category` filter is a case-insensitive exact match.
- An unsupported method on a known path returns 405 with an `Allow` header. Any other path returns 404.
- Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.

### Product fields

| Field | Type | Required | Rule |
|---|---|---|---|
| `name` | string | yes | non-empty |
| `category` | string | yes | non-empty |
| `price` | number | yes | ≥ 0 |
| `inStock` | boolean | no | `true` / `false` |
| `id`, `createdAt`, `updatedAt` | string | set by the server | values sent by the client are ignored |

POST and PUT check all fields. PATCH checks only the fields that were sent and needs at least one.

### Response format

```
{ "data": { ... } }
{ "count": 2, "data": [ ... ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["name is required"] } }
{ "error": { "status": 400, "message": "Invalid JSON in request body" } }
{ "error": { "status": 500, "message": "Internal server error", "requestId": "a1b2c3d4-..." } }
```

Every response has an `X-Request-Id` header. The first 8 characters of the ID appear in the log:

```
[2026-12-23T07:09:06.539Z] 904ed96e GET /api/products 200 - 19ms
```

## Architecture

Every request first passes through the middleware in `app.js`: `requestId` gives it an ID, `logger` starts timing it, and `express.json()` parses the body. The products router then matches the method and path; for POST, PUT and PATCH it runs the `validate` middleware, which applies the rules from the model. The controller reads `req`, calls the model, chooses the status code and sends the JSON response, while the model reads and writes `data/products.json` and knows nothing about HTTP. If no route matches, `notFound` creates a 404 error. Errors from any layer, including rejected promises in async code, end up in `errorHandler`, which is registered last.

```
src/
  app.js          creates the app, registers middleware and routes
  server.js       reads PORT and starts the app
  routes/         info.routes.js, products.routes.js
  controllers/    info.controller.js, products.controller.js
  models/         products.model.js: data access and validation rules
  middleware/     requestId, logger, validate, methodNotAllowed, notFound, errorHandler
  utils/          httpError.js: an Error with a status code and details
data/products.json                           sample records
postman/assignment2.postman_collection.json  8 endpoint requests + 5 error cases
```

## What Express replaced

| Written by hand in Assignment 1 | Now done by Express |
|---|---|
| Route table, `splitPath()` and `matchPath()` in `router.js` | `express.Router()`, `router.route()` and `req.params` |
| `readBody()` and `parseJsonObject()` in `utils.js`, reading the request stream | `express.json()` and `req.body` |
| `new URL(req.url, ...)` and `searchParams` | `req.query` and `req.path` |
| `sendJson()` with `writeHead()`, `Content-Type` and `JSON.stringify()` | `res.status()`, `res.set()` and `res.json()` |
| `try/catch` around every request in `server.js` | Express 5 passes thrown errors and rejected promises to the error handler |
| `http.createServer()` | `app.listen()` |

## Postman

Import `postman/assignment2.postman_collection.json` (Collection v2.1). The `baseUrl` variable defaults to `http://localhost:3000`. Run the requests in order: **Create product** saves the new id in the `productId` variable, which the GET by id, PUT, PATCH and DELETE requests use.

## AI usage

This assignment was completed independently using my Assignment 1 codebase as a foundation. **Claude Code (Anthropic)** was used solely as an auxiliary assistant for code review, documentation drafting, and quick endpoint comparisons.
