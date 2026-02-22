# Fintech Multipaís - MVP

Sistema de solicitudes de crédito multipaís.

## Quick Start
```bash
# Setup completo
make setup

# Docker
docker-compose up -d

# Migraciones
make migrate

# Dev
make dev
```

## Estructura
```
fintech-multipaís/
├── backend/       - Node.js + Express
├── frontend/      - React
├── k8s/           - Kubernetes
└── docs/          - Documentación
```

## Requisitos

- Node.js 20+
- PostgreSQL 15
- Redis 7
- Docker (opcional)
