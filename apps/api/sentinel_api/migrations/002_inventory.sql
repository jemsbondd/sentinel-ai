CREATE TABLE IF NOT EXISTS organizations (
    id uuid PRIMARY KEY,
    slug text NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS memberships (
    account_id uuid PRIMARY KEY REFERENCES local_accounts(id) ON DELETE CASCADE,
    org_id uuid NOT NULL REFERENCES organizations(id),
    role text NOT NULL CHECK (role IN ('admin', 'viewer'))
);
CREATE TABLE IF NOT EXISTS assets (
    org_id uuid NOT NULL REFERENCES organizations(id),
    id uuid NOT NULL,
    name text NOT NULL,
    address inet NOT NULL,
    kind text NOT NULL CHECK (kind IN ('server', 'router', 'switch', 'firewall', 'vm', 'other')),
    simulated boolean NOT NULL DEFAULT false,
    PRIMARY KEY (org_id, id),
    UNIQUE (org_id, address)
);
CREATE TABLE IF NOT EXISTS monitoring_samples (
    org_id uuid NOT NULL,
    asset_id uuid NOT NULL,
    observed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    reachable boolean NOT NULL,
    latency_ms integer CHECK (latency_ms >= 0),
    PRIMARY KEY (org_id, asset_id, observed_at),
    FOREIGN KEY (org_id, asset_id) REFERENCES assets(org_id, id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS discovery_audit (
    id uuid PRIMARY KEY,
    org_id uuid NOT NULL REFERENCES organizations(id),
    actor_id uuid NOT NULL REFERENCES local_accounts(id),
    scope text NOT NULL,
    dry_run boolean NOT NULL,
    outcome text NOT NULL CHECK (outcome IN ('preview', 'imported', 'denied', 'limited', 'unavailable')),
    matched integer NOT NULL,
    occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS discovery_audit_org_time ON discovery_audit (org_id, occurred_at DESC);
