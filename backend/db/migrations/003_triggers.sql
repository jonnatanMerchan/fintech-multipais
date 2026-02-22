-- AUTO UPDATE updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_credit_app
  BEFORE UPDATE ON credit_applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_update_users
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- AUTO LOG CHANGES
CREATE OR REPLACE FUNCTION log_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO application_audit (application_id, event_type, old_value, new_value, changed_by)
    VALUES (NEW.id, 'CREATED', NULL, row_to_json(NEW), COALESCE(NEW.created_by_user_id, 'SYSTEM'));
  ELSIF TG_OP = 'UPDATE' AND (NEW.status != OLD.status OR NEW.risk_score IS DISTINCT FROM OLD.risk_score) THEN
    INSERT INTO application_audit (application_id, event_type, old_value, new_value, changed_by)
    VALUES (NEW.id, 'UPDATED', row_to_json(OLD), row_to_json(NEW), COALESCE(NEW.created_by_user_id, 'SYSTEM'));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_audit_credit_app
  AFTER INSERT OR UPDATE ON credit_applications
  FOR EACH ROW
  EXECUTE FUNCTION log_changes();

-- AUTO ENQUEUE RISK EVALUATION
CREATE OR REPLACE FUNCTION enqueue_risk_eval()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO application_jobs (application_id, job_type, status, payload)
  VALUES (NEW.id, 'RISK_EVALUATION', 'PENDING', jsonb_build_object('appId', NEW.id));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_enqueue_risk
  AFTER INSERT ON credit_applications
  FOR EACH ROW
  EXECUTE FUNCTION enqueue_risk_eval();
