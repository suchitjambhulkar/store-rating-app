-- Safe upgrade for existing installations.
-- Run only once; CREATE UNIQUE INDEX IF NOT EXISTS is repeatable.

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx
    ON users (LOWER(email));

CREATE UNIQUE INDEX IF NOT EXISTS stores_email_lower_idx
    ON stores (LOWER(email));

CREATE UNIQUE INDEX IF NOT EXISTS stores_owner_unique_idx
    ON stores(owner_id)
    WHERE owner_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS users_name_idx ON users(name);
CREATE INDEX IF NOT EXISTS users_address_idx ON users(address);
CREATE INDEX IF NOT EXISTS stores_name_idx ON stores(name);
CREATE INDEX IF NOT EXISTS stores_address_idx ON stores(address);
