-- CREDIT_APPLICATIONS INDEXES
CREATE INDEX IF NOT EXISTS idx_credit_app_country ON credit_applications(country_code);
CREATE INDEX IF NOT EXISTS idx_credit_app_status ON credit_applications(status);
CREATE INDEX IF NOT EXISTS idx_credit_app_created ON credit_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_app_country_status ON credit_applications(country_code, status);
CREATE INDEX IF NOT EXISTS idx_credit_app_review ON credit_applications(requires_review) WHERE requires_review = true;

-- APPLICATION_AUDIT INDEXES
CREATE INDEX IF NOT EXISTS idx_audit_app_id ON application_audit(application_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON application_audit(created_at DESC);

-- APPLICATION_JOBS INDEXES
CREATE INDEX IF NOT EXISTS idx_jobs_app_id ON application_jobs(application_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON application_jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_type ON application_jobs(job_type);

-- USERS INDEXES
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- WEBHOOK_LOGS INDEXES
CREATE INDEX IF NOT EXISTS idx_webhook_app_id ON webhook_logs(application_id);
CREATE INDEX IF NOT EXISTS idx_webhook_created ON webhook_logs(created_at DESC);
