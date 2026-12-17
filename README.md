# Smart Asset Loader (Resume-JD Matcher)

Full-stack Resume-JD Matcher and AI ATS Resume Builder built with React, Vite, Tailwind CSS, and Express 5.

## Project Structure

```text
├── .github/workflows/ci.yml   # GitHub Actions CI/CD pipeline
├── client/                    # React + Vite frontend
├── server/                    # Express 5 API + static frontend host
├── .env.example               # Environment variable template
├── package.json               # Root workspace scripts
├── pnpm-workspace.yaml        # pnpm workspace configuration
└── railway.json               # Railway build & deploy configuration
```

## Local Development

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Copy `.env.example` to `.env` (or set `OPENAI_API_KEY` in your shell) for AI resume chat:
   ```bash
   cp .env.example .env
   ```

3. Start both frontend (`http://localhost:5173`) and backend (`http://localhost:5000`):
   ```bash
   pnpm run dev
   ```

## Production Build & Run

```bash
pnpm run build
pnpm run start
```

The Express server serves the built React app from `client/dist/public` and exposes:
- `GET /api/healthz` — healthcheck endpoint
- `POST /api/resume-chat` — streaming ATS resume assistant (supports OpenAI & OpenRouter keys)

## Deploying on Railway

1. Connect this GitHub repository to a new Railway project (Railway uses `railway.json` automatically).
2. Add the environment variable `OPENAI_API_KEY` in Railway's **Variables** tab.
3. Railway will build with `pnpm install --frozen-lockfile && pnpm run build` and start with `pnpm run start`.

### Optional: Deploy via GitHub Actions

If you prefer triggering deployments from GitHub Actions instead of Railway's native GitHub integration:
1. Add `RAILWAY_TOKEN` to **Settings → Secrets and variables → Actions → Secrets**.
2. Add `RAILWAY_DEPLOY_ENABLED` = `true` to **Settings → Secrets and variables → Actions → Variables**.
