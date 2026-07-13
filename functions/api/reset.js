const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8' }
});

export async function onRequestPost({ request, env }) {
  const token = request.headers.get('x-admin-token');
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return json({ error: 'Unauthorised' }, 401);
  await env.DB.prepare('DELETE FROM participants').run();
  return json({ ok: true });
}
