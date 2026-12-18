package main

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

func (app *application) getLinkClicks(c *gin.Context) {
	raw := strings.TrimSpace(c.Query("codes"))
	if raw == "" {
		c.JSON(http.StatusOK, gin.H{})
		return
	}

	parts := strings.Split(raw, ",")
	seen := make(map[string]struct{}, 15)
	args := make([]any, 0, 15)
	placeholders := make([]string, 0, 15)

	for _, part := range parts {
		code := strings.TrimSpace(part)
		if code == "" {
			continue
		}
		if _, exists := seen[code]; exists {
			continue
		}
		if len(args) >= 15 {
			break
		}
		seen[code] = struct{}{}
		args = append(args, code)
		placeholders = append(placeholders, "$"+strconv.Itoa(len(args)))
	}

	if len(args) == 0 {
		c.JSON(http.StatusOK, gin.H{})
		return
	}

	query := "SELECT short_link, click_count FROM links WHERE short_link IN (" + strings.Join(placeholders, ",") + ")"
	rows, err := app.db.QueryContext(c.Request.Context(), query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database error"})
		return
	}
	defer rows.Close()

	counts := make(map[string]int, len(args))
	for rows.Next() {
		var code string
		var count int
		if err := rows.Scan(&code, &count); err != nil {
			continue
		}
		counts[code] = count
	}

	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database error"})
		return
	}

	c.JSON(http.StatusOK, counts)
}
