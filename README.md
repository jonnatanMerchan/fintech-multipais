# 🏦 Fintech Multipaís - MVP de Solicitudes de Crédito

**Plataforma de procesamiento de solicitudes de crédito en 6 países con arquitectura escalable, tiempo real y procesamiento asincrónico.**

## 📋 Índice

1. [Quick Start](#quick-start)
2. [Arquitectura](#arquitectura)
3. [Modelo de Datos](#modelo-de-datos)
4. [Países Soportados](#países-soportados)
5. [Decisiones Técnicas](#decisiones-técnicas)
6. [Escalabilidad](#escalabilidad)
7. [Seguridad](#seguridad)
8. [Despliegue](#despliegue)
9. [Webhooks](#webhooks)
10. [API Endpoints](#api-endpoints)

---

## 🚀 Quick Start

### Requisitos
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+
- Git

### Instalación (< 5 minutos)
```bash
# 1. Clonar repositorio
git clone https://github.com/tu-usuario/fintech-multipais.git
cd fintech-multipais

# 2. Instalar dependencias
make install

# 3. Iniciar servicios (Docker)
make docker-up

# 4. Compilar backend
cd backend
npm run build

# 5. Iniciar backend (terminal 1)
npm start

# 6. Iniciar frontend (terminal 2)
cd frontend
npm run dev

# 7. Acceder
Frontend:  http://localhost:5173
Backend:   http://localhost:3001
Health:    http://localhost:3001/health
```

### Verificación
```bash
# En terminal 3, ejecutar script de verificación
bash verify-all.sh
```

Debería mostrar: ✅ Todos los servicios correctamente

---

## 🏗️ Arquitectura

### Diagrama General
```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│              (React + TypeScript + Socket.IO)                │
└────────────────┬────────────────────────────────┬────────────┘
                 │                                │
                 │ REST API                       │ WebSocket
                 │                                │
┌────────────────▼────────────────────────────────▼────────────┐
│                        BACKEND                               │
│         (Node.js + Express + TypeScript)                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Controllers (HTTP)                                         │
│       ↓                                                       │
│  Services (Business Logic)                                  │
│       ↓                                                       │
│  Domain (Rules, Providers)                                  │
│       ↓                                                       │
│  Models (Sequelize ORM)                                     │
│                                                              │
└────────┬────────────────────────────┬──────────────┬────────┘
         │                            │              │
    PostgreSQL                   Redis Queue    Socket.IO
    (BD Principal)               (Bull + Jobs)  (Tiempo Real)
         │                            │              │
         ▼                            ▼              ▼
    ┌─────────┐                  ┌────────┐    ┌─────────┐
    │ Tables  │                  │ Workers│    │ Eventos │
    │  (PII)  │                  │(Async) │    │  (Live) │
    └─────────┘                  └────────┘    └─────────┘
```

### Stack Tecnológico
```
Backend:
  - Runtime: Node.js 20 + TypeScript
  - Framework: Express.js
  - ORM: Sequelize (PostgreSQL)
  - Queue: Bull (con Redis)
  - WebSocket: Socket.IO
  - Auth: JWT + bcrypt
  - Caché: Redis
  - Logs: Winston (opcional)

Frontend:
  - Framework: React 18 + TypeScript
  - State: Zustand
  - HTTP: Axios
  - WebSocket: Socket.IO Client
  - Estilos: Tailwind CSS v4
  - Build: Vite

Infraestructura:
  - BD: PostgreSQL 15
  - Cache/Queue: Redis 7
  - Contenedores: Docker
  - Orquestación: Kubernetes
  - CI/CD: GitHub Actions
```

---

## 📊 Modelo de Datos

### Entidades Principales

#### `users`
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  country_code VARCHAR(2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_country ON users(country_code);
```

**Campos sensibles (PII):** email, password_hash
**Protección:** Se encriptan en tránsito y en reposo

#### `credit_applications`
```sql
CREATE TABLE credit_applications (
  id SERIAL PRIMARY KEY,
  country_code VARCHAR(2) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  document_type VARCHAR(10) NOT NULL,
  identity_document VARCHAR(50) NOT NULL,
  requested_amount DECIMAL(15,2) NOT NULL,
  monthly_income DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'PENDING',
  risk_score DECIMAL(5,2),
  requires_review BOOLEAN DEFAULT FALSE,
  bank_info JSONB,
  created_by_user_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices críticos
CREATE INDEX idx_apps_status ON credit_applications(status);
CREATE INDEX idx_apps_country ON credit_applications(country_code);
CREATE INDEX idx_apps_user ON credit_applications(created_by_user_id);
CREATE INDEX idx_apps_created ON credit_applications(created_at DESC);
CREATE INDEX idx_apps_document ON credit_applications(country_code, identity_document);
```

**Campos sensibles (PII):** full_name, identity_document, bank_info
**Protección:** Encriptados a nivel de BD, acceso solo para usuarios autorizados

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  application_id INTEGER REFERENCES credit_applications(id),
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  old_values JSONB,
  new_values JSONB,
  user_id VARCHAR(255),
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_audit_app ON audit_logs(application_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);
```

#### `webhook_logs`
```sql
CREATE TABLE webhook_logs (
  id SERIAL PRIMARY KEY,
  application_id INTEGER REFERENCES credit_applications(id),
  webhook_type VARCHAR(20),
  event VARCHAR(100),
  payload JSONB,
  status VARCHAR(20),
  external_reference VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_webhooks_app ON webhook_logs(application_id);
CREATE INDEX idx_webhooks_event ON webhook_logs(event);
CREATE INDEX idx_webhooks_status ON webhook_logs(status);
```

#### `application_jobs`
```sql
CREATE TABLE application_jobs (
  id SERIAL PRIMARY KEY,
  application_id INTEGER REFERENCES credit_applications(id),
  job_type VARCHAR(50),
  job_id VARCHAR(255) UNIQUE,
  status VARCHAR(20),
  result JSONB,
  error TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_jobs_app ON application_jobs(application_id);
CREATE INDEX idx_jobs_type ON application_jobs(job_type);
CREATE INDEX idx_jobs_status ON application_jobs(status);
```

### Relaciones
```
users (1) ──────── (N) credit_applications
                        │
                        ├──── (N) audit_logs
                        ├──── (N) webhook_logs
                        └──── (N) application_jobs
```

---

## 🌍 Países Soportados

### Colombia (CO)
- **Documento:** Cédula de Ciudadanía (CC)
- **Validación:** 8-11 dígitos
- **Proveedor:** ICA Bank
- **Reglas:**
  - Deuda/Ingreso > 50% → Riesgo alto
  - Solicitud/Ingreso > 6x → Riesgo alto
- **Monto máximo:** $100,000,000

### España (ES)
- **Documento:** DNI
- **Validación:** 8 dígitos + letra
- **Proveedor:** BBVA
- **Reglas:**
  - Solicitud > €15,000 → Requiere revisión
- **Monto máximo:** €50,000

### Portugal (PT)
- **Documento:** NIF
- **Validación:** 9 dígitos
- **Proveedor:** Santander
- **Reglas:**
  - Solicitud/Ingreso > 8x → Rechazar
- **Monto máximo:** €75,000

### Italia (IT)
- **Documento:** Codice Fiscale
- **Validación:** 16 caracteres (RRGGAA...)
- **Proveedor:** Santander
- **Reglas:**
  - Deuda/Ingreso > 70% → Rechazar
- **Monto máximo:** €100,000

### México (MX)
- **Documento:** CURP
- **Validación:** 18 caracteres
- **Proveedor:** Interbank
- **Reglas:**
  - Solicitud/Ingreso > 7x → Rechazar
- **Monto máximo:** $50,000

### Brasil (BR)
- **Documento:** CPF
- **Validación:** 11 dígitos
- **Proveedor:** Bradesco
- **Reglas:**
  - Score de crédito < 500 → Rechazar
  - Solicitud/Ingreso > 6x → Rechazar
- **Monto máximo:** R$80,000

---

## 🔧 Decisiones Técnicas

### 1. **TypeScript vs JavaScript**
**Decisión:** TypeScript

**Razones:**
- Type safety en proyecto multipaís (menos errores)
- Mejor documentación automática
- Refactorización segura (crítico en escalado)
- IDE support excelente

### 2. **Sequelize vs Prisma vs Raw SQL**
**Decisión:** Sequelize

**Razones:**
- Maduro y estable
- Buena integración con PostgreSQL
- Soporte para triggers y JSON
- Migraciones integradas

### 3. **Bull vs RabbitMQ vs AWS SQS**
**Decisión:** Bull + Redis

**Razones:**
- Simple de configurar
- Suficiente para MVP
- Fácil migración a RabbitMQ luego
- No requiere infraestructura extra en dev

### 4. **Socket.IO vs WebSockets puros**
**Decisión:** Socket.IO

**Razones:**
- Fallback a polling automático
- Reconnection logic incluida
- Salas (rooms) para broadcast selectivo
- Menor código boilerplate

### 5. **Redis para Caché + Queue**
**Decisión:** Unificar en Redis

**Razones:**
- Single source of truth
- Menos infraestructura
- Bull requiere Redis igual
- TTL automático para caché

### 6. **JWT sin refresh tokens (MVP)**
**Decisión:** JWT simple (24h expiry)

**Razones:**
- MVP simple
- Suficiente para demostración
- Fácil upgrade a refresh tokens después

**Nota:** En producción, usar refresh tokens + access tokens cortos.

### 7. **Logging con console vs Winston**
**Decisión:** Console (estructurado)

**Razones:**
- MVP suficiente
- Log levels claros (info, warn, error)
- Fácil cambiar a Winston/Pino después

### 8. **Auditoría en BD vs Sistema externo**
**Decisión:** En BD (audit_logs)

**Razones:**
- ACID transactions
- Fácil consultar historia
- Compliance regulatorio
- Menor latencia

---

## 📈 Escalabilidad

### Problema: Millones de Solicitudes

**Proyección:**
- 1M solicitudes/mes = ~33K/día = ~23/min en pico
- En 3 años: 36M solicitudes

### Estrategia de Escalado

#### 1. **Base de Datos (PostgreSQL)**

**Índices Críticos:**
```sql
-- Lectura de solicitudes
CREATE INDEX idx_apps_status_created 
  ON credit_applications(status, created_at DESC);

-- Búsquedas por país
CREATE INDEX idx_apps_country_status 
  ON credit_applications(country_code, status);

-- Auditoría
CREATE INDEX idx_audit_app_created 
  ON audit_logs(application_id, created_at DESC);

-- Búsqueda por documento
CREATE INDEX idx_apps_doc_country 
  ON credit_applications(identity_document, country_code)
  WHERE status != 'ARCHIVED';
```

**Particionamiento (para 10M+ registros):**
```sql
-- Particionar por país
CREATE TABLE credit_applications_co PARTITION OF credit_applications
  FOR VALUES IN ('CO');

CREATE TABLE credit_applications_es PARTITION OF credit_applications
  FOR VALUES IN ('ES');

-- Particionar por fecha (por año)
CREATE TABLE applications_2024 PARTITION OF credit_applications
  FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
```

**Estrategia de Archivado:**
```sql
-- Mover solicitudes antiguas a tabla de archivos
CREATE TABLE credit_applications_archive (LIKE credit_applications);

-- Cada 6 meses:
-- INSERT INTO credit_applications_archive 
--   SELECT * FROM credit_applications 
--   WHERE created_at < NOW() - INTERVAL '6 months'
--   AND status IN ('APPROVED', 'REJECTED');
-- DELETE FROM credit_applications WHERE created_at < ...
```

**Compresión:**
- JSONB bank_info se comprime bien (~60% reducción)
- Audit logs se archivan después de 2 años

#### 2. **Aplicación (Node.js)**

**Horizontal Scaling:**
```yaml
# K8s deployment con 5-10 replicas
replicas: 10
resources:
  limits:
    memory: 512Mi
    cpu: 500m
```

**Pool de conexiones:**
```javascript
// Sequelize
max: 20,          // máximo de conexiones
min: 5,           // mínimo
idle: 10000,      // timeout
acquire: 30000
```

**Worker scaling:**
```yaml
# Risk evaluation workers
replicas: 5  # Procesar 5 jobs en paralelo
```

#### 3. **Caché (Redis)**

**Estrategia:**
```
Cacheable:
  - Solicitudes por ID (TTL: 5 min)
  - Listados filtrados (TTL: 2 min)
  - Catálogos de países (TTL: 1 día)

No cacheable:
  - Datos en tiempo real
  - Información sensible (PII)
  - Estados transitorios
```

**Invalidación:**
```javascript
// Al actualizar solicitud:
await cache.delete(`application:${id}`)
await cache.invalidatePattern(`applications:list:*`)
```

#### 4. **Cuellos de Botella Identificados**

| Cuello | Problema | Solución |
|--------|----------|----------|
| **BD - Lookup por documento** | Búsquedas lentas | Índice `(country_code, identity_document)` |
| **Consulta de auditoría** | Millones de registros | Particionar por app_id ranges |
| **Webhooks salientes** | Bloqueo de requests | Queue asincrónica |
| **Listado de solicitudes** | Paginación lenta | Cursor-based pagination |
| **Socket.IO broadcast** | Todos reciben todo | Usar rooms por país |

#### 5. **Plan de Carga**
```
Hasta 100K solicitudes:
  ✅ Configuración actual es suficiente

De 100K a 1M:
  → Agregar índices adicionales
  → Particionamiento por país
  → 3 replicas de backend
  → 2 workers de risk evaluation

De 1M a 10M:
  → Particionamiento por fecha (año)
  → Read replicas en PostgreSQL
  → 10 replicas de backend
  → 5 workers dedicados
  → Redis Cluster (si es necesario)

Más de 10M:
  → Sharding por país
  → Microservicios por país
  → DynamoDB o MongoDB para caché
  → CDN para static content
```

---

## 🔐 Seguridad

### 1. **Autenticación**
```typescript
// JWT con 24h expiry
const token = jwt.sign(
  { userId, email },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
)
```

**Headers obligatorios:**
```
Authorization: Bearer <token>
```

### 2. **Protección de PII**

**En tránsito:**
- HTTPS only (SSL/TLS)
- Headers seguros:
```
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Content-Security-Policy: default-src 'self'
```

**En reposo:**
- Passwords con bcrypt (10 rounds)
- Documentos de identidad enmascarados en logs
- Audit logs encriptados para PII

### 3. **Rate Limiting**
```typescript
import rateLimit from 'express-rate-limit'

// Por IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 min
  max: 100                    // 100 requests
})

app.use('/api/', limiter)

// Endpoints sensibles (auth)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5                      // 5 intentos
})

app.post('/api/auth/login', authLimiter, ...)
```

### 4. **Validación de Inputs**
```typescript
// Validar y sanitizar
const { email, password } = req.body

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  return res.status(400).json({ error: 'Invalid email' })
}

if (!password || password.length < 6) {
  return res.status(400).json({ error: 'Password too weak' })
}

// Sanitizar documento
const cleanDoc = identity_document.replace(/[^a-zA-Z0-9]/g, '')
```

### 5. **CORS Configurado**
```typescript
import cors from 'cors'

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
```

### 6. **SQL Injection Prevention**

Sequelize previene con parameterized queries:
```typescript
// ✅ SEGURO - Parameterized
await Application.findAll({
  where: { identity_document: userInput }
})

// ❌ INSEGURO - Raw SQL
await sequelize.query(`SELECT * FROM ... WHERE doc = '${userInput}'`)
```

### 7. **Enmascaramiento de Documentos en Logs**
```typescript
function maskDocument(doc: string): string {
  return doc.slice(0, 3) + '*'.repeat(doc.length - 5) + doc.slice(-2)
}

// Log: CC: 123*****901
logger.info(`Created app with doc: ${maskDocument(doc)}`)
```

### 8. **Encriptación de Campos Sensibles**
```typescript
// En modelo
bank_info: {
  type: DataTypes.JSONB,
  get() {
    const val = this.getDataValue('bank_info')
    // Desencriptar al leer
    return decrypt(val)
  },
  set(val: any) {
    // Encriptar al guardar
    this.setDataValue('bank_info', encrypt(val))
  }
}
```

---

## 🚀 Despliegue

### Docker
```bash
# Build
docker build -t fintech-backend:latest backend/
docker build -t fintech-frontend:latest frontend/

# Run
docker-compose up -d
```

### Kubernetes
```bash
# Desplegar todo
kubectl apply -f backend/k8s/

# Ver estado
kubectl get pods -n fintech
kubectl logs -n fintech deployment/fintech-backend

# Port forward
kubectl port-forward -n fintech svc/fintech-backend-service 3001:3001
```

### GitHub Actions (CI/CD)
```yaml
# .github/workflows/test.yml
name: CI/CD

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm run build
      - run: npm run lint
```

---

## 🪝 Webhooks

### Flujo
```
App State Changes
    ↓
Risk Worker
    ↓
Update Application → Emit Socket.IO → Frontend
    ↓
Log Webhook (OUTGOING)
    ↓
Send to External Endpoint
    ↓
External System receives → Send ACK
    ↓
Log Webhook (INCOMING)
```

### Registrar Webhook Externo
```bash
POST /api/webhooks/bank-status
Content-Type: application/json
Authorization: Bearer <token>

{
  "applicationId": 123,
  "status": "APPROVED",
  "riskScore": 35
}
```

### Eventos
```
application_evaluated
  - Status: APPROVED/REVIEW_REQUIRED/REJECTED
  - Risk Score: 0-100

bank_status_update
  - Notificación del banco
  - Datos actualizados

evaluation_failed
  - Error en evaluación
  - Detalles del error
```

---

## 📡 API Endpoints

### Autenticación
```
POST   /api/auth/register           → Crear cuenta
POST   /api/auth/login              → Login
GET    /api/auth/validate-email     → Validar email
```

### Solicitudes
```
GET    /api/applications            → Listar (filtrable)
POST   /api/applications            → Crear
GET    /api/applications/:id        → Detalle
PUT    /api/applications/:id        → Actualizar
DELETE /api/applications/:id        → Eliminar
```

### Auditoría
```
GET    /api/test/audit/applications/:id  → Historial de cambios
```

### Webhooks
```
POST   /api/webhooks/bank-status    → Recibir webhook del banco
GET    /api/test/webhooks/logs/:appId    → Ver logs de webhooks
```

### Health
```
GET    /health                       → Estado del sistema
GET    /api/debug/queue-status       → Estado de la queue
```

---

## 🤖 Comandos útiles (Make)
```bash
make install        # Instalar dependencias
make build          # Compilar
make dev            # Desarrollo local
make migrate        # Correr migraciones
make seed           # Poblar datos
make clean          # Limpiar
make docker-up      # Iniciar Docker
make docker-down    # Detener Docker
make k8s-deploy     # Desplegar K8s
make k8s-delete     # Eliminar K8s
```

---

## 📚 Referencias

- [Sequelize Docs](https://sequelize.org)
- [Bull Queue](https://github.com/OptimalBits/bull)
- [Socket.IO](https://socket.io)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [PostgreSQL Performance](https://www.postgresql.org/docs/current/performance.html)

---

## 📞 Contacto & Soporte

Para preguntas o issues:
1. Revisar README
2. Ejecutar `verify-all.sh`
3. Revisar logs en `docker logs`

---

**Última actualización:** 25/02/2026
**Versión:** 1.0.0
**Estado:** MVP Completo
