package database

import "database/sql"

type Models struct {
	Links LinkModel
}

func NewModels(db *sql.DB) Models {
	return Models{
		Links: LinkModel{DB: db},
	}
}
