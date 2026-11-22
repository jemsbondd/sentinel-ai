CREATE TABLE IF NOT EXISTS local_accounts (
    id uuid PRIMARY KEY,
    username text NOT NULL UNIQUE,
    password_salt bytea NOT NULL,
    password_hash bytea NOT NULL
);
