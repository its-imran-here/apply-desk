# Apply Desk

Track your job applications in one place — open source, multi-user, free for
anyone. Create an account, log every role you apply to, and keep status,
links, notes, cover letters, and a short history of status changes. Your log
is private to your account; every query is scoped to the signed-in user.

Live at [https://jobs.imranwebstudio.me](https://jobs.imranwebstudio.me) —
create a free account there, or run your own copy from this repo (MIT).

## Stack

- Next.js (App Router) + TypeScript
- tRPC
- Prisma + PostgreSQL
- Tailwind CSS and shadcn/ui
- Auth.js credentials against a `User` table (bcrypt password hashes, JWT sessions)
- Open registration at `/register`; each account starts with an empty desk

Scaffolded with create-t3-app, then shaped into this desk.

## Local setup

Requirements: Node.js 20+, pnpm, and PostgreSQL 16 (Docker or a database you already run).

```bash
pnpm install
cp .env.example .env
```

Edit `.env` before you expose the app. At minimum set a real `AUTH_SECRET` / `NEXTAUTH_SECRET` (same value).

### Database with Docker

`docker compose up -d db` starts only Postgres and publishes it on `localhost:5432`, which matches `DATABASE_URL` in `.env.example`.

```bash
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm dev
```

To run the app in Docker as well, set `AUTH_URL` and `NEXTAUTH_URL` to `http://localhost:3000`, then:

```bash
docker compose up --build -d
docker compose exec app tsx prisma/seed.ts
```

Open [http://localhost:3000](http://localhost:3000). `start-database.sh` is the create-t3-app helper for a database container without Compose.

### Database without Docker

Create a database and point `DATABASE_URL` at it, then:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The dev server listens on `0.0.0.0:43123`.

Open [http://127.0.0.1:43123](http://127.0.0.1:43123).

Open `/register` and create your account — that is all a new user needs.

`pnpm db:seed` is optional bootstrap: if `AUTH_EMAIL` + `AUTH_PASSWORD` are
set, it creates that account (if missing; it never resets an existing
password), claims any pre-multi-user rows for it, and imports a local
`data/applications_log.csv` into that account only. The CSV is personal
data, so it is gitignored and not in this repo; without the file or the env
vars the seed simply does nothing. Re-running it updates rows with the same
`#` for that user.

## What you can do

- Dashboard counts by status group, recent applications, and anything still open
- Search, filter by status and applied date, sort, and page through the table
- Open an application, edit every field, and append a status note
- Create an account and track your own applications
- Add an application by hand
- Import a CSV with the same headers, upserting on the `#` column
- Export the current filter, or the full log, as CSV

Status text is stored as written (`Rejected (Oct 19)`, `Submitted (probable)`, and so on). The dashboard groups common ones: Submitted, In review, Interview, Offer, Rejected, Withdrawn, Blocked, Pending, In progress, Draft, Skipped, Failed, Not submitted, and Other.

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Dev server on port 43123 |
| `pnpm build` / `pnpm start` | Production build. `pnpm start` listens on `127.0.0.1:3000` |
| `pnpm db:migrate` | Apply committed migrations (`prisma migrate deploy`) |
| `pnpm db:dev` | Create a new migration in development |
| `pnpm db:seed` | Optional bootstrap account + local CSV import (see above) |
| `pnpm db:studio` | Prisma Studio |
| `pnpm auth:hash -- 'a long password'` | Print a bcrypt hash for `AUTH_PASSWORD` |
| `pnpm typecheck` / `pnpm lint` | TypeScript and ESLint |

For the bootstrap seed, `AUTH_PASSWORD` may be the plain password or a bcrypt hash (`$2a$`, `$2b$`, or `$2y$`). Registered users' passwords are always stored as bcrypt hashes.

## Environment

| Name | Purpose |
| --- | --- |
| `POSTGRES_PASSWORD` | Password for the Postgres role inside Compose. |
| `DATABASE_URL` | Host Postgres URL for `pnpm dev`. Inside Compose this is overridden to the `db` service. |
| `AUTH_SECRET` / `NEXTAUTH_SECRET` | Session secret. Set both to the same value. |
| `AUTH_URL` / `NEXTAUTH_URL` | Public origin, no trailing slash. On the VPS both are `https://jobs.imranwebstudio.me`. Locally both are `http://127.0.0.1:43123`. |
| `AUTH_EMAIL` | Optional bootstrap account email (seed only) |
| `AUTH_PASSWORD` | Optional bootstrap password or bcrypt hash (seed only) |
| `AUTH_NAME` | Optional bootstrap account name (seed only) |

## GitHub

The repo is meant to live at [github.com/imran-webstudio/apply-desk](https://github.com/imran-webstudio/apply-desk). Create that repository on the `imran-webstudio` account, then push `main`:

```bash
git remote add github git@github.com:imran-webstudio/apply-desk.git
git push -u github main
```

A different repository name is fine. The Actions workflow publishes `ghcr.io/<owner>/<repo>` and deploys that image. The default in `compose.prod.yml` assumes `ghcr.io/imran-webstudio/apply-desk`.

Nothing here is deployed for you. Pushing `main` starts the workflow after the VPS env file and the secrets below exist.

## Deploy on the VPS

Production is Docker Compose on `172.252.13.150`. Caddy is already installed on the host and is the only public HTTP entry. It terminates TLS for `https://jobs.imranwebstudio.me` and proxies to `127.0.0.1:3010`, which is the app container. Postgres stays on the Compose network and is not published.

| | |
| --- | --- |
| SSH | `ssh root@172.252.13.150` |
| Host | `https://jobs.imranwebstudio.me` |
| Compose directory | `/apply-desk` |
| App port on the host | `127.0.0.1:3010` |
| DNS | `*.imranwebstudio.me` already points at this VPS |

Sign in at the SSH prompt. Do not put the root password in git.

### 1. Docker and the env file

On the VPS, as root. Leave Caddy installed. Do not add a second web server.

```bash
apt update
apt install -y docker.io docker-compose-v2
systemctl enable --now docker
mkdir -p /apply-desk
```

You can create `/apply-desk/.env` from `deploy/env.production.example` before the first deploy. If that file is missing, the workflow creates it. `AUTH_URL` and `NEXTAUTH_URL` become `https://` plus the `DOMAIN` secret (default `jobs.imranwebstudio.me`). Optional secrets `AUTH_SECRET`, `POSTGRES_PASSWORD`, `AUTH_PASSWORD`, `AUTH_EMAIL`, and `AUTH_NAME` are used when set. Otherwise the server generates the secret and passwords and stores them only in `/apply-desk/.env`. Compose sets `DATABASE_URL` from `POSTGRES_PASSWORD`.

Confirm DNS before Caddy asks for a certificate:

```bash
dig +short jobs.imranwebstudio.me
# 172.252.13.150
```

### 2. Caddy on the host

Add the site block from `deploy/Caddyfile` to the existing `/etc/caddy/Caddyfile`. Do not replace the other sites, and do not run Caddy inside Compose.

```caddy
jobs.imranwebstudio.me {
	encode gzip
	reverse_proxy 127.0.0.1:3010
}
```

`reverse_proxy` sets `X-Forwarded-Proto`. Auth.js trusts that header. Caddy obtains and renews the certificate for this hostname.

```bash
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

If the global options block does not already set an ACME contact, add one. A second global block in the same file is invalid.

```caddy
{
	email imranwebstudio@gmail.com
}
```

### 3. GitHub Actions secrets

Repository → Settings → Secrets and variables → Actions. The workflow is `.github/workflows/deploy.yml`. On every push to `main` it builds the image, pushes it to GHCR, copies `compose.prod.yml` to `/apply-desk`, then runs `docker compose pull` and `docker compose up -d`.

| Secret | Value | Required |
| --- | --- | --- |
| `VPS_HOST` | `172.252.13.150` | yes |
| `VPS_USER` | `root` | yes |
| `VPS_SSH_KEY` | private key PEM | one of key or password |
| `VPS_SSH_PASSWORD` | SSH password | one of key or password |
| `DOMAIN` | `jobs.imranwebstudio.me` | yes |
| `AUTH_PASSWORD` | desk login password | no; generated on the server if unset |
| `AUTH_SECRET` | session secret | no; generated on the server if unset |
| `POSTGRES_PASSWORD` | database password | no; generated on the server if unset |
| `AUTH_EMAIL` | `imranwebstudio@gmail.com` | no |
| `AUTH_NAME` | `MD Imran` | no |

Set `VPS_SSH_KEY` or `VPS_SSH_PASSWORD`, not both. A key is the better choice. `GITHUB_TOKEN` is provided by Actions and is what the VPS uses to `docker login ghcr.io` for that deploy only. The package is private by default, so that login is required.

`DOMAIN` is the smoke check against `https://jobs.imranwebstudio.me/login`. A failed check does not roll the containers back. It usually means Caddy has not been reloaded yet.

### 4. First boot and the CSV

Push `main`. When the workflow is green, seed the log once. Running the seed again updates rows with the same `#` and does not invent applications.

```bash
cd /apply-desk
docker compose -f compose.prod.yml exec app tsx prisma/seed.ts
```

The container runs `prisma migrate deploy` before Next.js starts. Open `https://jobs.imranwebstudio.me`, register an account, or sign in with the bootstrap `AUTH_EMAIL` / `AUTH_PASSWORD` if you seeded one.

Later pushes to `main` build a new image and run `docker compose up -d` again. The Postgres volume `apply_desk_pg` is kept.

### 5. Firewall

```bash
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

Do not publish 5432 or 3010. Compose already binds the app to `127.0.0.1`.

### Run on the host without Docker

PM2 (`ecosystem.config.cjs`) and systemd (`deploy/apply-desk.service`) still start `next start` on `127.0.0.1:3010`, the same port Caddy proxies. Use that only when you are not running Compose. The path above is Compose.

### Backups

```bash
docker compose -f /apply-desk/compose.prod.yml exec -T db \
  pg_dump -U postgres jobtracker > apply-desk-$(date +%F).sql
```

## CSV shape

```
#,Company,Role,Location/Type,Status,Date,Job link,Apply link,Key requirements,Answers/notes,Cover letter
```

Dates are `YYYY-MM-DD`. The literal `None` in optional columns is stored as empty. Export uses the same headers, so a file can go out and come back.
