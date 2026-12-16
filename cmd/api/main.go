package main

import (
	env "GoUrlShortener/internal"
	"GoUrlShortener/internal/database"
	"database/sql"
	"log"
	"os"

	_ "modernc.org/sqlite"
)

type application struct {
	port   int
	models database.Models
}

func main() {
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./data.db"
	}
	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	schema := `
	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		username TEXT UNIQUE NOT NULL,
		email TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS links (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER,
		shortlink TEXT NOT NULL UNIQUE,
		originallink TEXT NOT NULL,
		clickcount INTEGER NOT NULL DEFAULT 0,
		expiresat DATETIME,
		createdat DATETIME NOT NULL,
		FOREIGN KEY (user_id) REFERENCES users(id)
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
