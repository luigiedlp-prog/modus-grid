# Modus Grid — landing (HTML/CSS/JS puros + Worker + D1)

Estructura:
- public/        la web (index.html + img/)
- src/worker.js  Worker: recibe el formulario en /api/contact y guarda en D1
- schema.sql     tabla `contactos`
- wrangler.toml  configuración (único servicio: D1)

Pasos:
1. Creá la base: Cloudflare → Workers y Pages → D1 → Create → `modus-grid-db`.
2. En la consola de esa D1 pegá y ejecutá el contenido de schema.sql.
3. Copiá el ID de la base y pegalo en wrangler.toml (`database_id`).
4. Subí todo al repo de GitHub y conectalo a Cloudflare (Workers → Create → Import repository).
5. Ver consultas: D1 → modus-grid-db → Console → `SELECT * FROM contactos ORDER BY id DESC;`

Antes de publicar: cambiá el dominio en <link rel="canonical"> de public/index.html por el real.
