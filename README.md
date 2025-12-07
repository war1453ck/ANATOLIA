# Anatoliad Digital Magazine System

A full-stack digital magazine platform that lets readers browse immersive flipbooks while admins securely manage PDF issues, conversions, and metadata.

## Features
- **Reader experience:** flipbook engine with slider, zoom, fullscreen toggle, swipe gestures, and mobile-friendly layout.
- **Archive filtering:** search by month/year, magazine cards with live cover thumbnails (served via image APIs, never PDFs).
- **Admin suite:** JWT-authenticated dashboard, upload & replace workflow, issue management, delete + preview actions.
- **Automated PDF → image pipeline:** converts uploaded PDFs into per-page PNGs via Poppler, stores metadata in PostgreSQL through Prisma.
- **Secure delivery:** images are streamed through signed Express routes, preventing raw storage exposure.

## Tech Stack
- **Frontend:** Vue 3, Vite, TailwindCSS, Vue Router, Axios.
- **Backend:** Node.js, Express, Prisma ORM, PostgreSQL, Multer, pdf-poppler, JWT, bcrypt.
- **Tooling:** npm workspaces, concurrently, Nodemon, Replit-ready Nix environment (Node 20 + Poppler).

## Directory Layout
```
root /
├── package.json            # Workspace orchestrator
├── replit.nix              # Ensures Node & Poppler on Replit
├── server/
│   ├── index.js            # Express entry
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── helpers/pdfToImage.js
│   ├── storage/magazines/  # Generated assets
│   └── prisma/             # Schema, migrations, seed
└── client/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── components/
        └── pages/
```

## Prerequisites
- Node.js 20+
- PostgreSQL database
- Poppler utilities (provides `pdftoppm`). Replit installs this automatically via `replit.nix`. On other systems install via `apt install poppler-utils` or the equivalent.

## Environment Variables
Copy `.env.example` to `.env` (at repo root) and adjust:

```
PORT=4000
DATABASE_URL="postgresql://user:pass@localhost:5432/anatoliad_magazine?schema=public"
JWT_SECRET="change-me"
ASSET_BASE_URL="http://localhost:4000"
VITE_API_BASE_URL="http://localhost:4000/api"
ADMIN_DEFAULT_EMAIL=admin@anatoliad.com
ADMIN_DEFAULT_PASSWORD=Admin123!
```

> The seed script creates an admin user with the credentials above. Update them before running in production.

## Installation & Setup
```bash
npm install            # installs server & client via workspaces
npm run seed           # generates Prisma client + seeds the admin user
```

Apply the database schema (runs SQL in `server/prisma/migrations/0001_init`):
```bash
npm run db:migrate --workspace server   # or: npx prisma migrate deploy
```

## Development Workflow
- **Full stack (default):** `npm start` – spins up Express (port 4000) and Vite dev server (port 5173) via Concurrently.
- **Server only:** `npm run dev:server`
- **Client only:** `npm run dev:client`
- **Client production build:** `npm run build --workspace client`

The client’s Vite dev server proxies `/api` calls to the backend, so no extra configuration is required during development.

## Deployment Notes
1. Run `npm run build --workspace client` to compile the Vue app (deploy via static hosting or serve through a CDN).
2. Keep the Express server running with `npm run start --workspace server` (or any Node process manager).
3. Ensure Poppler utilities are available wherever the backend runs.

## API Overview
| Method | Endpoint                              | Description                          |
| ------ | ------------------------------------- | ------------------------------------ |
| POST   | `/api/auth/login`                     | Admin email/password authentication. |
| GET    | `/api/magazines`                      | Paginated list, supports `page`, `limit`, `month`, `year`. |
| GET    | `/api/magazines/:id`                  | Magazine metadata + ordered page URLs. |
| POST   | `/api/magazines/upload` *(admin)*     | Upload/replace PDF, auto-convert to PNG pages. |
| DELETE | `/api/magazines/:id` *(admin)*        | Remove magazine + all generated assets. |
| GET    | `/api/magazines/:id/pages/:pageNumber`| Streams an individual page image.    |

Admin routes require a `Bearer <token>` header from the `/auth/login` response.

## PDF Conversion Workflow
1. Multer stores uploaded PDFs in `server/storage/tmp`.
2. `pdf-poppler` converts each page into PNG files under `server/storage/magazines/<uuid>/`.
3. The first page becomes the cover image; Prisma stores the asset folder + per-page metadata.
4. Readers only fetch images through signed API routes, never the raw PDF.

## Replit Usage
- Replit automatically installs Node 20 and Poppler via `replit.nix`.
- Set the workspace Secrets for `DATABASE_URL`, `JWT_SECRET`, etc.
- Default run command: `npm start` (configurable in the Replit UI).

## Default Admin Credentials
After seeding, log in at `/admin/login` with:
- **Email:** `admin@anatoliad.com`
- **Password:** `Admin123!`

Change these immediately in production using the `ADMIN_DEFAULT_*` env vars or by updating the user record directly.
