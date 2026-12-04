package main

import (
	"GoUrlShortener/internal/database"
	"database/sql"
	"errors"
	"log"
	"math/rand"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

func (app *application) createShort(c *gin.Context) {
	var link database.Link

	if err := c.ShouldBindJSON(&link); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	shortCode := makeCode()

	now := time.Now().UTC()
	expires := now.Add(48 * time.Hour)

	link.ShortLink = shortCode
	link.ClickCount = 0
	link.CreatedAt = now
	link.ExpiresAt = &expires

	if err := app.models.Links.Insert(&link); err != nil {
		log.Println("insert error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to insert link"})
		return
	}
	c.JSON(http.StatusCreated, link)
}

func (app *application) redirectShort(c *gin.Context) {
	code := c.Param("code")
	link, err := app.models.Links.GetByShortLink(c.Request.Context(), code)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"error": "link not found"})
			return
		}
		log.Println("get link error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database error has occured"})
		return
	}
	if link.ExpiresAt != nil && time.Now().UTC().After(*link.ExpiresAt) {
		c.JSON(http.StatusGone, gin.H{"error": "link expired"})
		return
	}

	if err := app.models.Links.IncrementCount(c.Request.Context(), link.Id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update increment count"})
		return
	}

	c.Redirect(http.StatusFound, link.OriginalLink)
}

func makeCode() string {
	chars := "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	code := make([]byte, 6)
	for i := range code {
		code[i] = chars[rand.Intn(len(chars))]
	}
	return string(code)
}
