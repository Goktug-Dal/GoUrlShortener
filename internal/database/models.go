package database

import "database/sql"

type Models struct {
	//Tests TestModel
}

func NewModels(db *sql.DB) Models {
	return Models{
		//Tests: TestModel{DB: db},
	}
}
