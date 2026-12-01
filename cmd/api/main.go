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

	models := database.NewModels(db)
	app := &application{
		port:   env.GetEnvInt("PORT", 8080),
		models: models,
	}

	if err := app.serve(); err != nil {
		log.Fatal(err)
	}
}
