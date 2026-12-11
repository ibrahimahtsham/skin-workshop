// Skin Workshop, part 2: stamps, one-click features and patterns.
'use strict';

// Palette letters for pixel patterns. c = color 1, d = darker color 1, L = lighter color 1, s = color 2.
const PAL = {
  k: '#141418', w: '#f4f4f4', g: '#8a8f99', G: '#c4c8d0', r: '#d8283c', R: '#7a0f1c', p: '#ff8fb1', P: '#e0577e',
  y: '#ffd23c', Y: '#d79b1a', o: '#f08c28', b: '#e6be96', B: '#c99a70', l: '#8cc8ff', n: '#6b3e1f', e: '#3fd96b',
};
// bright rainbow colors (the cyan one sits well with teal outfits)
const VIVID = ['#ff2340', '#ff8a00', '#ffe014', '#2ee84a', '#00d5ff', '#2f6bff', '#a530ff'];
const VIVID8 = [...VIVID, '#ff3fb4'];
// paint a rainbow pixel on the skin layer; if the 2nd layer covers that spot, recolor it too so it still shows
function rainbowPx(key, face, x, y, hex) {
  putFace(key, face, false, x, y, hex);
  const r = faceRect(parts()[key], face, true);
  if (getPx(r.x + x, r.y + y)[3]) putFace(key, face, true, x, y, shade(hex, 1.12));
}
function recolorOv(key, face, hex) { // recolor whatever the 2nd layer has on this side
  const r = faceRect(parts()[key], face, true);
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (getPx(r.x + x, r.y + y)[3]) setPx(r.x + x, r.y + y, hex);
}
// Cat paws on the 2nd layer, in color 1: a furry tip with little claw lines, and pink beans underneath.
// Under a limb, the texture's top row is the back, so the toe beans go on the last rows (the front).
function catPaws(keys) {
  const fur = color, dark = shade(color, 0.7), bean = PAL.p, pad = PAL.P;
  for (const k of keys) {
    for (const f of SIDES) {
      const w = faceRect(parts()[k], f, true).w;
      for (let x = 0; x < w; x++) { putFace(k, f, true, x, 10, shade(fur, 1.08)); putFace(k, f, true, x, 11, fur); }
    }
    const w = faceRect(parts()[k], 'front', true).w;
    for (let x = 1; x < w; x += 2) putFace(k, 'front', true, x, 11, dark); // claw lines between the toes
    const b = faceRect(parts()[k], 'bottom', true), bw = b.w;
    fillFace(k, 'bottom', true, fur);
    const beans = bw >= 4 ? [[0, 3], [3, 3], [1, 1], [2, 1], [1, 0], [2, 0]] : [[0, 3], [2, 3], [1, 1], [1, 0]];
    beans.forEach(([x, y], i) => setPx(b.x + x, b.y + y, i < 2 ? bean : pad));
  }
}
function isLight(key, face, x, y) { // what shows there (2nd layer first) is near white
  const o = faceRect(parts()[key], face, true), b = faceRect(parts()[key], face, false);
  const p = getPx(o.x + x, o.y + y)[3] ? getPx(o.x + x, o.y + y) : getPx(b.x + x, b.y + y);
  return p[0] > 215 && p[1] > 215 && p[2] > 215;
}
const palColor = ch => ch === 'c' ? color : ch === 'd' ? shade(color, 0.7) : ch === 'L' ? shade(color, 1.25) : ch === 's' ? color2 : PAL[ch];

/* ---------------- stamps: click to place ---------------- */
const STAMPS = [
  { name: 'Tongue :P', rows: ['PP', 'pP'] },
  { name: 'Blush', rows: ['pp....pp'] },
  { name: 'Glasses', rows: ['kkkkkkkk', 'k.k..k.k'] },
  { name: 'Shades', rows: ['kkkkkkkk', '.kk..kk.'] },
  { name: 'Heart eyes', rows: ['r.r..r.r', '.r....r.'] },
  { name: 'Glowing eye', rows: ['rR'] },
  { name: 'Spooked :o', rows: ['wk....kw', 'ww....ww', '........', '...kk...', '...kk...'] },
  { name: 'Shocked :O', rows: ['ww....ww', 'wk....kw', '........', '..kkkk..', '..kRRk..', '..kkkk..'] },
  { name: 'Angry brows', rows: ['kk....kk', '..k..k..'] },
  { name: 'X eye', rows: ['k.k', '.k.', 'k.k'] },
  { name: 'Tears', rows: ['l', 'l', 'l'] },
  { name: 'Eye patch', rows: ['kkkkkkkk', '.kk.....', '.kk.....'] },
  { name: 'Face mask', rows: ['l......l', 'wwwwwwww', 'wwwwwwww'] },
  { name: 'Mustache', rows: ['nnnn', 'n..n'] },
  { name: 'Freckles', rows: ['.B....B.', 'B.B..B.B'] },
  { name: 'Band-aid', rows: ['bwb'] },
  { name: 'Scar', rows: ['r..', '.r.', '..r'] },
  { name: 'Duck beak', rows: ['oooo', 'Yooy'] },
  { name: 'Fangs', rows: ['w..w'] },
  { name: 'Heart 🎨', rows: ['.cc.cc.', 'cLccccc', 'ccccccc', '.ccccc.', '..ccc..', '...c...'] },
  { name: 'Star 🎨', rows: ['..c..', '.ccc.', 'ccccc', '.ccc.', 'c...c'] },
  { name: 'Cross 🎨', rows: ['.c.', 'ccc', '.c.', '.c.', '.c.'] },
  { name: 'Dollar 🎨', rows: ['..c..', '.cccc', 'c.c..', '.ccc.', '..c.c', 'cccc.', '..c..'] },
  { name: 'Music note', rows: ['..kk', '..k.', '..k.', 'kkk.', 'kk..'] },
  { name: 'Smiley', rows: ['.yyyy.', 'ykyyky', 'yyyyyy', 'ykyyky', 'yykkyy', '.yyyy.'] },
  { name: 'Skull', rows: ['.www.', 'wkwkw', 'wwwww', '.w.w.'] },
  { name: 'Lightning', rows: ['..y', '.y.', 'yyy', '.y.', 'y..'] },
  { name: 'Stripe 🎨', rows: ['cccccccc'] },
];
function forStampPixels(ox, oy, fn) {
  if (!stamp) return;
  // the cursor sits in the middle of the stamp
  ox -= Math.floor((Math.max(...stamp.rows.map(r => r.length)) - 1) / 2);
  oy -= Math.floor((stamp.rows.length - 1) / 2);
  stamp.rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    const x = ox + i, y = oy + j;
    if (x >= 0 && y >= 0 && x < 64 && y < 64) fn(x, y, palColor(ch));
  }));
}

/* ---------------- one-click features ---------------- */
const H = 'head';
function hatRing(rowColors) { // paint rows going down from the top, all the way around the hat
  rowColors.forEach((hex, row) => { if (hex) for (const f of SIDES) for (let x = 0; x < 8; x++) putFace(H, f, true, x, row, hex); });
}
function aroundPart(key, ov, row, fn) { // walk all the way around a part on one row
  const P = parts()[key]; let px = 0;
  for (const f of SIDES) { const r = faceRect(P, f, ov); for (let x = 0; x < r.w; x++, px++) fn(f, x, px); }
}
function drawRows(key, face, ov, ox, oy, rows) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') putFace(key, face, ov, ox + x, oy + y, palColor(ch)); }));
}

const AUTOS = [
  // --- head ---
  { name: 'Cat ears 🎨', run() {
    const c = color, d = shade(color, 0.75), pk = PAL.p;
    [[0, 0, c], [1, 0, c], [6, 0, c], [7, 0, c], [0, 1, c], [1, 1, pk], [6, 1, pk], [7, 1, c]].forEach(([x, y, h]) => putFace(H, 'front', true, x, y, h));
    for (const y of [6, 7]) for (const x of [0, 1, 6, 7]) putFace(H, 'top', true, x, y, d);
    for (const x of [6, 7]) { putFace(H, 'right', true, x, 0, d); putFace(H, 'left', true, 7 - x, 0, d); }
  } },
  { name: 'Horns', run() {
    const a = '#3a1d1d', b = '#5b2a2a';
    [[0, 0], [7, 0]].forEach(([x, y]) => putFace(H, 'front', true, x, y, a));
    for (const y of [4, 5, 6, 7]) { putFace(H, 'top', true, 0, y, y % 2 ? a : b); putFace(H, 'top', true, 7, y, y % 2 ? a : b); }
    for (const x of [4, 5, 6, 7]) { putFace(H, 'right', true, x, 0, b); putFace(H, 'left', true, 7 - x, 0, b); }
    putFace(H, 'right', true, 4, 1, a); putFace(H, 'left', true, 3, 1, a);
  } },
  { name: 'Santa hat', run() {
    fillFace(H, 'top', true, PAL.r);
    hatRing([PAL.r, PAL.w]);
    putFace(H, 'top', true, 7, 0, PAL.w); putFace(H, 'back', true, 0, 0, PAL.w);
  } },
  { name: 'Beanie 🎨', run() {
    fillFace(H, 'top', true, color);
    hatRing([color, shade(color, 0.7)]);
    putFace(H, 'top', true, 3, 3, shade(color, 1.3)); putFace(H, 'top', true, 4, 4, shade(color, 1.3));
  } },
  { name: 'Headband 🎨', run() { hatRing([null, color]); putFace(H, 'back', true, 3, 2, color); putFace(H, 'back', true, 4, 2, shade(color, 0.7)); } },
  { name: 'Crown', run() {
    for (const f of SIDES) for (let x = 0; x < 8; x++) { putFace(H, f, true, x, 1, PAL.Y); if (x % 3 === 0 || x === 7) putFace(H, f, true, x, 0, PAL.y); }
    putFace(H, 'front', true, 3, 1, PAL.r); putFace(H, 'front', true, 4, 1, PAL.l);
  } },
  { name: 'Halo', run() {
    const r = faceRect(parts().head, 'top', true);
    for (let i = 1; i < 7; i++) for (const [x, y] of [[i, 1], [i, 6], [1, i], [6, i]]) setPx(r.x + x, r.y + y, PAL.y);
  } },
  { name: 'Headphones 🎨', run() {
    for (let x = 0; x < 8; x++) { putFace(H, 'top', true, x, 3, color); putFace(H, 'top', true, x, 4, color); }
    for (const f of ['left', 'right']) {
      for (let y = 0; y < 3; y++) { putFace(H, f, true, 3, y, color); putFace(H, f, true, 4, y, color); }
      for (let y = 3; y < 7; y++) for (let x = 2; x < 6; x++) putFace(H, f, true, x, y, (x === 2 || x === 5 || y === 3 || y === 6) ? shade(color, 0.6) : color);
    }
  } },
  { name: 'Goggles on head', run() {
    hatRing([null, PAL.k]);
    drawRows(H, 'front', true, 0, 0, ['.kkk.kkk', 'kGlkkGlk', '.kkk.kkk'].map(r => r.slice(0, 8)));
  } },
  { name: 'Emo hair 🎨', run() {
    const c = color, d = shade(color, 0.75);
    fillFace(H, 'top', true, c); fillFace(H, 'back', true, c);
    for (const f of ['left', 'right']) for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) putFace(H, f, true, x, y, (x + y) % 3 ? c : d);
    // a fringe swept over one eye
    ['cccccccc', 'cdcccccc', 'ccdccc..', 'cccdc...', 'ccdc....', '.cd.....'].forEach((row, y) =>
      [...row].forEach((ch, x) => ch !== '.' && putFace(H, 'front', true, x, y, ch === 'c' ? c : d)));
  } },
  { name: 'Animal hoodie 🎨', run() {
    // a hood with its own little animal face above yours (ears, eyes, snout)
    const c = color, d = shade(color, 0.75);
    fillFace(H, 'top', true, c); fillFace(H, 'back', true, c);
    for (const f of ['left', 'right']) fillFace(H, f, true, c);
    drawRows(H, 'front', true, 0, 0, ['dccccccd', 'ckcccckc', 'cccLLccc', 'd......d', 'd......d', 'd......d', 'd......d', 'd......d']);
    for (const x of [0, 1, 6, 7]) { putFace(H, 'top', true, x, 6, d); putFace(H, 'top', true, x, 7, x % 7 ? PAL.p : d); }
  } },
  { name: 'Eyes on top', run() {
    // googly eyes on the top of the head, seen when the player looks down
    drawRows(H, 'top', true, 0, 3, ['www..www', 'wkw..wkw', 'www..www']);
  } },
  { name: 'Spooked face :o', run() {
    drawRows(H, 'front', true, 0, 3, ['wk....kw', 'ww....ww', '........', '...kk...', '...kk...']);
  } },
  { name: 'Flower crown', run() {
    const fl = [PAL.p, PAL.y, PAL.w, PAL.l, PAL.P];
    let n = 0;
    aroundPart(H, true, 0, (f, x, px) => {
      if (px % 3 === 1) { putFace(H, f, true, x, 1, fl[n % fl.length]); putFace(H, f, true, x, 0, shade(fl[n++ % fl.length], 1.1)); }
      else putFace(H, f, true, x, 1, px % 3 ? '#4f9a3c' : '#3a7a2c');
    });
  } },
  { name: 'Hair bow 🎨', run() { drawRows(H, 'back', true, 0, 1, ['.cc..cc.', 'cLcddcLc', '.cc..cc.']); } },
  { name: 'Tail 🎨', run() {
    drawRows('body', 'back', true, 2, 5, ['.cc.', '.cc.', '.cd.', 'cccc', 'cdcc', 'cLLc', '.LL.']);
  } },
  { name: 'Bandana 🎨', run() {
    ['cccccccc', 'cLcccLcc', '.cccccc.', '..cccc..'].forEach((row, y) =>
      [...row].forEach((ch, x) => ch !== '.' && putFace(H, 'front', true, x, 4 + y, palColor(ch))));
    for (const f of ['left', 'right']) for (let x = 0; x < 8; x++) putFace(H, f, true, x, 4, color);
    putFace(H, 'back', true, 3, 4, color); putFace(H, 'back', true, 4, 4, color); putFace(H, 'back', true, 3, 5, shade(color, .7));
  } },
  { name: 'Ghost mask', run() {
    fillFace(H, 'front', true, '#f2f2f2');
    [[1, 3], [2, 3], [1, 4], [2, 4], [5, 3], [6, 3], [5, 4], [6, 4], [3, 6], [4, 6], [3, 5], [4, 5]].forEach(([x, y]) => putFace(H, 'front', true, x, y, PAL.k));
  } },
  { name: 'Pumpkin head', run() {
    for (const f of FACES) fillFace(H, f, true, PAL.o);
    for (const f of SIDES) for (let y = 0; y < 8; y++) { putFace(H, f, true, 2, y, '#d4731c'); putFace(H, f, true, 5, y, '#d4731c'); }
    putFace(H, 'top', true, 3, 3, '#3f7a2a'); putFace(H, 'top', true, 4, 3, '#3f7a2a');
    [[1, 2], [2, 3], [6, 2], [5, 3], [1, 5], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [3, 5]].forEach(([x, y]) => putFace(H, 'front', true, x, y, '#2a1405'));
  } },
  { name: 'Earrings', run() { putFace(H, 'right', true, 4, 6, PAL.y); putFace(H, 'left', true, 3, 6, PAL.y); } },
  // --- body ---
  { name: 'Hoodie 🎨', run() {
    const c = color, d = shade(color, 0.75);
    for (const f of FACES) fillFace('body', f, false, c);
    for (const k of ['rArm', 'lArm']) for (const f of FACES) fillFace(k, f, false, c);
    for (let x = 2; x < 6; x++) for (let y = 7; y < 10; y++) putFace('body', 'front', false, x, y, d);
    for (let y = 0; y < 4; y++) { putFace('body', 'front', true, 2, y, PAL.w); putFace('body', 'front', true, 5, y, PAL.w); }
    hatRing([c]); fillFace(H, 'top', true, c);
    for (let y = 1; y < 8; y++) for (let x = 0; x < 8; x++) putFace(H, 'back', true, x, y, d);
  } },
  { name: 'Scarf 🎨', run() {
    const c = color, d = shade(color, 0.7);
    aroundPart('body', true, 0, (f, x) => { putFace('body', f, true, x, 0, c); putFace('body', f, true, x, 1, d); });
    for (let y = 2; y < 7; y++) { putFace('body', 'front', true, 5, y, y % 2 ? d : c); putFace('body', 'front', true, 6, y, c); }
    fillFace(H, 'bottom', true, c);
  } },
  { name: 'Tie', run() {
    const t = '#2b4c9a', T = '#203a78';
    putFace('body', 'front', true, 3, 0, T); putFace('body', 'front', true, 4, 0, T);
    for (let y = 1; y < 8; y++) { putFace('body', 'front', true, 3, y, y % 2 ? t : T); putFace('body', 'front', true, 4, y, t); }
    putFace('body', 'front', true, 3, 8, T);
  } },
  { name: 'Chain necklace', run() {
    [[1, 0], [6, 0], [1, 1], [6, 1], [2, 2], [5, 2], [3, 3], [4, 3]].forEach(([x, y], i) => putFace('body', 'front', true, x, y, i % 2 ? PAL.g : PAL.G));
    putFace('body', 'front', true, 3, 4, PAL.y); putFace('body', 'front', true, 4, 4, PAL.Y);
  } },
  { name: 'Belt + chain', run() {
    aroundPart('body', true, 11, (f, x) => putFace('body', f, true, x, 11, PAL.k));
    putFace('body', 'front', true, 3, 11, PAL.G); putFace('body', 'front', true, 4, 11, PAL.g);
    [[3, 0], [3, 1], [2, 2], [2, 3], [1, 4]].forEach(([x, y], i) => putFace('lLeg', 'front', true, x, y, i % 2 ? PAL.g : PAL.G));
  } },
  { name: 'Christmas lights', run() {
    const bulbs = [PAL.r, PAL.y, PAL.e, PAL.l, PAL.p];
    let n = 0;
    for (const [key, base] of [['body', 3], ['rArm', 4], ['lArm', 4]]) {
      aroundPart(key, true, 0, (f, x, px) => {
        const y = base + Math.round(Math.sin(px * 0.7) * 1.4);
        putFace(key, f, true, x, y, px % 3 ? '#1f4d24' : bulbs[n++ % bulbs.length]);
        if (key === 'body') { const y2 = y + 5; putFace(key, f, true, x, y2, px % 3 !== 1 ? '#1f4d24' : bulbs[n++ % bulbs.length]); }
      });
    }
  } },
  { name: 'Rainbow shirt', run() {
    const rb = ['#e8332e', '#e8332e', '#f39125', '#f39125', '#f8dc30', '#f8dc30', '#46c24e', '#46c24e', '#3b8ff0', '#3b8ff0', '#8a4ce0', '#8a4ce0'];
    for (const f of SIDES) { const r = faceRect(parts().body, f, false); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) setPx(r.x + x, r.y + y, rb[y]); }
  } },
  { name: 'Wings (back)', run() {
    ['ww....ww', 'www..www', 'Gwww.wwG', '.Gww.wG.', '..Gw.G..', '...G.G..'].forEach((row, y) =>
      [...row].forEach((ch, x) => ch !== '.' && putFace('body', 'back', true, x, y + 1, PAL[ch])));
  } },
  // --- arms & legs ---
  { name: 'Gloves 🎨', run() {
    for (const k of ['rArm', 'lArm']) { aroundPart(k, true, 0, (f, x) => { for (let y = 9; y < 12; y++) putFace(k, f, true, x, y, y === 9 ? shade(color, 0.75) : color); }); fillFace(k, 'bottom', true, color); }
  } },
  { name: 'Sneakers 🎨', run() {
    for (const k of ['rLeg', 'lLeg']) aroundPart(k, true, 0, (f, x) => { putFace(k, f, true, x, 10, color); putFace(k, f, true, x, 11, PAL.w); });
  } },
  { name: 'Overalls 🎨', run() {
    const c = color, d = shade(color, 0.75);
    for (const k of ['rLeg', 'lLeg']) { for (const f of SIDES) fillFace(k, f, false, c); fillFace(k, 'top', false, c); }
    aroundPart('body', false, 0, (f, x) => { for (let y = 7; y < 12; y++) putFace('body', f, false, x, y, y === 7 ? d : c); });
    for (const f of ['front', 'back']) for (let y = 0; y < 7; y++) { putFace('body', f, false, 1, y, c); putFace('body', f, false, 6, y, c); }
    for (let x = 2; x < 6; x++) for (let y = 5; y < 7; y++) putFace('body', 'front', false, x, y, c); // bib
    putFace('body', 'front', false, 1, 1, PAL.y); putFace('body', 'front', false, 6, 1, PAL.y);
    for (let x = 3; x < 5; x++) putFace('body', 'front', false, x, 8, d); // pocket
  } },
  { name: 'Suit jacket 🎨', run() {
    const c = color;
    for (const f of FACES) fillFace('body', f, false, c);
    for (const k of ['rArm', 'lArm']) for (const f of FACES) fillFace(k, f, false, c);
    for (let y = 0; y < 12; y++) for (let x = 2; x < 6; x++) putFace('body', 'front', false, x, y, y < 8 || x === 2 || x === 5 ? PAL.w : c);
    for (let y = 0; y < 7; y++) { putFace('body', 'front', false, 3, y, y ? PAL.r : PAL.R); putFace('body', 'front', false, 4, y, y ? PAL.R : PAL.R); }
    for (let y = 8; y < 12; y++) { putFace('body', 'front', false, 3, y, c); putFace('body', 'front', false, 4, y, c); }
    for (const y of [8, 10]) putFace('body', 'front', false, 4, y, PAL.k); // buttons
  } },
  { name: 'Rainbow socks', run() {
    const rb = ['#e8332e', '#f39125', '#f8dc30', '#46c24e', '#3b8ff0', '#8a4ce0'];
    for (const k of ['rLeg', 'lLeg']) aroundPart(k, true, 0, (f, x) => { for (let y = 6; y < 12; y++) putFace(k, f, true, x, y, rb[y - 6]); });
  } },
  // rainbows that follow the outfit: they paint the skin layer and recolor the 2nd layer on the same spot,
  // so sleeves and pants on top don't hide them
  { name: 'Rainbow stockings', run() {
    // only the light pixels (white socks, stockings, shoes) below the knee get stripes, the rest stays
    for (const k of ['rLeg', 'lLeg']) for (const f of SIDES) {
      const w = faceRect(parts()[k], f, false).w;
      for (let y = 5; y < 12; y++) for (let x = 0; x < w; x++)
        if (isLight(k, f, x, y)) rainbowPx(k, f, x, y, VIVID[(y - 5) % VIVID.length]);
    }
    // the soles match the last stripe
    for (const k of ['rLeg', 'lLeg']) { fillFace(k, 'bottom', false, shade(VIVID[6], 0.8)); recolorOv(k, 'bottom', shade(VIVID[6], 0.9)); }
  } },
  { name: 'Rainbow side stripe', run() {
    // a track-pants stripe down the outside of each leg, red at the top to pink at the bottom
    for (const [k, f] of [['rLeg', 'right'], ['lLeg', 'left']]) {
      const w = faceRect(parts()[k], f, false).w, cols = k === 'rLeg' ? [1, 2] : [w - 2, w - 3];
      for (let y = 0; y < 8; y++) cols.forEach((x, i) => rainbowPx(k, f, x, y, i ? shade(VIVID8[y], 0.85) : VIVID8[y]));
    }
  } },
  { name: 'Rainbow leg band', run() {
    // one row all the way around each leg, above the knee, the colors running around it
    for (const k of ['rLeg', 'lLeg']) aroundPart(k, false, 4, (f, x, px) => rainbowPx(k, f, x, 4, VIVID[px % VIVID.length]));
  } },
  { name: 'Rainbow cuff (one arm)', run() {
    // stripes around the end of the right arm only
    for (const f of SIDES) {
      const w = faceRect(parts().rArm, f, false).w;
      for (let y = 6; y < 12; y++) for (let x = 0; x < w; x++) rainbowPx('rArm', f, x, y, f === 'left' ? shade(VIVID[y - 6], 0.85) : VIVID[y - 6]);
    }
    fillFace('rArm', 'bottom', false, shade(VIVID[5], 0.8)); recolorOv('rArm', 'bottom', shade(VIVID[5], 0.9)); // under the hand
  } },
  { name: 'Rainbow shoe stripe', run() {
    // a rainbow along both sides of each shoe, running from the toe (red) to the heel (blue)
    const cols = [VIVID[0], VIVID[2], VIVID[3], VIVID[5]];
    for (const k of ['rLeg', 'lLeg']) for (const f of ['right', 'left']) {
      const w = faceRect(parts()[k], f, false).w;
      for (let x = 0; x < w; x++) rainbowPx(k, f, x, 10, cols[Math.min(3, f === 'right' ? w - 1 - x : x)]);
    }
  } },
  { name: 'Cat paws (hands) 🎨', run() { catPaws(['rArm', 'lArm']); } },
  { name: 'Cat paws (feet) 🎨', run() { catPaws(['rLeg', 'lLeg']); } },
  { name: 'Socks', run() {
    for (const k of ['rLeg', 'lLeg']) aroundPart(k, false, 0, (f, x) => { putFace(k, f, false, x, 8, PAL.w); putFace(k, f, false, x, 9, PAL.G); });
  } },
];

/* ---------------- patterns ---------------- */
const TARGETS = { head: ['head'], shirt: ['body'], sleeves: ['rArm', 'lArm'], pants: ['rLeg', 'lLeg'] };
// Each pattern gets (px = position around the part, y = row, h = rows) and returns a color.
const PATTERNS = [
  { name: 'Solid', icon: ['cc', 'cc'], fn: () => color },
  { name: 'Stripes', icon: ['cccc', 'ssss', 'cccc', 'ssss'], fn: (px, y) => (y >> 1) % 2 ? color2 : color },
  { name: 'Thin stripes', icon: ['ssss', 'cccc', 'cccc', 'ssss'], fn: (px, y) => y % 3 === 0 ? color2 : color },
  { name: 'Plaid', icon: ['sccsc', 'ccdcc', 'sccsc', 'sssss'], fn: (px, y) => {
      // wide dark bands crossing, a thin light line between them, darkest where bands cross
      const a = px % 6 < 2, b = y % 6 < 2, thin = px % 6 === 4 || y % 6 === 4;
      return a && b ? shade(color2, 0.75) : a || b ? mix(color, color2, 0.6) : thin ? shade(color, 1.25) : color;
    } },
  { name: 'Checker', icon: ['ccss', 'ccss', 'sscc', 'sscc'], fn: (px, y) => ((px >> 1) + (y >> 1)) % 2 ? color2 : color },
  { name: 'Polka dots', icon: ['cccc', 'cscc', 'cccc', 'cccs'], fn: (px, y) => (px % 4 === 1 && y % 4 === 1) || (px % 4 === 3 && y % 4 === 3) ? color2 : color },
  { name: 'Zigzag', icon: ['sccs', 'cssc', 'cccc', 'sccs'], fn: (px, y) => (y % 4) === [0, 1, 2, 1][px % 4] ? color2 : color },
  { name: 'Gradient', icon: ['cccc', 'dddd', 'ssss'], fn: (px, y, h) => mix(color, color2, h > 1 ? y / (h - 1) : 0) },
];
// Touch-ups change the pixels already there.
const TOUCHUPS = [
  { name: 'Auto shade', icon: ['LLLL', 'cccc', 'dddd'], fn: (hex, face, y, h) => {
      const f = face === 'top' ? 1.1 : face === 'bottom' ? 0.72 : 1.1 - 0.28 * (h > 1 ? y / (h - 1) : 0);
      return shade(hex, f);
    } },
  { name: 'Add noise', icon: ['cLcd', 'dcLc', 'cdcL'], fn: hex => {
      const [hh, s, v] = rgb2hsv(...hexToRgb(hex));
      return rgbToHex(...hsv2rgb(hh + (Math.random() - .5) * 6, s * (1 + (Math.random() - .5) * .12), v * (1 + (Math.random() - .5) * .14)));
    } },
  { name: 'Torn / faded', icon: ['cccc', 'cLLc', 'cccc', 'Lccc'], fn: (hex, face, y) => {
      if (face !== 'front' && face !== 'back') return hex;
      if (Math.random() > 0.12) return hex;
      const [hh, s, v] = rgb2hsv(...hexToRgb(hex));
      return rgbToHex(...hsv2rgb(hh, s * 0.55, Math.min(1, v * 1.45 + 0.08)));
    } },
  { name: 'Darker edges', icon: ['dddd', 'dccd', 'dccd', 'dddd'], fn: null }, // handled specially
];
function patternTargets() {
  const keys = [...document.querySelectorAll('#ptTargets .on')].flatMap(b => TARGETS[b.dataset.target]);
  const ov = document.querySelector('#ptLayer .on').dataset.layer === 'ov';
  return { keys, ov };
}
function applyPattern(pt) {
  const { keys, ov } = patternTargets();
  const P = parts();
  for (const key of keys) {
    const p = P[key];
    let px0 = 0;
    for (const f of SIDES) {
      const r = faceRect(p, f, ov);
      for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) setPx(r.x + x, r.y + y, pt.fn(px0 + x, y, r.h));
      px0 += r.w;
    }
    // top and bottom get the plain colors so the ends look tidy
    if (key !== 'head') { fillFace(key, 'top', ov, color); fillFace(key, 'bottom', ov, shade(color, 0.8)); }
    else { fillFace(key, 'top', ov, color); }
  }
}
function applyTouchup(tu) {
  const { keys, ov } = patternTargets();
  const P = parts();
  for (const key of keys) for (const f of FACES) {
    const r = faceRect(P[key], f, ov);
    const img = sctx.getImageData(r.x, r.y, r.w, r.h), D = img.data;
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
      const i = (y * r.w + x) * 4; if (!D[i + 3]) continue;
      const hex = rgbToHex(D[i], D[i + 1], D[i + 2]);
      let out;
      if (tu.fn) out = tu.fn(hex, f, y, r.h);
      else {
        // darker edges: darken pixels on the border of each side, a classic way to give depth
        const edge = (SIDES.includes(f) && (y === r.h - 1 || ((f === 'right' && x === 0) || (f === 'left' && x === r.w - 1)))) || f === 'bottom';
        out = edge ? shade(hex, 0.8) : hex;
      }
      const [a, b, c] = hexToRgb(out); D[i] = a; D[i + 1] = b; D[i + 2] = c;
    }
    sctx.putImageData(img, r.x, r.y);
  }
}
