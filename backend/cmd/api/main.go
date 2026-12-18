package main

import (
	env "GoUrlShortener/internal"
	"GoUrlShortener/internal/database"
	"database/sql"
	"log"
	"os"

	_ "github.com/jackc/pgx/v5/stdlib"
)

type application struct {
	port   int
	models database.Models
	db     *sql.DB
}

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "postgres://postgres:postgres@localhost:5432/shortener?sslmode=disable"
	}

	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatal("failed to connect to postgres:", err)
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS users (
			id SERIAL PRIMARY KEY,
			username TEXT UNIQUE NOT NULL,
			email TEXT UNIQUE NOT NULL,
			password_hash TEXT NOT NULL,
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		);

		CREATE TABLE IF NOT EXISTS links (
			id SERIAL PRIMARY KEY,
			user_id INTEGER NULL REFERENCES users(id) ON DELETE CASCADE,
			short_link TEXT NOT NULL UNIQUE,
			original_link TEXT NOT NULL,
			click_count INTEGER NOT NULL DEFAULT 0 CHECK (click_count >= 0),
			expires_at TIMESTAMPTZ NULL,
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
			client_ip TEXT NOT NULL DEFAULT ''
		);

		ALTER TABLE links ADD COLUMN IF NOT EXISTS client_ip TEXT NOT NULL DEFAULT '';
		CREATE INDEX IF NOT EXISTS idx_links_user_id ON links (user_id);
		CREATE INDEX IF NOT EXISTS idx_links_client_ip_expires_at
			ON links (client_ip, expires_at)
			WHERE user_id IS NULL;
	`)
	if err != nil {
		log.Fatal("failed to create tables:", err)
	}

	models := database.NewModels(db)
	app := &application{
		port:   env.GetEnvInt("PORT", 8080),
		models: models,
		db:     db,
	}

	if err := app.serve(); err != nil {
		log.Fatal(err)
	}
}
