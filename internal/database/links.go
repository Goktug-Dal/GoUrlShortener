package database

import (
	"database/sql"
	"time"
)

type LinkModel struct {
	DB *sql.DB
}

type Link struct {
	Id           int       `json:"id"`
	ShortLink    string    `json:"short_link"`
	OriginalLink string    `json:"original_link" binding:"required"`
	ClickCount   int       `json:"click_count" binding:"gte=0"`
	ExpiresAt    time.Time `json:"expires_at"` // add 48h later in code
	CreatedAt    time.Time `json:"created_at"`
}
