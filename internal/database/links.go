package database

import (
	"context"
	"database/sql"
	"time"
)

type LinkModel struct {
	DB *sql.DB
}

type Link struct {
	Id           int        `json:"id"`
	ShortLink    string     `json:"short_link"`
	OriginalLink string     `json:"original_link" binding:"required"`
	ClickCount   int        `json:"click_count" binding:"gte=0"`
	ExpiresAt    *time.Time `json:"expires_at,omitempty"` // add 48h later in code
	CreatedAt    time.Time  `json:"created_at"`
}

func (m *LinkModel) Insert(link *Link) error {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `Insert into links (shortlink, originallink, clickcount, expiresat, createdat) VALUES (?,?,?,?,?)`

	res, err := m.DB.ExecContext(ctx, query, link.ShortLink, link.OriginalLink, link.ClickCount, link.ExpiresAt, link.CreatedAt)
	if err != nil {
		return err
	}

	id, err := res.LastInsertId()
	if err != nil {
		return err
	}
	link.Id = int(id)
	return nil
}

func (m *LinkModel) GetByShortLink(ctx context.Context, code string) (*Link, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `Select id, shortlink, originallink,clickcount,expiresat,createdat From links Where shortlink = $1`

	var link Link

	err := m.DB.QueryRowContext(ctx, query, code).Scan(&link.Id, &link.ShortLink, &link.OriginalLink, &link.ClickCount, &link.ExpiresAt, &link.CreatedAt)
	// .scan fills the link with values
	if err != nil {
		return nil, err
	}

	return &link, nil
}

func (m *LinkModel) IncrementCount(ctx context.Context, id int) error {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `UPDATE links SET clickcount = clickcount + 1 WHERE id = ?`
	_, err := m.DB.ExecContext(ctx, query, id)
	return err
}

//Get exactly one row	QueryRowContext() always need .Scan(&blabla.Id)
//Get multiple rows	QueryContext()
//Insert, update, or delete without retrieving rows	ExecContext()
