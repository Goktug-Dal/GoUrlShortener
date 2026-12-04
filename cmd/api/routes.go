package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func (app *application) routes() http.Handler {
	g := gin.Default()

	v1 := g.Group("/api/v1")
	{
		v1.POST("/create", app.createShort)
		v1.GET("/:code", app.redirectShort)
	}

	//v1.Use() // delete later

	return g
}
