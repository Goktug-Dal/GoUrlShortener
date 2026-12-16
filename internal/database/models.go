package database

import "database/sql"

type Models struct {
	Links LinkModel
	Users UserModel
}

func NewModels(db *sql.DB) Models {
	return Models{
		Links: LinkModel{DB: db},
		Users: UserModel{DB: db},
	}
}
