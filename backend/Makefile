.PHONY: help install build dev migrate seed test lint format clean docker-up docker-down k8s-deploy k8s-delete

help:
	@echo "Fintech Multipaís - Available commands:"
	@echo "  make install        Install dependencies"
	@echo "  make build          Build backend and frontend"
	@echo "  make dev            Run development environment"
	@echo "  make migrate        Run database migrations"
	@echo "  make seed           Seed database with test data"
	@echo "  make clean          Clean build artifacts"
	@echo "  make docker-up      Start Docker containers"
	@echo "  make docker-down    Stop Docker containers"
	@echo "  make k8s-deploy     Deploy to Kubernetes"
	@echo "  make k8s-delete     Delete Kubernetes resources"

install:
	cd backend && npm install
	cd frontend && npm install

build:
	cd backend && npm run build
	cd frontend && npm run build

dev:
	docker-compose up -d
	cd backend && npm run dev &
	cd frontend && npm run dev

migrate:
	cd backend && npm run migrate

seed:
	cd backend && npm run seed

clean:
	rm -rf backend/dist frontend/dist backend/node_modules frontend/node_modules

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

k8s-deploy:
	kubectl apply -f backend/k8s/namespace.yaml
	kubectl apply -f backend/k8s/postgres.yaml
	kubectl apply -f backend/k8s/redis.yaml
	kubectl apply -f backend/k8s/backend.yaml
	kubectl apply -f backend/k8s/workers.yaml
	kubectl apply -f frontend/k8s/frontend.yaml
	kubectl apply -f backend/k8s/ingress.yaml

k8s-delete:
	kubectl delete namespace fintech

k8s-logs-backend:
	kubectl logs -n fintech deployment/fintech-backend -f

k8s-logs-worker:
	kubectl logs -n fintech deployment/risk-worker -f
