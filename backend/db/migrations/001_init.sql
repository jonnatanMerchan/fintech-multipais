-- ============================================
-- CREDIT_APPLICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS credit_applications (
  id SERIAL PRIMARY KEY,
  country_code VARCHAR(2) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  document_type VARCHAR(20) NOT NULL,
  identity_document VARCHAR(50) NOT NULL,
  requested_amount DECIMAL(15, 2) NOT NULL,
  monthly_income DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  risk_score DECIMAL(5, 2),
  requires_review BOOLEAN DEFAULT false,
  bank_info JSONB,
  created_by_user_id VARCHAR(50),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CHECK (requested_amount > 0),
  CHECK (monthly_income > 0),
  CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'REVIEW_REQUIRED', 'BANK_VERIFIED')),
  CHECK (country_code IN ('CO', 'ES', 'PT', 'IT', 'MX', 'BR'))
);

-- ============================================
-- APPLICATION_AUDIT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS application_audit (
  id SERIAL PRIMARY KEY,
  application_id INTEGER NOT NULL REFERENCES credit_applications(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL,
  old_value JSONB,
  new_value JSONB,
  changed_by VARCHAR(50) NOT NULL,
  reason TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- APPLICATION_JOBS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS application_jobs (
  id SERIAL PRIMARY KEY,
  application_id INTEGER NOT NULL REFERENCES credit_applications(id) ON DELETE CASCADE,
  job_type VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  payload JSONB NOT NULL,
  result JSONB,
  error_message TEXT,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  next_retry_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  CHECK (job_type IN ('RISK_EVALUATION', 'AUDIT', 'NOTIFICATION', 'WEBHOOK'))
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'ANALYST',
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CHECK (role IN ('ADMIN', 'ANALYST', 'VIEWER'))
);

-- ============================================
-- WEBHOOK_LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS webhook_logs (
  id SERIAL PRIMARY KEY,
  application_id INTEGER REFERENCES credit_applications(id) ON DELETE SET NULL,
  webhook_type VARCHAR(100) NOT NULL,
  direction VARCHAR(10) NOT NULL CHECK (direction IN ('IN', 'OUT')),
  payload JSONB NOT NULL,
  response JSONB,
  status_code INTEGER,
  error_message TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
