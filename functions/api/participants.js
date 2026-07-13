const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(`
      SELECT airfield_code, cruise_speed, max_minutes, grass_ok, hard_required,
             fuel_required, cafe_important, created_at
      FROM participants
      WHERE created_at >= datetime('now', '-180 days')
      ORDER BY created_at DESC
    `).all();
    return json({ participants: results || [] });
  } catch (error) {
    return json({ error: 'Could not load participants.' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const code = String(body.airfield_code || '').trim().toUpperCase();
    const speed = Math.max(40, Math.min(300, Number(body.cruise_speed) || 100));
    const maxMinutes = Math.max(20, Math.min(240, Number(body.max_minutes) || 90));
    if (!/^[A-Z0-9]{3,4}$/.test(code)) return json({ error: 'Please select a valid airfield.' }, 400);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const day = new Date().toISOString().slice(0, 10);
    const fingerprint = await sha256(`${ip}:${day}:${code}`);

    const recent = await env.DB.prepare(
      `SELECT id FROM participants WHERE fingerprint = ? AND created_at >= datetime('now', '-12 hours') LIMIT 1`
    ).bind(fingerprint).first();
    if (recent) return json({ error: 'That airfield has already been submitted recently from this connection.' }, 409);

    await env.DB.prepare(`
      INSERT INTO participants
      (airfield_code, cruise_speed, max_minutes, grass_ok, hard_required, fuel_required, cafe_important, fingerprint)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      code, speed, maxMinutes,
      body.grass_ok ? 1 : 0,
      body.hard_required ? 1 : 0,
      body.fuel_required ? 1 : 0,
      body.cafe_important ? 1 : 0,
      fingerprint
    ).run();
    return json({ ok: true }, 201);
  } catch (error) {
    return json({ error: 'Could not save your submission.' }, 500);
  }
}

async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
