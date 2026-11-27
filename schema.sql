CREATE TABLE IF NOT EXISTS contactos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creado TEXT NOT NULL DEFAULT (datetime('now')),
  nombre TEXT NOT NULL,
  contacto TEXT NOT NULL,
  servicio TEXT,
  mensaje TEXT NOT NULL,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS idx_contactos_ip ON contactos (ip_hash, creado);
