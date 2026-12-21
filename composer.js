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
export const TIME_LABEL = { fajar: 'Fajar', pagi: 'Pagi', siang: 'Siang', senja: 'Senja', malam: 'Malam', badai: 'Badai', mendung: 'Mendung', dhuha: 'Dhuha' };
const TIMES = {
  fajar: { sky: ['#1a1840', '#a8556a', '#f4b074'], sh: '#2a1a3a', k: 0.5, dy: 12, r: 56, st: 24, lit: 1 },
  pagi: { sky: ['#46607e', '#c9a98e', '#f8dca4'], sh: '#3a3040', k: 0.2, dy: -140, r: 50, st: 0, lit: 0 },
  siang: { sky: ['#3f6f9a', '#8fb0c4', '#e6d9b8'], sh: '#2a2a3a', k: 0.05, sy: 220, r: 46, st: 0, lit: 0 },
  senja: { sky: ['#2a2f5c', '#9a6a6a', '#f0b070'], sh: '#2a1a2e', k: 0.45, dy: -30, r: 62, st: 10, lit: 1 },
  malam: { sky: ['#060820', '#141a45', '#232a5e'], sh: '#05061a', k: 0.78, moon: 1, st: 90, lit: 1 },
  badai: { sky: ['#090b14', '#1c2233', '#2a3144'], sh: '#0a0c14', k: 0.7, st: 0, lit: 1, storm: 1 },
  mendung: { sky: ['#4a5260', '#7a828e', '#a8aeb4'], sh: '#2a2c34', k: 0.25, dy: 400, r: 0, st: 0, lit: 0, grey: 1 },
  dhuha: { sky: ['#5a7aa0', '#e8c890', '#ffe6a8'], sh: '#3a3040', k: 0.1, dy: -170, r: 54, st: 0, lit: 0 },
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
  tenda: 'Perkemahan', taman: 'Taman surga', makam: 'Pemakaman', pesantren: 'Pesantren', perpustakaan: 'Perpustakaan', kotamodern: 'Kota modern', sawah: 'Sawah', pantai: 'Pantai',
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
  tenda: {
    h: 690, fx: 560, fy: 815,
    d(c, C, t, T) {
      ridge(c, 690, 14, 480, 0.3, C('#6a4a3a')); ridge(c, 770, 12, 400, 1.7, C('#3a2a26'));
      [[140, 1], [330, 0.8], [600, 1.1]].forEach(([x, s]) => {
        const b = 800;
        poly(c, [[x - 110 * s, b], [x, b - 130 * s], [x + 110 * s, b]], C('#4a3428'));
        poly(c, [[x - 28 * s, b], [x, b - 60 * s], [x + 28 * s, b]], T.lit ? '#ffcf8a' : C('#1a120e'));
      });
      glow(c, 450, 790, 130, '255,170,80', 0.55 + 0.12 * Math.sin(t * 7));
      for (let i = 0; i < 3; i++) { c.fillStyle = ['#ffb040', '#ff8a28', '#ffd870'][i]; c.beginPath(); c.ellipse(450 + (i - 1) * 8, 782 - Math.sin(t * 9 + i) * 4, 7 - i, 18 - i * 3, 0, 0, 6.283); c.fill(); }
    },
  },
  taman: {
    h: 680, fx: 200, fy: 810,
    d(c, C, t, T) {
      ridge(c, 680, 22, 460, 0.6, C('#4a7a5a')); ridge(c, 740, 18, 360, 2, C('#3a6a4a'));
      const r = mulberry32(8);
      for (let i = 0; i < 7; i++) {
        const x = 40 + i * 105 + r() * 30, y = 700 + r() * 50, s = 0.7 + r() * 0.6;
        c.fillStyle = C('#3a2a22'); c.fillRect(x - 5 * s, y - 80 * s, 10 * s, 80 * s);
        c.fillStyle = C(i % 2 ? '#e8a0b8' : '#f2e4d0'); c.beginPath(); c.arc(x, y - 100 * s, 50 * s, 0, 6.283); c.arc(x - 34 * s, y - 80 * s, 34 * s, 0, 6.283); c.arc(x + 34 * s, y - 80 * s, 34 * s, 0, 6.283); c.fill();
      }
      ridge(c, 790, 10, 300, 3, C('#2e5a3c'));
      c.fillStyle = mix(T.sky[2], T.sh, 0.2); c.beginPath(); c.ellipse(470, 805, 190, 26, 0, 0, 6.283); c.fill();
      for (let i = 0; i < 26; i++) { c.fillStyle = ['#f6b8c8', '#fff0c8', '#c8e8ff'][i % 3]; c.beginPath(); c.arc(((i * 97) % 700) + 10, 800 + ((i * 53) % 80), 4, 0, 6.283); c.fill(); }
    },
  },
  makam: {
    h: 700, fx: 330, fy: 822,
    d(c, C, t) {
      ridge(c, 700, 10, 500, 0, C('#2a2a3a')); vfill(c, 715, H, [[0, C('#2a2a34')], [1, C('#0a0a10')]]);
      [[90, 1.1], [190, 0.9], [470, 1.0], [580, 1.2], [660, 0.8]].forEach(([x, s]) => { c.fillStyle = C('#4a4a58'); c.beginPath(); c.roundRect(x - 22 * s, 740 - 70 * s, 44 * s, 70 * s, [20 * s, 20 * s, 0, 0]); c.fill(); });
      [60, 640].forEach((x) => { c.fillStyle = C('#0e1612'); c.beginPath(); c.moveTo(x - 24, 760); c.quadraticCurveTo(x, 470, x + 24, 760); c.fill(); });
      c.fillStyle = 'rgba(200,210,230,0.1)'; c.beginPath(); c.ellipse(360 + Math.sin(t * 0.3) * 30, 770, 340, 30, 0, 0, 6.283); c.fill();
    },
  },
  pesantren: {
    h: GROUND, fx: 330, fy: 826,
    d(c, C, t, T) {
      const bld = (x, w, h, col) => {
        c.fillStyle = col; c.fillRect(x, GROUND - h, w, h); c.fillStyle = C('#241a20'); c.fillRect(x - 8, GROUND - h - 14, w + 16, 14);
        for (let i = 0; i < Math.floor(w / 46); i++) { const wx = x + 14 + i * 46; c.fillStyle = T.lit ? '#ffcf8a' : C('#150f14'); c.beginPath(); c.moveTo(wx, GROUND - 14); c.lineTo(wx, GROUND - 70); c.quadraticCurveTo(wx + 14, GROUND - 92, wx + 28, GROUND - 70); c.lineTo(wx + 28, GROUND - 14); c.fill(); }
      };
      bld(-10, 250, 140, C('#3a2a30')); bld(470, 260, 150, C('#3a2a30'));
      mosque(c, 360, GROUND, 0.9, C('#2a1e28'), T.lit);
      palm(c, 270, GROUND + 4, 0.9, t, C('#120c14')); palm(c, 450, GROUND + 4, 1.0, t + 1, C('#120c14'));
      vfill(c, GROUND, H, [[0, C('#2a1e22')], [1, C('#0a070a')]]);
    },
  },
  perpustakaan: {
    full: true, fx: 110, fy: 838,
    d(c, C, t) {
      vfill(c, 0, H, [[0, '#17110e'], [1, '#0d0907']]);
      const r = mulberry32(9), cols = ['#7b2f29', '#2a4a5a', '#5a4a2a', '#3a5a3a', '#6a3a5a', '#8a6a3a'];
      [0, 470].forEach((x0) => { for (let row = 0; row < 6; row++) { const y = 80 + row * 120; c.fillStyle = '#2a1c12'; c.fillRect(x0, y + 100, 250, 14); for (let x = x0 + 6; x < x0 + 244; x += 14) { const h = 70 + r() * 28; c.fillStyle = cols[Math.floor(r() * 6)]; c.globalAlpha = 0.85; c.fillRect(x, y + 100 - h, 11, h); c.globalAlpha = 1; } } });
      glow(c, 360, 520, 300, '255,200,130', 0.3);
      c.fillStyle = '#3a2618'; c.fillRect(190, 770, 400, 24); c.fillRect(220, 794, 18, 90); c.fillRect(540, 794, 18, 90);
      glow(c, 330, 710, 110, '255,220,150', 0.6 + 0.08 * Math.sin(t * 2));
      c.fillStyle = '#f2e4c0'; c.beginPath(); c.moveTo(400, 770); c.lineTo(450, 758); c.lineTo(500, 770); c.lineTo(450, 780); c.fill();
      c.fillStyle = '#6a4a2a'; c.fillRect(327, 722, 6, 48); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(330, 716, 12, 0, 6.283); c.fill();
      dust(c, 3, t, [100, 100, 520, 640], 24, '255,222,170', 0.6);
    },
  },
  kotamodern: {
    h: GROUND, fx: 330, fy: 826,
    d(c, C, t, T) {
      const r = mulberry32(14);
      [[C('#2a2438'), 0.8], [C('#17121f'), 1]].forEach(([col, sc]) => {
        let x = -10;
        while (x < W) {
          const w = (46 + r() * 50) * sc, h = (180 + r() * 330) * sc; c.fillStyle = col; c.fillRect(x, GROUND - h, w, h + 4);
          if (T.lit) { c.fillStyle = 'rgba(255,205,130,0.75)'; for (let wy = GROUND - h + 14; wy < GROUND - 16; wy += 26) for (let wx = x + 8; wx < x + w - 8; wx += 16) if (r() > 0.55) c.fillRect(wx, wy, 7, 11); }
          x += w + 4;
        }
      });
      vfill(c, GROUND, H, [[0, C('#1a1520')], [1, C('#07060a')]]);
      [120, 330, 540].forEach((x) => { c.fillStyle = C('#0e0b12'); c.fillRect(x, GROUND - 130, 5, 130); c.fillRect(x - 14, GROUND - 134, 24, 5); if (T.lit) glow(c, x - 8, GROUND - 126, 70, '255,210,140', 0.5); });
      for (let i = 0; i < 6; i++) { const sp = 50 + i * 12, x = ((((i * 140) + t * sp * (i % 2 ? -1 : 1)) % (W + 100)) + (W + 100)) % (W + 100) - 50; c.fillStyle = i % 2 ? '#c1544a' : '#e8d8a8'; c.beginPath(); c.roundRect(x, GROUND + 34 + (i % 3) * 20, 30, 6, 3); c.fill(); }
    },
  },
  sawah: {
    h: 620, fx: 160, fy: 806,
    d(c, C, t) {
      poly(c, [[0, 640], [140, 520], [260, 600], [420, 500], [600, 590], [720, 540], [720, 680], [0, 680]], C('#4a6a8a'));
      [[660, '#7a9a3a', 18], [715, '#5a8a32', 16], [765, '#86a03a', 14], [810, '#4a7a2a', 10]].forEach(([y, col, a], i) => ridge(c, y, a, 360 + i * 40, i * 1.3, C(col)));
      c.strokeStyle = 'rgba(255,240,200,0.16)'; c.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const y = 690 + i * 12, x = 40 + (i % 3) * 120; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120 + ((i * 17) % 80), y); c.stroke(); }
      c.fillStyle = C('#3a2a1c'); c.fillRect(540, 690, 70, 40); poly(c, [[528, 692], [575, 650], [622, 692]], C('#5a3a22'));
      palm(c, 650, 720, 0.8, t, C('#102010'));
    },
  },
  pantai: {
    h: 620, fx: 170, fy: 808,
    d(c, C, t) {
      vfill(c, 620, 770, [[0, C('#3a5a7a')], [1, C('#1a3a5a')]]);
      [0, 1, 2].forEach((i) => ridge(c, 650 + i * 40, 6 + i * 3, 150 + i * 40, t * (0.9 + 0.2 * i), ['rgba(60,100,140,0.6)', 'rgba(40,80,120,0.7)', 'rgba(28,60,100,0.85)'][i], 780));
      poly(c, [[500, 640], [560, 640], [550, 650], [510, 650]], C('#1a1218')); c.fillStyle = C('#1a1218'); c.fillRect(528, 600, 3, 40); poly(c, [[531, 604], [531, 636], [552, 636]], C('#e8dcc0'));
      vfill(c, 775, H, [[0, C('#c8a878')], [1, C('#4a3a28')]]);
      c.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(360, 778 + i * 10, 420 - i * 60, 5, 0, 0, 6.283); c.fill(); }
      palm(c, 620, 800, 1.5, t, C('#101a10'));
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

function petals(c, t) { const r = mulberry32(61); for (let i = 0; i < 30; i++) { const x = r() * W + Math.sin(t * 0.8 + i) * 40, y = ((r() * H + t * (40 + r() * 40)) % (H + 40)) - 20; c.fillStyle = i % 2 ? 'rgba(246,184,200,0.85)' : 'rgba(255,245,225,0.85)'; c.beginPath(); c.ellipse(x, y, 6, 3, t + i, 0, 6.283); c.fill(); } }
function flies(c, t) { const r = mulberry32(71); for (let i = 0; i < 26; i++) { const x = r() * W + Math.sin(t * 0.7 + i) * 30, y = 500 + r() * 360 + Math.cos(t * 0.9 + i * 2) * 24, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i)); glow(c, x, y, 16, '255,240,150', a); c.fillStyle = `rgba(255,250,200,${a})`; c.beginPath(); c.arc(x, y, 2, 0, 6.283); c.fill(); } }
function fog(c, t) { for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(220,225,235,0.1)'; c.beginPath(); c.ellipse(((t * 12 + i * 220) % (W + 500)) - 250, 600 + i * 60, 320, 34, 0, 0, 6.283); c.fill(); } }
function lanterns(c, t) { [120, 330, 560].forEach((x, i) => { const y = 120 + (i % 2) * 50 + Math.sin(t * 1.2 + i) * 6; c.strokeStyle = 'rgba(30,20,12,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - 20); c.stroke(); glow(c, x, y, 90, '255,190,100', 0.6); c.fillStyle = '#f0b060'; c.beginPath(); c.roundRect(x - 14, y - 20, 28, 40, 8); c.fill(); }); }
function bookLight(c, t, x, y) { glow(c, x, y, 110, '255,225,160', 0.55 + 0.1 * Math.sin(t * 2)); c.save(); c.translate(x, y + Math.sin(t * 1.3) * 6); c.fillStyle = '#f4e8c8'; [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(d * 46, -10); c.quadraticCurveTo(d * 22, -22, 0, -10); c.lineTo(0, 22); c.quadraticCurveTo(d * 22, 10, d * 46, 22); c.fill(); }); c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 22); c.stroke(); c.restore(); }
function rays(c, t) { for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(255,230,170,${0.08 + 0.04 * Math.sin(t * 0.8 + i)})`; c.beginPath(); c.moveTo(60 + i * 90, 0); c.lineTo(130 + i * 90, 0); c.lineTo(420 + i * 120, 820); c.lineTo(250 + i * 120, 820); c.fill(); } }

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
    clouds(c, t, !!T.storm || !!T.grey);
  }
  E.d(c, C, t, T, sp);
  if (ex.includes('rays')) rays(c, t);
  if (ex.includes('fog')) fog(c, t);
  if (ex.includes('beam')) { const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(255,225,160,0.42)'); g.addColorStop(1, 'rgba(255,225,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(300, 0); c.lineTo(420, 0); c.lineTo(520, 760); c.lineTo(200, 760); c.fill(); dust(c, 6, t, [200, 0, 320, 760], 22, '255,230,170', 0.8); }
  if (ex.includes('caravan')) for (let i = 0; i < 3; i++) camel(c, ((t * 26 + i * 150) % (W + 320)) - 160, 735, 0.55, t + i, C('#2a1822'));
  const hasShip = ex.includes('ship') || ex.includes('frame'), fl = ex.includes('flood');
  const fx = sp.fx ?? (ex.includes('crowd') || hasShip ? 150 : E.fx ?? 360), fy = E.fy ?? 800;
  if (ex.includes('frame') && !fl) frame(c, 360, 800, 1.25, t, s.p);
  if (ex.includes('crowd') && sp.env !== 'laut') for (let i = 0; i < 7; i++) crowdFig(c, 330 + i * 52 + (i % 2) * 10, fy + 10 - (i % 2) * 14, 0.5 + (i % 2) * 0.06, t, i, !!sp.panic);
  const water = fl ? lerp(900, 600, smooth(s.p * 1.4)) : 0;
  if (!fl && sp.fig !== 'none') {
    const f = sp.fig;
    if (f === 'walk') nabi(c, lerp(110, 580, s.p), fy + Math.sin(t * 6) * 2, 1, t);
    else if (f === 'read') { nabiSit(c, fx, fy + 22, 1.35, t); bookLight(c, t, fx < 300 ? fx + 200 : fx - 200, fy - 260); }
    else if (f === 'pair') { nabi(c, fx, fy, 1, t); nabi(c, fx + 95, fy, 0.6, t, { aura: 120 }); }
    else if (f === 'group') for (let i = 0; i < 5; i++) nabi(c, fx - 60 + i * 85, fy + (i % 2) * 10, 0.62, t + i, { aura: 100 });
    else if (f === 'sit') nabiSit(c, fx, fy + 22, 1.35, t); else if (f === 'pray') nabiSit(c, fx, fy + 22, 1.35, t, { hands: smooth((t - 0.5) / 1.2) });
    else if (f === 'sujud') sujud(c, fx + 40, fy + 26, 1.15, t); else nabi(c, fx, fy, 1, t, { staff: f === 'staff' });
  }
  if (ex.includes('ship') && !fl) ship(c, 360, 700, 1, t);
  if (fl) { ridge(c, water, 12, 220, t * 1.4, 'rgba(14,34,70,0.9)'); if (ex.includes('ship')) ship(c, 360, water - 4, 1, t); ridge(c, water + 40, 16, 260, t * 1.1 + 2, 'rgba(8,20,46,0.95)'); }
  if (ex.includes('birds')) { c.strokeStyle = '#2a1a22'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const bx = ((t * 38 + i * 120) % (W + 160)) - 80, by = 200 + i * 34 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 7 + i) * 6; c.beginPath(); c.moveTo(bx - 12, by - f); c.quadraticCurveTo(bx - 4, by - 8, bx, by); c.quadraticCurveTo(bx + 4, by - 8, bx + 12, by - f); c.stroke(); } }
  if (ex.includes('lantern')) lanterns(c, t);
  if (ex.includes('petals')) petals(c, t);
  if (ex.includes('flies')) flies(c, t);
  if (ex.includes('book') && sp.fig !== 'read') bookLight(c, t, fx < 300 ? fx + 200 : fx - 200, fy - 260);
  if (T.storm || ex.includes('rain')) rain(c, t);
  if (T.storm) { const ph = t % 7, f = ph < 0.18 ? 1 - ph / 0.18 : 0; if (f > 0) { c.fillStyle = `rgba(200,210,255,${f * 0.28})`; c.fillRect(0, 0, W, GROUND); c.strokeStyle = `rgba(235,240,255,${f})`; c.lineWidth = 4; c.beginPath(); c.moveTo(520, 90); c.lineTo(490, 210); c.lineTo(530, 230); c.lineTo(470, 380); c.stroke(); } }
}

// ---------- pemilih otomatis ----------
const g = (s) => new RegExp(s, 'g');
const ENV_KEYS = {
  gurun: g("gurun|padang pasir|pasir|unta|kafilah|terik|haus|musafir|badui|hijrah"),
  laut: g("\\blaut\\b|samudra|ombak|berlayar|menyeberang|membelah|pelayaran"),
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
  tenda: g("tenda|perkemahan|kemah|bivak"),
  taman: g("surga|jannah|\\btaman\\b|bunga|mekar|nikmat abadi"),
  makam: g("kubur|kuburan|makam|pemakaman|jenazah|kafan|liang lahat|wafat|meninggal|innalillahi"),
  pesantren: g("pesantren|santri|kyai|ustadz|ustaz|mengaji|madrasah|\\bngaji"),
  perpustakaan: g("\\bbuku\\b|kitab|\\bilmu\\b|membaca|perpustakaan|belajar|pelajar|menulis|\\bpena\\b|iqra"),
  kotamodern: g("kota besar|gedung|kantor|karier|pekerjaan|\\bgaji\\b|macet|ponsel|media sosial|\\blayar\\b|lembur|metropolitan|modern"),
  sawah: g("sawah|petani|\\bpadi\\b|bercocok"),
  pantai: g("pantai|pesisir|nelayan|pasir putih"),
  ruang: g("rumah|kamar|\\bruang\\b|menyendiri|keluarga|ibunda|\\bayah|\\bibu\\b|\\banak|istri|suami"),
};
const TIME_KEYS = [
  ['badai', /badai|topan|hujan|petir|air bah|banjir|tenggelam|gelombang|panik|murka|azab|runtuh/],
  ['mendung', /mendung|kelabu|murung|suram|galau|bimbang|terpuruk|gagal|putus asa/],
  ['dhuha', /dhuha|cerah|bahagia|semangat|bangkit|optimis|sukses|berhasil|menang/],
  ['fajar', /subuh|fajar|dini hari|selamat|reda|akhirnya|surut|harapan|kemenangan|kembali|\bkini\b|penyelamat/],
  ['malam', /malam|gelap|sunyi|tahajud|bintang|\bbulan\b|sepi|kesunyian/],
  ['senja', /senja|sore|ashar|asar|magrib|maghrib|terbenam|menjelang/],
  ['siang', /siang|terik|tengah hari|zuhur|dzuhur|panas/],
  ['pagi', /\bpagi\b|dhuha|terbit|awal/],
];
const FIG_KEYS = [['sujud', /sujud|bersujud|tersungkur/], ['pray', /berdoa|\bdoa\b|memohon|munajat|menengadah/], ['read', /membaca|\bbaca\b|belajar|menulis|mengaji|iqra|menuntut ilmu/], ['pair', /\bguru\b|murid|santri|mengajar|mendidik|berdua|sahabat|\banak\b/], ['group', /jamaah|jama'ah|berjamaah|bersama-sama|\bumat\b|barisan|\bshaf\b/], ['walk', /melangkah|berjuang|mendaki|bangkit|berlari|mengejar|\bmaju\b|berjalan|perjalanan|menuju/], ['staff', /tongkat|menggembala|hijrah|memimpin/], ['sit', /duduk|\bdiam\b|merenung|menunggu|sabar|sendiri|lelah|menangis|sunyi/]];
const EX_KEYS = [
  ['crowd', /\bkaum|orang-orang|semua orang|mereka|ejek|menertawakan|ditertawakan|mengolok|cemooh|menghina|warga|penduduk|\bmanusia|gila\b|panik/],
  ['kapal', /kapal|bahtera|berlayar|perahu/], ['frame', /memaku|tukang|\bkayu|dibangun|membangun|membuat kapal|buatlah/],
  ['flood', /air bah|banjir|tenggelam|meluap|\bbah\b/], ['beam', /wahyu|petunjuk|cahaya|hidayah|perintah|malaikat|jibril|ilham/],
  ['petals', /bunga|mekar|indah|surga|wangi|harum|jannah/], ['flies', /kunang|pelita|sinar kecil|setitik/], ['lantern', /lentera|obor|lampu|menerangi|penerang/],
  ['book', /kitab|\bbuku\b|\bilmu\b|qur'?an|hikmah|pelajaran|membaca|iqra/], ['fog', /kabut|samar|ragu|bimbang|bingung|tak jelas|gelap gulita/], ['rays', /pencerahan|kebangkitan|semangat|optimis|bangkit/],
  ['birds', /burung|merpati|terbang|damai|kedamaian|harapan|bebas/], ['caravan', /kafilah|unta|rombongan/],
];
const STORY = [
  [/\bnuh\b|bahtera/i, { env: 'tanahkering', key: 'nuh' }], [/yusuf/i, { env: 'kota', key: 'yusuf' }], [/\bmusa\b|firaun|fir'?aun/i, { env: 'laut', key: 'musa' }],
  [/ibrahim/i, { env: 'bukit', key: 'ibrahim' }], [/yunus/i, { env: 'laut', key: 'yunus' }], [/daud|sulaiman/i, { env: 'istana', key: 'daud' }],
  [/ayyub/i, { env: 'padang', key: 'ayyub' }], [/muhammad|rasulullah/i, { env: 'gurun', key: 'muhammad' }], [/\bisa\b|maryam/i, { env: 'padang', key: 'isa' }],
];
export const detectStory = (script) => (STORY.find(([re]) => re.test(script)) || [0, null])[1];
const THEME_DEF = {
  ibadah: { env: ['masjid', 'ruang', 'kota', 'bukit'], time: ['pagi', 'siang', 'senja', 'malam'], fig: ['stand', 'none', 'sit', 'stand'] },
  nabi: { env: ['gurun'], time: ['pagi', 'siang', 'senja', 'malam'], fig: ['stand', 'none', 'sit', 'stand'] },
  motivasi: { env: ['gunung', 'kotamodern', 'sawah', 'bukit', 'laut', 'pantai'], time: ['mendung', 'senja', 'pagi', 'dhuha'], fig: ['walk', 'stand', 'none', 'walk'] },
  ilmu: { env: ['perpustakaan', 'pesantren', 'ruang', 'taman'], time: ['pagi', 'siang', 'senja', 'malam'], fig: ['read', 'sit', 'pair', 'read'] },
};
export const FIG_LABEL = { stand: 'Berdiri', staff: 'Dengan tongkat', sit: 'Duduk', pray: 'Berdoa', sujud: 'Sujud', walk: 'Berjalan', read: 'Membaca', pair: 'Guru & murid', group: 'Berjamaah', none: 'Tanpa tokoh' };
export const ENV_LIST = Object.keys(ENV_LABEL), TIME_LIST = Object.keys(TIME_LABEL), FIG_LIST = Object.keys(FIG_LABEL);
const EX_LABEL = { petals: 'bunga berguguran', flies: 'kunang-kunang', fog: 'kabut', lantern: 'lentera', book: 'kitab bercahaya', rays: 'sinar harapan', crowd: 'kerumunan', ship: 'kapal', frame: 'kapal dibangun', flood: 'banjir', beam: 'cahaya', birds: 'burung', caravan: 'kafilah' };

export function composeSpec(text, i, n, prev, story, theme, ov = {}, runLen = 0) {
  const tx = text.toLowerCase().replace(/(jauh dari|bukan|tanpa|tidak ada)\s+\S+/g, ' ');
  let env = ov.env, best = 0, hit = false;
  if (!env) {
    for (const [k, re] of Object.entries(ENV_KEYS)) { const m = tx.match(re), sc = m ? m.length : 0; if (sc > best || (sc === best && sc > 0 && k === prev?.env)) { best = sc; env = k; } }
    hit = best > 0;
    if (!env && prev?.ex?.includes('flood')) env = 'laut';
    const D = THEME_DEF[theme] || THEME_DEF.ibadah;
    if (!env && (theme === 'motivasi' || theme === 'ilmu')) env = D.env[Math.floor(i / 2) % D.env.length];
    if (!env) env = prev?.env || story?.env || D.env[i % D.env.length];
  } else hit = true;
  let time = ov.time;
  if (!time) { for (const [k, re] of TIME_KEYS) if (re.test(tx)) { time = k; hit = true; break; } }
  const D2 = THEME_DEF[theme] || THEME_DEF.ibadah;
  if (!time) time = prev?.time === 'badai' ? 'badai' : D2.time[Math.min(3, Math.floor((i / Math.max(1, n - 1)) * 4))];
  let fig = ov.fig;
  if (!fig) { for (const [k, re] of FIG_KEYS) if (re.test(tx)) { fig = k; hit = true; break; } }
  if (!fig) fig = D2.fig[i % 4];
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
