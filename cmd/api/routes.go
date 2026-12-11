package main

import (
	"net/http"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func (app *application) routes() http.Handler {
	g := gin.Default()

	g.Use(cors.Default())

	api := g.Group("/api")
	{
		api.POST("/create", app.createShort)

	}

	g.GET("/:code", app.redirectShort) // root level without /v1

	//v1.Use() // delete later

	return g
}
