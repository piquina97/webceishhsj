// Intermediario para la "Revisión previa de documentos" (someter/revision).
// Cloudflare Worker. Recibe el texto YA ANONIMIZADO en el navegador, lo envía a la API de Anthropic
// y devuelve la respuesta. No guarda ni registra el contenido.
// Variables: ANTHROPIC_API_KEY (secreta), ALLOWED_ORIGINS, MAX_LLAMADAS_DIA, MODELO, MODELO_RAPIDO.
// KV: CUPO (solo guarda un contador diario de llamadas, nunca contenido).
export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || 'https://piquina97.github.io').split(',').map(s => s.trim());
    const ok = allowed.includes(origin);
    const cors = { 'access-control-allow-origin': ok ? origin : allowed[0], 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'vary': 'origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || !ok) return new Response('forbidden', { status: 403, headers: cors });
    const body = await req.text();
    if (body.length > 400000) return new Response('too large', { status: 413, headers: cors });
    const day = new Date().toISOString().slice(0, 10);
    const n = parseInt((await env.CUPO.get('n:' + day)) || '0', 10);
    if (n >= parseInt(env.MAX_LLAMADAS_DIA || '400', 10)) return new Response('cupo', { status: 503, headers: cors });
    await env.CUPO.put('n:' + day, String(n + 1), { expirationTtl: 172800 });
    let input, tier;
    try { ({ input, tier } = JSON.parse(body)); } catch { return new Response('bad request', { status: 400, headers: cors }); }
    if (typeof input !== 'string' || !input) return new Response('bad request', { status: 400, headers: cors });
    const model = tier === 'quick' ? (env.MODELO_RAPIDO || 'claude-haiku-5-5') : (env.MODELO || 'claude-sonnet-5-5');
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model, max_tokens: 8000, messages: [{ role: 'user', content: input }] })
    });
    if (!r.ok) return new Response('upstream', { status: r.status === 429 ? 429 : 502, headers: cors });
    const d = await r.json();
    const text = (d.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return new Response(JSON.stringify({ text }), { headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
};
