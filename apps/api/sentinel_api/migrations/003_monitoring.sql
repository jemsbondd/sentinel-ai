ALTER TABLE monitoring_samples
    ADD COLUMN IF NOT EXISTS scheduled boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS monitoring_schedules (
    org_id uuid PRIMARY KEY REFERENCES organizations(id),
    enabled boolean NOT NULL,
    interval_seconds integer NOT NULL CHECK (interval_seconds BETWEEN 5 AND 3600),
    next_run timestamptz NOT NULL DEFAULT clock_timestamp(),
    last_run timestamptz,
    iteration bigint NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS monitoring_schedules_due
    ON monitoring_schedules (next_run, org_id) WHERE enabled;

CREATE TABLE IF NOT EXISTS monitoring_alerts (
    org_id uuid NOT NULL REFERENCES organizations(id),
    id uuid NOT NULL,
    asset_id uuid,
    device_name text NOT NULL,
    opened_at timestamptz NOT NULL,
    acknowledged_at timestamptz,
    resolved_at timestamptz,
    PRIMARY KEY (org_id, id),
    FOREIGN KEY (org_id, asset_id) REFERENCES assets(org_id, id) ON DELETE SET NULL (asset_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS monitoring_alerts_active
    ON monitoring_alerts (org_id, asset_id) WHERE resolved_at IS NULL;
CREATE INDEX IF NOT EXISTS monitoring_alerts_recent
    ON monitoring_alerts (org_id, opened_at DESC);

CREATE TABLE IF NOT EXISTS monitoring_alert_events (
    org_id uuid NOT NULL,
    alert_id uuid NOT NULL,
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind text NOT NULL CHECK (kind IN ('opened', 'acknowledged', 'recovered', 'retired')),
    occurred_at timestamptz NOT NULL,
    actor_id uuid REFERENCES local_accounts(id) ON DELETE SET NULL,
    FOREIGN KEY (org_id, alert_id) REFERENCES monitoring_alerts(org_id, id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS monitoring_alert_events_recent
    ON monitoring_alert_events (org_id, alert_id, id);
