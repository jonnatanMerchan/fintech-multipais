.PHONY: help install dev test migrate setup clean

help:
	@echo "Fintech MVP - Root Commands"
	@echo "setup      - Complete setup"
	@echo "install    - Install all dependencies"
	@echo "dev        - Start development"
	@echo "test       - Run tests"
	@echo "migrate    - Run migrations"
	@echo "clean      - Clean all"

setup: install
	@echo "✅ Setup complete"

install:
	cd backend && npm install
	cd frontend && npm install

dev:
	@(cd backend && npm run dev) & (cd frontend && npm run dev)

test:
	cd backend && npm test

migrate:
	cd backend && npm run migrate

clean:
	rm -rf backend/node_modules frontend/node_modules

.PHONY: docker-up docker-down

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down
