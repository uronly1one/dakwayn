// dakwayn — mesin: naskah -> linimasa -> gambar per frame
import { W, H, PAL, clamp, smooth, setLetterSpacing } from './draw.js';
import { SCENES, classicScene } from './scenes.js';
import { composeSpec, detectStory, drawComposed, sigOf, describe } from './composer.js';

const FADE = 0.7;
const KEYWORDS = /\b(Yusuf|Musa|Ibrahim|Nuh|Yunus|Isa|Daud|Sulaiman|Ayyub|Zakariya|Yakub|Ismail|Muhammad|Nabi|Rasulullah|Rasul|sujud|shalat|salat|sholat|dunia|ampun|Allah|Rabb|dahi|doa|ajal|kematian|taubat|akhirat|surga|neraka|iman|sabar|syukur|ikhlas|Al-Qur'an|Qur'an)\b/i;

export async function loadFonts() {
  const defs = [
    ['Outfit', '400', 'outfit-latin-400-normal.woff2'],
    ['Outfit', '600', 'outfit-latin-600-normal.woff2'],
    ['Cinzel', '600', 'cinzel-latin-600-normal.woff2'],
    ['Amiri', '400', 'amiri-arabic-400-normal.woff2'],
  ];
  await Promise.all(defs.map(async ([fam, wt, file]) => {
    try {
      const url = new URL('./' + file, import.meta.url).href;
      const f = new FontFace(fam, `url(${url}) format("woff2")`, { weight: wt });
      await f.load(); document.fonts.add(f);
    } catch (e) { console.warn('font gagal', file, e); }
  }));
}

// pecah naskah jadi unit (satu unit = satu kalimat di layar)
export function parseScript(text) {
  const units = [];
  String(text || '').split(/\r?\n/).forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    const m = line.match(/^arab\s*:\s*(.+)$/i);
    if (m) {
      const [ar, src] = m[1].split('|').map((v) => v.trim());
      units.push({ type: 'dalil', arabic: ar, source: src || '', text: ar });
      return;
    }
    // pecah baris panjang di akhir kalimat
    const parts = line.length > 90 ? line.split(/(?<=[.!?…])\s+/) : [line];
    parts.forEach((p) => p.trim() && units.push({ type: 'line', text: p.trim() }));
  });
  return units;
}

export function toSegments(text, autoKey) {
  const hasMarks = /\*[^*]+\*/.test(text);
  const segs = [];
  if (hasMarks) {
    text.split(/(\*[^*]+\*)/).forEach((p) => {
      if (!p) return;
      if (p.startsWith('*') && p.endsWith('*') && p.length > 2) segs.push({ t: p.slice(1, -1), b: true });
      else segs.push({ t: p, b: false });
    });
    return segs;
  }
  if (autoKey) {
    const m = text.match(KEYWORDS);
    if (m) {
      const i = m.index;
      return [{ t: text.slice(0, i), b: false }, { t: m[0], b: true }, { t: text.slice(i + m[0].length), b: false }].filter((s) => s.t);
    }
  }
  return [{ t: text, b: false }];
}

export function buildTimeline(o) {
  const speed = o.speed || 1;
  const units = parseScript(o.script);
  const items = [];
  let t = 0;
  const push = (it, dur) => { it.start = t; it.dur = dur; t += dur; items.push(it); };
  if (o.intro !== false && o.title) push({ kind: 'judul', scene: 'judul', title: o.title, author: o.author }, 4.6);
  let prevKey = null, prevCls = null, prevSpec = null, runLen = 0;
  const story = detectStory(o.script || '');
  const lim = o.theme === 'nabi' ? 3 : 2;
  units.forEach((u, i) => {
    if (u.type === 'dalil') {
      const words = u.arabic.split(/\s+/).length;
      push({ kind: 'dalil', scene: 'dalil', arabic: u.arabic, source: u.source, unit: i }, o.durs?.[i] ?? clamp(3.8 + words * 0.5, 5, 11) / speed);
      prevKey = 'dalil'; prevCls = null; runLen = 1;
      return;
    }
    const words = u.text.split(/\s+/).length;
    const ov = o.overrides?.[i];
    const ovo = ov && typeof ov === 'object' ? ov : {};
    let cls = null, spec = null;
    if (typeof ov === 'string' && SCENES[ov]) cls = ov;
    else if (ovo.env && ovo.env.startsWith('k:') && SCENES[ovo.env.slice(2)]) cls = ovo.env.slice(2);
    else {
      if (!ovo.env) cls = classicScene(u.text, i, prevCls, prevCls ? runLen : 0);
      if (!cls) {
        spec = composeSpec(u.text, i, units.length, prevSpec, story, o.theme || 'ibadah', ovo, prevKey && prevKey.startsWith('c|') ? runLen : 0);
        if (!spec.hit && prevCls && runLen < lim && !ovo.time && !ovo.fig) { cls = prevCls; spec = null; }
      }
    }
    const key = cls || sigOf(spec);
    push({ kind: 'line', scene: key, spec, desc: cls ? SCENES[cls].label : describe(spec), text: u.text, segs: toSegments(u.text, o.autoKey !== false), unit: i }, o.durs?.[i] ?? Math.max(2.4, 1.3 + words * 0.4) / speed);
    runLen = key === prevKey ? runLen + 1 : 1; prevKey = key; prevCls = cls; if (spec) prevSpec = spec;
  });
  if (o.outro !== false && o.title) push({ kind: 'penutup', scene: 'penutup', title: o.title, author: o.author }, 5);
  // runs: item berurutan dengan adegan sama = satu adegan menerus
  items.forEach((it, i) => {
    const p = items[i - 1];
    if (p && p.scene === it.scene) { it.runStart = p.runStart; it.prev = null; } else { it.runStart = it.start; it.prev = p ? { scene: p.scene, runStart: p.runStart, it: p } : null; }
  });
  items.forEach((it) => {
    let d = 0; items.forEach((x) => { if (x.runStart === it.runStart) d += x.dur; }); it.runDur = d;
  });
  return { items, total: t, units };
}

function findItem(tl, t) {
  const a = tl.items;
  for (let i = a.length - 1; i >= 0; i--) if (t >= a[i].start) return a[i];
  return a[0];
}

function drawScene(c, key, it, t) {
  const sc = it.spec ? { draw: (cc, ss) => drawComposed(cc, ss, it.spec) } : SCENES[key]; if (!sc) return;
  const st = Math.max(0, t - it.runStart);
  const s = { t: st, d: it.runDur, p: clamp(st / Math.max(1, it.runDur)) };
  const k = 1 + 0.05 * clamp(st / 14);
  c.save();
  c.translate(W / 2, 460); c.scale(k, k); c.translate(-W / 2, -460);
  sc.draw(c, s, it);
  c.restore();
}

// c harus sudah memakai transform skala ke kanvas virtual 720x1280
export function renderFrame(c, tl, t, cfg = {}) {
  t = clamp(t, 0, Math.max(0, tl.total - 0.001));
  const it = findItem(tl, t);
  const u = t - it.start;
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (it.prev && u < FADE) {
    drawScene(c, it.prev.scene, it.prev.it, t);
    c.globalAlpha = smooth(u / FADE);
    drawScene(c, it.scene, it, t);
    c.globalAlpha = 1;
  } else drawScene(c, it.scene, it, t);
  // pita gelap bawah
  const g = c.createLinearGradient(0, 820, 0, H);
  g.addColorStop(0, 'rgba(6,5,4,0)'); g.addColorStop(0.25, 'rgba(6,5,4,0.78)'); g.addColorStop(1, 'rgba(6,5,4,0.96)');
  c.fillStyle = g; c.fillRect(0, 820, W, H - 820);
  if (it.kind === 'line') {
    const a = Math.min(smooth(u / 0.35), smooth((it.dur - u) / 0.3));
    if (a > 0.01) drawSubtitle(c, it.segs, a, (1 - smooth(u / 0.35)) * 10);
  }
  if (cfg.handle && it.kind !== 'judul' && it.kind !== 'penutup') drawMark(c, cfg.handle, cfg.icon);
  if (t < 0.5 || t > tl.total - 0.5) {
    const edge = t < 0.5 ? 1 - t / 0.5 : (t - (tl.total - 0.5)) / 0.5;
    c.fillStyle = `rgba(0,0,0,${clamp(edge) * 0.9})`; c.fillRect(0, 0, W, H);
  }
}

function drawSubtitle(c, segs, alpha, dy) {
  const FS = 35, LH = 48, MAXW = 590;
  const fn = (b) => `${b ? 600 : 400} ${FS}px Outfit, system-ui, sans-serif`;
  const words = [];
  let gap = true;
  segs.forEach((s) => s.t.split(/(\s+)/).forEach((w) => {
    if (!w) return;
    if (/^\s+$/.test(w)) { gap = true; return; }
    words.push({ w, b: s.b, glue: !gap && words.length > 0 }); gap = false;
  }));
  c.save();
  c.textBaseline = 'middle'; c.textAlign = 'left'; setLetterSpacing(c, 0);
  const wid = (x) => { c.font = fn(x.b); return c.measureText(x.w).width; };
  c.font = fn(false); const sp = c.measureText(' ').width;
  words.forEach((x) => { x.width = wid(x); });
  const layout = (limit) => {
    const lines = []; let cur = [], cw = 0;
    words.forEach((x) => {
      const add = cur.length ? (x.glue ? 0 : sp) + x.width : x.width;
      if (cw + add > limit && cur.length && !x.glue) { lines.push({ ws: cur, w: cw }); cur = [x]; cw = x.width; } else { cur.push(x); cw += add; }
    });
    if (cur.length) lines.push({ ws: cur, w: cw });
    return lines;
  };
  let lines = layout(MAXW);
  const n = lines.length;
  for (let lim = MAXW - 20; lim > 180; lim -= 20) { const l = layout(lim); if (l.length === n) lines = l; else break; }
  const y0 = 925 + dy - ((lines.length - 1) * LH) / 2;
  c.globalAlpha = alpha;
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 8;
  lines.forEach((ln, i) => {
    let x = (W - ln.w) / 2;
    ln.ws.forEach((wd, j) => {
      if (j > 0 && !wd.glue) x += sp;
      c.font = fn(wd.b); c.fillStyle = wd.b ? PAL.gold : '#f7f1e4';
      c.fillText(wd.w, x, y0 + i * LH); x += wd.width;
    });
  });
  c.restore();
}

function drawMark(c, handle, icon) {
  c.save();
  c.font = '600 21px Outfit, system-ui, sans-serif';
  c.textBaseline = 'middle'; setLetterSpacing(c, 0.4);
  const txt = handle.replace(/^@?/, '@');
  const tw = c.measureText(txt).width;
  const iw = icon === 'none' ? 0 : 30;
  const x0 = (W - tw - iw) / 2, y = 1068;
  c.fillStyle = 'rgba(243,234,216,0.72)'; c.strokeStyle = 'rgba(243,234,216,0.72)'; c.lineWidth = 2; c.lineCap = 'round';
  if (icon === 'tiktok') {
    c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x0 + 14, y - 11); c.lineTo(x0 + 14, y + 4); c.stroke();
    c.beginPath(); c.arc(x0 + 9, y + 5, 5, 0, 6.283); c.stroke();
    c.beginPath(); c.moveTo(x0 + 14, y - 11); c.quadraticCurveTo(x0 + 15, y - 4, x0 + 21, y - 4); c.stroke();
  } else if (icon !== 'none') {
    c.beginPath(); c.roundRect(x0, y - 11, 22, 22, 6); c.stroke();
    c.beginPath(); c.arc(x0 + 11, y, 5, 0, 6.283); c.stroke();
    c.beginPath(); c.arc(x0 + 17, y - 6, 1.4, 0, 6.283); c.fill();
  }
  c.fillText(txt, x0 + iw, y + 1);
  c.restore();
}
