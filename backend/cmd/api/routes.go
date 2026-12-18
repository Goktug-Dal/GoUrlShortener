package main

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func (app *application) routes() http.Handler {
	g := gin.Default()

	origins := []string{"http://localhost:5173", "http://localhost:3000"}
	if raw := os.Getenv("ALLOWED_ORIGINS"); raw != "" {
		for _, o := range strings.Split(raw, ",") {
			if trimmed := strings.TrimRight(strings.TrimSpace(o), "/"); trimmed != "" {
				origins = append(origins, trimmed)
			}
		}
	}

	config := cors.DefaultConfig()
	config.AllowOrigins = origins
	config.AllowHeaders = []string{"Origin", "Content-Type", "Authorization"}
	g.Use(cors.New(config))

	api := g.Group("/api")
	{
		api.POST("/auth/register", app.registerUser)
		api.POST("/auth/login", app.loginUser)

		api.POST("/create", app.OptionalAuth(), app.RateLimitMiddleware(), app.createShort)
		api.GET("/stats", app.getLinkClicks)
		api.GET("/links", app.RequireAuth(), app.getUserLinks)

		api.DELETE("/links/:id", app.RequireAuth(), app.deleteUserLink)

	}
	g.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	g.GET("/:code", app.redirectShort) // root level without /v1

	//v1.Use() // delete later

	return g
}
