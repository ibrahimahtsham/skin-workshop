// Skin Workshop, part 1: the skin itself, the texture layout, colors, pixels and undo.
'use strict';

const $ = id => document.getElementById(id);

const skin = document.createElement('canvas');
skin.width = 64; skin.height = 64;
const sctx = skin.getContext('2d', { willReadFrequently: true });

// Shared editor state (the other scripts read and change these).
let tool = null;          // no tool picked at start, so nothing gets drawn by accident
let color = '#e8486b';
let color2 = '#2b2b33';
let slim = false;
let stamp = null;        // chosen stamp
let highlight = null;    // Set of "x,y" to flash (find leftovers)
let pickTarget = null;   // id of a color input waiting for a picked pixel
let paintAlpha = 1;      // opacity for painting, 0..1 (see-through only shows on the 2nd layer)
const withAlpha = hex => paintAlpha >= 1 ? hex : `rgba(${hexToRgb(hex).join(',')},${paintAlpha})`;

/* ---------------- texture layout ---------------- */
// Each part is a box; uv = where its skin-layer texture starts, ov = its 2nd-layer texture.
function parts(isSlim = slim) {
  const aw = isSlim ? 3 : 4;
  return {
    head: { name: 'Head', w: 8, h: 8, d: 8, uv: [0, 0], ov: [32, 0], ovName: 'Hat' },
    body: { name: 'Body', w: 8, h: 12, d: 4, uv: [16, 16], ov: [16, 32], ovName: 'Jacket' },
    rArm: { name: 'Right arm', w: aw, h: 12, d: 4, uv: [40, 16], ov: [40, 32], ovName: 'Right sleeve' },
    lArm: { name: 'Left arm', w: aw, h: 12, d: 4, uv: [32, 48], ov: [48, 48], ovName: 'Left sleeve' },
    rLeg: { name: 'Right leg', w: 4, h: 12, d: 4, uv: [0, 16], ov: [0, 32], ovName: 'Right pants' },
    lLeg: { name: 'Left leg', w: 4, h: 12, d: 4, uv: [16, 48], ov: [0, 48], ovName: 'Left pants' },
  };
}
const FACES = ['top', 'bottom', 'right', 'front', 'left', 'back'];
const SIDES = ['right', 'front', 'left', 'back']; // laid out left to right in the texture, so they wrap around

function faceRect(p, face, overlay) {
  const [u, v] = overlay ? p.ov : p.uv;
  const { w, h, d } = p;
  switch (face) {
    case 'top':    return { x: u + d,         y: v,     w, h: d };
    case 'bottom': return { x: u + d + w,     y: v,     w, h: d };
    case 'right':  return { x: u,             y: v + d, w: d, h };
    case 'front':  return { x: u + d,         y: v + d, w, h };
    case 'left':   return { x: u + d + w,     y: v + d, w: d, h };
    case 'back':   return { x: u + d + w + d, y: v + d, w, h };
  }
}
function locate(x, y) {
  const P = parts();
  for (const key in P) for (const ov of [false, true]) for (const f of FACES) {
    const r = faceRect(P[key], f, ov);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)
      return { key, part: P[key], face: f, ov, lx: x - r.x, ly: y - r.y, r };
  }
  return null;
}

/* ---------------- colors ---------------- */
const hexToRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, mx ? d / mx : 0, mx];
}
function hsv2rgb(h, s, v) {
  h = ((h % 360) + 360) % 360; s = Math.min(1, Math.max(0, s)); v = Math.min(1, Math.max(0, v));
  const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
function shade(hex, f) { const [h, s, v] = rgb2hsv(...hexToRgb(hex)); return rgbToHex(...hsv2rgb(h, s, v * f)); }
function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(...A.map((v, i) => v + (B[i] - v) * t)); }

/* ---------------- pixels ---------------- */
function getPx(x, y) { return sctx.getImageData(x, y, 1, 1).data; }
function getHex(x, y) { const d = getPx(x, y); return d[3] ? rgbToHex(d[0], d[1], d[2]) : null; }
function setPx(x, y, hex) {
  if (x < 0 || y < 0 || x > 63 || y > 63) return;
  sctx.clearRect(x, y, 1, 1);
  if (hex) { sctx.fillStyle = hex; sctx.fillRect(x, y, 1, 1); }
}
function putFace(key, face, ov, lx, ly, hex) {
  const r = faceRect(parts()[key], face, ov);
  if (lx < 0 || ly < 0 || lx >= r.w || ly >= r.h) return;
  setPx(r.x + lx, r.y + ly, hex);
}
function fillFace(key, face, ov, hex) {
  const r = faceRect(parts()[key], face, ov);
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) setPx(r.x + x, r.y + y, hex);
}
// The matching pixel on the other side of the body, as if a mirror stood down the middle:
// arms and legs swap with each other, head and body mirror onto themselves. Left/right sides swap and flip.
const MIRROR = { rArm: 'lArm', lArm: 'rArm', rLeg: 'lLeg', lLeg: 'rLeg', head: 'head', body: 'body' };
function mirrorOf(x, y) {
  const L = locate(x, y);
  if (!L) return null;
  const face = L.face === 'left' ? 'right' : L.face === 'right' ? 'left' : L.face;
  const r = faceRect(parts()[MIRROR[L.key]], face, L.ov);
  const m = [r.x + r.w - 1 - L.lx, r.y + L.ly];
  return m[0] === x && m[1] === y ? null : m;
}

/* ---------------- undo / redo ---------------- */
const undoStack = [], redoStack = [];
function snapshot() {
  undoStack.push({ img: sctx.getImageData(0, 0, 64, 64), slim });
  if (undoStack.length > 150) undoStack.shift();
  redoStack.length = 0;
}
function restore(from, to) {
  if (!from.length) return;
  to.push({ img: sctx.getImageData(0, 0, 64, 64), slim });
  const s = from.pop();
  sctx.putImageData(s.img, 0, 0);
  if (s.slim !== slim) setSlimFlag(s.slim);
  changed();
}
const undo = () => restore(undoStack, redoStack);
const redo = () => restore(redoStack, undoStack);

/* ---------------- classic <-> slim arms ---------------- */
// Slim arms are 3 pixels wide instead of 4. Switching re-packs the arm pixels so nothing
// ends up in spots the game never shows.
function pxDiff(d, i, j) {
  if ((d[i + 3] > 0) !== (d[j + 3] > 0)) return 1000;
  return Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
}
function resizeCols(img, toW) {
  const w = img.width, h = img.height, src = img.data;
  let map;
  if (toW < w) {
    // drop the column that looks most like its neighbour, so the least detail is lost
    let best = 1, bestScore = Infinity;
    for (let c = 0; c < w; c++) {
      let s = 0;
      for (let y = 0; y < h; y++) {
        const i = (y * w + c) * 4;
        s += Math.min(...[c - 1, c + 1].filter(n => n >= 0 && n < w).map(n => pxDiff(src, i, (y * w + n) * 4)));
      }
      const middle = c > 0 && c < w - 1;
      if (s < bestScore || (s === bestScore && middle)) { best = c; bestScore = s; }
    }
    map = [...Array(w).keys()].filter(c => c !== best);
  } else {
    // widen: repeat the middle column
    const dup = Math.floor(w / 2); map = [];
    for (let c = 0; c < w; c++) { map.push(c); if (c === dup) map.push(c); }
  }
  const out = new ImageData(toW, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < toW; x++) {
    const s = (y * w + map[x]) * 4, d = (y * toW + x) * 4;
    for (let k = 0; k < 4; k++) out.data[d + k] = src[s + k];
  }
  return out;
}
function convertArms(toSlim) {
  const from = parts(slim), to = parts(toSlim), moves = [];
  for (const k of ['rArm', 'lArm']) for (const ov of [false, true]) {
    for (const f of FACES) {
      const r = faceRect(from[k], f, ov);
      let img = sctx.getImageData(r.x, r.y, r.w, r.h);
      if (f !== 'left' && f !== 'right') img = resizeCols(img, to[k].w);
      moves.push([faceRect(to[k], f, ov), img]);
    }
    const [u, v] = ov ? from[k].ov : from[k].uv;
    sctx.clearRect(u, v, 16, 16);
  }
  for (const [r, img] of moves) sctx.putImageData(img, r.x, r.y);
}
// Remove pixels in places the game never draws (they only make the file confusing).
function clearUnused() {
  const keep = new Uint8Array(64 * 64), P = parts();
  for (const key in P) for (const ov of [false, true]) for (const f of FACES) {
    const r = faceRect(P[key], f, ov);
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) keep[y * 64 + x] = 1;
  }
  const img = sctx.getImageData(0, 0, 64, 64); let n = 0;
  for (let i = 0; i < keep.length; i++) if (!keep[i] && img.data[i * 4 + 3]) { img.data[i * 4 + 3] = 0; n++; }
  sctx.putImageData(img, 0, 0);
  return n;
}
