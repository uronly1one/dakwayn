// dakwayn — helper menggambar (kanvas virtual 720x1280, rasio 9:16)
export const W = 720;
export const H = 1280;
export const GROUND = 810; // garis lantai

export const PAL = {
  gold: '#e8c88a',
  goldDim: '#b99a62',
  cream: '#f3ead8',
  frame: '#a8875c',
  body: '#9c9082',
  bodyDark: '#6e665b',
  bodyLight: '#b7ab9b',
  skin: '#c89e7a',
  skinDark: '#a57b5b',
  cap: '#ddd4c6',
  rug: '#7b2f29',
  rugDark: '#5a201d',
  rugLine: '#c98c6c',
};

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);

export function lin(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}

export function vfill(c, y0, y1, stops, x = 0, w = W) {
  c.fillStyle = lin(c, 0, y0, 0, y1, stops);
  c.fillRect(x, y0, w, y1 - y0);
}

export function glow(c, x, y, r, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.5, `rgba(${rgb},${a * 0.35})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function stars(c, seed, n, t, area = [0, 0, W, H], alpha = 1) {
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const x = area[0] + r() * area[2];
    const y = area[1] + r() * area[3];
    const s = 0.8 + r() * 1.8;
    const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + r() * 1.6) + r() * 6.28);
    c.fillStyle = `rgba(255,244,225,${(0.25 + 0.6 * tw) * alpha})`;
    c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill();
  }
}

// debu melayang di dalam kotak area
export function dust(c, seed, t, area, n, rgb = '255,222,170', alpha = 0.7) {
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const bx = area[0] + r() * area[2];
    const by = area[1] + r() * area[3];
    const sp = 6 + r() * 14;
    const ph = r() * 6.28;
    const x = bx + Math.sin(t * 0.35 + ph) * 18;
    const y = area[1] + ((by - area[1] - t * sp) % area[3] + area[3]) % area[3];
    const s = 1 + r() * 2.2;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + ph));
    c.fillStyle = `rgba(${rgb},${alpha * tw})`;
    c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill();
  }
}

// jalur jendela lengkung (ujung runcing)
export function archPath(c, x, y, w, h) {
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + h * 0.34);
  c.quadraticCurveTo(x, y + h * 0.12, x + w / 2, y);
  c.quadraticCurveTo(x + w, y + h * 0.12, x + w, y + h * 0.34);
  c.lineTo(x + w, y + h);
  c.closePath();
}

// jendela: sky = [atas, bawah], opsi: sun, stars, rain
export function windowArch(c, x, y, w, h, o = {}) {
  const t = o.t || 0;
  c.save();
  archPath(c, x, y, w, h);
  c.clip();
  c.fillStyle = lin(c, 0, y, 0, y + h, o.sky || [[0, '#2a2f5c'], [1, '#d99062']].map((v) => v));
  c.fillRect(x, y, w, h);
  if (o.stars) stars(c, 7, 22, t, [x, y, w, h * 0.7], 0.9);
  if (o.sun) {
    glow(c, x + w * 0.5, y + h * o.sun.y, w * 0.9, '255,214,150', 0.7 * (o.sun.a ?? 1));
    c.fillStyle = `rgba(255,236,190,${0.95 * (o.sun.a ?? 1)})`;
    c.beginPath(); c.arc(x + w * 0.5, y + h * o.sun.y, w * 0.12, 0, 6.283); c.fill();
  }
  if (o.rain) {
    c.strokeStyle = 'rgba(190,210,255,0.5)';
    c.lineWidth = 2;
    const r = mulberry32(21);
    for (let i = 0; i < 46; i++) {
      const rx = x + r() * w;
      const sp = 380 + r() * 260;
      const ry = y + (((r() * h + t * sp) % (h + 40)) - 20);
      c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 22); c.stroke();
    }
  }
  c.restore();
  // rangka
  c.strokeStyle = o.frame || PAL.frame;
  c.lineWidth = 9;
  archPath(c, x, y, w, h); c.stroke();
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(x + w / 2, y + 3); c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + h * 0.5); c.lineTo(x + w, y + h * 0.5);
  c.moveTo(x, y + h * 0.34); c.lineTo(x + w, y + h * 0.34);
  c.stroke();
}

// berkas cahaya dari jendela ke lantai
export function lightBeam(c, wx, wy, ww, wh, toX, toW, floorY, a = 0.4, rgb = '255,206,140') {
  const g = c.createLinearGradient(0, wy + wh, 0, floorY);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},${a * 0.12})`);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(wx, wy + wh);
  c.lineTo(wx + ww, wy + wh);
  c.lineTo(toX + toW, floorY);
  c.lineTo(toX, floorY);
  c.closePath();
  c.fill();
}

// dinding + lantai ruangan
export function room(c, o = {}) {
  vfill(c, 0, GROUND, o.wall || [[0, '#16110e'], [1, '#2a2019']]);
  vfill(c, GROUND, H, o.floor || [[0, '#2e231b'], [0.4, '#1a1310'], [1, '#0d0a08']]);
  c.fillStyle = 'rgba(255,220,170,0.08)';
  c.fillRect(0, GROUND, W, 2);
}

// sajadah tampak samping di lantai
export function rugSide(c, cx, y, w = 280, glowA = 0.5) {
  glow(c, cx, y + 6, w * 0.8, '255,170,110', 0.18 * glowA);
  c.fillStyle = PAL.rugDark;
  c.beginPath(); c.roundRect(cx - w / 2, y - 2, w, 30, 5); c.fill();
  c.fillStyle = PAL.rug;
  c.beginPath(); c.roundRect(cx - w / 2 + 6, y, w - 12, 22, 4); c.fill();
  c.fillStyle = 'rgba(230,150,110,0.35)';
  c.fillRect(cx - w / 2 + 10, y + 2, w - 20, 3);
}

// ---------- tokoh ----------
function limb(c, pts, width, color) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
}

// orang sujud, menghadap kiri; (x,y) = titik tumpu di lantai, s = skala
export function sujud(c, x, y, s, t = 0, o = {}) {
  const b = Math.sin(t * 1.7) * 1.6;
  c.save();
  c.translate(x, y); c.scale((o.flip ? -1 : 1) * s, s);
  const col = o.color || PAL.body, dk = o.dark || PAL.bodyDark, lt = o.light || PAL.bodyLight;
  // bayangan
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.beginPath(); c.ellipse(55, 2, 150, 9, 0, 0, 6.283); c.fill();
  // lengan jauh + kaki jauh
  limb(c, [[-14, -76 + b], [30, -34], [-52, -12]], 24, dk);
  limb(c, [[96, -26], [196, -16]], 30, dk);
  // badan
  limb(c, [[-16, -80 + b], [74, -112 + b]], 64, col);
  limb(c, [[-16, -92 + b], [70, -124 + b]], 12, lt);
  // paha + betis
  limb(c, [[78, -108 + b], [100, -22]], 48, col);
  limb(c, [[100, -20], [200, -14]], 32, col);
  // lengan dekat
  limb(c, [[-6, -74 + b], [36, -30], [-46, -9]], 26, col);
  c.fillStyle = PAL.skinDark;
  c.beginPath(); c.ellipse(-62, -8, 15, 9, 0, 0, 6.283); c.fill();
  // kepala
  c.fillStyle = PAL.skin;
  c.beginPath(); c.arc(-84, -36 + b * 0.5, 25, 0, 6.283); c.fill();
  c.fillStyle = o.cap || PAL.cap;
  c.beginPath(); c.arc(-76, -46 + b * 0.5, 24, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  c.fillRect(-100, -48 + b * 0.5, 47, 9);
  c.restore();
}

// orang duduk tampak belakang (siluet); hands: 0..1 = tangan terangkat
export function sitBack(c, x, y, s, t = 0, hands = 0, o = {}) {
  const col = o.color || '#17131a', rim = o.rim || 'rgba(130,150,230,0.55)';
  c.save(); c.translate(x, y); c.scale(s, s);
  const b = Math.sin(t * 1.5) * 1.2;
  c.fillStyle = col;
  // badan
  c.beginPath();
  c.moveTo(-74, 0);
  c.quadraticCurveTo(-82, -70, -50, -150 + b);
  c.quadraticCurveTo(0, -176 + b, 50, -150 + b);
  c.quadraticCurveTo(82, -70, 74, 0);
  c.closePath(); c.fill();
  // kepala
  c.beginPath(); c.arc(0, -196 + b, 33, 0, 6.283); c.fill();
  // tangan
  if (hands > 0) {
    const h = easeOut(hands);
    limb(c, [[-52, -140 + b], [-92, -150 - 30 * h + b], [-78, -140 - 90 * h + b]], 26, col);
    limb(c, [[52, -140 + b], [92, -150 - 30 * h + b], [78, -140 - 90 * h + b]], 26, col);
    c.fillStyle = col;
    c.beginPath(); c.arc(-78, -140 - 94 * h + b, 17, 0, 6.283); c.fill();
    c.beginPath(); c.arc(78, -140 - 94 * h + b, 17, 0, 6.283); c.fill();
  }
  // rim light
  c.strokeStyle = rim; c.lineWidth = 3;
  c.beginPath(); c.arc(0, -196 + b, 33, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.restore();
}

// orang berdiri (siluet) tampak depan/belakang
export function standing(c, x, y, s, o = {}) {
  const col = o.color || '#120e12';
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(-34, 0); c.lineTo(-30, -150);
  c.quadraticCurveTo(-46, -190, -32, -250);
  c.quadraticCurveTo(0, -266, 32, -250);
  c.quadraticCurveTo(46, -190, 30, -150);
  c.lineTo(34, 0); c.closePath(); c.fill();
  c.beginPath(); c.arc(0, -284, 25, 0, 6.283); c.fill();
  c.fillStyle = o.cap || col;
  c.beginPath(); c.arc(0, -292, 25, Math.PI, 6.283); c.fill();
  if (o.rim) { c.strokeStyle = o.rim; c.lineWidth = 3; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-30, -150); c.quadraticCurveTo(-46, -190, -32, -250); c.stroke(); }
  c.restore();
}

// tangan berdoa (telapak ke atas); (x,y) pangkal lengan bawah
export function hand(c, x, y, s, flip = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  c.rotate(flip * -0.18);
  const sk = '#b88a68', dk = '#9a6f52';
  limb(c, [[0, 330], [0, 150]], 70, sk);
  c.fillStyle = sk;
  c.beginPath(); c.roundRect(-52, -10, 104, 170, 36); c.fill();
  const fing = [[-40, -4, -0.22, 120], [-14, -30, -0.07, 150], [14, -30, 0.07, 150], [40, -6, 0.2, 126]];
  fing.forEach(([fx, fy, a, len], i) => {
    c.save(); c.translate(fx, fy); c.rotate(a + Math.sin(t * 1.2 + i) * 0.01);
    limb(c, [[0, 0], [0, -len]], 24, sk);
    c.restore();
  });
  limb(c, [[44, 110], [92, 56], [100, 20]], 26, sk);
  c.strokeStyle = dk; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-20, 60); c.quadraticCurveTo(0, 90, 24, 70); c.stroke();
  c.restore();
}

// ---------- teks ----------
export function setLetterSpacing(c, px) {
  if ('letterSpacing' in c) c.letterSpacing = px + 'px';
}
