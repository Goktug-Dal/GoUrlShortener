# ShortLink Backend

Go and Gin API for shortening links, user accounts, redirects, and click counts. Uses PostgreSQL through `pgx/v5` and creates the `users` and `links` tables on startup.

## Endpoints

- `GET /health` health check used by the cold-start banner
- `POST /api/auth/register` create an account
- `POST /api/auth/login` sign in
- `POST /api/create` create a short link with optional auth and rate limiting
- `GET /api/stats?codes=a,b` click counts for up to 15 short codes
- `GET /api/links` list links for the signed-in user
- `DELETE /api/links/:id` delete a link by ID
- `GET /:code` redirect to the target URL and count the click

## Environment Variables

- `DATABASE_URL` at routes PostgreSQL connection string. Defaults to `postgres://postgres:postgres@localhost:5432/shortener?sslmode=disable`.
- `PORT` HTTP port. Defaults to `8080`.
- `ALLOWED_ORIGINS` comma-separated frontend origins starting with `http://` or `https://` and no trailing slash. Local ports 5173 and 3000 are allowed by default.
- Set the JWT secret variable used by your auth handler.

## Running Locally

From `backend/`:

```bash
go run ./cmd/api
```

Or run the full stack from the root directory with `docker compose up --build`.

## Render Setup

- Root directory: `backend`
- Runtime: Docker using `backend/Dockerfile`
- Set `DATABASE_URL` to your Neon connection string with `sslmode=require`
- Set `ALLOWED_ORIGINS` to `https://go-url-shortener-seven.vercel.app`
- Set your JWT secret variable