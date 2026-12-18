package main

import (
	"GoUrlShortener/internal/database"
	"database/sql"
	"errors"
	"log"
	"math/rand"
	"net/http"
	"strconv"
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

	if rawId, exists := c.Get("user_id"); exists {
		uid := rawId.(int)
		link.UserId = &uid
		expires := now.Add(15 * 24 * time.Hour)
		link.ExpiresAt = &expires
	} else {
		ip := c.ClientIP()
		count, err := app.models.Links.CountGuestLinksByIP(ip)
		if err != nil {
			log.Println("count guest links error:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check link limit"})
			return
		}
		if count >= 15 {
			c.JSON(http.StatusTooManyRequests, gin.H{
				"error": "You have reached the limit of 15 active links. Sign up for a free account to keep creating links, or wait 48 hours for the limit to reset.",
			})
			return
		}
		link.ClientIP = ip
		expires := now.Add(48 * time.Hour)
		link.ExpiresAt = &expires
	}

	if err := app.models.Links.Insert(&link); err != nil {
		log.Println("insert error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to insert link"})
		return
	}

	if link.UserId != nil {
		if err := app.models.Links.PruneUserLinks(*link.UserId); err != nil {
			log.Println("prune error", err)
		}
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

func (app *application) getUserLinks(c *gin.Context) {
	userID := c.GetInt("user_id")

	links, err := app.models.Links.GetByUserID(userID)
	if err != nil {
		log.Println("get user links error: ", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch links"})
		return
	}
	if links == nil {
		links = []database.Link{}
	}
	c.JSON(http.StatusOK, links)
}

func (app *application) deleteUserLink(c *gin.Context) {
	linkID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid link id"})
		return
	}

	userID := c.GetInt("user_id")
	if err := app.models.Links.DeleteLinkFromUser(linkID, userID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"error": "link not found"})
			return
		}
		log.Println("delete link error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete link"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "link deleted"})
}

func makeCode() string {
	chars := "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	code := make([]byte, 6)
	for i := range code {
		code[i] = chars[rand.Intn(len(chars))]
	}
	return string(code)
}
