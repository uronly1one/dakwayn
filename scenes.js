// dakwayn — model motion "Senja Sujud": pustaka adegan vektor
import {
  W, H, GROUND, PAL, mulberry32, clamp, lerp, smooth, easeOut, lin, vfill, glow, stars, dust,
  windowArch, lightBeam, room, rugSide, sujud, sitBack, standing, hand, setLetterSpacing,
} from './draw.js';
import { SCENES2, POOL_NABI_UMUM } from './scenes2.js';

const SKY = {
  dusk: [[0, '#2a2f5c'], [0.55, '#9a6a6a'], [1, '#f0b070']],
  night: [[0, '#0a0d2a'], [1, '#2b2b6a']],
  dawn: [[0, '#3b3a6e'], [0.6, '#d9926a'], [1, '#ffd89a']],
  rain: [[0, '#0d1430'], [1, '#2a3558']],
};

// ruangan + jendela + cahaya, dipakai beberapa adegan
function roomScene(c, s, o) {
  const win = o.win || { x: 250, y: 190, w: 220, h: 380 };
  room(c);
  const sunY = o.sun ? o.sun.y - (o.sun.rise ? s.p * 0.12 : 0) : null;
  windowArch(c, win.x, win.y, win.w, win.h, {
    sky: SKY[o.sky || 'dusk'], t: s.t, stars: o.sky === 'night' || o.sky === 'rain',
    rain: o.sky === 'rain', sun: o.sun ? { y: sunY, a: 1 } : null,
  });
  if (o.beam !== 0) {
    const sway = Math.sin(s.t * 0.4) * 12;
    lightBeam(c, win.x, win.y, win.w, win.h, win.x - 120 + sway, win.w + 300, GROUND, o.beam ?? 0.42,
      o.sky === 'night' || o.sky === 'rain' ? '150,170,255' : '255,206,140');
    dust(c, 11, s.t, [win.x - 140, win.y + win.h * 0.4, win.w + 320, GROUND - win.y - win.h * 0.4], 26,
      o.sky === 'night' ? '190,205,255' : '255,222,170');
  }
}

export const SCENES = {
  // ---- ruangan ----
  jendela: {
    label: 'Jendela & sajadah kosong',
    draw(c, s) {
      roomScene(c, s, { sky: 'dusk', sun: { y: 0.62 } });
      rugSide(c, 300, GROUND + 22, 300);
    },
  },
  sujud: {
    label: 'Sujud (cahaya jendela)',
    draw(c, s) {
      roomScene(c, s, { sky: 'dusk', sun: { y: 0.66, rise: true }, win: { x: 410, y: 170, w: 210, h: 360 } });
      rugSide(c, 340, GROUND + 18, 470);
      sujud(c, 380, GROUND + 28, 1.28, s.t);
    },
  },
  sujudMalam: {
    label: 'Sujud di bawah bulan',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#060820'], [0.7, '#141a45'], [1, '#232a5e']]);
      stars(c, 3, 90, s.t, [0, 0, W, GROUND - 120]);
      // bulan sabit
      const mx = 150, my = 190;
      glow(c, mx, my, 120, '170,190,255', 0.32);
      c.fillStyle = '#f2ead2'; c.beginPath(); c.arc(mx, my, 34, 0, 6.283); c.fill();
      c.fillStyle = '#0c1030'; c.beginPath(); c.arc(mx + 17, my - 6, 31, 0, 6.283); c.fill();
      // bukit + masjid
      c.fillStyle = '#080a1e';
      c.beginPath(); c.moveTo(0, GROUND - 40); c.quadraticCurveTo(200, GROUND - 90, 420, GROUND - 40);
      c.lineTo(W, GROUND - 70); c.lineTo(W, GROUND); c.lineTo(0, GROUND); c.fill();
      masjidSil(c, 560, GROUND - 60, 0.9, '#080a1e', true);
      vfill(c, GROUND, H, [[0, '#10122c'], [1, '#05060f']]);
      rugSide(c, 330, GROUND + 22, 380, 0.4);
      sujud(c, 380, GROUND + 32, 1.22, s.t, { color: '#8f8b9a', dark: '#605d70', light: '#aeb0c8', cap: '#d9d8e6' });
    },
  },
  doa: {
    label: 'Duduk berdoa (dari belakang)',
    draw(c, s) {
      roomScene(c, s, { sky: 'dawn', sun: { y: 0.7, rise: true }, win: { x: 250, y: 170, w: 220, h: 380 }, beam: 0.34 });
      rugSide(c, 360, GROUND + 22, 260, 0.6);
      sitBack(c, 360, GROUND + 26, 1.5, s.t, smooth((s.t - 0.6) / 1.2), { rim: 'rgba(255,200,140,0.6)', color: '#1a1315' });
    },
  },
  hujan: {
    label: 'Sendiri di jendela hujan',
    draw(c, s) {
      roomScene(c, s, { sky: 'rain', win: { x: 215, y: 170, w: 290, h: 470 }, beam: 0.18 });
      sitBack(c, 360, GROUND + 28, 1.55, s.t, 0, { color: '#0d0f1d', rim: 'rgba(140,160,240,0.6)' });
    },
  },
  // ---- tangan ----
  tangan: {
    label: 'Tangan menengadah',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#120d0b'], [1, '#050404']]);
      const a = smooth(s.t / 1.5);
      glow(c, 360, 330, 420, '255,190,110', 0.38 + 0.08 * Math.sin(s.t * 1.2));
      dust(c, 5, s.t, [120, 120, 480, 520], 40, '255,215,160', 0.9);
      const rise = (1 - a) * 90 + Math.sin(s.t * 1.1) * 4;
      hand(c, 235, 520 + rise, 1.0, 1, s.t);
      hand(c, 485, 520 + rise, 1.0, -1, s.t);
    },
  },
  // ---- waktu ----
  jam: {
    label: 'Jam dinding berputar',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#14100d'], [1, '#080605']]);
      glow(c, 360, 420, 360, '255,190,120', 0.16);
      const cx = 360, cy = 420, R = 190;
      c.fillStyle = '#9a7c52'; c.beginPath(); c.arc(cx, cy, R + 16, 0, 6.283); c.fill();
      c.fillStyle = '#0d0b0a'; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.fill();
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * 6.283, big = i % 5 === 0;
        c.strokeStyle = big ? '#d8c9a8' : '#6d6150'; c.lineWidth = big ? 5 : 2;
        c.beginPath();
        c.moveTo(cx + Math.sin(a) * (R - (big ? 26 : 14)), cy - Math.cos(a) * (R - (big ? 26 : 14)));
        c.lineTo(cx + Math.sin(a) * (R - 6), cy - Math.cos(a) * (R - 6)); c.stroke();
      }
      const m = s.t * 0.9, h = 5.2 + m / 12;
      const hand_ = (a, len, w, col) => {
        c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx - Math.sin(a) * 22, cy + Math.cos(a) * 22);
        c.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); c.stroke();
      };
      hand_(h, R * 0.5, 11, '#efe6d2'); hand_(m, R * 0.76, 7, '#efe6d2'); hand_(s.t * 3.2, R * 0.82, 3, '#d98a5c');
      c.fillStyle = '#d98a5c'; c.beginPath(); c.arc(cx, cy, 9, 0, 6.283); c.fill();
      // busur gerak
      c.strokeStyle = 'rgba(232,200,138,0.55)'; c.lineWidth = 4;
      c.beginPath(); c.arc(cx, cy, R + 40, s.t * 1.4, s.t * 1.4 + 1.1); c.stroke();
      stars(c, 9, 30, s.t, [0, 0, W, 300], 0.6);
    },
  },
  jamPasir: {
    label: 'Jam pasir',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#14100d'], [1, '#080605']]);
      glow(c, 360, 420, 300, '255,190,120', 0.14);
      const cx = 360, top = 190, bot = 650, gw = 150, k = clamp((s.t % 9) / 9);
      c.fillStyle = '#16110f';
      c.strokeStyle = '#b99a62'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(cx - gw, top + 14); c.lineTo(cx + gw, top + 14); c.lineTo(cx + 10, (top + bot) / 2); c.lineTo(cx + gw, bot - 14);
      c.lineTo(cx - gw, bot - 14); c.lineTo(cx - 10, (top + bot) / 2); c.closePath(); c.fill(); c.stroke();
      // pasir atas
      c.save(); c.beginPath();
      c.moveTo(cx - gw + 8, top + 20); c.lineTo(cx + gw - 8, top + 20); c.lineTo(cx + 8, (top + bot) / 2 - 4); c.lineTo(cx - 8, (top + bot) / 2 - 4); c.closePath(); c.clip();
      c.fillStyle = '#d9b97c';
      c.fillRect(cx - gw, lerp(top + 120, (top + bot) / 2, k), gw * 2, 400);
      c.restore();
      // pasir bawah
      c.save(); c.beginPath();
      c.moveTo(cx - 8, (top + bot) / 2 + 4); c.lineTo(cx + 8, (top + bot) / 2 + 4); c.lineTo(cx + gw - 8, bot - 20); c.lineTo(cx - gw + 8, bot - 20); c.closePath(); c.clip();
      c.fillStyle = '#d9b97c';
      const lvl = lerp(bot - 20, bot - 190, k);
      c.beginPath(); c.moveTo(cx - gw, bot - 20); c.lineTo(cx - 6, lvl); c.lineTo(cx + 6, lvl); c.lineTo(cx + gw, bot - 20); c.fill();
      c.restore();
      // butir jatuh
      c.fillStyle = '#e6c78a';
      for (let i = 0; i < 14; i++) c.fillRect(cx - 1.5, (top + bot) / 2 + ((s.t * 220 + i * 17) % 170), 3, 5);
      // pelat
      c.fillStyle = '#9a7c52';
      c.beginPath(); c.roundRect(cx - gw - 18, top - 8, gw * 2 + 36, 24, 6); c.fill();
      c.beginPath(); c.roundRect(cx - gw - 18, bot - 16, gw * 2 + 36, 24, 6); c.fill();
    },
  },
  // ---- kota & langit ----
  kota: {
    label: 'Kota & matahari terbit',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#2a2548'], [0.5, '#8a4f5e'], [1, '#f0a868']]);
      const sy = lerp(GROUND + 60, GROUND - 120, smooth(s.p));
      glow(c, 330, sy, 340, '255,200,130', 0.5);
      c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(330, sy, 58, 0, 6.283); c.fill();
      // burung
      c.strokeStyle = '#2a1a22'; c.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const bx = ((s.t * 38 + i * 120) % (W + 160)) - 80, by = 200 + i * 34 + Math.sin(s.t * 2 + i) * 6;
        const f = Math.sin(s.t * 7 + i) * 6;
        c.beginPath(); c.moveTo(bx - 12, by - f); c.quadraticCurveTo(bx - 4, by - 8, bx, by); c.quadraticCurveTo(bx + 4, by - 8, bx + 12, by - f); c.stroke();
      }
      skyline(c, 7, GROUND, '#1b1420', 1);
      vfill(c, GROUND, H, [[0, '#1a1117'], [1, '#09070a']]);
      traffic(c, s.t, GROUND + 38);
    },
  },
  kotaMalam: {
    label: 'Kota malam & bulan',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#0d1030'], [0.6, '#2c2a5a'], [1, '#6a4a6a']]);
      stars(c, 4, 50, s.t, [0, 0, W, 420], 0.8);
      glow(c, 160, 200, 200, '255,225,170', 0.3);
      c.fillStyle = '#f6e3b0'; c.beginPath(); c.arc(160, 200, 34, 0, 6.283); c.fill();
      skyline(c, 12, GROUND, '#14111f', 1.2);
      vfill(c, GROUND, H, [[0, '#15111c'], [1, '#07060a']]);
      traffic(c, s.t, GROUND + 38);
    },
  },
  adzan: {
    label: 'Adzan berkumandang',
    draw(c, s) {
      vfill(c, 0, GROUND + 100, [[0, '#2a2650'], [0.55, '#7a4a6c'], [1, '#e89a6a']]);
      stars(c, 6, 28, s.t, [0, 0, W, 320], 0.7);
      // gelombang suara
      const mx = 360, my = 330;
      for (let i = 0; i < 4; i++) {
        const ph = ((s.t * 0.55 + i / 4) % 1), r = 50 + ph * 330, a = (1 - ph) * 0.85;
        c.strokeStyle = `rgba(243,234,216,${a})`; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.arc(mx, my, r, -0.75, 0.75); c.stroke();
        c.beginPath(); c.arc(mx, my, r, Math.PI - 0.75, Math.PI + 0.75); c.stroke();
      }
      // menara
      c.fillStyle = '#1a1424';
      c.fillRect(342, 360, 36, GROUND - 360);
      c.fillRect(332, 340, 56, 22);
      c.beginPath(); c.moveTo(344, 340); c.lineTo(360, 270); c.lineTo(376, 340); c.fill();
      c.fillRect(358, 250, 4, 28);
      c.fillStyle = '#ffd493'; c.beginPath(); c.roundRect(354, 300, 12, 26, 5); c.fill();
      masjidSil(c, 130, GROUND, 1.15, '#1a1424', false);
      masjidSil(c, 600, GROUND, 0.85, '#1a1424', false);
      vfill(c, GROUND - 2, H, [[0, '#120d16'], [1, '#07050a']]);
    },
  },
  jalan: {
    label: 'Jalan cahaya menuju cakrawala',
    draw(c, s) {
      vfill(c, 0, GROUND, [[0, '#1a1330'], [0.5, '#6a4262'], [1, '#f2a46c']]);
      glow(c, 360, GROUND, 460, '255,190,120', 0.55 + 0.05 * Math.sin(s.t));
      c.fillStyle = '#0f0b12'; c.fillRect(0, GROUND, W, H - GROUND);
      // jalur cahaya
      const g = c.createLinearGradient(0, GROUND, 0, H);
      g.addColorStop(0, 'rgba(255,200,140,0.75)'); g.addColorStop(1, 'rgba(255,200,140,0.04)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(340, GROUND); c.lineTo(380, GROUND); c.lineTo(640, H); c.lineTo(80, H); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.5)';
      [[-1, 0.2], [1, 0.2], [-1, 0.55], [1, 0.55]].forEach(([d, k]) => {
        const y = lerp(GROUND, H, k), x = 360 + d * lerp(14, 250, k);
        c.fillRect(x - 3, y - 36 * (0.4 + k), 6, 36 * (0.4 + k));
      });
      const bob = Math.sin(s.t * 2.4) * 1.5;
      standing(c, 360, GROUND + 150 + bob, 1.1, { color: '#0d0a0f', rim: 'rgba(255,200,140,0.5)' });
    },
  },
  // ---- sajadah ----
  sajadah: {
    label: 'Sajadah (dari atas)',
    draw(c, s) {
      vfill(c, 0, H, [[0, '#17110e'], [1, '#0b0806']]);
      const x = 190, y = 120, w = 340, h = 600;
      c.fillStyle = PAL.rugDark; c.fillRect(x - 6, y - 6, w + 12, h + 12);
      c.fillStyle = PAL.rug; c.fillRect(x, y, w, h);
      c.strokeStyle = PAL.rugLine; c.lineWidth = 4; c.strokeRect(x + 16, y + 16, w - 32, h - 32);
      c.lineWidth = 2; c.strokeRect(x + 30, y + 30, w - 60, h - 60);
      // mihrab
      c.strokeStyle = PAL.rugLine; c.lineWidth = 5;
      const mx = x + w / 2;
      c.beginPath(); c.moveTo(mx - 90, y + 360); c.lineTo(mx - 90, y + 190); c.quadraticCurveTo(mx - 90, y + 110, mx, y + 80);
      c.quadraticCurveTo(mx + 90, y + 110, mx + 90, y + 190); c.lineTo(mx + 90, y + 360); c.stroke();
      [34, 20, 8].forEach((r) => { c.beginPath(); c.arc(mx, y + 200, r, 0, 6.283); c.stroke(); });
      // jumbai
      c.strokeStyle = '#d2b48c'; c.lineWidth = 2;
      for (let i = 0; i < 40; i++) {
        const fx = x + 4 + i * ((w - 8) / 39);
        c.beginPath(); c.moveTo(fx, y - 6); c.lineTo(fx, y - 20); c.moveTo(fx, y + h + 6); c.lineTo(fx, y + h + 20); c.stroke();
      }
      // cahaya menyapu
      const sx = lerp(-200, W + 100, smooth((s.t % 8) / 8));
      c.save(); c.globalAlpha = 0.16; c.fillStyle = '#ffd9a0';
      c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + 110, 0); c.lineTo(sx - 60, H); c.lineTo(sx - 170, H); c.fill();
      c.restore();
      dust(c, 14, s.t, [0, 0, W, 800], 24, '255,222,170', 0.6);
    },
  },
  // ---- dalil ----
  dalil: {
    label: 'Dalil (tulisan Arab)',
    draw(c, s, it) {
      vfill(c, 0, H, [[0, '#100c0a'], [1, '#080605']]);
      const x = 120, y = 170, w = 480, h = 640;
      glow(c, 360, 480, 380, '255,190,120', 0.22 + 0.05 * Math.sin(s.t));
      c.strokeStyle = 'rgba(232,200,138,0.8)';
      c.lineWidth = 3; archPath2(c, x, y, w, h); c.stroke();
      c.lineWidth = 2; c.strokeStyle = 'rgba(232,200,138,0.4)'; archPath2(c, x + 14, y + 14, w - 28, h - 28); c.stroke();
      dust(c, 8, s.t, [x, y, w, h], 30, '255,222,170', 0.7);
      // teks arab
      const text = it?.arabic || '';
      c.save();
      c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
      c.font = '54px Amiri, serif';
      const lines = wrapWords(c, text, w - 110);
      const lh = 96, y0 = 470 - ((lines.length - 1) * lh) / 2;
      lines.forEach((ln, i) => {
        c.globalAlpha = smooth((s.t - 0.4 - i * 0.55) / 0.8);
        c.fillText(ln, 360, y0 + i * lh);
      });
      c.restore();
      if (it?.source) {
        c.save(); c.globalAlpha = smooth((s.t - 1.2) / 0.8);
        c.fillStyle = PAL.gold; c.font = '600 22px Outfit, sans-serif'; c.textAlign = 'center';
        setLetterSpacing(c, 1.5); c.fillText(it.source, 360, y + h - 56); c.restore();
      }
    },
  },
  // ---- judul & penutup ----
  judul: { label: 'Kartu judul', draw: (c, s, it) => titleCard(c, s, it, false) },
  penutup: { label: 'Kartu penutup', draw: (c, s, it) => titleCard(c, s, it, true) },
};

export const SCENE_ORDER = ['jendela', 'sujud', 'kota', 'jam', 'doa', 'adzan', 'sujudMalam', 'sajadah', 'hujan', 'jamPasir', 'tangan', 'kotaMalam', 'jalan'];

// ---- helper adegan ----
function archPath2(c, x, y, w, h) {
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + h * 0.36);
  c.quadraticCurveTo(x, y + h * 0.1, x + w / 2, y);
  c.quadraticCurveTo(x + w, y + h * 0.1, x + w, y + h * 0.36);
  c.lineTo(x + w, y + h);
}

function wrapWords(c, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean), lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function masjidSil(c, x, base, s, col, lit) {
  c.save(); c.translate(x, base); c.scale(s, s);
  c.fillStyle = col;
  c.beginPath(); c.ellipse(0, -70, 95, 95, 0, Math.PI, 6.283); c.fill();
  c.fillRect(-100, -72, 200, 72);
  c.fillRect(-4, -190, 8, 28);
  c.beginPath(); c.arc(0, -170, 7, 0, 6.283); c.fill();
  c.fillStyle = lit ? '#ffcf8a' : '#e9a572';
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(i * 24 - 7, -6); c.lineTo(i * 24 - 7, -34); c.quadraticCurveTo(i * 24, -46, i * 24 + 7, -34); c.lineTo(i * 24 + 7, -6); c.fill();
  }
  c.restore();
}

function skyline(c, seed, base, col, density) {
  const r = mulberry32(seed);
  let x = -10;
  const bl = [];
  while (x < W) {
    const w = 38 + r() * 56, h = 70 + r() * 260 * density;
    bl.push([x, w, h]); x += w + 2 + r() * 8;
  }
  c.fillStyle = col;
  bl.forEach(([bx, w, h]) => c.fillRect(bx, base - h, w, h + 2));
  const r2 = mulberry32(seed + 99);
  bl.forEach(([bx, w, h]) => {
    for (let wy = base - h + 14; wy < base - 14; wy += 22) for (let wx = bx + 8; wx < bx + w - 10; wx += 16) {
      if (r2() > 0.9) { c.fillStyle = 'rgba(255,205,130,0.85)'; c.fillRect(wx, wy, 6, 9); }
    }
  });
}

function traffic(c, t, y) {
  const r = mulberry32(33);
  for (let i = 0; i < 9; i++) {
    const sp = 40 + r() * 60, w = 24 + r() * 26, yy = y + (i % 3) * 22;
    const x = (((r() * (W + 100)) + t * sp * (i % 2 ? -1 : 1)) % (W + 100) + (W + 100)) % (W + 100) - 50;
    c.fillStyle = i % 2 ? '#c1544a' : '#d8bf8a';
    c.beginPath(); c.roundRect(x, yy, w, 6, 3); c.fill();
  }
}

function titleCard(c, s, it, end) {
  vfill(c, 0, H, [[0, '#1a130f'], [0.6, '#0d0907'], [1, '#050403']]);
  stars(c, 15, 40, s.t, [0, 0, W, 760], 0.7);
  glow(c, 360, 560, 440, '255,190,120', 0.22 + 0.04 * Math.sin(s.t));
  // bulan sabit kecil
  const a = smooth(s.t / 1.2);
  c.save(); c.globalAlpha = a;
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(360, 330, 30, 0, 6.283); c.fill();
  c.fillStyle = '#17110d'; c.beginPath(); c.arc(374, 324, 27, 0, 6.283); c.fill();
  c.restore();
  c.save();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const main = end ? (it.author || it.title) : it.title;
  const sub = end ? it.title : (it.author || '');
  c.globalAlpha = smooth((s.t - 0.3) / 1.0);
  c.fillStyle = PAL.cream; c.font = '600 54px Cinzel, serif'; setLetterSpacing(c, 4);
  const lines = wrapUpper(c, (main || '').toUpperCase(), 600);
  lines.forEach((ln, i) => c.fillText(ln, 360, 520 + (i - (lines.length - 1) / 2) * 70));
  const yb = 520 + (lines.length / 2) * 70 + 34;
  c.globalAlpha = smooth((s.t - 0.8) / 0.8);
  c.strokeStyle = PAL.goldDim; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(300, yb); c.lineTo(420, yb); c.stroke();
  c.fillStyle = PAL.gold; c.font = '600 24px Cinzel, serif'; setLetterSpacing(c, 3);
  c.fillText((sub || '').toUpperCase(), 360, yb + 44);
  c.restore();
}

function wrapUpper(c, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean), lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

// ---- gabung adegan, grup, tema ----
Object.assign(SCENES, SCENES2);
Object.entries(SCENES).forEach(([k, v]) => { if (!v.group) v.group = ['judul', 'penutup', 'dalil'].includes(k) ? 'kartu' : 'ibadah'; });
export const GROUP_LABEL = { ibadah: 'Ibadah & renungan', nabi: 'Kisah Nabi & Rasul' };

export const THEMES = {
  ibadah: { label: 'Keagamaan & ibadah', desc: 'Sujud, masjid, adzan, doa', pool: SCENE_ORDER, ready: true },
  nabi: { label: 'Kisah Nabi & Rasul', desc: 'Penjara, gua, laut, gurun, api', pool: POOL_NABI_UMUM, ready: true },
  motivasi: { label: 'Motivasi & nasihat', desc: 'Segera', pool: SCENE_ORDER, ready: false },
  ilmu: { label: 'Pembelajaran & ilmu', desc: 'Segera', pool: SCENE_ORDER, ready: false },
};

// kamus kata kunci -> adegan (urutan = prioritas; yang spesifik di atas)
const KEYMAP = [
  // kisah Nabi
  [/\bpenjara\b|\bbui\b|dipenjara|dibui|terkurung|\bsel\b|jeruji|fitnah|zulaikha|zulaykha/i, ['penjara']],
  [/\bsumur\b|dilempar|dicampakkan|\bgubuk\b/i, ['sumur']],
  [/\bgua\b|\bgoa\b|\bhira\b|\btsur\b|ashabul\s*kahfi|ashabul|bersembunyi|\bkahfi\b/i, ['gua']],
  [/firaun|fir'?aun|laut\b|samudra|ombak|membelah|menyeberang|bani\s*israil|\bmusa\b|tongkat/i, ['laut']],
  [/bahtera|\bkapal\b|\bnuh\b|banjir|topan|badai|\bperahu\b/i, ['kapal']],
  [/\bapi\b|dibakar|membakar|namrud|nimrud/i, ['api']],
  [/ka.?bah|\bhaji\b|tawaf|\bmekah\b|\bmakkah\b|baitullah|\bhajar\b|zamzam|\bismail\b/i, ['kabah']],
  [/\bikan\b|\bpaus\b|\byunus\b|perut\s*ikan|dzun\s*nun/i, ['paus']],
  [/gunung|\bbukit\b|\bsinai\b|\bthur\b|\buhud\b|wahyu|jibril|turun\s*wahyu/i, ['gunung']],
  [/padang\s*pasir|gurun|\bunta\b|kafilah|\bhijrah\b|madinah|musafir/i, ['gurun']],
  [/negeri|\bkaum\b|\braja\b|istana|\bluth\b|\bsodom\b|tsamud|\bsyuaib\b|madyan|\bmesir\b|\bkerajaan\b|menteri/i, ['kotaKuno']],
  [/\bbintang\b|\bbulan\b|mencari\s*tuhan|langit/i, ['bukitBintang', 'sujudMalam']],
  // ibadah & renungan
  [/sujud|dahi|sajadah|tersungkur/i, ['sujud', 'sajadah']],
  [/adzan|azan|masjid|panggilan/i, ['adzan']],
  [/\bjam\b|detik|menit|jadwal|tergesa|terburu|menunda/i, ['jam']],
  [/umur|usia|ajal|\bmati\b|kematian|sisa\s*hidup|habis/i, ['jamPasir', 'jalan']],
  [/malam|tahajud|sepertiga|sunyi|\bsepi\b/i, ['sujudMalam', 'kotaMalam']],
  [/shalat|salat|sholat/i, ['sajadah', 'adzan', 'sujud']],
  [/\bdoa\b|berdoa|memohon|meminta|ampun|taubat|tobat/i, ['tangan', 'doa']],
  [/hujan|air\s*mata|menangis|sedih|sendiri|lelah|ujian/i, ['hujan']],
  [/dunia|\bkota\b|matahari|\bpagi\b|dhuha|rezeki|\bkerja\b|sibuk/i, ['kota']],
  [/\bjalan\b|perjalanan|pulang|akhirat|menuju/i, ['jalan']],
];

// runLen = berapa kalimat berturut-turut sudah memakai adegan prev
export function autoScene(text, idx, prev, theme = 'ibadah', runLen = 0) {
  const cands = []; const lim = theme === 'nabi' ? 3 : 2;
  for (const [re, opts] of KEYMAP) if (re.test(text)) opts.forEach((_, k) => cands.push(opts[(idx + k) % opts.length]));
  if (cands.length) {
    if (prev && cands.includes(prev) && runLen < lim) return prev;
    return cands.find((k) => k !== prev) || cands[0];
  }
  if (prev && prev !== 'dalil' && runLen < lim) return prev; // lanjutkan latar cerita
  const pool = (THEMES[theme] || THEMES.ibadah).pool.filter((k) => k !== prev);
  return pool[idx % pool.length];
}
