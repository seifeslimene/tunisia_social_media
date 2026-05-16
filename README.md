# Tounsi Social Media

Next.js 14 app with **Turso (LibSQL)**, **Drizzle ORM**, **NextAuth** (GitHub), and **NextUI**.

## Screenshots

Home feed at three viewports (Chrome headless, **scrollbars hidden**). Your local data may differ.

| Desktop (1440×900) | Tablet (834×1112) | Mobile (390×844) |
| :---: | :---: | :---: |
| ![Home – desktop](public/screenshots/home-desktop.png) | ![Home – tablet](public/screenshots/home-tablet.png) | ![Home – mobile](public/screenshots/home-mobile.png) |

To regenerate (requires a running dev server, plus Google Chrome or Chromium on `PATH` or `CHROME_PATH`):

```bash
# default URL http://127.0.0.1:3000 — override if Next picked another port
BASE_URL=http://127.0.0.1:3003 npm run screenshots
```

## Prerequisites

- **Node.js** 18+ (20 LTS recommended)
- **npm** (or pnpm/yarn if you adapt commands)
- A **Turso** database ([turso.tech](https://turso.tech)) and a **GitHub OAuth app** for sign-in

## 1. Install dependencies

```bash
npm install
```

## 2. Environment variables

Create a **`.env`** file in the project root (never commit real secrets). Example shape:

```env
# Auth.js
AUTH_SECRET="generate-a-long-random-string"

# GitHub OAuth (create an OAuth App in GitHub Settings → Developer settings)
NEXT_PUBLIC_GITHUB_PROVIDER_CLIENTID="your_github_oauth_client_id"
NEXT_PUBLIC_GITHUB_PROVIDER_CLIENTSECRET="your_github_oauth_client_secret"

# Turso / LibSQL — prefer these (avoid clashing with a random DATABASE_URL in your shell)
TURSO_DATABASE_URL="libsql://YOUR-DB-NAME-YOUR-ORG.aws-REGION.turso.io"
TURSO_AUTH_TOKEN="your_turso_database_token"

# Optional duplicates for client/bundler (same values as above if you use them)
# NEXT_PUBLIC_DATABASE_URL="libsql://..."
# NEXT_PUBLIC_DATABASE_AUTH_TOKEN="..."
```

Important:

- Use a **`libsql://...`** URL from Turso, **not** `https://` (the LibSQL client expects `libsql://`).
- **`drizzle.config.ts`** and the app read **`TURSO_*`** first, then **`NEXT_PUBLIC_DATABASE_*`**, then **`DATABASE_*`**.

## 3. Create tables (empty Turso database)

After `.env` points at your Turso DB, push the schema once (or again after schema changes):

```bash
npm run push
```

If the CLI asks for confirmation in a fresh DB, you can use:

```bash
npx drizzle-kit push --force
```

## 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (Next will use another port if 3000 is busy).

## 5. Production build (optional)

```bash
npm run build
npm start
```

## Troubleshooting

| Issue | What to try |
|--------|-------------|
| **`next` not found** or odd **CMD / UNC path** errors on Windows/WSL | Run from **WSL bash**: `bash -lc 'npm run dev'` or call `./node_modules/.bin/next dev` from the project directory. |
| **`no such table: …`** | Run **`npm run push`** against the same DB as in `.env`. |
| **`404` from LibSQL** | Wrong or deleted Turso URL; copy the current URL and token from the Turso dashboard (or `turso db show …`). |
| **Shell `DATABASE_URL` overrides `.env`** | Prefer **`TURSO_DATABASE_URL`** in `.env` or `unset DATABASE_URL` in the terminal. |
| **OAuth redirect / callback** | In the GitHub OAuth app, set the callback URL to `http://localhost:PORT/api/auth/callback/github` (match your dev port). |

## Other scripts

| Command | Description |
|--------|-------------|
| `npm run lint` | ESLint |
| `npm run studio` | Drizzle Studio (needs valid `.env` DB credentials) |
| `npm run generate` | Generate SQL migrations from schema (Drizzle Kit) |
| `npm run screenshots` | Capture README screenshots into `public/screenshots/` (needs `BASE_URL`, Chrome/Chromium) |
