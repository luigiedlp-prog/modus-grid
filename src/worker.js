// Worker de Modus Grid: sirve la web (assets) y guarda consultas en D1.
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return json({ error: 'Método no permitido' }, 405);

      const origin = request.headers.get('Origin');
      if (origin && new URL(origin).host !== url.host) return json({ error: 'Origen no permitido' }, 403);

      let data;
      try { data = await request.json(); } catch { return json({ error: 'Datos inválidos' }, 400); }

      if (data.web) return json({ ok: true }); // honeypot: los bots completan este campo

      const nombre = clean(data.nombre, 80);
      const contacto = clean(data.contacto, 120);
      const servicio = clean(data.servicio, 60);
      const mensaje = clean(data.mensaje, 1000);
      if (!nombre || !contacto || !mensaje) return json({ error: 'Completá nombre, contacto y mensaje.' }, 400);

      const ip = request.headers.get('CF-Connecting-IP') || 'desconocida';
      const ipHash = await sha256(ip + '|modus-grid');

      const { c } = await env.DB
        .prepare("SELECT COUNT(*) AS c FROM contactos WHERE ip_hash = ? AND creado > datetime('now','-1 hour')")
        .bind(ipHash).first();
      if (c >= 5) return json({ error: 'Demasiados envíos. Probá más tarde o escribinos por WhatsApp.' }, 429);

      await env.DB
        .prepare('INSERT INTO contactos (nombre, contacto, servicio, mensaje, ip_hash) VALUES (?, ?, ?, ?, ?)')
        .bind(nombre, contacto, servicio, mensaje, ipHash).run();

      return json({ ok: true });
    }

    return env.ASSETS.fetch(request);
  },
};
