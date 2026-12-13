CREATE FUNCTION activity_log_is_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'activity_log is append-only';
END $$;
--> statement-breakpoint
CREATE TRIGGER activity_log_no_change
  BEFORE UPDATE OR DELETE OR TRUNCATE ON "activity_log"
  FOR EACH STATEMENT EXECUTE FUNCTION activity_log_is_append_only();
--> statement-breakpoint
INSERT INTO "settings" DEFAULT VALUES;
