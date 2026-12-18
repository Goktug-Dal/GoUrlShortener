# ShortLink Frontend

React and Vite app styled with plain CSS in `src/index.css`.

## Pages

- `/` shorten form and session list that clears on refresh
- `/links` saved links dashboard for logged-in users
- `/login` and `/register` authentication pages that redirect back to `/`
- `/about` project details and limits
- `/contact` contact info and links

## What It Does

- Generates QR codes with `qrcode.react` with PNG downloads
- Polls click counts on `/` and `/links` while open and refreshes on tab focus
- Shows a notice when creating a link removes the oldest one at the 15-link cap
- Checks `/health` with a wakeup banner until Render responds

## Environment Variables

- `VITE_API_URL` backend base URL with no trailing slash. Vite bakes this value into the bundle at build time.

## Running Locally

From `frontend/`:

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Vercel Setup

- Root directory: `frontend`
- Framework preset: Vite
- Add `VITE_API_URL` as a Config variable for Production and redeploy after any change
- `vercel.json` rewrites routes to `/index.html` so direct refreshes on `/links`, `/about`, and `/contact` work