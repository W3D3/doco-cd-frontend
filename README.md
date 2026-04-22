# doco-cd dashboard

A modern web dashboard for [doco-cd](https://github.com/kimdre/doco-cd) (Docker
Compose Continuous Deployment). Lists deployed compose projects and their
properties via the doco-cd REST API and shows the daemon health status.

Built with **SvelteKit 2 + Svelte 5 (runes) + TypeScript + Tailwind CSS v4**.

## Features

- Dashboard with daemon health (auto-refreshes every 10s) and project overview
- Per-project page with container details (image, state, health, ports)
- Project lifecycle actions: start / stop / restart / delete
- Search/filter projects, light & dark theme
- API requests are proxied server-side so the doco-cd API key never reaches the browser

## Setup

```bash
cp .env.example .env
# edit .env and set DOCO_CD_URL and DOCO_CD_API_KEY
npm install
npm run dev
```

### Environment variables

| Variable          | Description                                                   |
| ----------------- | ------------------------------------------------------------- |
| `DOCO_CD_URL`     | Base URL of the doco-cd instance (no trailing slash)          |
| `DOCO_CD_API_KEY` | API key (matches `API_SECRET` on the doco-cd server)          |

## Production build

```bash
npm run build
node build
```

The Node adapter (`@sveltejs/adapter-node`) emits a self-contained server in
`./build`. Configure it via `HOST`, `PORT`, `BODY_SIZE_LIMIT` env vars.

## Docker

Pre-built multi-arch images are published to GitHub Container Registry:

```bash
docker run -d --name doco-cd-frontend \
  -p 3000:3000 \
  -e DOCO_CD_URL=https://doco-cd.example.com \
  -e DOCO_CD_API_KEY=changeme \
  ghcr.io/w3d3/doco-cd-frontend:latest
```

Or with the included `compose.yaml`:

```bash
DOCO_CD_API_KEY=changeme docker compose up -d
```

To build the image locally:

```bash
docker build -t doco-cd-frontend .
```

## Releases

Pushing a tag matching `v*.*.*` (e.g. `v0.1.0`) triggers the release workflow,
which builds & publishes the multi-arch image to `ghcr.io` and creates a
GitHub release with auto-generated notes.

## API endpoints used

All upstream calls go through SvelteKit server routes under `/api/*`, so the
API key stays on the server:

- `GET /v1/health` — daemon health
- `GET /v1/api/projects?all=true` — list compose projects
- `GET /v1/api/project/{name}` — list containers for a project
- `POST /v1/api/project/{name}/{start|stop|restart}` — lifecycle actions
- `DELETE /v1/api/project/{name}` — remove project

See <https://doco.cd/latest/Endpoints/REST-API/> for the full upstream API.
