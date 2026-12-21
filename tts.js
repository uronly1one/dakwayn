// dakwayn — narasi: minta suara ke server kecil (Supabase Edge Function "tts"), tanpa kunci API di pemakai.
import { TTS_ENDPOINT, SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const VOICES = { f: { label: 'Wanita', rate: 1 }, m: { label: 'Pria', rate: 0.86 } };
export const ttsReady = () => !!(TTS_ENDPOINT || SUPABASE_URL);
const endpoint = () => TTS_ENDPOINT || SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/tts';
const cache = new Map();

// potong teks jadi potongan <= max huruf di tanda baca / spasi
export function chunkText(text, max = 170) {
  const out = []; let rest = String(text).replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  while (rest.length > max) {
    let cut = Math.max(rest.lastIndexOf('. ', max), rest.lastIndexOf(', ', max), rest.lastIndexOf('، ', max), rest.lastIndexOf(' ', max));
    if (cut < 40) cut = max;
    out.push(rest.slice(0, cut + 1).trim()); rest = rest.slice(cut + 1).trim();
  }
  if (rest) out.push(rest);
  return out;
}

async function fetchChunk(ac, text, lang, signal) {
  const key = lang + '|' + text;
  if (cache.has(key)) return cache.get(key);
  let err;
  for (let k = 0; k < 3; k++) {
    try {
      const h = { 'Content-Type': 'application/json' };
      if (SUPABASE_ANON_KEY) { h.Authorization = 'Bearer ' + SUPABASE_ANON_KEY; h.apikey = SUPABASE_ANON_KEY; }
      const r = await fetch(endpoint(), { method: 'POST', headers: h, body: JSON.stringify({ text, lang }), signal });
      if (!r.ok) throw new Error('server suara ' + r.status);
      const buf = await ac.decodeAudioData(await r.arrayBuffer());
      cache.set(key, buf); return buf;
    } catch (e) { if (signal?.aborted) throw e; err = e; await new Promise((res) => setTimeout(res, 600 * (k + 1))); }
  }
  throw err;
}

// satu unit naskah -> satu AudioBuffer
async function unitClip(ac, u, signal) {
  const lang = u.type === 'dalil' ? 'ar' : 'id';
  const text = u.type === 'dalil' ? u.arabic : u.text;
  const parts = await Promise.all(chunkText(text).map((p) => fetchChunk(ac, p, lang, signal)));
  if (parts.length === 1) return parts[0];
  const gap = Math.floor(ac.sampleRate * 0.12), sr = parts[0].sampleRate;
  const len = parts.reduce((a, b) => a + b.length, 0) + gap * (parts.length - 1);
  const out = ac.createBuffer(1, len, sr); const d = out.getChannelData(0); let pos = 0;
  parts.forEach((b) => { d.set(b.getChannelData(0), pos); pos += b.length + gap; });
  return out;
}

// units: hasil parseScript. Mengembalikan Map(index unit -> AudioBuffer)
export async function narrate(ac, units, { signal, onProgress } = {}) {
  const clips = new Map(); let done = 0, next = 0;
  const work = async () => {
    while (next < units.length) {
      const i = next++;
      try { clips.set(i, await unitClip(ac, units[i], signal)); }
      catch (e) { if (signal?.aborted) throw e; throw new Error(`Kalimat ${i + 1}: ${e.message || e}`); }
      onProgress?.(++done, units.length);
    }
  };
  await Promise.all([work(), work(), work()]);
  return clips;
}
