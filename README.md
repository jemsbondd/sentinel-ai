# Sentinel AI

Sentinel AI is a local starter project with a Next.js web app, a FastAPI backend, PostgreSQL, and Redis. The web app sends prompts to FastAPI through a same-origin Next.js route. The default AI Gateway echoes the input so the request path can be exercised without model downloads or API credentials.

## Run locally

Install Docker with the Compose plugin, then run these commands from the repository root.

```sh
cp .env.example .env
docker compose up --build
```

Open the web app at http://127.0.0.1:3000 and the API documentation at http://127.0.0.1:8000/docs. If you change `WEB_PORT` or `API_PORT` in `.env`, use the corresponding port. PostgreSQL and Redis are reachable only within the Compose network. PostgreSQL data persists in the `postgres-data` volume.

- `GET /health` checks whether FastAPI is running.
- `GET /ready` runs a PostgreSQL query and pings Redis. It returns HTTP 503 if either service is unavailable.
- `POST /api/generate` accepts a JSON object with a `prompt` string and returns `text` and `provider`.

```sh
curl --json '{"prompt":"Hello, Sentinel AI!"}' http://127.0.0.1:8000/api/generate
docker compose down
```

The example PostgreSQL credentials are for local development.

## AI Gateway

`backend/app/gateway.py` defines the `AIGateway` protocol and `Generation` result. An Ollama or external AI API adapter implements `generate(prompt)` and maps its response to `Generation`. Return the adapter from FastAPI's `get_gateway` dependency to use it. Keep provider URLs and credentials in backend environment variables.

## Verification

The API tests run with Python 3.12 and require no database, Redis instance, or model.

```sh
cd backend
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m pytest
```

Build the web app from the repository root using Node.js 24.

```sh
cd frontend
npm ci
npm run build
```
