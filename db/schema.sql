-- Cake and Cake ordering app schema. Safe to run more than once.

CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  grp         TEXT NOT NULL CHECK (grp IN ('juice-bar', 'restaurant')),
  description TEXT NOT NULL DEFAULT '',
  sort        INT  NOT NULL DEFAULT 0,
  active      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS menu_items (
  id          SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  diet        TEXT NOT NULL DEFAULT 'veg' CHECK (diet IN ('veg', 'egg', 'nonveg', 'mixed')),
  price       INT  NOT NULL CHECK (price >= 0),
  options     JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url   TEXT NOT NULL DEFAULT '',
  available   BOOLEAN NOT NULL DEFAULT TRUE,
  featured    BOOLEAN NOT NULL DEFAULT FALSE,
  sort        INT  NOT NULL DEFAULT 0,
  note        TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS menu_items_category_idx ON menu_items (category_id, sort);

CREATE SEQUENCE IF NOT EXISTS order_no_seq START 1001;

CREATE TABLE IF NOT EXISTS orders (
  id            SERIAL PRIMARY KEY,
  order_no      INT  NOT NULL UNIQUE DEFAULT nextval('order_no_seq'),
  public_code   TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone         TEXT NOT NULL,
  order_type    TEXT NOT NULL CHECK (order_type IN ('pickup', 'delivery')),
  address       TEXT NOT NULL DEFAULT '',
  notes         TEXT NOT NULL DEFAULT '',
  subtotal      INT  NOT NULL,
  status        TEXT NOT NULL DEFAULT 'new' CHECK (status IN
                  ('new', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id           SERIAL PRIMARY KEY,
  order_id     INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_id      INT REFERENCES menu_items(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  option_label TEXT,
  unit_price   INT NOT NULL,
  qty          INT NOT NULL CHECK (qty > 0),
  line_total   INT NOT NULL
);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);

CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   INT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

INSERT INTO settings (key, value) VALUES
  ('accepting_orders', 'true'::jsonb),
  ('pickup_enabled',   'true'::jsonb),
  ('delivery_enabled', 'true'::jsonb),
  ('order_notice',     '""'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Google sign-in (customers and approved dashboard users)
CREATE TABLE IF NOT EXISTS customers (
  id          SERIAL PRIMARY KEY,
  google_sub  TEXT NOT NULL UNIQUE,
  email       TEXT NOT NULL,
  name        TEXT NOT NULL DEFAULT '',
  picture     TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customer_sessions (
  token_hash  TEXT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id INT REFERENCES customers(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS orders_customer_idx ON orders (customer_id, created_at DESC);

-- Gmail addresses the owner allows to open the dashboard with Google
CREATE TABLE IF NOT EXISTS admin_google (
  email     TEXT PRIMARY KEY,
  admin_id  INT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  added_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Browsers that get a Chrome notification for new orders (Web Push)
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id          SERIAL PRIMARY KEY,
  admin_id    INT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  endpoint    TEXT NOT NULL UNIQUE,
  p256dh      TEXT NOT NULL,
  auth        TEXT NOT NULL,
  user_agent  TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_ok     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS push_subscriptions_admin_idx ON push_subscriptions (admin_id);
