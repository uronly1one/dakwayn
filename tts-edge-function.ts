// dakwayn — Supabase Edge Function "tts" (nama fungsi harus: tts)
// Menerima {text, lang} lalu mengembalikan audio MP3. Tempel seluruh isi file ini ke
// Supabase > Edge Functions > Deploy a new function > nama: tts.
// Catatan: memakai layanan suara Google Translate yang tidak resmi; cukup untuk pemakaian pribadi.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  try {
    const { text, lang } = await req.json();
    const l = ['id', 'ar', 'en'].includes(lang) ? lang : 'id';
    const q = String(text || '').trim();
    if (!q || q.length > 200) return json({ error: 'teks kosong atau lebih dari 200 huruf' }, 400);
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${l}&q=${encodeURIComponent(q)}`;
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://translate.google.com/' } });
    if (!r.ok) return json({ error: 'layanan suara menolak: ' + r.status }, 502);
    return new Response(await r.arrayBuffer(), { headers: { ...CORS, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' } });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(o: unknown, status: number) {
  return new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}
