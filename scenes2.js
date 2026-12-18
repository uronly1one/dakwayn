// dakwayn — adegan tema "Kisah Nabi & Rasul". Tokoh Nabi: siluet tanpa wajah, wajah diganti cahaya.
import {
  W, H, GROUND, mulberry32, clamp, lerp, smooth, lin, vfill, glow, stars, dust, archPath, lightBeam, standing, sitBack,
} from './draw.js';

// ---------- tokoh (tanpa wajah, bercahaya) ----------
function noorFace(c, x, y, r) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.6, 'rgba(255,226,170,0.95)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
}
export function nabi(c, x, y, s, t, o = {}) {
  glow(c, x, y - 286 * s, (o.aura || 170) * s, o.rgb || '255,228,170', 0.55 + 0.08 * Math.sin(t * 1.7));
  standing(c, x, y, s, { color: o.color || '#0d0a10', rim: o.rim || 'rgba(255,225,170,0.55)' });
  c.save(); c.translate(x, y); c.scale(s, s);
  if (o.staff) { c.strokeStyle = '#4a3524'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(52, 0); c.lineTo(58, -330); c.stroke(); }
  noorFace(c, 0, -284, 28);
  c.restore();
}
export function nabiSit(c, x, y, s, t, o = {}) {
  glow(c, x, y - 196 * s, 150 * s, o.rgb || '255,228,170', 0.5 + 0.08 * Math.sin(t * 1.7));
  sitBack(c, x, y, s, t, o.hands || 0, { color: o.color || '#0d0a10', rim: o.rim || 'rgba(255,225,170,0.55)' });
  c.save(); c.translate(x, y); c.scale(s, s); noorFace(c, 0, -196, 30); c.restore();
}

function wave(c, y0, amp, wl, phase, fill, bottom = H) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(0, bottom);
  for (let x = 0; x <= W; x += 10) c.lineTo(x, y0 + Math.sin((x / wl) * 6.283 + phase) * amp + Math.sin((x / (wl * 0.43)) * 6.283 + phase * 1.7) * amp * 0.35);
  c.lineTo(W, bottom); c.closePath(); c.fill();
}

export function camel(c, x, y, s, t, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  c.beginPath(); c.ellipse(0, -70, 55, 26, 0, 0, 6.283); c.fill();
  c.beginPath(); c.arc(-6, -96, 17, 0, 6.283); c.fill();
  c.lineWidth = 17; c.beginPath(); c.moveTo(44, -78); c.lineTo(80, -126); c.stroke();
  c.beginPath(); c.ellipse(94, -130, 18, 9, -0.2, 0, 6.283); c.fill();
  c.lineWidth = 8;
  [-38, -18, 22, 42].forEach((lx, i) => {
    const a = Math.sin(t * 3 + i * 1.6) * 0.35;
    c.beginPath(); c.moveTo(lx, -56); c.lineTo(lx + Math.sin(a) * 44, 0); c.stroke();
  });
  c.lineWidth = 5; c.beginPath(); c.moveTo(-54, -76); c.lineTo(-66, -46); c.stroke();
  c.restore();
}

function mountainPath(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); }

export function palm(c, x, y, s, t, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round';
  c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -90, 4, -180); c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -2.6 + i * 0.7 + Math.sin(t * 1.2 + i) * 0.04;
    c.lineWidth = 6; c.beginPath(); c.moveTo(4, -180); c.quadraticCurveTo(4 + Math.cos(a) * 40, -180 + Math.sin(a) * 40 - 20, 4 + Math.cos(a) * 80, -180 + Math.sin(a) * 60 + 14); c.stroke();
  }
  c.restore();
}

export const SCENES2 = {
  penjara: {
    label: 'Penjara (cahaya di sel)',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#100d0c'], [1, '#1c1613']]);
      const r = mulberry32(5);
      for (let row = 0; row < 18; row++) {
        const y = row * 46, off = (row % 2) * 45;
        for (let x = -90 + off; x < W; x += 90) {
          const k = r(); c.fillStyle = `rgba(${(60 + k * 30) | 0},${(50 + k * 24) | 0},${(44 + k * 20) | 0},0.55)`; c.fillRect(x + 2, y + 2, 86, 42);
        }
      }
      vfill(c, GROUND, H, [[0, '#241c18'], [1, '#0b0807']]);
      const wx = 270, wy = 130, ww = 180, wh = 300;
      c.save(); archPath(c, wx, wy, ww, wh); c.clip();
      vfill(c, wy, wy + wh, [[0, '#0b1030'], [1, '#3a3f7a']], wx, ww); stars(c, 3, 16, s.t, [wx, wy, ww, wh * 0.7]);
      glow(c, wx + 130, wy + 120, 90, '200,215,255', 0.5);
      c.fillStyle = '#eef0ff'; c.beginPath(); c.arc(wx + 130, wy + 120, 18, 0, 6.283); c.fill();
      c.restore();
      lightBeam(c, wx, wy, ww, wh, 140, 440, GROUND + 40, 0.36, '160,180,255');
      c.strokeStyle = '#050405'; c.lineWidth = 9;
      for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(wx + (ww * k) / 4, wy + 30); c.lineTo(wx + (ww * k) / 4, wy + wh); c.stroke(); }
      c.beginPath(); c.moveTo(wx, wy + 180); c.lineTo(wx + ww, wy + 180); c.stroke();
      archPath(c, wx, wy, ww, wh); c.lineWidth = 12; c.stroke();
      dust(c, 12, s.t, [140, 430, 440, 380], 26, '190,205,255', 0.7);
      const vg = c.createRadialGradient(360, 520, 160, 360, 560, 700); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.8)');
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
      nabiSit(c, 360, GROUND + 30, 1.5, s.t, { rim: 'rgba(170,190,255,0.6)' });
    },
  },
  sumur: {
    label: 'Sumur di malam hari',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#0a0d2a'], [0.7, '#2a2a5e'], [1, '#6a4a62']]);
      stars(c, 8, 60, s.t, [0, 0, W, 520], 0.9);
      glow(c, 560, 170, 140, '220,225,255', 0.3); c.fillStyle = '#f2ead2'; c.beginPath(); c.arc(560, 170, 30, 0, 6.283); c.fill();
      wave(c, 640, 16, 380, 0.3, '#1b1420', GROUND + 40); wave(c, 700, 12, 300, 1.2, '#140f18', GROUND + 40);
      vfill(c, GROUND - 20, H, [[0, '#140f18'], [1, '#07050a']]);
      // cahaya dari sumur
      const g = c.createLinearGradient(0, 600, 0, 200); g.addColorStop(0, 'rgba(255,215,150,0.45)'); g.addColorStop(1, 'rgba(255,215,150,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(300, 600); c.lineTo(420, 600); c.lineTo(480, 160); c.lineTo(240, 160); c.fill();
      dust(c, 4, s.t, [250, 200, 220, 400], 20, '255,225,170', 0.9);
      // tiang & katrol
      c.fillStyle = '#2a1e18'; c.fillRect(246, 430, 14, 180); c.fillRect(460, 430, 14, 180); c.fillRect(240, 420, 240, 14);
      c.strokeStyle = '#8a7a5a'; c.lineWidth = 3;
      const by = 520 + Math.sin(s.t * 1.1) * 8;
      c.beginPath(); c.moveTo(360, 434); c.lineTo(360, by); c.stroke();
      c.fillStyle = '#3a2a1e'; c.beginPath(); c.moveTo(344, by); c.lineTo(376, by); c.lineTo(370, by + 30); c.lineTo(350, by + 30); c.fill();
      // badan sumur
      const wl = c.createLinearGradient(220, 0, 500, 0); wl.addColorStop(0, '#46382f'); wl.addColorStop(0.5, '#5a4a3e'); wl.addColorStop(1, '#35291f');
      c.fillStyle = wl; c.fillRect(230, 600, 260, 200);
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
      for (let row = 0; row < 5; row++) { const y = 620 + row * 38; c.beginPath(); c.moveTo(230, y); c.lineTo(490, y); c.stroke(); for (let x = 230 + (row % 2) * 40; x < 490; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 38); c.stroke(); } }
      c.fillStyle = '#6a584a'; c.beginPath(); c.ellipse(360, 600, 130, 34, 0, 0, 6.283); c.fill();
      c.fillStyle = '#050407'; c.beginPath(); c.ellipse(360, 602, 108, 26, 0, 0, 6.283); c.fill();
      glow(c, 360, 604, 120, '255,215,150', 0.55 + 0.1 * Math.sin(s.t * 1.5));
    },
  },
  gua: {
    label: 'Mulut gua di malam hari',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#07080f'], [1, '#030305']]);
      const mouth = () => { c.beginPath(); c.moveTo(120, GROUND + 60); c.lineTo(120, 430); c.bezierCurveTo(120, 230, 230, 170, 360, 170); c.bezierCurveTo(490, 170, 600, 230, 600, 430); c.lineTo(600, GROUND + 60); c.closePath(); };
      c.save(); mouth(); c.clip();
      vfill(c, 160, H, [[0, '#0b1236'], [0.6, '#2a2c64'], [1, '#6a4a6a']], 100, 520);
      stars(c, 17, 40, s.t, [120, 170, 480, 400], 0.9);
      glow(c, 470, 300, 150, '230,235,255', 0.35); c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(470, 300, 28, 0, 6.283); c.fill();
      // bukit jauh
      c.fillStyle = '#10112a'; c.beginPath(); c.moveTo(100, GROUND); c.quadraticCurveTo(250, 640, 420, 720); c.quadraticCurveTo(520, 690, 620, GROUND); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(150,150,200,0.35)'; c.lineWidth = 5; mouth(); c.stroke();
      // tekstur batu
      const r = mulberry32(41); c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 2;
      for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * 600; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + r() * 40, y + r() * 30 - 15); c.stroke(); }
      vfill(c, GROUND, H, [[0, '#15131c'], [1, '#050407']]);
      lightBeam(c, 250, 600, 220, 40, 120, 480, GROUND + 80, 0.22, '170,180,255');
      nabi(c, 360, GROUND + 14, 1.1, s.t);
      dust(c, 9, s.t, [160, 300, 400, 500], 22, '200,210,255', 0.6);
    },
  },
  laut: {
    label: 'Laut & ombak (tongkat)',
    draw(c, s) {
      vfill(c, 0, 600, [[0, '#2a2548'], [0.6, '#b0607a'], [1, '#f3b27a']]);
      glow(c, 360, 570, 360, '255,200,140', 0.5);
      c.fillStyle = '#ffe3b0'; c.beginPath(); c.arc(360, 560, 58, 0, 6.283); c.fill();
      vfill(c, 560, H, [[0, '#3a3a62'], [0.4, '#1c2a48'], [1, '#050c18']]);
      for (let i = 0; i < 14; i++) { // pantulan matahari
        const y = 575 + i * 16, w = 110 - i * 5 + Math.sin(s.t * 2 + i) * 14;
        c.fillStyle = `rgba(255,214,150,${0.5 - i * 0.03})`; c.fillRect(360 - w / 2, y, w, 4);
      }
      [0, 1, 2, 3].forEach((i) => wave(c, 610 + i * 62, 7 + i * 5, 150 + i * 50, s.t * (0.9 + i * 0.25), ['rgba(40,60,100,0.55)', 'rgba(24,42,78,0.7)', 'rgba(14,28,58,0.85)', 'rgba(6,14,32,0.95)'][i]));
      c.fillStyle = '#0e0b12'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 770); c.quadraticCurveTo(90, 740, 190, 770); c.lineTo(260, GROUND + 20); c.lineTo(300, H); c.fill();
      nabi(c, 150, 770, 0.92, s.t, { staff: true, rim: 'rgba(255,200,150,0.6)' });
    },
  },
  kapal: {
    label: 'Kapal di tengah badai',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#090b14'], [1, '#2a3144']]);
      for (let i = 0; i < 6; i++) { const x = ((s.t * 14 + i * 160) % (W + 300)) - 150; c.fillStyle = 'rgba(14,16,28,0.75)'; c.beginPath(); c.ellipse(x, 120 + (i % 3) * 70, 190, 54, 0, 0, 6.283); c.fill(); }
      const ph = s.t % 7, fl = ph < 0.18 ? 1 - ph / 0.18 : 0;
      if (fl > 0) {
        c.fillStyle = `rgba(200,210,255,${fl * 0.3})`; c.fillRect(0, 0, W, GROUND);
        c.strokeStyle = `rgba(235,240,255,${fl})`; c.lineWidth = 4; c.beginPath(); c.moveTo(520, 90); c.lineTo(490, 210); c.lineTo(530, 230); c.lineTo(470, 380); c.stroke();
      }
      wave(c, 650, 14, 260, s.t * 1.2, '#10182a');
      c.save(); c.translate(360, 700); c.rotate(Math.sin(s.t * 0.9) * 0.05);
      c.fillStyle = '#1a1210'; c.beginPath(); c.moveTo(-230, -40); c.lineTo(230, -40); c.lineTo(180, 44); c.lineTo(-180, 44); c.closePath(); c.fill();
      c.fillStyle = '#241a14'; c.fillRect(-120, -125, 240, 86);
      c.fillStyle = '#1a1210'; c.beginPath(); c.moveTo(-138, -125); c.lineTo(0, -178); c.lineTo(138, -125); c.fill();
      c.fillStyle = '#ffcf8a'; c.fillRect(-76, -98, 26, 32); c.fillRect(50, -98, 26, 32);
      c.restore();
      glow(c, 360 - 63, 700 - 82, 110, '255,200,130', 0.4); glow(c, 360 + 63, 700 - 82, 110, '255,200,130', 0.4);
      wave(c, 735, 16, 200, s.t * 1.5 + 1, '#0b1220'); wave(c, 790, 20, 240, s.t * 1.1 + 2, '#060b16');
      c.strokeStyle = 'rgba(190,210,255,0.35)'; c.lineWidth = 2;
      const r = mulberry32(31);
      for (let i = 0; i < 70; i++) { const x = r() * W, y = ((r() * H + s.t * 700) % (H + 60)) - 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 36); c.stroke(); }
    },
  },
  gurun: {
    label: 'Padang pasir & kafilah',
    draw(c, s) {
      vfill(c, 0, 720, [[0, '#2a2548'], [0.5, '#a8556a'], [1, '#f4b074']]);
      glow(c, 500, 560, 380, '255,200,140', 0.55); c.fillStyle = '#ffe3b0'; c.beginPath(); c.arc(500, 560, 66, 0, 6.283); c.fill();
      wave(c, 640, 20, 420, 0.4, '#8a4a52', H); wave(c, 700, 26, 520, 1.5, '#5a3040', H);
      for (let i = 0; i < 3; i++) { const x = ((s.t * 26 + i * 150) % (W + 320)) - 160; camel(c, x, 735, 0.55, s.t + i, '#2a1822'); }
      wave(c, 780, 22, 380, 2.4, '#2d1a26', H);
      vfill(c, GROUND + 10, H, [[0, '#2d1a26'], [1, '#120a10']]);
      nabi(c, 560, 790, 0.75, s.t, { staff: true, rim: 'rgba(255,200,150,0.6)' });
    },
  },
  gunung: {
    label: 'Gunung & cahaya wahyu',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#12102e'], [0.5, '#5a3a68'], [1, '#f0a070']]);
      stars(c, 22, 40, s.t, [0, 0, W, 360], 0.7);
      c.fillStyle = '#3a2a50'; mountainPath(c, [[0, GROUND], [0, 560], [110, 480], [220, 600], [330, 520], [420, 620], [560, 500], [720, 600], [720, GROUND]]); c.fill();
      c.fillStyle = '#1e1530'; mountainPath(c, [[40, GROUND], [250, 520], [330, 430], [360, 300], [400, 440], [480, 520], [690, GROUND]]); c.fill();
      // cahaya wahyu
      const a = 0.38 + 0.08 * Math.sin(s.t * 1.4), g = c.createLinearGradient(0, 300, 0, 0); g.addColorStop(0, `rgba(255,225,160,${a})`); g.addColorStop(1, 'rgba(255,225,160,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(344, 300); c.lineTo(376, 300); c.lineTo(450, 0); c.lineTo(270, 0); c.fill();
      glow(c, 360, 300, 160, '255,225,160', 0.5);
      dust(c, 6, s.t, [290, 0, 140, 300], 18, '255,230,170', 0.9);
      c.fillStyle = 'rgba(240,200,190,0.2)';
      for (let i = 0; i < 3; i++) { const x = ((s.t * 18 + i * 260) % (W + 400)) - 200; c.beginPath(); c.ellipse(x, 600 + i * 50, 220, 22, 0, 0, 6.283); c.fill(); }
      c.fillStyle = '#120d1c'; c.fillRect(0, GROUND - 10, W, H);
      nabi(c, 360, 306, 0.3, s.t, { aura: 220 });
    },
  },
  kabah: {
    label: "Ka'bah & tawaf",
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#05060f'], [0.7, '#15183a'], [1, '#2a2a55']]);
      stars(c, 12, 70, s.t, [0, 0, W, 460], 0.9);
      vfill(c, GROUND - 60, H, [[0, '#1a1a30'], [1, '#07070f']]);
      c.fillStyle = 'rgba(240,230,200,0.10)'; c.beginPath(); c.ellipse(360, 790, 330, 74, 0, 0, 6.283); c.fill();
      const n = 28, ppl = (back) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + s.t * 0.16, sy = Math.sin(a); if ((sy < 0) !== back) continue;
          const x = 360 + Math.cos(a) * 300, y = 790 + sy * 66, k = 0.75 + 0.35 * sy;
          c.fillStyle = back ? 'rgba(225,215,195,0.55)' : 'rgba(240,232,212,0.9)';
          c.beginPath(); c.ellipse(x, y, 5 * k, 12 * k, 0, 0, 6.283); c.fill(); c.beginPath(); c.arc(x, y - 15 * k, 4 * k, 0, 6.283); c.fill();
        }
      };
      ppl(true);
      glow(c, 360, 520, 320, '255,210,140', 0.22);
      c.fillStyle = '#0c0b0e'; c.fillRect(250, 400, 200, 260);
      c.fillStyle = '#08070a'; c.beginPath(); c.moveTo(450, 400); c.lineTo(540, 422); c.lineTo(540, 650); c.lineTo(450, 660); c.fill();
      c.fillStyle = '#16161a'; c.beginPath(); c.moveTo(250, 400); c.lineTo(340, 380); c.lineTo(540, 422); c.lineTo(450, 400); c.fill();
      const gg = lin(c, 0, 440, 0, 480, [[0, '#8a6a30'], [0.5, '#f0cf8a'], [1, '#8a6a30']]);
      c.fillStyle = gg; c.fillRect(250, 440, 200, 36);
      c.beginPath(); c.moveTo(450, 440); c.lineTo(540, 460); c.lineTo(540, 494); c.lineTo(450, 476); c.fill();
      c.fillStyle = '#e8c88a'; c.fillRect(332, 530, 52, 112); c.fillStyle = '#7a5a28'; c.fillRect(340, 540, 36, 96);
      c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 2;
      for (let x = 262; x < 450; x += 26) { c.beginPath(); c.moveTo(x, 476); c.lineTo(x, 660); c.stroke(); }
      ppl(false);
    },
  },
  api: {
    label: 'Api besar (cahaya sejuk)',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#0a0608'], [1, '#240e08']]);
      glow(c, 360, 640, 520, '255,120,40', 0.45);
      const flames = (n, hMul, alpha, off) => {
        for (let i = 0; i < n; i++) {
          const x = -20 + i * (W / (n - 1)), base = GROUND + 30, h = (240 + 130 * Math.sin(i * 1.7 + off) + 36 * Math.sin(s.t * 3 + i + off)) * hMul;
          const sw = Math.sin(s.t * 3.4 + i) * 16;
          c.fillStyle = lin(c, 0, base, 0, base - h, [[0, `rgba(255,224,110,${alpha})`], [0.5, `rgba(240,110,30,${alpha * 0.9})`], [1, 'rgba(200,40,10,0)']]);
          c.beginPath(); c.moveTo(x - 56, base); c.quadraticCurveTo(x - 34 + sw, base - h * 0.5, x + sw * 1.4, base - h); c.quadraticCurveTo(x + 34 + sw, base - h * 0.5, x + 56, base); c.closePath(); c.fill();
        }
      };
      flames(11, 1.15, 0.9, 0);
      glow(c, 360, 520, 240, '190,225,255', 0.4);
      nabi(c, 360, GROUND - 20, 1.1, s.t, { rgb: '200,230,255', rim: 'rgba(200,230,255,0.7)' });
      flames(13, 0.55, 0.85, 2);
      const r = mulberry32(2);
      for (let i = 0; i < 26; i++) { const x = r() * W, y = H * 0.9 - (((r() * 600) + s.t * (60 + r() * 60)) % 760); c.fillStyle = `rgba(255,190,90,${0.8 * r()})`; c.beginPath(); c.arc(x + Math.sin(s.t + i) * 10, y, 1.5 + r() * 2, 0, 6.283); c.fill(); }
    },
  },
  kotaKuno: {
    label: 'Kota kuno di senja',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#2a2548'], [0.55, '#9a5a62'], [1, '#f0a868']]);
      glow(c, 200, 600, 260, '255,200,140', 0.4);
      const row = (base, seed, col, scale, lit) => {
        const r = mulberry32(seed); let x = -20;
        while (x < W) {
          const w = (70 + r() * 70) * scale, h = (90 + r() * 120) * scale;
          c.fillStyle = col; c.fillRect(x, base - h, w, h + 4);
          if (r() > 0.55) { c.beginPath(); c.ellipse(x + w / 2, base - h, w * 0.4, w * 0.32, 0, Math.PI, 6.283); c.fill(); }
          if (lit) { c.fillStyle = 'rgba(255,205,130,0.9)'; c.beginPath(); c.roundRect(x + w * 0.35, base - h * 0.5, w * 0.22, h * 0.3, [8, 8, 0, 0]); c.fill(); }
          x += w + 6 + r() * 12;
        }
      };
      row(GROUND - 70, 3, '#3a2638', 0.8, false); row(GROUND, 7, '#1a1119', 1.05, true);
      palm(c, 70, GROUND + 6, 1.1, s.t, '#120c14'); palm(c, 650, GROUND + 6, 1.25, s.t + 1, '#120c14');
      vfill(c, GROUND, H, [[0, '#1a1119'], [1, '#07050a']]);
      [200, 420].forEach((x) => { glow(c, x, GROUND + 30, 70, '255,200,130', 0.45 + 0.1 * Math.sin(s.t * 3 + x)); });
    },
  },
  bukitBintang: {
    label: 'Bukit & langit berbintang',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#050720'], [1, '#26285e']]);
      c.save(); c.translate(360, 300); c.rotate(-0.5); const mg = c.createRadialGradient(0, 0, 10, 0, 0, 420); mg.addColorStop(0, 'rgba(200,190,255,0.22)'); mg.addColorStop(1, 'rgba(200,190,255,0)');
      c.fillStyle = mg; c.scale(2.2, 0.5); c.beginPath(); c.arc(0, 0, 420, 0, 6.283); c.fill(); c.restore();
      stars(c, 21, 130, s.t, [0, 0, W, GROUND - 60]);
      glow(c, 520, 230, 170, '220,225,255', 0.3); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.arc(545, 218, 40, 0, 6.283); c.clip('evenodd');
      c.fillStyle = '#f2ead2'; c.beginPath(); c.arc(520, 230, 44, 0, 6.283); c.fill(); c.restore();
      const ph = (s.t % 6) / 6;
      if (ph < 0.14) { const k = ph / 0.14, x = 80 + k * 320, y = 100 + k * 170; c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 90, y - 50); c.stroke(); }
      c.fillStyle = '#06071a'; c.beginPath(); c.moveTo(0, GROUND); c.lineTo(0, 700); c.bezierCurveTo(150, 640, 330, 650, 460, 720); c.bezierCurveTo(560, 760, 660, 740, 720, 700); c.lineTo(720, GROUND); c.fill();
      vfill(c, GROUND - 4, H, [[0, '#06071a'], [1, '#020208']]);
      nabi(c, 250, 690, 0.8, s.t, { rim: 'rgba(200,210,255,0.6)', rgb: '210,220,255' });
    },
  },
  paus: {
    label: 'Di dalam laut (ikan paus)',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#0c3a4a'], [0.5, '#082230'], [1, '#02070c']]);
      for (let i = 0; i < 6; i++) {
        const x = 60 + i * 120 + Math.sin(s.t * 0.4 + i) * 20, a = 0.07 + 0.03 * Math.sin(s.t + i);
        c.fillStyle = `rgba(170,230,230,${a})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 50, 0); c.lineTo(x + 330, 1280); c.lineTo(x + 40, 1280); c.fill();
      }
      c.save(); c.translate(360 + Math.sin(s.t * 0.4) * 30, 540 + Math.sin(s.t * 0.7) * 14); c.rotate(Math.sin(s.t * 0.5) * 0.03);
      c.fillStyle = '#0a1d2b';
      c.beginPath(); c.moveTo(-250, 20); c.bezierCurveTo(-240, -110, 80, -130, 240, -25); c.lineTo(240, 5); c.bezierCurveTo(100, 100, -200, 110, -250, 20); c.fill();
      c.fillStyle = 'rgba(120,170,190,0.18)'; c.beginPath(); c.moveTo(-230, 36); c.bezierCurveTo(-120, 80, 80, 70, 230, 0); c.lineTo(230, 5); c.bezierCurveTo(100, 100, -200, 110, -250, 20); c.fill();
      c.save(); c.translate(240, -10); c.rotate(Math.sin(s.t * 1.5) * 0.25); c.fillStyle = '#0a1d2b';
      c.beginPath(); c.ellipse(44, -26, 56, 14, -0.5, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(44, 26, 56, 14, 0.5, 0, 6.283); c.fill(); c.restore();
      c.fillStyle = '#9fd8e0'; c.beginPath(); c.arc(-200, -2, 4, 0, 6.283); c.fill();
      glow(c, -20, 20, 90, '255,220,150', 0.5 + 0.1 * Math.sin(s.t * 1.8));
      c.restore();
      const r = mulberry32(13);
      for (let i = 0; i < 28; i++) { const x = r() * W, y = H - (((r() * H) + s.t * (30 + r() * 50)) % (H + 40)); c.strokeStyle = 'rgba(190,240,240,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + Math.sin(s.t + i) * 8, y, 2 + r() * 5, 0, 6.283); c.stroke(); }
    },
  },
};

for (const [k, v] of Object.entries(SCENES2)) v.group = 'nabi';
export const POOL_NABI_UMUM = ['kotaKuno', 'gurun', 'bukitBintang', 'gunung', 'gua'];
