# ShortLink

A URL shortener with QR codes, link expiration, and live click tracking.

## Links

- Live: https://go-url-shortener-seven.vercel.app
- GitHub: [GoUrlShortener](https://github.com/Goktug-Dal/GoUrlShortener)
- LinkedIn: [Göktuğ Dal](https://www.linkedin.com/in/goktug-dal-48733832b/)

Note: The backend runs on Render free tier, so the first request after idle time can take up to 60 seconds while the server wakes up.

## Features

- Shorten HTTP and HTTPS links without an account
- Generate and download QR codes as PNG files
- Automatic click count updates on the home page and dashboard
- Guest links last 48 hours with a 15-link cap per IP
- Account links last 15 days with a 15-link cap in My links
- Rate limiting on link creation

## Tech Stack

- Backend: Go, Gin
- Database: PostgreSQL
- Frontend: React, Vite, CSS
- Hosting: Docker, Render, Neon, Vercel

## Getting Started

Prerequisites
- Go
- PostgreSQL
- Node.js 18+

You can run everything with Docker from the project root:

```bash
docker compose up --build
```

To run the services manually instead:

1. Configure the Database

Set `DATABASE_URL` at routes to your PostgreSQL connection string if you are not using the local default. The server creates the tables and indexes automatically on startup.

2. Run the Backend

```bash
cd backend
go run ./cmd/api
```

See `backend/README.md` for endpoints and environment variables.

3. Run the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser. See `frontend/README.md` for frontend setup and deployment notes.