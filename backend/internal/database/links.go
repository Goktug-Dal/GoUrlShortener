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
	UserId       *int       `json:"user_id,omitempty"`
	ShortLink    string     `json:"short_link"`
	OriginalLink string     `json:"original_link" binding:"required"`
	ClickCount   int        `json:"click_count" binding:"gte=0"`
	ExpiresAt    *time.Time `json:"expires_at,omitempty"` // add 48h later in code
	CreatedAt    time.Time  `json:"created_at"`
	ClientIP     string     `json:"-"`
}

func (m *LinkModel) Insert(link *Link) error {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `
		INSERT INTO links (user_id, short_link, original_link, click_count, expires_at, created_at, client_ip)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id`

	return m.DB.QueryRowContext(ctx, query, link.UserId, link.ShortLink, link.OriginalLink,
		link.ClickCount, link.ExpiresAt, link.CreatedAt, link.ClientIP).Scan(&link.Id)
}

func (m *LinkModel) GetByShortLink(ctx context.Context, code string) (*Link, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `SELECT id, short_link, original_link, click_count, expires_at, created_at FROM links WHERE short_link = $1`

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

	query := `UPDATE links SET click_count = click_count + 1 WHERE id = $1`
	_, err := m.DB.ExecContext(ctx, query, id)
	return err
}

func (m *LinkModel) DeleteLinkFromUser(linkID, userID int) error {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `DELETE FROM links WHERE id = $1 AND user_id = $2`

	res, err := m.DB.ExecContext(ctx, query, linkID, userID)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (m *LinkModel) GetByUserID(userID int) ([]Link, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `
		SELECT id, user_id, short_link, original_link, click_count, expires_at, created_at
		FROM links
		WHERE user_id = $1 AND (expires_at IS NULL OR expires_at > $2)
		ORDER BY created_at DESC
		LIMIT 15`
	rows, err := m.DB.QueryContext(ctx, query, userID, time.Now().UTC())
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var links []Link
	for rows.Next() {
		var l Link
		if err := rows.Scan(
			&l.Id,
			&l.UserId,
			&l.ShortLink,
			&l.OriginalLink,
			&l.ClickCount,
			&l.ExpiresAt,
			&l.CreatedAt,
		); err != nil {
			return nil, err
		}
		links = append(links, l)
	}

	return links, rows.Err()
}

func (m *LinkModel) PruneUserLinks(userID int) error {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `
		DELETE FROM links
		WHERE user_id = $1
		  AND (
			expires_at <= $2
			OR id NOT IN (
				SELECT id FROM links WHERE user_id = $1 ORDER BY created_at DESC LIMIT 15
			)
		  )`
	_, err := m.DB.ExecContext(ctx, query, userID, time.Now().UTC())
	return err
}

func (m *LinkModel) CountGuestLinksByIP(ip string) (int, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `
		SELECT COUNT(*)
		FROM links
		WHERE user_id IS NULL AND client_ip = $1 AND expires_at > $2`

	var count int
	err := m.DB.QueryRowContext(ctx, query, ip, time.Now().UTC()).Scan(&count)
	if err != nil {
		return 0, err
	}
	return count, nil
}

//Get exactly one row	QueryRowContext() always need .Scan(&blabla.Id)
//Get multiple rows	QueryContext()
//Insert, update, or delete without retrieving rows	ExecContext()

/*func (m *LinkModel) Insert(link *Link) error { // SQLLITE VERSION
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `Insert into links (user_id, shortlink, originallink, clickcount, expiresat, createdat) VALUES (?, ?,?,?,?,?)`

	res, err := m.DB.ExecContext(ctx, query, link.UserId, link.ShortLink, link.OriginalLink, link.ClickCount, link.ExpiresAt, link.CreatedAt)
	if err != nil {
		return err
	}

	id, err := res.LastInsertId()
	if err != nil {
		return err
	}
	link.Id = int(id)
	return nil
}*/

/*func (m *LinkModel) DeleteLinkFromUser(linkId, userID int) error { // SQLLITE VERSION
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `DELETE FROM Links where id = ? AND user_id = ?`
	res, err := m.DB.ExecContext(ctx, query, linkId, userID)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}*/
