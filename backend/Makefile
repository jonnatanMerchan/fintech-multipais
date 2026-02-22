.PHONY: install dev test migrate seed clean help

help:
	@echo "Backend Commands:"
	@echo "  make install    - Install dependencies"
	@echo "  make dev        - Start development server"
	@echo "  make test       - Run tests"
	@echo "  make migrate    - Run database migrations"
	@echo "  make seed       - Seed database"
	@echo "  make clean      - Clean node_modules"

install:
	npm install

dev:
	npm run dev

test:
	npm test

migrate:
	npm run migrate

seed:
	npm run seed

clean:
	rm -rf node_modules package-lock.json

.PHONY: docker-build

docker-build:
	docker build -t fintech-backend:latest .
