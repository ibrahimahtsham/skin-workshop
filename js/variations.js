// Skin Workshop, part 4: remixes of the current skin, shown as a clickable gallery.
'use strict';

// Most used color inside some faces (to guess hair / shirt colors).
function dominant(list) {
  const count = new Map(), P = parts();
  for (const [key, face, ov] of list) {
    const r = faceRect(P[key], face, ov), D = sctx.getImageData(r.x, r.y, r.w, r.h).data;
    for (let i = 0; i < D.length; i += 4) if (D[i + 3]) { const h = rgbToHex(D[i], D[i + 1], D[i + 2]); count.set(h, (count.get(h) || 0) + 1); }
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] || '#888888';
}
function withColors(c1, c2, fn) { const a = color, b = color2; color = c1; color2 = c2; try { fn(); } finally { color = a; color2 = b; } }
const runAuto = name => AUTOS.find(a => a.name.startsWith(name)).run();
function adjustAll(dh, ds = 1, dv = 1) {
  const img = sctx.getImageData(0, 0, 64, 64), D = img.data;
  for (let i = 0; i < D.length; i += 4) {
    if (!D[i + 3]) continue;
    const [h, s, v] = rgb2hsv(D[i], D[i + 1], D[i + 2]);
    const [r, g, b] = hsv2rgb(h + dh, s * ds, v * dv);
    D[i] = r; D[i + 1] = g; D[i + 2] = b;
  }
  sctx.putImageData(img, 0, 0);
}

function variantList() {
  const hair = dominant([['head', 'top', false], ['head', 'top', true]]);
  const shirt = dominant([['body', 'front', false], ['body', 'front', true]]);
  return [
    { name: 'Color swap 1', fn: () => adjustAll(60) },
    { name: 'Color swap 2', fn: () => adjustAll(150) },
    { name: 'Color swap 3', fn: () => adjustAll(240) },
    { name: 'Pastel', fn: () => adjustAll(0, 0.55, 1.15) },
    { name: 'Shadow', fn: () => adjustAll(0, 0.9, 0.62) },
    { name: 'Black & white', fn: () => adjustAll(0, 0, 1) },
    { name: 'Cat ears + :P', fn: () => withColors(hair, shirt, () => { runAuto('Cat ears'); drawChin(CHIN_FACES[0].rows); }) },
    { name: 'Spooked :o', fn: () => runAuto('Spooked face') },
    { name: 'Animal hoodie', fn: () => withColors(shirt, hair, () => runAuto('Animal hoodie')) },
    { name: 'Frog hoodie', fn: () => withColors('#5fae4a', hair, () => { runAuto('Animal hoodie'); runAuto('Eyes on top'); }) },
    { name: 'Christmas', fn: () => { runAuto('Santa hat'); runAuto('Christmas lights'); } },
    { name: 'Cozy', fn: () => withColors(shade(hair, 0.9), '#c23a3a', () => { runAuto('Beanie'); color = '#c23a3a'; runAuto('Scarf'); }) },
    { name: 'Demon', fn: () => { adjustAll(0, 1.1, 0.7); runAuto('Horns'); withColors('#7a0f1c', '#000', () => runAuto('Tail')); } },
    { name: 'Angel', fn: () => { adjustAll(0, 0.5, 1.2); runAuto('Halo'); runAuto('Wings'); } },
    { name: 'Spooky ghost', fn: () => { adjustAll(0, 0.15, 1.1); runAuto('Ghost mask'); } },
    { name: 'Pumpkin head', fn: () => runAuto('Pumpkin') },
    { name: 'Street', fn: () => withColors('#1d1d22', '#ffffff', () => { runAuto('Goggles'); runAuto('Chain'); runAuto('Belt'); runAuto('Sneakers'); }) },
    { name: 'Flower power', fn: () => withColors('#ff8fb1', hair, () => { runAuto('Flower crown'); runAuto('Rainbow socks'); runAuto('Hair bow'); }) },
  ];
}
// random remixes: a color change plus two or three features
function surpriseList(n = 12) {
  const hair = dominant([['head', 'top', false], ['head', 'top', true]]);
  const safe = AUTOS.filter(a => !/Hoodie|Rainbow shirt|Suit|Overalls|Pumpkin|Ghost/.test(a.name));
  const out = [];
  for (let i = 0; i < n; i++) {
    const dh = Math.random() < 0.6 ? Math.round(Math.random() * 300 + 30) : 0;
    const picks = [...safe].sort(() => Math.random() - 0.5).slice(0, 2 + (Math.random() < 0.5));
    const c = rgbToHex(...hsv2rgb(Math.random() * 360, 0.55, 0.85));
    out.push({ name: picks.map(p => p.name.replace(' 🎨', '')).join(' + '), fn: () => { if (dh) adjustAll(dh); withColors(c, hair, () => picks.forEach(p => p.run())); } });
  }
  return out;
}

// Front + back + top of head, drawn flat (with the 2nd layer on top).
function flatViews(src) {
  const c = document.createElement('canvas'); c.width = 44; c.height = 32;
  const x = c.getContext('2d'), P = parts();
  const put = (key, face, dx, dy) => {
    for (const ov of [false, true]) { const r = faceRect(P[key], face, ov); x.drawImage(src, r.x, r.y, r.w, r.h, dx, dy, r.w, r.h); }
  };
  const aw = P.rArm.w;
  // front: the player's right arm is on the viewer's left
  put('head', 'front', 4, 0); put('body', 'front', 4, 8); put('rArm', 'front', 4 - aw, 8); put('lArm', 'front', 12, 8);
  put('rLeg', 'front', 4, 20); put('lLeg', 'front', 8, 20);
  // back: mirrored, so the right arm is on the viewer's right
  put('head', 'back', 22, 0); put('body', 'back', 22, 8); put('rArm', 'back', 30, 8); put('lArm', 'back', 22 - aw, 8);
  put('rLeg', 'back', 26, 20); put('lLeg', 'back', 22, 20);
  put('head', 'top', 36, 0);
  return c;
}

function showVariants(list) {
  const grid = $('variants'); grid.innerHTML = '';
  const base = sctx.getImageData(0, 0, 64, 64);
  for (const v of list) {
    sctx.putImageData(base, 0, 0);
    v.fn();
    const result = sctx.getImageData(0, 0, 64, 64);
    const b = document.createElement('button');
    b.className = 'variant';
    b.append(flatViews(skin), Object.assign(document.createElement('span'), { textContent: v.name }));
    b.title = 'Use this one (Ctrl+Z goes back)';
    b.onclick = () => { snapshot(); sctx.putImageData(result, 0, 0); changed(); $('status').textContent = `Using: ${v.name}. Ctrl+Z to go back.`; };
    grid.appendChild(b);
  }
  sctx.putImageData(base, 0, 0);
}
$('varMake').onclick = () => showVariants(variantList());
$('varSurprise').onclick = () => showVariants(surpriseList());
document.querySelector('[data-tab=variations]').addEventListener('click', () => showVariants(variantList()));
