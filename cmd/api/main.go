package main

import (
	env "GoUrlShortener/internal"
	"GoUrlShortener/internal/database"
	"database/sql"
	"log"

	_ "modernc.org/sqlite"
)

type application struct {
	port   int
	models database.Models
}

func main() {
	db, err := sql.Open("sqlite", "./data.db")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	schema := `
	CREATE TABLE IF NOT EXISTS links (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		shortlink TEXT NOT NULL UNIQUE,
		originallink TEXT NOT NULL,
		clickcount INTEGER NOT NULL DEFAULT 0,
		expiresat DATETIME,
		createdat DATETIME NOT NULL
	);`

	if _, err := db.Exec(schema); err != nil {
		log.Fatal(err)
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
