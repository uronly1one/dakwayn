// dakwayn — suara: musik latar, efek & suasana disintesis dari kode, lalu dicampur dengan narasi.
// Semua disusun di OfflineAudioContext (cepat), lalu diputar bersamaan dengan perekaman video.
import { mulberry32 } from './draw.js';

export const SR = 32000;
export const MOOD_LABEL = { dakwah: 'Dakwah', motivasi: 'Motivasi', renungan: 'Renungan' };
const mf = (root, semi) => root * Math.pow(2, semi / 12);

// ---------- bahan mentah: buffer prosedural ----------
function pink(rnd, n) {
  let b0 = 0, b1 = 0, b2 = 0; const o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const w = rnd() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; o[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22; }
  return o;
}
function mkBuf(ctx, secs, fill) {
  const sr = ctx.sampleRate, n = Math.floor(sr * secs), b = ctx.createBuffer(1, n, sr);
  fill(b.getChannelData(0), sr, n); return b;
}
const swell = (i, sr, n, k, ph) => 0.5 + 0.5 * Math.sin((2 * Math.PI * k * i) / n + ph);

// jenis suasana: [pembuat buffer, rantai filter, volume]
const BEDS = {
  rain: { g: 0.17, f: [['highpass', 450, 0.7], ['lowpass', 7000, 0.7]], mk: (r) => (d, sr, n) => d.set(pink(r, n)) },
  wind: { g: 0.13, f: [['bandpass', 420, 0.6]], mk: (r) => (d, sr, n) => { const p = pink(r, n); for (let i = 0; i < n; i++) d[i] = p[i] * (0.25 + 0.9 * swell(i, sr, n, 2, 0.5)); } },
  waves: { g: 0.2, f: [['lowpass', 1400, 0.7]], mk: (r) => (d, sr, n) => { const p = pink(r, n); for (let i = 0; i < n; i++) d[i] = p[i] * (0.12 + 1.2 * Math.pow(swell(i, sr, n, 2, 0), 2)); } },
  crowd: { g: 0.12, f: [['bandpass', 650, 0.5]], mk: (r) => (d, sr, n) => { const p = pink(r, n); for (let i = 0; i < n; i++) d[i] = p[i] * (0.5 + 0.6 * swell(i, sr, n, 5, 1)); } },
  fire: { g: 0.26, f: [['highpass', 120, 0.7]], mk: (r) => (d, sr, n) => {
    const p = pink(r, n); for (let i = 0; i < n; i++) d[i] = p[i] * 0.18;
    for (let k = 0; k < 8 * (n / sr); k++) { const s = Math.floor(r() * (n - 2000)), len = 120 + Math.floor(r() * 600), a = 0.25 + r() * 0.75; for (let j = 0; j < len; j++) d[s + j] += (r() * 2 - 1) * a * Math.pow(1 - j / len, 3); }
  } },
  birds: { g: 0.2, f: [], mk: (r) => (d, sr, n) => {
    for (let e = 0; e < 7; e++) {
      let t0 = Math.floor((e / 7 + r() * 0.08) * n), f0 = 2400 + r() * 1700; const cnt = 2 + Math.floor(r() * 3), sw = 500 + r() * 900;
      for (let c = 0; c < cnt; c++) { const len = Math.floor(sr * 0.075); let ph = 0; for (let j = 0; j < len && t0 + j < n; j++) { const u = j / len; ph += (2 * Math.PI * (f0 + sw * u)) / sr; d[t0 + j] += Math.sin(ph) * Math.sin(Math.PI * u) * 0.5; } t0 += Math.floor(sr * 0.11); }
    }
  } },
  crickets: { g: 0.09, f: [['highpass', 2500, 0.7]], mk: () => (d, sr, n) => {
    let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, grp = (t % 0.34) / 0.34, on = grp < 0.62 ? Math.max(0, Math.sin((2 * Math.PI * 24 * t))) : 0; ph += (2 * Math.PI * 4500) / sr; d[i] = Math.sin(ph) * on * 0.5; }
  } },
  tick: { g: 0.16, f: [], mk: () => (d, sr, n) => {
    for (let k = 0; k < Math.floor(n / sr); k++) { const s = Math.floor(k * sr), f = k % 2 ? 1500 : 2100, len = Math.floor(sr * 0.03); for (let j = 0; j < len; j++) d[s + j] += Math.sin((2 * Math.PI * f * j) / sr) * Math.pow(1 - j / len, 4) * 0.8; }
  } },
  drip: { g: 0.22, f: [], mk: (r) => (d, sr, n) => {
    [0.9, 3.4, 5.8].forEach((t) => { const s = Math.floor((t + r() * 0.8) * sr), len = Math.floor(sr * 0.25); let ph = 0; for (let j = 0; j < len && s + j < n; j++) { ph += (2 * Math.PI * (1100 + 500 * (j / len))) / sr; d[s + j] += Math.sin(ph) * Math.pow(1 - j / len, 3) * 0.6; } });
  } },
};

// suasana per adegan
const ENV_BED = {
  gurun: 'wind', tanahkering: 'wind', gunung: 'wind', bukit: 'wind', padang: 'wind', makam: 'wind', medan: 'wind',
  laut: 'waves', pantai: 'waves', sungai: 'waves',
  hutan: 'birds', oasis: 'birds', taman: 'birds', sawah: 'birds',
  kota: 'crowd', pasar: 'crowd', kotamodern: 'crowd', pesantren: 'crowd',
  tenda: 'fire', gua: 'drip',
};
const OUTDOOR_NIGHT = new Set(['gurun', 'tanahkering', 'gunung', 'bukit', 'padang', 'hutan', 'oasis', 'taman', 'sawah', 'tenda', 'sungai', 'medan']);
const CLASSIC_BED = {
  hujan: ['rain'], api: ['fire'], jam: ['tick'], jamPasir: ['tick'], kota: ['crowd'], kotaMalam: ['crowd'], laut: ['waves'], kapal: ['waves', 'wind'], paus: ['waves'],
  gurun: ['wind'], gunung: ['wind'], jalan: ['wind'], penjara: ['drip'], sumur: ['drip', 'wind'], gua: ['drip'], sujudMalam: ['crickets'], kabah: ['crowd'], kotaKuno: ['crowd', 'wind'],
};
export function bedsOf(it) {
  const s = new Set();
  if (it.kind !== 'line') return s;
  if (it.spec) {
    const { env, time, ex = [] } = it.spec;
    if (time === 'badai' || ex.includes('rain') || ex.includes('flood')) { s.add('rain'); s.add('wind'); }
    else if (ENV_BED[env]) s.add(ENV_BED[env]);
    if (env === 'laut' && !s.has('waves')) s.add('waves');
    if (!s.size && ['malam'].includes(time) && OUTDOOR_NIGHT.has(env)) s.add('crickets');
    if (s.has('birds') && ['malam', 'badai'].includes(time)) { s.delete('birds'); s.add('crickets'); }
    if (s.has('wind') === false && time === 'malam' && OUTDOOR_NIGHT.has(env) && !s.has('rain')) s.add('crickets');
    if (ex.includes('birds')) s.add('birds');
  } else (CLASSIC_BED[it.scene] || []).forEach((b) => s.add(b));
  return s;
}

// ---------- alat bantu node ----------
function reverbIR(ctx, rnd, secs = 2.6) {
  const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  return b;
}
function envG(ctx, t, a, d, peak) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g;
}
function tone(ctx, out, type, f, t, a, d, peak, f2) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  const g = envG(ctx, t, a, d, peak); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + 0.1);
}
function noiseHit(ctx, out, buf, t, dur, filt, fFrom, fTo, peak, a, d) {
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = filt; f.Q.value = 1.1; f.frequency.setValueAtTime(fFrom, t); f.frequency.exponentialRampToValueAtTime(fTo, t + dur);
  const g = envG(ctx, t, a, d, peak); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 2); s.stop(t + dur + 0.2);
}
function bell(ctx, out, rv, f, t, amp, dec) {
  const g = ctx.createGain(); g.gain.value = 1; g.connect(out); if (rv) g.connect(rv);
  tone(ctx, g, 'sine', f, t, 0.006, dec, amp); tone(ctx, g, 'sine', f * 2.76, t, 0.004, dec * 0.45, amp * 0.28); tone(ctx, g, 'sine', f * 5.4, t, 0.003, dec * 0.2, amp * 0.1);
}

// ---------- musik ----------
const MUSIC = {
  dakwah: { root: 146.83, bpm: 60, scale: [0, 1, 4, 5, 7, 8, 10, 12, 13, 16], chords: [[0, 4, 7, 12], [1, 5, 8, 13], [0, 4, 7, 12], [-2, 2, 5, 10]], cut: 1000, pad: 0.05, arp: 0.075, pr: 0.8, pe: 0.5 },
  renungan: { root: 130.81, bpm: 48, scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15], chords: [[0, 3, 7, 12], [-4, 0, 3, 8], [3, 7, 10, 15], [-2, 2, 5, 10]], cut: 800, pad: 0.06, arp: 0.09, pr: 0.55, pe: 2.5 },
  motivasi: { root: 164.81, bpm: 92, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19], chords: [[0, 4, 7, 12], [-5, -1, 2, 7], [-3, 0, 4, 9], [-7, -3, 0, 5]], cut: 1800, pad: 0.042, arp: 0.06, pr: 0.8, pe: 0.5 },
};
function buildMusic(ctx, out, rv, total, mood, rnd, noiseBuf) {
  const M = MUSIC[mood] || MUSIC.dakwah, beat = 60 / M.bpm, bar = beat * 4, drums = mood === 'motivasi';
  const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = M.cut; flt.Q.value = 0.5; flt.connect(out); flt.connect(rv);
  if (mood !== 'motivasi') { tone(ctx, out, 'sine', M.root / 2, 0, 2.5, total, 0.05); }   // dengung dasar
  let idx = 4;
  for (let b = 0, t = 0; t < total + bar; b++, t += bar) {
    const ch = M.chords[b % 4];
    ch.forEach((n, ci) => {
      [-6, 6].forEach((dt) => {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mf(M.root, n); o.detune.value = dt;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(M.pad * (ci === 0 ? 1.3 : 0.8), t + bar * 0.28); g.gain.setValueAtTime(M.pad * (ci === 0 ? 1.3 : 0.8), t + bar * 0.78); g.gain.linearRampToValueAtTime(0.0001, t + bar + 0.9);
        o.connect(g).connect(flt); o.start(t); o.stop(t + bar + 1);
      });
    });
    tone(ctx, out, 'sine', mf(M.root, ch[0] - 12), t, 0.08, bar * 0.9, mood === 'motivasi' ? 0.16 : 0.08);
    const steps = mood === 'motivasi' ? 8 : mood === 'dakwah' ? 8 : 2, sd = bar / steps;
    for (let k = 0; k < steps; k++) {
      const tt = t + k * sd; if (tt > total || rnd() > M.pr) continue;
      const chordTone = rnd() < 0.6; let semi;
      if (chordTone) semi = ch[Math.floor(rnd() * ch.length)] + 12; else { idx = Math.max(0, Math.min(M.scale.length - 1, idx + Math.floor(rnd() * 3) - 1)); semi = M.scale[idx] + 12; }
      if (mood === 'renungan') bell(ctx, out, rv, mf(M.root, semi), tt, M.arp * 0.55, 3.2);
      else {
        const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mf(M.root, semi);
        const g = envG(ctx, tt, 0.01, mood === 'motivasi' ? 0.45 : 0.9, M.arp); const sendG = ctx.createGain(); sendG.gain.value = M.pe;
        o.connect(g); g.connect(out); g.connect(sendG).connect(rv); o.start(tt); o.stop(tt + 1.2);
      }
    }
    if (drums && t > 5) {
      for (let k = 0; k < 4; k++) {
        const tt = t + k * beat; if (tt > total) break;
        tone(ctx, out, 'sine', 120, tt, 0.003, 0.22, 0.34, 45);
        noiseHit(ctx, out, noiseBuf, tt + beat / 2, 0.06, 'highpass', 7000, 9000, 0.05, 0.004, 0.05);
      }
    }
  }
}

// ---------- efek ----------
function sfxTransition(ctx, out, rv, mood, t, nb) {
  if (mood === 'motivasi') {
    noiseHit(ctx, out, nb, Math.max(0, t - 1), 1, 'highpass', 400, 6000, 0.22, 0.95, 0.05);
    tone(ctx, out, 'sine', 120, t, 0.004, 0.55, 0.62, 42);
    noiseHit(ctx, out, nb, t, 0.4, 'lowpass', 2400, 300, 0.3, 0.004, 0.32);
  } else if (mood === 'renungan') {
    bell(ctx, out, rv, 392, t + 0.05, 0.11, 3.4);
  } else {
    noiseHit(ctx, out, nb, Math.max(0, t - 0.35), 1.1, 'bandpass', 260, 3200, 0.2, 0.5, 0.6);
  }
}
function sfxBoom(ctx, out, rv, t, nb, soft) {
  tone(ctx, out, 'sine', 72, t, 0.01, 1.6, soft ? 0.5 : 0.85, 36);
  noiseHit(ctx, out, nb, t, 0.6, 'lowpass', 500, 120, soft ? 0.14 : 0.3, 0.01, 0.5);
  bell(ctx, out, rv, 880, t + 0.05, 0.07, 2.8);
}
function sfxThunder(ctx, out, nb, t) {
  noiseHit(ctx, out, nb, t, 3.4, 'lowpass', 260, 70, 0.95, 0.12, 3.0);
  noiseHit(ctx, out, nb, t + 0.55, 3, 'lowpass', 180, 60, 0.6, 0.2, 2.6);
}

// ---------- rakit seluruhnya ----------
// o: {mood, musicOn, musicVol 0-1, sfxOn, music: AudioBuffer|null, narr: {clips:Map(unit->AudioBuffer), rate} | {single, at} | null}
export async function buildAudio(tl, o) {
  const total = tl.total + 0.6;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
  const rnd = mulberry32(7 + Math.round(tl.total));
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.ratio.value = 3.2; master.knee.value = 12; master.attack.value = 0.008; master.release.value = 0.25;
  const outG = ctx.createGain(); outG.gain.value = 0.92; master.connect(outG).connect(ctx.destination);
  const rv = ctx.createConvolver(); rv.buffer = reverbIR(ctx, rnd); const rvG = ctx.createGain(); rvG.gain.value = 0.35; rv.connect(rvG).connect(master);
  const musBus = ctx.createGain(), sfxBus = ctx.createGain(), narBus = ctx.createGain();
  const duck = ctx.createGain(), duck2 = ctx.createGain();
  musBus.connect(duck).connect(master); sfxBus.connect(duck2).connect(master); narBus.connect(master);
  musBus.gain.value = Math.max(0, Math.min(1, o.musicVol ?? 0.5));
  sfxBus.gain.value = 1;
  const nb = mkBuf(ctx, 3, (d, sr, n) => d.set(pink(rnd, n)));

  // narasi (dan rentang untuk menurunkan musik)
  const ranges = [];
  const place = (buf, at, rate, male) => {
    const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
    let node = s;
    if (male) { const lo = ctx.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 180; lo.gain.value = 4; node.connect(lo); node = lo; }
    const g = ctx.createGain(); g.gain.value = 1.15; node.connect(g).connect(narBus); const gv = ctx.createGain(); gv.gain.value = 0.12; g.connect(gv).connect(rv);
    s.start(at); ranges.push([at, at + buf.duration / rate]);
  };
  if (o.narr?.clips) tl.items.forEach((it) => { const b = it.unit !== undefined && o.narr.clips.get(it.unit); if (b) place(b, it.start + 0.35, o.narr.rate || 1, (o.narr.rate || 1) < 1); });
  else if (o.narr?.single) place(o.narr.single, o.narr.at, 1, false);

  // musik
  if (o.musicOn && o.music) {
    const s = ctx.createBufferSource(); s.buffer = o.music; s.loop = true; const g = ctx.createGain();
    g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, 2); g.gain.setValueAtTime(1, Math.max(2, total - 3)); g.gain.linearRampToValueAtTime(0, total); s.connect(g).connect(musBus); s.start(0);
  } else if (o.musicOn) {
    const m = ctx.createGain(); m.gain.setValueAtTime(0.0001, 0); m.gain.linearRampToValueAtTime(1, 2.5); m.gain.setValueAtTime(1, Math.max(2.5, total - 3.5)); m.gain.linearRampToValueAtTime(0.0001, total);
    m.connect(musBus); const mr = ctx.createGain(); mr.gain.value = 1; buildMusic(ctx, m, rv, total, o.mood, rnd, nb);
  } else musBus.gain.value = 0;

  // efek & suasana
  if (o.sfxOn) {
    const mood = o.mood;
    // suasana: gabungkan item berurutan yang memakai suasana sama
    const open = {};
    const close = (name, endT) => {
      const r = open[name]; if (!r) return; delete open[name];
      const B = BEDS[name], buf = mkBuf(ctx, 8, B.mk(mulberry32(name.length * 131 + 5)));
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; let node = s;
      B.f.forEach(([type, fr, q]) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = fr; f.Q.value = q; node.connect(f); node = f; });
      const g = ctx.createGain(); const a = Math.max(0, r - 0.5), z = Math.min(total, endT + 0.7);
      g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(B.g, r + 0.6); g.gain.setValueAtTime(B.g, Math.max(r + 0.6, endT - 0.2)); g.gain.linearRampToValueAtTime(0, z);
      node.connect(g).connect(sfxBus); s.start(a, rnd() * 4); s.stop(z + 0.1);
    };
    tl.items.forEach((it) => {
      const beds = bedsOf(it);
      Object.keys(open).forEach((n) => { if (!beds.has(n)) close(n, it.start); });
      beds.forEach((n) => { if (!open[n]) open[n] = it.start; });
    });
    Object.keys(open).forEach((n) => close(n, tl.total));
    // kejadian
    let lastThunder = -9;
    tl.items.forEach((it, i) => {
      if (it.kind === 'judul') sfxBoom(ctx, sfxBus, rv, it.start + 0.3, nb, mood === 'renungan');
      else if (it.kind === 'penutup') bell(ctx, sfxBus, rv, 523, it.start + 0.3, 0.14, 4.5);
      else if (it.kind === 'dalil') { bell(ctx, sfxBus, rv, 659, it.start + 0.2, 0.12, 3.2); bell(ctx, sfxBus, rv, 988, it.start + 0.42, 0.08, 3); }
      else if (i > 0 && it.prev) sfxTransition(ctx, sfxBus, rv, mood, it.start + 0.1, nb);
      if (it.kind === 'line' && it.spec) {
        if (it.spec.time === 'badai' && rnd() < 0.55 && it.start - lastThunder > 6) { lastThunder = it.start + 0.8; sfxThunder(ctx, sfxBus, nb, it.start + 0.8 + rnd() * Math.max(0.2, it.dur * 0.4)); }
        if (it.prev && it.spec.ex?.includes('beam')) bell(ctx, sfxBus, rv, 1318, it.start + 0.6, 0.07, 3.5);
      }
    });
  }

  // turunkan musik/efek saat narasi berbicara
  [[duck, 0.36], [duck2, 0.7]].forEach(([g, low]) => {
    g.gain.setValueAtTime(1, 0);
    ranges.forEach(([a, b]) => { g.gain.setTargetAtTime(low, Math.max(0, a - 0.15), 0.12); g.gain.setTargetAtTime(1, b + 0.2, 0.35); });
  });
  const buffer = await ctx.startRendering();
  return { buffer, ranges };
}

// ---------- dekode file unggahan ----------
export async function decodeFile(file, ac) { return ac.decodeAudioData(await file.arrayBuffer()); }
