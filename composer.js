// dakwayn — perakit adegan ringan: latar x waktu x tokoh + tambahan. Satu kode kecil = ratusan tampilan.
import {
  W, H, GROUND, mulberry32, lerp, smooth, lin, vfill, glow, stars, dust, lightBeam, room, rugSide, windowArch, sujud, standing,
} from './draw.js';
import { nabi, nabiSit, camel, palm } from './scenes2.js';

const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const ridge = (c, y0, a, wl, ph, fill, bot = H) => {
  c.fillStyle = fill; c.beginPath(); c.moveTo(0, bot);
  for (let x = 0; x <= W; x += 12) c.lineTo(x, y0 + Math.sin((x / wl) * 6.283 + ph) * a + Math.sin((x / (wl * 0.43)) * 6.283 + ph * 1.7) * a * 0.35);
  c.lineTo(W, bot); c.closePath(); c.fill();
};
const poly = (c, p, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(...p[0]); p.slice(1).forEach((q) => c.lineTo(...q)); c.closePath(); c.fill(); };

// ---------- waktu ----------
export const TIME_LABEL = { fajar: 'Fajar', pagi: 'Pagi', siang: 'Siang', senja: 'Senja', malam: 'Malam', badai: 'Badai' };
const TIMES = {
  fajar: { sky: ['#1a1840', '#a8556a', '#f4b074'], sh: '#2a1a3a', k: 0.5, dy: 12, r: 56, st: 24, lit: 1 },
  pagi: { sky: ['#46607e', '#c9a98e', '#f8dca4'], sh: '#3a3040', k: 0.2, dy: -140, r: 50, st: 0, lit: 0 },
  siang: { sky: ['#3f6f9a', '#8fb0c4', '#e6d9b8'], sh: '#2a2a3a', k: 0.05, sy: 220, r: 46, st: 0, lit: 0 },
  senja: { sky: ['#2a2f5c', '#9a6a6a', '#f0b070'], sh: '#2a1a2e', k: 0.45, dy: -30, r: 62, st: 10, lit: 1 },
  malam: { sky: ['#060820', '#141a45', '#232a5e'], sh: '#05061a', k: 0.78, moon: 1, st: 90, lit: 1 },
  badai: { sky: ['#090b14', '#1c2233', '#2a3144'], sh: '#0a0c14', k: 0.7, st: 0, lit: 1, storm: 1 },
};

// ---------- latar ----------
function houses(c, base, seed, col, sc, lit) {
  const r = mulberry32(seed); let x = -20;
  while (x < W) {
    const w = (70 + r() * 70) * sc, h = (90 + r() * 120) * sc;
    c.fillStyle = col; c.fillRect(x, base - h, w, h + 4);
    if (r() > 0.55) { c.beginPath(); c.ellipse(x + w / 2, base - h, w * 0.4, w * 0.32, 0, Math.PI, 6.283); c.fill(); }
    if (lit) { c.fillStyle = 'rgba(255,205,130,0.9)'; c.beginPath(); c.roundRect(x + w * 0.35, base - h * 0.5, w * 0.22, h * 0.3, [8, 8, 0, 0]); c.fill(); }
    x += w + 6 + r() * 12;
  }
}
function mosque(c, x, base, s, col, lit) {
  c.save(); c.translate(x, base); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); c.ellipse(0, -70, 95, 95, 0, Math.PI, 6.283); c.fill(); c.fillRect(-100, -72, 200, 72); c.fillRect(-4, -190, 8, 28);
  c.fillRect(120, -230, 30, 230); c.beginPath(); c.moveTo(118, -230); c.lineTo(135, -290); c.lineTo(152, -230); c.fill();
  if (lit) { c.fillStyle = '#ffcf8a'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 24 - 7, -6); c.lineTo(i * 24 - 7, -34); c.quadraticCurveTo(i * 24, -46, i * 24 + 7, -34); c.lineTo(i * 24 + 7, -6); c.fill(); } }
  c.restore();
}

export const ENV_LABEL = {
  gurun: 'Gurun', laut: 'Laut', gunung: 'Gunung', kota: 'Kota kuno', oasis: 'Oasis', sungai: 'Sungai', gua: 'Gua', padang: 'Padang rumput',
  hutan: 'Hutan', tanahkering: 'Tanah kering', masjid: 'Masjid', istana: 'Istana', medan: 'Medan perang', pasar: 'Pasar', bukit: 'Bukit & langit', ruang: 'Ruangan',
};
const ENV = {
  gurun: { h: 640, fy: 800, d(c, C) { ridge(c, 640, 20, 420, 0.4, C('#8a4a52')); ridge(c, 700, 26, 520, 1.5, C('#5a3040')); ridge(c, 780, 22, 380, 2.4, C('#2d1a26')); } },
  laut: {
    h: 600, fx: 150, fy: 770,
    d(c, C, t) {
      vfill(c, 600, H, [[0, C('#3a3a62')], [0.4, C('#1c2a48')], [1, C('#050c18')]]);
      ['#28406a', '#182e56', '#0e1e3e', '#060e20'].forEach((k, i) => ridge(c, 610 + i * 62, 7 + i * 5, 150 + i * 50, t * (0.9 + i * 0.25), C(k)));
      c.fillStyle = C('#0e0b12'); c.beginPath(); c.moveTo(0, H); c.lineTo(0, 770); c.quadraticCurveTo(90, 740, 190, 770); c.lineTo(260, GROUND + 20); c.lineTo(300, H); c.fill();
    },
  },
  gunung: {
    h: 560, fx: 190, fy: 806,
    d(c, C, t) {
      poly(c, [[0, GROUND], [0, 560], [110, 480], [220, 600], [330, 520], [420, 620], [560, 500], [720, 600], [720, GROUND]], C('#3a2a50'));
      poly(c, [[40, GROUND], [250, 520], [330, 430], [360, 300], [400, 440], [480, 520], [690, GROUND]], C('#1e1530'));
      c.fillStyle = 'rgba(240,200,190,0.16)';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(((t * 18 + i * 260) % (W + 400)) - 200, 600 + i * 50, 220, 22, 0, 0, 6.283); c.fill(); }
      c.fillStyle = C('#120d1c'); c.fillRect(0, GROUND - 10, W, H);
    },
  },
  kota: {
    h: GROUND, fx: 330, fy: 806,
    d(c, C, t, T) {
      houses(c, GROUND - 70, 3, C('#3a2638'), 0.8, 0); houses(c, GROUND, 7, C('#1a1119'), 1.05, T.lit);
      palm(c, 70, GROUND + 6, 1.1, t, C('#120c14')); palm(c, 650, GROUND + 6, 1.25, t + 1, C('#120c14'));
      vfill(c, GROUND, H, [[0, C('#1a1119')], [1, C('#07050a')]]);
    },
  },
  oasis: {
    h: 700, fx: 330, fy: 810,
    d(c, C, t, T) {
      ridge(c, 700, 14, 500, 0, C('#7a5a4a')); ridge(c, 790, 8, 300, 2, C('#5a4a38'));
      c.fillStyle = mix(T.sky[2], T.sh, 0.3); c.beginPath(); c.ellipse(360, 785, 250, 36, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.15)'; for (let i = 0; i < 4; i++) c.fillRect(300 + i * 30 + Math.sin(t * 2 + i) * 8, 775 + i * 6, 60, 2);
      palm(c, 110, 790, 1.2, t, C('#12180f')); palm(c, 610, 790, 1.4, t + 1, C('#12180f')); palm(c, 500, 760, 0.9, t + 2, C('#12180f'));
    },
  },
  sungai: {
    h: 650, fx: 130, fy: 800,
    d(c, C, t, T) {
      ridge(c, 650, 16, 520, 0, C('#3a4a3a')); vfill(c, 660, H, [[0, C('#33452e')], [1, C('#142014')]]);
      c.fillStyle = lin(c, 0, 650, 0, H, [[0, mix(T.sky[2], T.sh, 0.15)], [1, C('#1a3a58')]]);
      c.beginPath(); c.moveTo(340, 650); c.lineTo(380, 650); c.quadraticCurveTo(470, 800, 700, H); c.lineTo(80, H); c.quadraticCurveTo(300, 800, 340, 650); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const y = 690 + i * 55, x = 300 + (i % 3) * 40 + Math.sin(t + i) * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + i * 8, y + 3); c.stroke(); }
      c.strokeStyle = C('#0e150c'); c.lineWidth = 3;
      for (let i = 0; i < 18; i++) { const x = 20 + i * 14, y = 780 + (i % 4) * 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(t * 1.5 + i) * 4, y - 40 - (i % 3) * 10); c.stroke(); }
    },
  },
  gua: {
    h: 640, fy: GROUND + 14,
    d(c, C) {
      const mouth = () => { c.moveTo(120, GROUND + 60); c.lineTo(120, 430); c.bezierCurveTo(120, 230, 230, 170, 360, 170); c.bezierCurveTo(490, 170, 600, 230, 600, 430); c.lineTo(600, GROUND + 60); c.closePath(); };
      c.fillStyle = C('#07080f'); c.beginPath(); c.rect(0, 0, W, H); mouth(); c.fill('evenodd');
      c.strokeStyle = 'rgba(150,150,200,0.35)'; c.lineWidth = 5; c.beginPath(); mouth(); c.stroke();
      vfill(c, GROUND, H, [[0, C('#15131c')], [1, C('#050407')]]);
    },
  },
  padang: {
    h: 660, fx: 190, fy: 806,
    d(c, C, t) {
      ridge(c, 660, 24, 480, 0.5, C('#4a6a40')); ridge(c, 730, 20, 380, 1.8, C('#38552f')); ridge(c, 790, 12, 300, 3, C('#2a4226'));
      for (let i = 0; i < 6; i++) { const x = 420 + i * 46 + Math.sin(t * 0.5 + i) * 6, y = 760 + (i % 2) * 22; c.fillStyle = C('#d8d0c0'); c.beginPath(); c.ellipse(x, y, 18, 12, 0, 0, 6.283); c.fill(); c.fillStyle = C('#2a2220'); c.beginPath(); c.arc(x - 16, y - 2, 6, 0, 6.283); c.fill(); }
      c.fillStyle = C('#2a1e14'); c.fillRect(600, 640, 10, 130); c.fillStyle = C('#244024'); c.beginPath(); c.arc(605, 620, 52, 0, 6.283); c.fill();
    },
  },
  hutan: {
    h: 700, fx: 330, fy: 806,
    d(c, C, t) {
      [[0.55, 0, '#1e3a2a'], [1, 1, '#122418']].forEach(([sc, k, col]) => {
        const r = mulberry32(5 + k);
        for (let i = 0; i < 9; i++) { const x = i * 90 + r() * 40, b = 760 + k * 40; c.fillStyle = C('#241a12'); c.fillRect(x, b - 340 * sc, 18 * sc * 2, 340 * sc); c.fillStyle = C(col); c.beginPath(); c.arc(x + 12, b - 360 * sc, 80 * sc * 1.3, 0, 6.283); c.fill(); }
      });
      c.fillStyle = 'rgba(200,220,200,0.08)'; c.beginPath(); c.ellipse(360 + Math.sin(t * 0.3) * 40, 720, 400, 40, 0, 0, 6.283); c.fill();
      vfill(c, 790, H, [[0, C('#1a2a1c')], [1, C('#070d08')]]);
    },
  },
  tanahkering: {
    h: 650, fx: 150, fy: 800,
    d(c, C) {
      ridge(c, 650, 12, 500, 0, C('#6a4a3a')); vfill(c, 665, H, [[0, C('#7a5a42')], [1, C('#2a1a14')]]);
      const r = mulberry32(17); c.strokeStyle = 'rgba(30,18,12,0.45)'; c.lineWidth = 2;
      for (let i = 0; i < 16; i++) { let x = r() * W, y = 700 + r() * 140; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += 10 + r() * 20; c.lineTo(x, y); } c.stroke(); }
      c.strokeStyle = C('#3a2a1a'); c.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const x = 60 + i * 120, y = 700 + (i % 3) * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 20, x + 24, y - 6); c.moveTo(x + 10, y - 12); c.lineTo(x + 6, y - 26); c.stroke(); }
    },
  },
  masjid: {
    h: GROUND, fx: 330, fy: 810,
    d(c, C, t, T) { mosque(c, 150, GROUND, 1.15, C('#1a1424'), T.lit); mosque(c, 590, GROUND, 0.85, C('#1a1424'), T.lit); vfill(c, GROUND - 2, H, [[0, C('#120d16')], [1, C('#07050a')]]); },
  },
  istana: {
    h: GROUND, fx: 330, fy: 830,
    d(c, C, t, T) {
      c.fillStyle = C('#3a2a30'); c.fillRect(110, 540, 500, 270); c.fillRect(90, 440, 70, 370); c.fillRect(560, 440, 70, 370);
      c.fillStyle = C('#b89860'); c.beginPath(); c.ellipse(360, 540, 130, 120, 0, Math.PI, 6.283); c.fill(); c.fillRect(354, 400, 12, 24);
      [90, 560].forEach((x) => { c.beginPath(); c.moveTo(x - 6, 440); c.lineTo(x + 35, 380); c.lineTo(x + 76, 440); c.fill(); });
      for (let i = 0; i < 6; i++) { const x = 150 + i * 78; c.fillStyle = T.lit ? '#ffcf8a' : C('#150f14'); c.beginPath(); c.moveTo(x, 700); c.lineTo(x, 620); c.quadraticCurveTo(x + 18, 590, x + 36, 620); c.lineTo(x + 36, 700); c.fill(); }
      vfill(c, 800, H, [[0, C('#2a1e22')], [1, C('#0a070a')]]);
      c.fillStyle = C('#4a3a40'); for (let i = 0; i < 4; i++) c.fillRect(250 - i * 14, 810 + i * 14, 220 + i * 28, 14);
    },
  },
  medan: {
    h: 680, fx: 150, fy: 800,
    d(c, C, t) {
      ridge(c, 680, 10, 500, 0, C('#6a4a3a')); vfill(c, 690, H, [[0, C('#7a5a42')], [1, C('#2a1a14')]]);
      c.fillStyle = C('#241a1a');
      for (let i = 0; i < 16; i++) { const x = 250 + i * 28, h = 90 + (i % 3) * 14; c.fillRect(x, 700 - h + 60, 3, h); poly(c, [[x - 2, 700 - h + 60], [x + 1.5, 700 - h + 40], [x + 5, 700 - h + 60]], C('#241a1a')); }
      [300, 450, 600].forEach((x, i) => { c.fillRect(x, 560, 5, 190); poly(c, [[x + 5, 566], [x + 60 + Math.sin(t * 3 + i) * 8, 585], [x + 5, 608]], C('#7a2f29')); });
      c.fillStyle = 'rgba(210,170,130,0.14)'; c.beginPath(); c.ellipse(500 + Math.sin(t * 0.4) * 30, 730, 300, 40, 0, 0, 6.283); c.fill();
    },
  },
  pasar: {
    h: GROUND, fx: 330, fy: 806,
    d(c, C, t, T) {
      vfill(c, GROUND - 120, H, [[0, C('#2a1e22')], [1, C('#0a070a')]]);
      [60, 260, 460].forEach((x, i) => {
        c.fillStyle = C('#2a1e14'); c.fillRect(x, 560, 8, 250); c.fillRect(x + 150, 560, 8, 250);
        poly(c, [[x - 20, 560], [x + 178, 560], [x + 150, 620], [x + 8, 620]], C(i % 2 ? '#c8a060' : '#7b2f29'));
        c.fillStyle = C('#3a2a1c'); c.fillRect(x + 10, 740, 140, 70);
        if (T.lit) glow(c, x + 80, 640, 70, '255,200,130', 0.5 + 0.1 * Math.sin(t * 3 + i));
      });
    },
  },
  bukit: {
    h: 700, fx: 250, fy: 690,
    d(c, C) {
      c.fillStyle = C('#06071a'); c.beginPath(); c.moveTo(0, GROUND); c.lineTo(0, 700); c.bezierCurveTo(150, 640, 330, 650, 460, 720); c.bezierCurveTo(560, 760, 660, 740, 720, 700); c.lineTo(720, GROUND); c.fill();
      vfill(c, GROUND - 4, H, [[0, C('#06071a')], [1, C('#020208')]]);
    },
  },
  ruang: {
    full: true, fx: 440, fy: 838,
    d(c, C, t, T) {
      room(c); const w = { x: 250, y: 170, w: 220, h: 380 };
      windowArch(c, w.x, w.y, w.w, w.h, { sky: [[0, T.sky[0]], [1, T.sky[2]]], t, stars: !!T.moon, rain: !!T.storm });
      lightBeam(c, w.x, w.y, w.w, w.h, w.x - 120, w.w + 300, GROUND, 0.4, T.moon || T.storm ? '150,170,255' : '255,206,140');
      dust(c, 11, t, [110, 400, 540, 400], 22, T.moon ? '190,205,255' : '255,222,170'); rugSide(c, 360, GROUND + 22, 300);
    },
  },
};

// ---------- tambahan ----------
function crowdFig(c, x, y, s, t, i, panic) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = panic ? Math.abs(Math.sin(t * 6 + i)) * 16 : Math.sin(t * 3 + i) * 3;
  c.translate(0, -bob);
  standing(c, 0, 0, 1, { color: '#100c12', rim: 'rgba(255,200,150,0.3)' });
  c.strokeStyle = '#100c12'; c.lineWidth = 16; c.lineCap = 'round';
  c.beginPath();
  if (panic) { c.moveTo(-26, -236); c.lineTo(-48, -300 + Math.sin(t * 8 + i) * 8); c.moveTo(26, -236); c.lineTo(48, -300 + Math.sin(t * 8 + i + 2) * 8); } else { c.moveTo(-26, -236); c.lineTo(-76, -250 - Math.sin(t * 4 + i) * 12); }
  c.stroke(); c.restore();
}
function ship(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 0.9) * 0.05);
  c.fillStyle = '#1a1210'; c.beginPath(); c.moveTo(-230, -40); c.lineTo(230, -40); c.lineTo(180, 44); c.lineTo(-180, 44); c.closePath(); c.fill();
  c.fillStyle = '#241a14'; c.fillRect(-120, -125, 240, 86); c.fillStyle = '#1a1210'; c.beginPath(); c.moveTo(-138, -125); c.lineTo(0, -178); c.lineTo(138, -125); c.fill();
  c.fillStyle = '#ffcf8a'; c.fillRect(-76, -98, 26, 32); c.fillRect(50, -98, 26, 32); c.restore();
  glow(c, x - 63 * s, y - 82 * s, 110 * s, '255,200,130', 0.4); glow(c, x + 63 * s, y - 82 * s, 110 * s, '255,200,130', 0.4);
}
function frame(c, x, y, s, t, p) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const hull = () => { c.beginPath(); c.moveTo(-230, -40); c.lineTo(230, -40); c.lineTo(180, 44); c.lineTo(-180, 44); c.closePath(); };
  c.save(); hull(); c.clip(); const lv = lerp(20, 78, smooth(p));
  c.fillStyle = '#5a3d22'; c.fillRect(-240, 44 - lv, 480, lv + 4); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-240, 44 - lv + k * 12); c.lineTo(240, 44 - lv + k * 12); c.stroke(); } c.restore();
  c.strokeStyle = '#2a1a0e'; c.lineWidth = 7; c.lineCap = 'round'; hull(); c.stroke();
  for (let xx = -200; xx <= 200; xx += 40) { c.beginPath(); c.moveTo(xx, -40); c.lineTo(xx, Math.abs(xx) < 170 ? 40 : 10); c.stroke(); }
  const ph = (t % 1.2) / 1.2; if (ph < 0.25) { const hx_ = -160 + (Math.floor(t / 1.2) % 8) * 46; glow(c, hx_, -40, 40, '255,230,170', 1 - ph * 4); }
  c.restore();
}
function rain(c, t, n = 70) {
  c.strokeStyle = 'rgba(190,210,255,0.35)'; c.lineWidth = 2; const r = mulberry32(31);
  for (let i = 0; i < n; i++) { const x = r() * W, y = ((r() * H + t * 700) % (H + 60)) - 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 36); c.stroke(); }
}
function clouds(c, t, dark) {
  for (let i = 0; i < 6; i++) { const x = ((t * 14 + i * 160) % (W + 300)) - 150; c.fillStyle = dark ? 'rgba(14,16,28,0.75)' : 'rgba(255,255,255,0.1)'; c.beginPath(); c.ellipse(x, 120 + (i % 3) * 70, 190, 54, 0, 0, 6.283); c.fill(); }
}

// ---------- gambar ----------
export function drawComposed(c, s, sp) {
  const T = TIMES[sp.time] || TIMES.senja, E = ENV[sp.env] || ENV.gurun, t = s.t, ex = sp.ex || [];
  const C = (h) => mix(h, T.sh, T.k);
  if (!E.full) {
    vfill(c, 0, E.h + 60, [[0, T.sky[0]], [0.55, T.sky[1]], [1, T.sky[2]]]);
    if (T.st) stars(c, 5, T.st, t, [0, 0, W, 420], 0.9);
    if (T.moon) { glow(c, 160, 200, 130, '190,205,255', 0.32); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.arc(177, 194, 31, 0, 6.283); c.clip('evenodd'); c.fillStyle = '#f2ead2'; c.beginPath(); c.arc(160, 200, 34, 0, 6.283); c.fill(); c.restore(); } else if (!T.storm) {
      const sy = T.sy || E.h + T.dy, sx = sp.env === 'laut' ? 360 : 500; glow(c, sx, sy, 300, '255,205,140', 0.5); c.fillStyle = '#ffe3b0'; c.beginPath(); c.arc(sx, sy, T.r, 0, 6.283); c.fill();
    }
    clouds(c, t, !!T.storm);
  }
  E.d(c, C, t, T, sp);
  if (ex.includes('beam')) { const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(255,225,160,0.42)'); g.addColorStop(1, 'rgba(255,225,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(300, 0); c.lineTo(420, 0); c.lineTo(520, 760); c.lineTo(200, 760); c.fill(); dust(c, 6, t, [200, 0, 320, 760], 22, '255,230,170', 0.8); }
  if (ex.includes('caravan')) for (let i = 0; i < 3; i++) camel(c, ((t * 26 + i * 150) % (W + 320)) - 160, 735, 0.55, t + i, C('#2a1822'));
  const hasShip = ex.includes('ship') || ex.includes('frame'), fl = ex.includes('flood');
  const fx = sp.fx ?? (ex.includes('crowd') || hasShip ? 150 : E.fx ?? 360), fy = E.fy ?? 800;
  if (ex.includes('frame') && !fl) frame(c, 360, 800, 1.25, t, s.p);
  if (ex.includes('crowd') && sp.env !== 'laut') for (let i = 0; i < 7; i++) crowdFig(c, 330 + i * 52 + (i % 2) * 10, fy + 10 - (i % 2) * 14, 0.5 + (i % 2) * 0.06, t, i, !!sp.panic);
  const water = fl ? lerp(900, 600, smooth(s.p * 1.4)) : 0;
  if (!fl && sp.fig !== 'none') {
    const f = sp.fig;
    if (f === 'sit') nabiSit(c, fx, fy + 22, 1.35, t); else if (f === 'pray') nabiSit(c, fx, fy + 22, 1.35, t, { hands: smooth((t - 0.5) / 1.2) });
    else if (f === 'sujud') sujud(c, fx + 40, fy + 26, 1.15, t); else nabi(c, fx, fy, 1, t, { staff: f === 'staff' });
  }
  if (ex.includes('ship') && !fl) ship(c, 360, 700, 1, t);
  if (fl) { ridge(c, water, 12, 220, t * 1.4, 'rgba(14,34,70,0.9)'); if (ex.includes('ship')) ship(c, 360, water - 4, 1, t); ridge(c, water + 40, 16, 260, t * 1.1 + 2, 'rgba(8,20,46,0.95)'); }
  if (ex.includes('birds')) { c.strokeStyle = '#2a1a22'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const bx = ((t * 38 + i * 120) % (W + 160)) - 80, by = 200 + i * 34 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 7 + i) * 6; c.beginPath(); c.moveTo(bx - 12, by - f); c.quadraticCurveTo(bx - 4, by - 8, bx, by); c.quadraticCurveTo(bx + 4, by - 8, bx + 12, by - f); c.stroke(); } }
  if (T.storm || ex.includes('rain')) rain(c, t);
  if (T.storm) { const ph = t % 7, f = ph < 0.18 ? 1 - ph / 0.18 : 0; if (f > 0) { c.fillStyle = `rgba(200,210,255,${f * 0.28})`; c.fillRect(0, 0, W, GROUND); c.strokeStyle = `rgba(235,240,255,${f})`; c.lineWidth = 4; c.beginPath(); c.moveTo(520, 90); c.lineTo(490, 210); c.lineTo(530, 230); c.lineTo(470, 380); c.stroke(); } }
}

// ---------- pemilih otomatis ----------
const g = (s) => new RegExp(s, 'g');
const ENV_KEYS = {
  gurun: g("gurun|padang pasir|pasir|unta|kafilah|terik|haus|musafir|badui|hijrah"),
  laut: g("\\blaut\\b|samudra|ombak|pantai|berlayar|menyeberang|membelah|pelayaran"),
  gunung: g("gunung|puncak|sinai|\\bthur\\b|uhud|lembah|pendaki"),
  kota: g("negeri|\\bkota\\b|\\bkaum\\b|mesir|\\bluth\\b|sodom|tsamud|madyan|syuaib|penduduk|\\bdesa\\b|kampung|makkah|mekah"),
  oasis: g("oasis|mata air|kurma|zamzam"),
  sungai: g("sungai|\\bnil\\b|hanyut|peti|aliran|arus"),
  gua: g("\\bgua\\b|\\bgoa\\b|\\bhira\\b|\\btsur\\b|kahfi|bersembunyi"),
  padang: g("gembala|menggembala|domba|kambing|ternak|ladang|kebun|padang rumput|bertani|panen"),
  hutan: g("hutan|rimba|belantara"),
  tanahkering: g("tanah kering|kering|membangun|dibangun|memaku|tukang|bengkel|pembangunan"),
  masjid: g("masjid|mihrab|jamaah|jama'ah|berjamaah"),
  istana: g("istana|\\braja\\b|firaun|fir'?aun|sulaiman|kerajaan|singgasana|menteri|takhta|penguasa"),
  medan: g("perang|badar|pasukan|tentara|musuh|pedang|menyerang|hunain|khandaq|jihad|melawan"),
  pasar: g("pasar|dagang|berdagang|jual|\\bbeli\\b|untung|rugi|saudagar|bisnis|harta|\\buang\\b|kekayaan"),
  bukit: g("bintang|\\bbulan\\b|merenung|renung|ibrahim|bukit"),
  ruang: g("rumah|kamar|\\bruang\\b|menyendiri|keluarga|ibunda|\\bayah|\\bibu\\b|\\banak|istri|suami"),
};
const TIME_KEYS = [
  ['badai', /badai|topan|hujan|petir|air bah|banjir|tenggelam|gelombang|panik|murka|azab|runtuh/],
  ['fajar', /subuh|fajar|dini hari|selamat|reda|akhirnya|surut|harapan|kemenangan|kembali|\bkini\b|penyelamat/],
  ['malam', /malam|gelap|sunyi|tahajud|bintang|\bbulan\b|sepi|kesunyian/],
  ['senja', /senja|sore|ashar|asar|magrib|maghrib|terbenam|menjelang/],
  ['siang', /siang|terik|tengah hari|zuhur|dzuhur|panas/],
  ['pagi', /\bpagi\b|dhuha|terbit|awal/],
];
const FIG_KEYS = [['sujud', /sujud|bersujud|tersungkur/], ['pray', /berdoa|\bdoa\b|memohon|munajat|menengadah/], ['staff', /tongkat|menggembala|berjalan|perjalanan|hijrah|memimpin|menuju/], ['sit', /duduk|\bdiam\b|merenung|menunggu|sabar|sendiri|lelah|menangis|sunyi/]];
const EX_KEYS = [
  ['crowd', /\bkaum|orang-orang|semua orang|mereka|ejek|menertawakan|ditertawakan|mengolok|cemooh|menghina|warga|penduduk|\bmanusia|gila\b|panik/],
  ['kapal', /kapal|bahtera|berlayar|perahu/], ['frame', /memaku|tukang|\bkayu|dibangun|membangun|membuat kapal|buatlah/],
  ['flood', /air bah|banjir|tenggelam|meluap|\bbah\b/], ['beam', /wahyu|petunjuk|cahaya|hidayah|perintah|malaikat|jibril|ilham/],
  ['birds', /burung|merpati|terbang|damai|kedamaian|harapan|bebas/], ['caravan', /kafilah|unta|rombongan/],
];
const STORY = [
  [/\bnuh\b|bahtera/i, { env: 'tanahkering', key: 'nuh' }], [/yusuf/i, { env: 'kota', key: 'yusuf' }], [/\bmusa\b|firaun|fir'?aun/i, { env: 'laut', key: 'musa' }],
  [/ibrahim/i, { env: 'bukit', key: 'ibrahim' }], [/yunus/i, { env: 'laut', key: 'yunus' }], [/daud|sulaiman/i, { env: 'istana', key: 'daud' }],
  [/ayyub/i, { env: 'padang', key: 'ayyub' }], [/muhammad|rasulullah/i, { env: 'gurun', key: 'muhammad' }], [/\bisa\b|maryam/i, { env: 'padang', key: 'isa' }],
];
export const detectStory = (script) => (STORY.find(([re]) => re.test(script)) || [0, null])[1];
const DEF_IBADAH = ['masjid', 'ruang', 'kota', 'bukit'];
export const FIG_LABEL = { stand: 'Berdiri', staff: 'Dengan tongkat', sit: 'Duduk', pray: 'Berdoa', sujud: 'Sujud', none: 'Tanpa tokoh' };
export const ENV_LIST = Object.keys(ENV_LABEL), TIME_LIST = Object.keys(TIME_LABEL), FIG_LIST = Object.keys(FIG_LABEL);
const EX_LABEL = { crowd: 'kerumunan', ship: 'kapal', frame: 'kapal dibangun', flood: 'banjir', beam: 'cahaya', birds: 'burung', caravan: 'kafilah' };

export function composeSpec(text, i, n, prev, story, theme, ov = {}, runLen = 0) {
  const tx = text.toLowerCase().replace(/(jauh dari|bukan|tanpa|tidak ada)\s+\S+/g, ' ');
  let env = ov.env, best = 0, hit = false;
  if (!env) {
    for (const [k, re] of Object.entries(ENV_KEYS)) { const m = tx.match(re), sc = m ? m.length : 0; if (sc > best || (sc === best && sc > 0 && k === prev?.env)) { best = sc; env = k; } }
    hit = best > 0;
    if (!env && prev?.ex?.includes('flood')) env = 'laut';
    if (!env) env = prev?.env || story?.env || (theme === 'nabi' ? 'gurun' : DEF_IBADAH[i % 4]);
  } else hit = true;
  let time = ov.time;
  if (!time) { for (const [k, re] of TIME_KEYS) if (re.test(tx)) { time = k; hit = true; break; } }
  if (!time) time = prev?.time === 'badai' ? 'badai' : ['pagi', 'siang', 'senja', 'malam'][Math.min(3, Math.floor((i / Math.max(1, n - 1)) * 4))];
  let fig = ov.fig;
  if (!fig) { for (const [k, re] of FIG_KEYS) if (re.test(tx)) { fig = k; hit = true; break; } }
  if (!fig) fig = ['stand', 'none', 'sit', 'stand'][i % 4];
  let ex = EX_KEYS.filter(([, re]) => re.test(tx)).map(([k]) => k);
  if (ex.length) hit = true;
  if (ex.includes('kapal') && !ex.includes('frame')) ex = ex.filter((e) => e !== 'kapal').concat(!ex.includes('flood') && !['laut', 'sungai'].includes(env) && /membangun|memaku|buat|tanah kering|di atas/.test(tx) ? 'frame' : 'ship');
  else ex = ex.filter((e) => e !== 'kapal');
  if (ex.includes('flood') && !ex.includes('ship') && (story?.key === 'nuh' || prev?.ex?.some((e) => ['ship', 'frame'].includes(e)))) ex.push('ship');
  if (!ex.some((e) => ['ship', 'frame', 'flood'].includes(e)) && prev && prev.env === env && prev.ex) ex.push(...prev.ex.filter((e) => ['ship', 'frame', 'flood'].includes(e) && !ex.includes(e)));
  if (ex.includes('flood')) fig = 'none';
  const panic = /panik|lari|tenggelam|air bah|banjir/.test(tx);
  let sp = { env, time, fig, ex: [...new Set(ex)], panic: panic && ex.includes('crowd'), hit };
  if (prev && sigOf(sp) === sigOf(prev) && runLen >= 2) { sp.fig = FIG_LIST[(FIG_LIST.indexOf(sp.fig) + 1) % FIG_LIST.length]; }
  return sp;
}
export const sigOf = (s) => `c|${s.env}|${s.time}|${s.fig}|${[...s.ex].sort()}|${s.panic ? 1 : 0}`;
export const describe = (s) => `${ENV_LABEL[s.env]} · ${TIME_LABEL[s.time]} · ${FIG_LABEL[s.fig]}${s.ex.length ? ' · ' + s.ex.map((e) => EX_LABEL[e]).join(', ') : ''}`;
