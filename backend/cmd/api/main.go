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

	schema := `
	CREATE TABLE IF NOT EXISTS users (
		id SERIAL PRIMARY KEY,
		username TEXT UNIQUE NOT NULL,
		email TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		created_at TIMESTAMPTZ DEFAULT NOW()
	);

	CREATE TABLE IF NOT EXISTS links (
		id SERIAL PRIMARY KEY,
		user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
		shortlink TEXT NOT NULL UNIQUE,
		originallink TEXT NOT NULL,
		clickcount INTEGER NOT NULL DEFAULT 0,
		expiresat TIMESTAMPTZ,
		createdat TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);`

	if _, err := db.Exec(schema); err != nil {
		log.Fatal("failed to create tables:", err)
	}

	models := database.NewModels(db)
	app := &application{
		port:   env.GetEnvInt("PORT", 8080),
		models: models,
	}

	if err := app.serve(); err != nil {
		log.Fatal(err)
	}
}
