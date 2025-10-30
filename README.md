# Nafoyo Bridals (local dev)

This project is a small static frontend with a lightweight Node/Express backend and SQLite database for product management.

What I added
- `db.js` — encapsulates SQLite initialization and product helpers (getAllProducts, addProduct, deleteProduct).
- `server.js` — serves the frontend, provides `/api/products` endpoints, and uses `db.js`.

Quick start (Linux / fish shell)

1. Install dependencies

```fish
npm install
```

2. Start the server in background and follow logs

```fish
nohup node server.js > server.log 2>&1 &
tail -f server.log
```

3. Test endpoints

- Add a product (example uses a tiny base64 image):

```fish
curl -X POST http://localhost:3001/api/products -H "Content-Type: application/json" -d '{"name":"Admin Added Product","price":129.5,"image":"data:image/png;base64,<base64>"}'
```

- List products:

```fish
curl http://localhost:3001/api/products
```

Notes and next improvements
- Currently images uploaded from the admin UI are sent as data URLs and stored directly in the database. That's easy and works but not optimal for production. I can change this to accept multipart/form-data and save files to the `img/` folder and store file paths in the DB.
- Payment (M-Pesa / Daraja) integration was stubbed out because the `daraja-js` package was not available in the registry. If you provide a working library or credentials, we can re-enable it.
- OpenAI is optional — if `OPENAI_API_KEY` is not set the `/chat` endpoint returns a placeholder message.

Enable OpenAI (AI chat) — step-by-step
-------------------------------------------------
If you want the customer support chat to be powered by OpenAI (recommended for higher-quality responses), follow these steps.

1) Install dependencies (if you haven't already):

```fish
npm install
```

2) Provide your OpenAI API key. There are two common options:

- Temporary (current shell only, fish):

```fish
set -x OPENAI_API_KEY 'sk-...your-key-here'
npm start
```

- Persistent via `.env` file (project root): create a file named `.env` and add:

```
OPENAI_API_KEY=sk-...your-key-here
```

The server uses the `dotenv` package to load `.env` automatically.

3) Start the server:

```fish
npm start
```

4) Open the app in your browser (default port 3001):

- http://localhost:3001

5) Test the chat: open any page and click the "Customer Support" button. Messages are sent to `/chat` and, if the API key is set, forwarded to OpenAI. If OpenAI is not configured or returns a generic placeholder the client falls back to a local rules/kb responder.

Notes & troubleshooting
- The server logs will show OpenAI errors (if any). Check the terminal where you ran `npm start`.
- Be careful with your API key — do not commit `.env` to git. Add `.env` to `.gitignore`.
- By default the server uses `gpt-3.5-turbo` with temperature 0.7. To change the model or parameters edit the `/chat` handler in `server.js`.

Security & production
- For production deployments, secure the `/chat` endpoint (authentication, rate-limits) and monitor usage to avoid unexpected charges.
- Consider caching common answers and validating user input before forwarding to the model.

Where the DB file is
- The SQLite file is `products.db` in the project root. `db.js` creates and seeds it automatically on server start.

If you'd like I can:
- Change image upload to save files in `img/` (recommended).
- Improve admin UI to show a spinner overlay while the backend processes the add-product request.
- Add tests for the API endpoints.

Tell me which of those you want next and I'll implement it.