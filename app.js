// dakwayn — UI & alur aplikasi
import { APP_VERSION } from './config.js';
import { loadFonts, buildTimeline, renderFrame, parseScript } from './engine.js';
import { SCENES, THEMES } from './scenes.js';
import { ENV_LIST, ENV_LABEL, TIME_LIST, TIME_LABEL, FIG_LIST, FIG_LABEL } from './composer.js';
import { recordVideo, pickMime } from './recorder.js';
import { buildAudio, decodeFile } from './audio.js';
import { narrate, ttsReady, VOICES } from './tts.js';

const $ = (id) => document.getElementById(id);
const KEY = 'dakwayn.project';
const SAMPLE = `Kita sering menunda shalat dengan alasan sibuk.
Padahal waktu terus berjalan, tanpa menunggu kita siap.
arab: إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ | HR. Bukhari no. 1
Sesungguhnya amal itu tergantung pada niatnya.
Maka luruskan *niat*, lalu tegakkan *shalat* tepat waktu.
Karena tak ada yang tahu kapan sujud terakhir kita.
Mulailah hari ini, selagi masih diberi waktu.`;

const st = { theme: 'ibadah', overrides: {}, tl: null, t: 1.2, playing: false, last: 0, busy: false, abort: null };
const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {} },
};

const cv = $('cv'), cx = cv.getContext('2d');
const fields = ['title', 'author', 'handle', 'script', 'speed', 'res', 'icon', 'mood', 'musVol', 'voice'];
const files = { narr: null, music: null };
let testCtx = null, testSrc = null;
const THEME_KEY = 'theme';

function cfg() {
  return {
    title: $('title').value.trim(), author: $('author').value.trim(), handle: $('handle').value.trim(),
    script: $('script').value, speed: parseFloat($('speed').value) || 1, icon: $('icon').value,
    autoKey: $('autoKey').checked, cards: $('cards').checked, res: parseInt($('res').value, 10),
    mood: $('mood').value, musicOn: $('musicOn').checked, musVol: parseInt($('musVol').value, 10) / 100, sfxOn: $('sfxOn').checked, voice: $('voice').value,
  };
}

function save() { const c = cfg(); store.set({ ...c, musicOn: $('musicOn').checked, sfxOn: $('sfxOn').checked, overrides: st.overrides, theme: st.theme }); }

function load() {
  const d = store.get();
  fields.forEach((f) => { if (d[f] !== undefined) $(f).value = d[f]; });
  if (d.autoKey !== undefined) $('autoKey').checked = d.autoKey;
  if (d.cards !== undefined) $('cards').checked = d.cards;
  if (d.musicOn !== undefined) $('musicOn').checked = d.musicOn;
  if (d.sfxOn !== undefined) $('sfxOn').checked = d.sfxOn;
  if ($('voice').value === 'up') $('voice').value = 'none';
  st.overrides = d.overrides || {};
  if (d.theme && THEMES[d.theme]?.ready) st.theme = d.theme;
  if (!$('script').value && d.script === undefined) { $('script').value = SAMPLE; $('title').value = 'Waktu yang Tersisa'; }
  $('speedOut').textContent = (parseFloat($('speed').value) || 1).toFixed(1) + 'x';
}

function rebuild() {
  const c = cfg();
  st.tl = buildTimeline({
    script: c.script, title: c.title, author: c.author, speed: c.speed, autoKey: c.autoKey,
    intro: c.cards, outro: c.cards, overrides: st.overrides, theme: st.theme,
  });
  $('dur').textContent = st.tl.items.length ? `Durasi video: ${fmt(st.tl.total)} (${st.tl.units.length} kalimat)` : 'Tulis naskah dulu untuk melihat pratinjau.';
  renderSceneList();
  drawPreview();
  window.dakwayn = { tl: st.tl, draw: (t) => { const ctx = cx; ctx.setTransform(cv.width / 720, 0, 0, cv.width / 720, 0, 0); renderFrame(ctx, st.tl, t, mark()); } };
}

const mark = () => ({ handle: $('handle').value.trim(), icon: $('icon').value });
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function renderThemes() {
  const box = $('themes'); box.innerHTML = '';
  Object.entries(THEMES).forEach(([k, t]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'model ' + (t.ready ? (k === st.theme ? 'on' : '') : 'off');
    b.disabled = !t.ready; b.innerHTML = `<b>${t.label}</b><small>${t.desc}</small>`;
    b.onclick = () => { st.theme = k; save(); renderThemes(); rebuild(); };
    box.append(b);
  });
}

function mkSel(label, opts, cur, on) {
  const w = document.createElement('label'); w.className = 'mini'; w.append(label);
  const sel = document.createElement('select');
  const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Otomatis'; sel.append(o0);
  opts.forEach((g) => {
    const par = g.group ? Object.assign(document.createElement('optgroup'), { label: g.group }) : sel;
    g.items.forEach(([v, l]) => { const o = document.createElement('option'); o.value = v; o.textContent = l; par.append(o); });
    if (g.group) sel.append(par);
  });
  sel.value = cur || ''; sel.onchange = () => on(sel.value); w.append(sel); return w;
}

function setOv(i, key, val) {
  const cur = typeof st.overrides[i] === 'object' ? { ...st.overrides[i] } : {};
  if (val) cur[key] = val; else delete cur[key];
  if (Object.keys(cur).length) st.overrides[i] = cur; else delete st.overrides[i];
  save(); rebuild(); seekToUnit(i);
}

function renderSceneList() {
  const box = $('scenes'); box.innerHTML = '';
  const units = st.tl.units;
  if (!units.length) { box.innerHTML = '<div class="empty">Belum ada kalimat.</div>'; return; }
  const items = st.tl.items.filter((i) => i.unit !== undefined);
  const classic = Object.entries(SCENES).filter(([, v]) => !['kartu'].includes(v.group)).map(([k, v]) => ['k:' + k, v.label]);
  units.forEach((u, i) => {
    const row = document.createElement('div'); row.className = 'srow' + (u.type === 'dalil' ? ' dalil' : '');
    const n = document.createElement('span'); n.className = 'n'; n.textContent = i + 1;
    const tx = document.createElement('div'); tx.className = 'tx';
    tx.textContent = u.type === 'dalil' ? 'Dalil: ' + (u.source || 'tulisan Arab') : u.text.replace(/\*/g, '');
    row.append(n, tx);
    if (u.type !== 'dalil') {
      const it = items.find((x) => x.unit === i);
      const d = document.createElement('div'); d.className = 'desc'; d.textContent = it?.desc || ''; row.append(d);
      const ov = typeof st.overrides[i] === 'object' ? st.overrides[i] : (st.overrides[i] ? { env: 'k:' + st.overrides[i] } : {});
      const ctl = document.createElement('div'); ctl.className = 'ctl';
      ctl.append(
        mkSel('Latar', [{ group: 'Latar rakitan', items: ENV_LIST.map((k) => [k, ENV_LABEL[k]]) }, { group: 'Adegan khusus', items: classic }], ov.env, (v) => setOv(i, 'env', v)),
        mkSel('Waktu', [{ items: TIME_LIST.map((k) => [k, TIME_LABEL[k]]) }], ov.time, (v) => setOv(i, 'time', v)),
        mkSel('Tokoh', [{ items: FIG_LIST.map((k) => [k, FIG_LABEL[k]]) }], ov.fig, (v) => setOv(i, 'fig', v)),
      );
      row.append(ctl);
    }
    box.append(row);
  });
}

function seekToUnit(i) {
  const it = st.tl.items.find((x) => x.unit === i); if (!it) return;
  st.t = it.start + Math.min(1.6, it.dur * 0.6); drawPreview(); syncSeek();
}

function drawPreview() {
  const ctx = cx, k = cv.width / 720;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  if (!st.tl.items.length) { ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 0, 720, 1280); return; }
  renderFrame(ctx, st.tl, st.t, mark());
  $('time').textContent = fmt(st.t);
}

function syncSeek() { $('seek').value = st.tl.total ? Math.round((st.t / st.tl.total) * 1000) : 0; $('time').textContent = fmt(st.t); }

function loop(now) {
  if (!st.playing) return;
  st.t += (now - st.last) / 1000; st.last = now;
  if (st.t >= st.tl.total) { st.t = 1.2; setPlay(false); }
  drawPreview(); syncSeek();
  requestAnimationFrame(loop);
}
function setPlay(on) {
  st.playing = on && st.tl.items.length > 0;
  $('play').innerHTML = st.playing ? '&#10074;&#10074;' : '&#9654;';
  if (st.playing) { st.last = performance.now(); requestAnimationFrame(loop); }
}

// ----- suara -----
function voiceHint() {
  const v = $('voice').value;
  $('narrBox').hidden = v !== 'up';
  $('musVolOut').textContent = $('musVol').value + '%';
  $('voiceHint').textContent = (v === 'f' || v === 'm')
    ? (ttsReady() ? 'Narasi dibuat lewat server suara saat render (perlu internet). Suara pria dibuat lebih rendah dan sedikit lebih lambat.' : 'Server suara belum diisi di config.js, jadi narasi belum bisa dibuat. Ikuti SETUP-SUARA.md, atau pakai "Unggah rekaman sendiri".')
    : v === 'up' ? 'Durasi tiap kalimat menyesuaikan panjang rekamanmu, dibagi menurut jumlah kata.' : 'Tanpa narasi: video hanya berisi musik dan efek.';
}
async function pickFile(kind, inp) {
  const f = inp.files[0]; files[kind] = null; if (!f) return;
  try { const ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 32000); files[kind] = await decodeFile(f, ac); }
  catch (_) { alert('File audio tidak bisa dibaca. Coba format mp3, m4a, atau wav.'); inp.value = ''; }
}
function mixOpts(c) { return { mood: c.mood, musicOn: c.musicOn, musicVol: c.musVol, sfxOn: c.sfxOn, music: files.music }; }
async function testAudio() {
  if (testSrc) { try { testSrc.stop(); } catch (_) {} testSrc = null; $('testAudio').textContent = 'Dengarkan musik & efek'; return; }
  if (!st.tl.items.length) { alert('Tulis naskah dulu.'); return; }
  const btn = $('testAudio'); btn.textContent = 'Menyusun suara...'; btn.disabled = true;
  try {
    testCtx = testCtx || new (window.AudioContext || window.webkitAudioContext)(); await testCtx.resume();
    const { buffer } = await buildAudio(st.tl, mixOpts(cfg()));
    testSrc = testCtx.createBufferSource(); testSrc.buffer = buffer; testSrc.connect(testCtx.destination);
    testSrc.onended = () => { testSrc = null; btn.textContent = 'Dengarkan musik & efek'; };
    testSrc.start(); btn.textContent = 'Berhenti';
  } catch (e) { alert('Gagal menyusun suara: ' + (e.message || e)); btn.textContent = 'Dengarkan musik & efek'; }
  btn.disabled = false;
}

// ----- render -----
async function doRender() {
  if (st.busy) return;
  if (!st.tl.items.length) { alert('Tulis naskah dulu.'); return; }
  if (pickMime() === null) { alert('Browser ini tidak mendukung perekam video. Pakai Chrome terbaru.'); return; }
  setPlay(false);
  st.busy = true; st.abort = new AbortController();
  $('render').hidden = true; $('cancel').hidden = false; $('prog').hidden = false; $('resultCard').hidden = true;
  const c = cfg(), W = c.res, Hh = Math.round((c.res * 16) / 9);
  const AC = window.AudioContext || window.webkitAudioContext, ac = AC ? new AC() : null;
  try {
    let tl = st.tl, narr = null;
    const say = (m) => { $('progTxt').textContent = m; };
    if (testSrc) { try { testSrc.stop(); } catch (_) {} testSrc = null; }
    if (ac) await ac.resume().catch(() => {});
    const base = { script: c.script, title: c.title, author: c.author, speed: c.speed, autoKey: c.autoKey, intro: c.cards, outro: c.cards, overrides: st.overrides, theme: st.theme };
    if ((c.voice === 'f' || c.voice === 'm') && ac) {
      if (!ttsReady()) { if (!confirm('Server suara belum diisi, narasi tidak bisa dibuat. Lanjut render tanpa narasi?')) throw new Error('dibatalkan'); }
      else {
        const clips = await narrate(ac, tl.units, { signal: st.abort.signal, onProgress: (d, n) => say(`Menyiapkan narasi ${d}/${n} kalimat...`) });
        const rate = VOICES[c.voice].rate, durs = {};
        clips.forEach((b, i) => { const d = b.duration / rate; durs[i] = tl.units[i].type === 'dalil' ? Math.max(4.5, d + 1.4) : Math.max(2.2, d + 0.8); });
        tl = buildTimeline({ ...base, durs }); narr = { clips, rate };
      }
    } else if (c.voice === 'up') {
      if (!files.narr) { if (!confirm('Belum ada rekaman narasi yang dipilih. Lanjut render tanpa narasi?')) throw new Error('dibatalkan'); }
      else {
        const wts = tl.units.map((u) => (u.type === 'dalil' ? u.arabic.split(/\s+/).length * 1.2 + 2 : u.text.split(/\s+/).length + 1.5)), sum = wts.reduce((a, b) => a + b, 0), durs = {};
        wts.forEach((w, i) => { durs[i] = Math.max(1.6, (w / sum) * (files.narr.duration + 0.8)); });
        tl = buildTimeline({ ...base, durs });
        narr = { single: files.narr, at: (tl.items.find((x) => x.unit !== undefined)?.start || 0) + 0.3 };
      }
    }
    let audio = null;
    if (ac && (c.musicOn || c.sfxOn || narr)) { say('Menyusun musik & efek...'); await new Promise((r) => setTimeout(r, 30)); audio = await buildAudio(tl, { ...mixOpts(c), narr }); }
    const dest = ac && audio ? ac.createMediaStreamDestination() : null;
    const out = await recordVideo({
      tl, width: W, height: Hh, fps: 30, signal: st.abort.signal, audioStream: dest?.stream,
      onStart: () => { if (!dest) return; const s = ac.createBufferSource(); s.buffer = audio.buffer; s.connect(dest); s.start(); },
      renderAt: (ctx, t) => renderFrame(ctx, tl, t, mark()),
      onProgress: (p, t) => { $('progBar').style.width = p * 100 + '%'; $('progTxt').textContent = `Merender ${Math.round(p * 100)}% · ${fmt(t)} / ${fmt(tl.total)} · jangan tutup aplikasi`; },
    });
    if (out) showResult(out, c);
  } catch (e) { if (e.message !== 'dibatalkan' && !st.abort.signal.aborted) alert('Render gagal: ' + (e.message || e)); }
  try { ac?.close(); } catch (_) {}
  st.busy = false; $('render').hidden = false; $('cancel').hidden = true; $('prog').hidden = true; $('progBar').style.width = '0';
  drawPreview();
}

function showResult(out, c) {
  const url = URL.createObjectURL(out.blob);
  const name = ((c.title || 'dakwayn').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'dakwayn') + '.' + out.ext;
  $('result').src = url;
  const dl = $('dl'); dl.href = url; dl.download = name;
  $('resInfo').textContent = `${name} · ${(out.blob.size / 1048576).toFixed(1)} MB · ${out.ext.toUpperCase()}`;
  $('resultCard').hidden = false;
  const file = new File([out.blob], name, { type: out.blob.type });
  if (navigator.canShare?.({ files: [file] })) { $('share').hidden = false; $('share').onclick = () => navigator.share({ files: [file], title: c.title || 'dakwayn' }).catch(() => {}); }
  $('resultCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ----- update & PWA -----
async function checkUpdate() {
  try {
    const r = await fetch('version.json?ts=' + Date.now(), { cache: 'no-store' });
    const v = await r.json();
    if (v.version && v.version !== APP_VERSION) {
      $('updVer').textContent = v.version; $('update').hidden = false;
      $('updBtn').onclick = async () => {
        try { (await caches.keys()).forEach((k) => caches.delete(k)); (await navigator.serviceWorker?.getRegistrations())?.forEach((r2) => r2.unregister()); } catch (_) {}
        location.reload();
      };
    }
  } catch (_) {}
}

async function init() {
  $('verChip').textContent = 'v' + APP_VERSION;
  load();
  renderThemes();
  await loadFonts();
  rebuild();
  let tm; const later = () => { clearTimeout(tm); tm = setTimeout(() => { save(); rebuild(); }, 250); };
  [...fields, 'autoKey', 'cards'].forEach((f) => $(f).addEventListener('input', later));
  $('speed').addEventListener('input', () => { $('speedOut').textContent = parseFloat($('speed').value).toFixed(1) + 'x'; });
  $('sample').onclick = () => { $('script').value = SAMPLE; if (!$('title').value) $('title').value = 'Waktu yang Tersisa'; st.overrides = {}; save(); rebuild(); };
  $('clear').onclick = () => { $('script').value = ''; st.overrides = {}; save(); rebuild(); };
  $('play').onclick = () => setPlay(!st.playing);
  $('seek').oninput = () => { st.t = ($('seek').value / 1000) * st.tl.total; drawPreview(); };
  $('render').onclick = doRender;
  $('voice').addEventListener('input', () => { voiceHint(); save(); });
  $('musVol').addEventListener('input', () => { voiceHint(); save(); });
  ['mood', 'musicOn', 'sfxOn'].forEach((f) => $(f).addEventListener('input', save));
  $('narrFile').onchange = () => pickFile('narr', $('narrFile'));
  $('musicFile').onchange = () => pickFile('music', $('musicFile'));
  $('testAudio').onclick = testAudio;
  voiceHint();
  $('cancel').onclick = () => st.abort?.abort();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  checkUpdate();
}
init();
