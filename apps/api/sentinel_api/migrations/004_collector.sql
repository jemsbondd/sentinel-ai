CREATE TABLE IF NOT EXISTS collector_policies (
    org_id uuid PRIMARY KEY REFERENCES organizations(id),
    enabled boolean NOT NULL DEFAULT false,
    targets jsonb NOT NULL DEFAULT '[]',
    CHECK (jsonb_typeof(targets) = 'array' AND jsonb_array_length(targets) <= 6)
);

CREATE TABLE IF NOT EXISTS collector_policy_events (
    org_id uuid NOT NULL REFERENCES organizations(id),
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id uuid REFERENCES local_accounts(id) ON DELETE SET NULL,
    enabled boolean NOT NULL,
    targets jsonb NOT NULL,
    occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS collector_policy_events_org ON collector_policy_events (org_id, id DESC);

ALTER TABLE monitoring_samples ADD COLUMN IF NOT EXISTS collector_protocol text
    CHECK (collector_protocol IN ('icmp', 'snmpv3'));
ALTER TABLE monitoring_samples ADD COLUMN IF NOT EXISTS collector_error text
    CHECK (collector_error IN ('unreachable', 'timeout'));
