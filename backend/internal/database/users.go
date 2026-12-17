package database

import (
	"context"
	"database/sql"
	"time"
)

type UserModel struct {
	DB *sql.DB
}

type User struct {
	Id           int       `json:"id"`
	Username     string    `json:"username"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"created_at"`
}

func (m *UserModel) Insert(user *User) error {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `Insert into users (username, email, password_hash) VALUES ($1,$2,$3) RETURNING id, created_at`
	return m.DB.QueryRowContext(ctx, query, user.Username, user.Email, user.PasswordHash).Scan(&user.Id, &user.CreatedAt)
}

/*func (m *UserModel) Insert(user *User) error {  //SQLLITE VERSION
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `Insert into users (username, email, password_hash) VALUES (?,?, ?)`
	res, err := m.DB.ExecContext(ctx, query, user.Username, user.Email, user.PasswordHash)
	if err != nil {
		return err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return err
	}
	user.Id = int(id)
	return nil
}*/

func (m *UserModel) GetByEmail(email string) (*User, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	query := `SELECT id, username, email, password_hash, created_at FROM users WHERE email = $1`
	var user User
	err := m.DB.QueryRowContext(ctx, query, email).Scan(
		&user.Id,
		&user.Username,
		&user.Email,
		&user.PasswordHash,
		&user.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &user, nil
}
