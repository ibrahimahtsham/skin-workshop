// Skin Workshop, part 3: the editor screen, the 3D model, tools, loading/saving.
'use strict';

const ed = $('editor');
const ectx = ed.getContext('2d');
let hover = null;

/* ---------------- stone background (made here, no image files) ---------------- */
(function stoneBackground() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d');
  const tones = ['#18181b', '#1b1b1f', '#1e1e22', '#161619', '#202025'];
  for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { x.fillStyle = tones[(Math.random() * tones.length) | 0]; x.fillRect(i, j, 1, 1); }
  document.body.style.backgroundImage = `url(${c.toDataURL()})`;
})();

/* ---------------- 2D editor ---------------- */
const checker = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 640;
  const x = c.getContext('2d');
  for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { x.fillStyle = (i + j) % 2 ? '#2a2a31' : '#232329'; x.fillRect(i * 10, j * 10, 10, 10); }
  return c;
})();

let usedMask = null; // which texture pixels the game actually shows (changes with slim arms)
function buildUsedMask() {
  const m = new Uint8Array(64 * 64), P = parts();
  for (const key in P) for (const ov of [false, true]) for (const f of FACES) {
    const r = faceRect(P[key], f, ov);
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) m[y * 64 + x] = 1;
  }
  return m;
}
function drawEditor() {
  ectx.imageSmoothingEnabled = false;
  ectx.fillStyle = '#0b0b0d'; ectx.fillRect(0, 0, 640, 640);
  const P = parts();
  for (const key in P) for (const ov of [false, true]) for (const f of FACES) {
    const r = faceRect(P[key], f, ov);
    ectx.drawImage(checker, r.x * 10, r.y * 10, r.w * 10, r.h * 10, r.x * 10, r.y * 10, r.w * 10, r.h * 10);
  }
  ectx.drawImage(skin, 0, 0, 640, 640);
  const D = sctx.getImageData(0, 0, 64, 64).data;
  if (!usedMask) usedMask = buildUsedMask();
  // fully see-through pixels inside the skin get a pink hatch, so holes are easy to spot
  if ($('showEmpty').checked) {
    ectx.strokeStyle = 'rgba(255,80,200,0.4)'; ectx.lineWidth = 1; ectx.beginPath();
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (usedMask[y * 64 + x] && !D[(y * 64 + x) * 4 + 3]) {
      ectx.moveTo(x * 10 + 1, y * 10 + 9); ectx.lineTo(x * 10 + 9, y * 10 + 1);
    }
    ectx.stroke(); ectx.lineWidth = 1;
  }
  // pixels sitting in unused spots are crossed out in red
  ectx.strokeStyle = '#ff4d4d';
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (D[(y * 64 + x) * 4 + 3] && !usedMask[y * 64 + x]) {
    ectx.beginPath(); ectx.moveTo(x * 10 + 2, y * 10 + 2); ectx.lineTo(x * 10 + 8, y * 10 + 8); ectx.moveTo(x * 10 + 8, y * 10 + 2); ectx.lineTo(x * 10 + 2, y * 10 + 8); ectx.stroke();
  }
  if ($('showGrid').checked) { // dark lines between pixels keep the colors clear
    ectx.strokeStyle = 'rgba(0,0,0,0.45)'; ectx.lineWidth = 1; ectx.beginPath();
    for (let i = 1; i < 64; i++) { ectx.moveTo(i * 10 + .5, 0); ectx.lineTo(i * 10 + .5, 640); ectx.moveTo(0, i * 10 + .5); ectx.lineTo(640, i * 10 + .5); }
    ectx.stroke();
  }
  ectx.strokeStyle = 'rgba(255,255,255,0.28)';
  for (const key in P) for (const ov of [false, true]) for (const f of FACES) {
    const r = faceRect(P[key], f, ov);
    ectx.strokeRect(r.x * 10 + .5, r.y * 10 + .5, r.w * 10 - 1, r.h * 10 - 1);
  }
  if ($('showLabels').checked) {
    ectx.font = '600 12px Inter, "Segoe UI", sans-serif'; ectx.textBaseline = 'top';
    for (const key in P) for (const ov of [false, true]) {
      const r = faceRect(P[key], 'front', ov);
      const label = (ov ? P[key].ovName : P[key].name) + ' front';
      const lx = r.x * 10 + 3, ly = r.y * 10 + 3;
      ectx.fillStyle = 'rgba(0,0,0,.6)'; ectx.fillRect(lx - 2, ly - 1, ectx.measureText(label).width + 4, 15);
      ectx.fillStyle = ov ? '#9fd8ff' : '#ffd84a'; ectx.fillText(label, lx, ly);
    }
  }
  // the underside of the head: which half shows in game
  for (const ov of [false, true]) {
    const r = faceRect(P.head, 'bottom', ov);
    ectx.fillStyle = 'rgba(80,220,120,0.16)'; ectx.fillRect(r.x * 10, (r.y + 4) * 10, 80, 40);
    ectx.fillStyle = 'rgba(255,150,60,0.16)'; ectx.fillRect(r.x * 10, r.y * 10, 80, 40);
    ectx.strokeStyle = '#ffd84a'; ectx.setLineDash([4, 3]); ectx.beginPath();
    ectx.moveTo(r.x * 10, (r.y + 4) * 10 + .5); ectx.lineTo(r.x * 10 + 80, (r.y + 4) * 10 + .5); ectx.stroke(); ectx.setLineDash([]);
    if ($('showLabels').checked) {
      ectx.font = '600 11px Inter, "Segoe UI", sans-serif'; ectx.textBaseline = 'top';
      ectx.fillStyle = 'rgba(0,0,0,.6)'; ectx.fillRect(r.x * 10 + 1, (r.y + 7) * 10 - 3, 46, 13); ectx.fillRect(r.x * 10 + 1, r.y * 10 + 1, 58, 13);
      ectx.fillStyle = '#7dffa8'; ectx.fillText('look up', r.x * 10 + 3, (r.y + 7) * 10 - 2);
      ectx.fillStyle = '#ffb070'; ectx.fillText('look down', r.x * 10 + 3, r.y * 10 + 2);
    }
  }
  if (shape) {
    ectx.globalAlpha = 0.8; ectx.fillStyle = shape.color || '#ff4d4d';
    for (const [x, y] of shapePixels(shape)) ectx.fillRect(x * 10, y * 10, 10, 10);
    ectx.globalAlpha = 1;
  }
  if (hover) {
    // outline the whole side of the part the mouse is on, so it's clear where you are
    const L = locate(hover.x, hover.y);
    if (L) { ectx.strokeStyle = '#ffd84a'; ectx.lineWidth = 2; ectx.strokeRect(L.r.x * 10 + 1, L.r.y * 10 + 1, L.r.w * 10 - 2, L.r.h * 10 - 2); ectx.lineWidth = 1; }
    ectx.strokeStyle = '#fff'; ectx.strokeRect(hover.x * 10 + .5, hover.y * 10 + .5, 9, 9);
  }
}

/* ---------------- 3D model (CSS 3D boxes) ---------------- */
const rig = $('rig');
const S = 9;                // screen px per skin pixel
let rotX = -12, rotY = 28;
let faceCanvases = [];      // {c, r, flip}
const faceInfo = new Map(); // canvas -> {r, flip}
let boxes = [];             // for the walk animation

function buildRig() {
  rig.innerHTML = ''; faceCanvases = []; faceInfo.clear(); boxes = [];
  const P = parts(), aw = slim ? 3 : 4;
  const centers = { head: [0, -10], body: [0, 0], rArm: [-(4 + aw / 2), 0], lArm: [4 + aw / 2, 0], rLeg: [-2, 12], lLeg: [2, 12] };
  const swing = { rArm: 1, lArm: -1, rLeg: -1, lLeg: 1 };
  for (const key in P) {
    const p = P[key];
    for (const ov of [false, true]) {
      const grow = ov ? (key === 'head' ? 1 : 0.5) : 0;
      const W = (p.w + grow) * S, Hh = (p.h + grow) * S, D = (p.d + grow) * S;
      const [cx, cy] = centers[key];
      const box = document.createElement('div');
      box.className = 'box' + (ov ? ' ov' : '');
      box.dataset.part = key;
      box.style.width = W + 'px'; box.style.height = Hh + 'px';
      const base = `translate3d(${cx * S - W / 2}px, ${(cy - 2) * S - Hh / 2}px, 0px)`;
      box.style.transform = base;
      // limbs swing from the shoulders/hips; the head turns on the neck (the middle of its underside), like in game
      box.style.transformOrigin = key === 'head' ? `${W / 2}px ${Hh - (grow / 2) * S}px` : `${W / 2}px ${(grow / 2) * S}px`;
      const spec = {
        front: [W, Hh, 'rotateY(0deg)', D / 2], back: [W, Hh, 'rotateY(180deg)', D / 2],
        right: [D, Hh, 'rotateY(-90deg)', W / 2], left: [D, Hh, 'rotateY(90deg)', W / 2],
        top: [W, D, 'rotateX(90deg)', Hh / 2], bottom: [W, D, 'rotateX(-90deg)', Hh / 2],
      };
      for (const f of FACES) {
        const [fw, fh, rot, t] = spec[f];
        const r = faceRect(p, f, ov);
        const c = document.createElement('canvas');
        c.width = r.w; c.height = r.h;
        c.style.width = fw + 'px'; c.style.height = fh + 'px';
        c.style.transform = `translate(${(W - fw) / 2}px, ${(Hh - fh) / 2}px) ${rot} translateZ(${t}px)`;
        box.appendChild(c);
        // Minecraft draws bottom faces upside down: the texture's top row sits at the back
        const info = { c, r, flip: f === 'bottom', ov };
        faceCanvases.push(info); faceInfo.set(c, info);
      }
      if (hidden.has(key + (ov ? ':ov' : ''))) box.classList.add('hide');
      rig.appendChild(box);
      boxes.push({ el: box, base, swing: swing[key] || 0, key });
    }
  }
  buildCape();
  applyRot(); applyPose(); drawPreview();
}

/* ---------------- cape (shown on the 3D model only) ---------------- */
// A cape texture is 64x32 (or a bigger multiple). Box 10 x 16 x 1:
// top (1,0) bottom (11,0) right side (0,1) outside (1,1) left side (11,1) inside (12,1).
// The outside, the part people behind you see, is the 10x16 at (1,1).
let capeImg = null, capeBox = null, capeFaces = [];
const CAPE_TILT = 8; // degrees it hangs away from the back when standing still
function buildCape() {
  rig.querySelectorAll(".box.cape").forEach(b => b.remove()); // take the old cape off first
  capeBox = null; capeFaces = [];
  if (!capeImg) return;
  const W = 10 * S, Hh = 16 * S, D = 1 * S;
  const box = document.createElement('div');
  box.className = 'box cape';
  box.style.width = W + 'px'; box.style.height = Hh + 'px';
  // hangs from the top of the back, just behind the jacket layer
  const base = `translate3d(${-W / 2}px, ${-8 * S}px, ${-2.75 * S}px)`;
  box.style.transformOrigin = `${W / 2}px 0px`;
  const spec = { // face: [screen w, screen h, rotation, push out, texture rect (in 64x32 units), flip]
    back: [W, Hh, 'rotateY(180deg)', D / 2, [1, 1, 10, 16]],
    front: [W, Hh, 'rotateY(0deg)', D / 2, [12, 1, 10, 16]],
    right: [D, Hh, 'rotateY(-90deg)', W / 2, [0, 1, 1, 16]],
    left: [D, Hh, 'rotateY(90deg)', W / 2, [11, 1, 1, 16]],
    top: [W, D, 'rotateX(90deg)', Hh / 2, [1, 0, 10, 1]],
    bottom: [W, D, 'rotateX(-90deg)', Hh / 2, [11, 0, 10, 1]],
  };
  const k = capeImg.width / 64;
  for (const f in spec) {
    const [fw, fh, rot, t, [x, y, w, h]] = spec[f];
    const c = document.createElement('canvas');
    c.width = w * k; c.height = h * k;
    c.style.width = fw + 'px'; c.style.height = fh + 'px';
    c.style.transform = `translate(${(W - fw) / 2}px, ${(Hh - fh) / 2}px) ${rot} translateZ(${t}px)`;
    c.getContext('2d').drawImage(capeImg, x * k, y * k, w * k, h * k, 0, 0, w * k, h * k);
    box.appendChild(c);
  }
  rig.appendChild(box);
  capeBox = { el: box, base };
}
function setCape(img, name) {
  capeImg = img; $('capeName').textContent = img ? name : 'none';
  buildCape(); applyPose();
}
// The player's cape, if they have one equipped (playerdb.co passes it on with the browser allowed to read it)
let playerCape = null; // { img, name }
async function loadPlayerCape(name) {
  playerCape = null;
  try {
    const j = await (await fetch('https://playerdb.co/api/player/minecraft/' + encodeURIComponent(name))).json();
    const url = j?.data?.player?.cape_texture;
    if (url) { playerCape = { img: await fromUrl(url.replace('http://', 'https://')), name: name + "'s cape" }; setCape(playerCape.img, playerCape.name); }
    else setCape(null);
  } catch { setCape(null); }
  buildCapeGrid();
}
// Cape picker: every Minecraft cape (from NameMC's list, saved in capes/), plus the loaded player's own.
let CAPES = [];
fetch('capes/list.json').then(r => r.json()).then(j => { CAPES = j; buildCapeGrid(); }).catch(() => {});
function capeThumb(img) { // the outside of the cape, the part people see from behind
  const c = Object.assign(document.createElement('canvas'), { width: 10, height: 16 }), k = img.width / 64;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(img, k, k, 10 * k, 16 * k, 0, 0, 10, 16);
  return c;
}
function capeButton(label, thumb, pick) {
  const b = document.createElement('button');
  b.append(thumb, label);
  b.onclick = () => { pick(); closeModal('capeModal'); };
  return b;
}
let capeGen = 0;
async function buildCapeGrid() {
  const gen = ++capeGen;
  const imgs = await Promise.all(CAPES.map(c => fromUrl(c.file).catch(() => null)));
  if (gen !== capeGen) return; // a newer call is already building it
  const g = $('capeGrid'); g.innerHTML = '';
  g.appendChild(capeButton('No cape', Object.assign(document.createElement('span'), { className: 'none', textContent: '✕' }), () => setCape(null)));
  if (playerCape) g.appendChild(capeButton(playerCape.name, capeThumb(playerCape.img), () => setCape(playerCape.img, playerCape.name)));
  CAPES.forEach((c, i) => { if (imgs[i]) g.appendChild(capeButton(c.name, capeThumb(imgs[i]), () => setCape(imgs[i], c.name))); });
}
// Hide/show single body parts in the 3D view (handy for painting inside spots like the inner arms).
const hidden = new Set();
function buildPartPicker() {
  const pick = $('partPick'); pick.innerHTML = '';
  const layout = { head: [18, 0, 24, 24], body: [18, 24, 24, 36], rArm: [6, 24, 12, 36], lArm: [42, 24, 12, 36], rLeg: [18, 60, 12, 36], lLeg: [30, 60, 12, 36] };
  const names = parts();
  for (const [suffix, label] of [['', 'Skin'], [':ov', '2nd']]) {
    const fig = document.createElement('div'); fig.className = 'fig';
    for (const key in layout) {
      const [x, y, w, h] = layout[key], id = key + suffix;
      const sp = document.createElement('span');
      Object.assign(sp.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      sp.title = (suffix ? names[key].ovName : names[key].name) + ' (click to hide/show)';
      sp.classList.toggle('on', !hidden.has(id));
      sp.onclick = () => {
        hidden.has(id) ? hidden.delete(id) : hidden.add(id);
        sp.classList.toggle('on', !hidden.has(id));
        rig.querySelectorAll(`.box[data-part=${key}]`).forEach(b => { if (b.classList.contains('ov') === !!suffix) b.classList.toggle('hide', hidden.has(id)); });
      };
      fig.appendChild(sp);
    }
    fig.appendChild(Object.assign(document.createElement('b'), { textContent: label }));
    pick.appendChild(fig);
  }
  const all = document.createElement('button'); all.className = 'allbtn'; all.textContent = 'Show all';
  all.onclick = () => { hidden.clear(); rig.querySelectorAll('.box').forEach(b => b.classList.remove('hide')); buildPartPicker(); };
  pick.appendChild(all);
  pick.onpointerdown = e => e.stopPropagation(); // clicks here should not spin the model
}

// Underside of the head: the front half (texture rows 4-7) shows to people in front when you look up;
// the back half (rows 0-3) shows to people behind you when you look down. The rest of the time it's hidden.
function chinNote(L) {
  if (L.key !== 'head' || L.face !== 'bottom') return '';
  return L.ly >= 4 ? ' · front half: seen when you look up' : ' · back half: seen from behind when you look down';
}
const inRect = (r, p) => p && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
function drawFace({ c, r, flip, ov }) {
  const x = c.getContext('2d');
  x.clearRect(0, 0, r.w, r.h);
  if (flip) { x.save(); x.scale(1, -1); x.drawImage(skin, r.x, r.y, r.w, r.h, 0, -r.h, r.w, r.h); x.restore(); }
  else x.drawImage(skin, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
  if (!ov) { // like the game: the skin layer is always solid, so see-through pixels show their color fully and holes show black
    const img = x.getImageData(0, 0, r.w, r.h);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
    x.putImageData(img, 0, 0);
  }
  // light up the side the mouse is on, and the pixel itself, so you can see where you are on the body
  if (inRect(r, hover)) {
    const ly = flip ? r.h - 1 - (hover.y - r.y) : hover.y - r.y;
    x.fillStyle = 'rgba(255,216,74,0.18)'; x.fillRect(0, 0, r.w, r.h);
    x.fillStyle = 'rgba(255,255,255,0.8)'; x.fillRect(hover.x - r.x, ly, 1, 1);
  }
}
function drawPreview() { faceCanvases.forEach(drawFace); }
let lastHover = null;
function hoverMoved() { // only redraw the faces the highlight left or entered
  for (const f of faceCanvases) if (inRect(f.r, lastHover) || inRect(f.r, hover)) drawFace(f);
  lastHover = hover && { ...hover };
  const L = hover && locate(hover.x, hover.y);
  $('partName').textContent = L ? `${L.ov ? L.part.ovName : L.part.name} · ${L.face}` : '';
}
// the model fills the 3D view: 'zoom' is relative to this fitted size
const fitScale = () => Math.max(0.6, Math.min(stage.clientHeight / (42 * S), stage.clientWidth / (26 * S)));
let zoom = 1, panY = 0; // panY moves the model down so a zoomed-in head stays in view
function applyRot() {
  const headOnly = rig.classList.contains('head-only');
  rig.style.transform = headOnly
    ? `scale(${2.2 * zoom * fitScale()}) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(${12 * S}px)`
    : `translateY(${panY}px) scale(${zoom * fitScale()}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
}
// walking
let walkT = 0;
let pitch = 0; // head: + looks up, - looks down (the game allows -90..90)
function boxTransform(b, a) {
  if (b.key === 'head') return `${b.base} rotateX(${pitch}deg)`;
  return b.swing && a ? `${b.base} rotateX(${a * b.swing}deg)` : b.base;
}
function applyPose(a = 0) {
  boxes.forEach(b => b.el.style.transform = boxTransform(b, a));
  // the cape flies out further while walking
  if (capeBox) capeBox.el.style.transform = `${capeBox.base} rotateX(${-(CAPE_TILT + Math.abs(a) * 0.6)}deg)`;
}
function walkLoop() {
  if (!$('walk').checked) { applyPose(); return; }
  walkT += 0.07;
  applyPose(Math.sin(walkT) * 32);
  requestAnimationFrame(walkLoop);
}
function setPitch(v) {
  pitch = v; $('pitch').value = v;
  $('pitchV').textContent = v > 0 ? `up ${v}°` : v < 0 ? `down ${-v}°` : 'ahead';
  if (!$('walk').checked) applyPose();
}
$('pitch').oninput = e => setPitch(+e.target.value);
$('walk').onchange = walkLoop;

// Spin by dragging the background; paint by dragging on the model.
const stage = $('stage');
let spin = null, stroke3d = null;
function modelPixel(e) {
  const info = faceInfo.get(e.target);
  if (!info) return null;
  const { r, flip, c } = info;
  let lx = Math.floor(e.offsetX / c.offsetWidth * r.w), ly = Math.floor(e.offsetY / c.offsetHeight * r.h);
  lx = Math.max(0, Math.min(r.w - 1, lx)); ly = Math.max(0, Math.min(r.h - 1, ly));
  if (flip) ly = r.h - 1 - ly;
  return { x: r.x + lx, y: r.y + ly, c };
}
stage.addEventListener('pointerdown', e => {
  const p = e.button === 1 || (!tool && !e.altKey) ? null : modelPixel(e);
  if (p) {
    const kind = toolDown(p.x, p.y, e, '3d');
    if (kind === 'stroke') stroke3d = p;
    changed();
    return;
  }
  spin = [e.clientX, e.clientY, rotX, rotY]; stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (spin) {
    rotY = spin[3] + (e.clientX - spin[0]) * 0.6;
    rotX = Math.max(-89, Math.min(89, spin[2] - (e.clientY - spin[1]) * 0.6));
    applyRot(); return;
  }
  const p = modelPixel(e);
  hover = p ? { x: p.x, y: p.y } : null; hoverMoved(); drawEditor();
  if (p) {
    const L = locate(p.x, p.y);
    $('status').textContent = `on the model · ${L ? (L.ov ? L.part.ovName + ' (2nd layer)' : L.part.name) + ' · ' + L.face : ''}`;
    if (stroke3d) {
      if (stroke3d.c === p.c) line(stroke3d, p, paintAt); else paintAt(p.x, p.y);
      stroke3d = p; changed();
    }
  }
});
const endStage = () => { spin = null; stroke3d = null; };
stage.addEventListener('pointerup', endStage);
stage.addEventListener('pointerleave', () => { stroke3d = null; hover = null; hoverMoved(); drawEditor(); });
stage.addEventListener('wheel', e => {
  e.preventDefault();
  zoom = Math.max(0.5, Math.min(3, zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
  applyRot();
}, { passive: false });
stage.addEventListener('dblclick', e => { if (!faceInfo.has(e.target)) { zoom = 1; panY = 0; applyRot(); } });
stage.addEventListener('contextmenu', e => e.preventDefault());

// Front/Back move the camera. Look up/down tilt the head like a player does in game.
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
  const v = b.dataset.view;
  if (v === 'front') { [rotX, rotY] = [-8, 22]; }
  if (v === 'back') { [rotX, rotY] = [-8, 202]; }
  if (v === 'up') setPitch(90);
  if (v === 'down') setPitch(-90);
  if (v === 'ahead') { setPitch(0); zoom = 1; panY = 0; }
  applyRot();
});
$('showOverlay').onchange = e => rig.classList.toggle('no-ov', !e.target.checked);
$('capeIn').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const url = URL.createObjectURL(f);
  fromUrl(url).then(img => { setCape(img, f.name.replace(/\.png$/i, '')); URL.revokeObjectURL(url); closeModal('capeModal'); });
};

/* ---------------- pop-ups: cape picker, full view of the flat skin, help ---------------- */
function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) {
  $(id).classList.add('hidden');
  if (id === 'atlasModal') { $('atlasHome').appendChild(ed); hover = null; hoverMoved(); drawEditor(); } // put the flat skin back in its panel
}
function openFullAtlas() { $('atlasBigHome').appendChild(ed); openModal('atlasModal'); }
$('capeBtn').onclick = () => openModal('capeModal');
$('capeClose').onclick = () => closeModal('capeModal');
$('atlasFull').onclick = openFullAtlas;
$('atlasClose').onclick = () => closeModal('atlasModal');
['capeModal', 'atlasModal'].forEach(id => $(id).addEventListener('pointerdown', e => { if (e.target === $(id)) closeModal(id); }));
$('helpBtn').onclick = () => openModal('help');
$('help').onclick = () => closeModal('help');
// the status line also shows inside the full view
new MutationObserver(() => { $('statusBig').textContent = $('status').textContent; }).observe($('status'), { childList: true, characterData: true, subtree: true });
document.querySelectorAll('[data-paint]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-paint]').forEach(x => x.classList.toggle('on', x === b));
  rig.classList.toggle('paint-base', b.dataset.paint === 'base');
  rig.classList.toggle('paint-ov', b.dataset.paint === 'ov');
});

/* ---------------- tools ---------------- */
let strokeColor = null, stroke2d = null, shape = null;
let brushSize = 1, shadeFactor = 0.88, shadedThisStroke = new Set();
// a square brush that never spills onto another side or part
function brushPixels(x, y) {
  if (brushSize === 1) return [[x, y]];
  const L = locate(x, y), o = Math.floor((brushSize - 1) / 2), out = [];
  for (let dy = 0; dy < brushSize; dy++) for (let dx = 0; dx < brushSize; dx++) {
    const px = x - o + dx, py = y - o + dy;
    if (L ? inRect(L.r, { x: px, y: py }) : px >= 0 && py >= 0 && px < 64 && py < 64) out.push([px, py]);
  }
  return out;
}
let warnedThisStroke = false;
function warnIfSkinLayer(x, y, clear) {
  if (warnedThisStroke || !(clear || paintAlpha < 1)) return;
  const L = locate(x, y);
  if (L && !L.ov) {
    warnedThisStroke = true;
    $('status').textContent = '⚠ The skin layer is always solid in Minecraft: see-through spots here show up black (like in the 3D view). Use the 2nd layer for see-through.';
  }
}
function brushOne(x, y) {
  if (tool === 'shade') { // darken (left click) or lighten (right click) what is there, once per stroke
    const k = y * 64 + x; if (shadedThisStroke.has(k)) return; shadedThisStroke.add(k);
    const hex = getHex(x, y); if (hex) setPx(x, y, shade(hex, shadeFactor));
  } else { setPx(x, y, strokeColor); warnIfSkinLayer(x, y, !strokeColor); }
}
function paintAt(x, y) {
  for (const [px, py] of brushPixels(x, y)) {
    brushOne(px, py);
    if ($('mirror').checked) { const m = mirrorOf(px, py); if (m) brushOne(m[0], m[1]); }
  }
}
function shapePixels(s) {
  const out = [];
  if (s.kind === 'line') { line(s.a, s.b, (x, y) => out.push([x, y])); return out; }
  const x0 = Math.min(s.a.x, s.b.x), x1 = Math.max(s.a.x, s.b.x), y0 = Math.min(s.a.y, s.b.y), y1 = Math.max(s.a.y, s.b.y);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
    if (s.fill || x === x0 || x === x1 || y === y0 || y === y1) out.push([x, y]);
  return out;
}
function line(a, b, fn) { // fills the gaps when the mouse moves fast
  let x0 = a.x, y0 = a.y; const x1 = b.x, y1 = b.y;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) { fn(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
}
// One place that runs the current tool, used by both the flat editor and the 3D model.
function toolDown(x, y, e, where = '2d') {
  const second = e.button === 2;
  if (e.altKey || tool === 'picker') {
    const hex = getHex(x, y);
    if (hex) { second ? setColor2(hex) : setColor(hex); setAlpha(Math.round(getPx(x, y)[3] / 2.55)); }
    return;
  }
  if (!tool) { $('status').textContent = 'No tool picked. Choose one on the left to draw (click it again to put it away).'; return; }
  const c = second ? color2 : color;
  switch (tool) {
    case 'pencil': case 'eraser': case 'shade':
      snapshot(); strokeColor = tool === 'eraser' ? null : withAlpha(c); warnedThisStroke = false;
      shadeFactor = second ? 1.14 : 0.88; shadedThisStroke = new Set();
      paintAt(x, y); return 'stroke';
    case 'line': case 'box':
      if (where !== '2d') { $('status').textContent = 'Line and Box work on the flat skin on the left.'; return; }
      shape = { kind: tool, a: { x, y }, b: { x, y }, color: withAlpha(c), fill: e.shiftKey }; return 'shape';
    case 'fill': snapshot(); warnedThisStroke = false; floodFill(x, y, c); warnIfSkinLayer(x, y, false); return;
    case 'replace': snapshot(); replaceColor(x, y, c); return;
  }
}

function edPos(e) {
  const b = ed.getBoundingClientRect();
  return { x: Math.max(0, Math.min(63, Math.floor((e.clientX - b.left) / b.width * 64))), y: Math.max(0, Math.min(63, Math.floor((e.clientY - b.top) / b.height * 64))) };
}
ed.addEventListener('pointerdown', e => {
  const p = edPos(e);
  const kind = toolDown(p.x, p.y, e);
  if (kind === 'stroke') stroke2d = p;
  if (kind) ed.setPointerCapture(e.pointerId);
  changed();
});
ed.addEventListener('pointermove', e => {
  const p = edPos(e);
  hover = p; hoverMoved();
  if (shape) { shape.b = p; drawEditor(); }
  else if (stroke2d) { line(stroke2d, p, paintAt); stroke2d = p; changed(); } else drawEditor();
  const L = locate(p.x, p.y), hex = getHex(p.x, p.y);
  $('status').textContent = `x ${p.x}, y ${p.y} · ` +
    (L ? `${L.ov ? L.part.ovName + ' (2nd layer)' : L.part.name} · ${L.face}` + chinNote(L) : 'unused spot (the game never shows it)') +
    (hex ? ` · ${hex}` + (getPx(p.x, p.y)[3] < 255 ? ` · ${Math.round(getPx(p.x, p.y)[3] / 2.55)}% solid` : '') : '');
});
ed.addEventListener('pointerup', () => {
  stroke2d = null;
  if (shape) {
    snapshot();
    const mirror = $('mirror').checked;
    for (const [x, y] of shapePixels(shape)) { setPx(x, y, shape.color); if (mirror) { const m = mirrorOf(x, y); if (m) setPx(m[0], m[1], shape.color); } }
    shape = null; changed();
  }
});
ed.addEventListener('pointerleave', () => { hover = null; hoverMoved(); drawEditor(); });
ed.addEventListener('contextmenu', e => e.preventDefault());

function floodFill(x, y, hex) {
  const img = sctx.getImageData(0, 0, 64, 64), D = img.data;
  const i0 = (y * 64 + x) * 4, target = [D[i0], D[i0 + 1], D[i0 + 2], D[i0 + 3]];
  const L = locate(x, y); // stay inside one side of one part
  const [nr, ng, nb] = hexToRgb(hex), na = Math.round(paintAlpha * 255);
  if (target[3] === na && target[0] === nr && target[1] === ng && target[2] === nb) return;
  const same = i => D[i] === target[0] && D[i + 1] === target[1] && D[i + 2] === target[2] && D[i + 3] === target[3];
  const inside = (px, py) => L ? px >= L.r.x && px < L.r.x + L.r.w && py >= L.r.y && py < L.r.y + L.r.h : px >= 0 && py >= 0 && px < 64 && py < 64;
  const st = [[x, y]], seen = new Set();
  while (st.length) {
    const [px, py] = st.pop(), k = py * 64 + px;
    if (!inside(px, py) || seen.has(k)) continue;
    seen.add(k);
    const i = k * 4; if (!same(i)) continue;
    D[i] = nr; D[i + 1] = ng; D[i + 2] = nb; D[i + 3] = na;
    st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }
  sctx.putImageData(img, 0, 0);
}
function replaceColor(x, y, hex) {
  const img = sctx.getImageData(0, 0, 64, 64), D = img.data;
  const i0 = (y * 64 + x) * 4; if (!D[i0 + 3]) return;
  const t = [D[i0], D[i0 + 1], D[i0 + 2]], [nr, ng, nb] = hexToRgb(hex);
  for (let i = 0; i < D.length; i += 4)
    if (D[i + 3] && D[i] === t[0] && D[i + 1] === t[1] && D[i + 2] === t[2]) { D[i] = nr; D[i + 1] = ng; D[i + 2] = nb; }
  sctx.putImageData(img, 0, 0);
}

function setTool(t) {
  tool = t;
  document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  ed.style.cursor = t ? 'crosshair' : 'default';
  rig.classList.toggle('no-tool', !t);
  drawEditor();
}
document.querySelectorAll('#brush button').forEach(b => b.onclick = () => {
  brushSize = +b.dataset.size;
  document.querySelectorAll('#brush button').forEach(x => x.classList.toggle('on', x === b));
});
// clicking the tool that is already on puts it away
document.querySelectorAll('#tools button').forEach(b => b.onclick = () => setTool(tool === b.dataset.tool ? null : b.dataset.tool));

/* ---------------- colors ---------------- */
function setColor(hex) {
  color = hex.toLowerCase(); $('color').value = color; $('hex').value = color;
  refreshIcons();
}
function setColor2(hex) { color2 = hex.toLowerCase(); $('color2').value = color2; refreshIcons(); }
$('color').oninput = e => setColor(e.target.value);
$('color2').oninput = e => setColor2(e.target.value);
$('hex').onchange = e => { const v = e.target.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(v)) setColor(v[0] === '#' ? v : '#' + v); };
function setAlpha(pct) {
  paintAlpha = pct / 100; $('alpha').value = pct; $('alphaV').textContent = pct + '%';
}
$('alpha').oninput = e => setAlpha(+e.target.value);
$('swap').onclick = () => { const a = color; setColor(color2); setColor2(a); };
function swatch(hex, parent) {
  const d = document.createElement('div'); d.style.background = hex; d.title = hex + ' (right click = color 2)';
  d.onclick = () => setColor(hex);
  d.oncontextmenu = e => { e.preventDefault(); setColor2(hex); };
  parent.appendChild(d);
}
['#141418', '#3b3b45', '#8a8f99', '#f4f4f4', '#f2c9a8', '#c99a70', '#7a4a2a', '#4a2a14',
 '#d8283c', '#f08c28', '#ffd23c', '#46c24e', '#3bd1c8', '#3b8ff0', '#8a4ce0', '#ff8fb1'].forEach(c => swatch(c, $('swatches')));
// the colors this skin already uses, most used first
let paletteTimer = 0;
function updateSkinColors() {
  clearTimeout(paletteTimer);
  paletteTimer = setTimeout(() => {
    const D = sctx.getImageData(0, 0, 64, 64).data, count = new Map();
    for (let i = 0; i < D.length; i += 4) if (D[i + 3]) { const h = rgbToHex(D[i], D[i + 1], D[i + 2]); count.set(h, (count.get(h) || 0) + 1); }
    const el = $('skinColors'); el.innerHTML = '';
    [...count].sort((a, b) => b[1] - a[1]).slice(0, 24).forEach(([h]) => swatch(h, el));
  }, 200);
}

/* ---------------- faces under the chin ---------------- */
function refreshIcons() {} // (the chin icons use fixed colors)
// One-click features switch on and off. We remember which pixels a feature changed (and what was there
// before), so the second click puts those pixels back, but only where they still show the feature.
const appliedAutos = new Map(); // name -> Map(pixel index -> [before RGBA, after RGBA])
const autoButtons = new Map();
function toggleAuto(a, b) {
  const img = sctx.getImageData(0, 0, 64, 64), D = img.data;
  if (appliedAutos.has(a.name)) {
    snapshot();
    const same = (P, i, Q) => P[i] === Q[0] && P[i + 1] === Q[1] && P[i + 2] === Q[2] && P[i + 3] === Q[3];
    for (const [i, [before, after]] of appliedAutos.get(a.name)) {
      if (same(D, i, after)) { for (let k = 0; k < 4; k++) D[i + k] = before[k]; continue; }
      // another feature was drawn on top of this pixel later: when that one is removed, it should
      // bring back what was here before this feature, not this feature
      for (const [other, diff] of appliedAutos) {
        const e = other !== a.name && diff.get(i);
        if (e && same(e[0], 0, after)) e[0] = before;
      }
    }
    sctx.putImageData(img, 0, 0);
    appliedAutos.delete(a.name);
    changed();
    $('status').textContent = `Removed ${a.name}.`;
    return;
  }
  snapshot();
  const before = new Uint8ClampedArray(D);
  a.run();
  const A = sctx.getImageData(0, 0, 64, 64).data, diff = new Map(); // pixel index -> [before, after]
  for (let i = 0; i < A.length; i += 4)
    if (A[i] !== before[i] || A[i + 1] !== before[i + 1] || A[i + 2] !== before[i + 2] || A[i + 3] !== before[i + 3])
      diff.set(i, [before.slice(i, i + 4), A.slice(i, i + 4)]);
  if (!diff.size) { undoStack.pop(); $('status').textContent = `${a.name} is already on this skin.`; return; }
  appliedAutos.set(a.name, diff);
  changed();
  $('status').textContent = `Added ${a.name}. Click it again to remove it.`;
}
// keep the buttons honest after undo, loading another skin, etc.: a feature counts as on while any of its pixels remain
function syncAutoButtons() {
  if (!appliedAutos.size && !document.querySelector('#chins .on')) return;
  const D = sctx.getImageData(0, 0, 64, 64).data;
  for (const [name, diff] of appliedAutos) {
    const still = [...diff].some(([i, [, after]]) => D[i] === after[0] && D[i + 1] === after[1] && D[i + 2] === after[2] && D[i + 3] === after[3]);
    if (!still) appliedAutos.delete(name);
  }
  autoButtons.forEach((btn, name) => btn.classList.toggle('on', appliedAutos.has(name)));
  syncChinButtons();
}
// a chin button is lit when its face is on the half that is picked right now
function syncChinButtons() {
  document.querySelectorAll('#chins button').forEach(btn => btn.classList.toggle('on', appliedAutos.has(`chin:${chinHalf}:${btn.dataset.chin}`)));
}

function buildButtons() {
  // chin faces: one face on each half (front = look up, back = look down)
  const chinKey = (item, half = chinHalf) => ({ name: `chin:${half}:${item.name}`, run: item.run, label: item.name });
  const chinOn = () => CHIN_ITEMS.find(c => appliedAutos.has(chinKey(c).name));
  CHIN_ITEMS.forEach(item => {
    const b = document.createElement('button');
    // the icon is the real 8 x 4 strip that shows in game, on a skin color so the face is easy to see
    const icon = document.createElement('canvas'); icon.width = 8; icon.height = 4;
    const ix = icon.getContext('2d'); ix.fillStyle = '#e8b796'; ix.fillRect(0, 0, 8, 4);
    const at = chinPlace(item.rows);
    item.rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { ix.fillStyle = palColor(ch); ix.fillRect(at.ox + i, at.oy + j, 1, 1); } }));
    b.append(icon, item.name);
    b.dataset.chin = item.name;
    b.title = 'Click to try it, click again to remove';
    b.onclick = () => {
      const current = chinOn(), me = chinKey(item);
      if (current && current !== item) toggleAuto(chinKey(current), null); // one face per half
      toggleAuto(me, b);
      $('status').textContent = appliedAutos.has(me.name) ? `Added ${item.name} on the ${chinHalf} half. Click it again to remove it.` : `Removed ${item.name}.`;
      syncChinButtons();
      showChinHalf(); // turn the head and camera so the face is in view
    };
    $('chins').appendChild(b);
  });
}

/* ---------------- options, keys ---------------- */
['showGrid', 'showLabels', 'showEmpty'].forEach(id => $(id).onchange = drawEditor);

function setSlimFlag(v) { slim = v; $('slim').checked = v; usedMask = null; buildRig(); }
$('slim').onchange = e => {
  const want = e.target.checked;
  snapshot();
  convertArms(want);          // squeeze 4 -> 3 or widen 3 -> 4 so no pixels get lost in hidden spots
  setSlimFlag(want);
  changed();
  $('status').textContent = want
    ? 'Slim arms: each arm squeezed from 4 to 3 pixels wide (the most repeated column was dropped). Ctrl+Z to undo.'
    : 'Classic arms: each arm widened from 3 to 4 pixels. Ctrl+Z to undo.';
};
$('undo').onclick = undo; $('redo').onclick = redo;

document.addEventListener('keydown', e => {
  const t = e.target;
  if (t.tagName === 'INPUT' && !['checkbox', 'range', 'color'].includes(t.type)) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { // close a pop-up first, else put the tool away
    const open = ['atlasModal', 'capeModal', 'help'].find(id => !$(id).classList.contains('hidden'));
    if (open) closeModal(open); else setTool(null);
    return;
  }
  if (e.ctrlKey && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if (e.ctrlKey && k === 'y') { e.preventDefault(); redo(); }
  else if (!e.ctrlKey && !e.altKey) {
    if (k === 'x') $('swap').click();
    if (k === 'g') $('atlasModal').classList.contains('hidden') ? openFullAtlas() : closeModal('atlasModal');
    const tl = { b: 'pencil', e: 'eraser', f: 'fill', i: 'picker', s: 'shade', l: 'line', r: 'box' }[k];
    if (tl) setTool(tool === tl ? null : tl);
    if (['1', '2', '3'].includes(k)) document.querySelector(`#brush [data-size="${k}"]`).click();
    if (k === '?') $('helpBtn').click();
  }
});

/* ---------------- load / save ---------------- */
function loadImage(img) {
  snapshot(); appliedAutos.clear();
  sctx.clearRect(0, 0, 64, 64);
  if (img.height === 32) { // old 64x32 skins: copy the right arm/leg to the left side
    sctx.drawImage(img, 0, 0);
    sctx.drawImage(img, 0, 16, 16, 16, 16, 48, 16, 16);
    sctx.drawImage(img, 40, 16, 16, 16, 32, 48, 16, 16);
  } else sctx.drawImage(img, 0, 0, 64, 64);
  // slim skins leave the last columns of the right arm empty
  setSlimFlag(getPx(54, 20)[3] === 0 && getPx(55, 20)[3] === 0 && getPx(47, 20)[3] !== 0);
  changed();
}
// Load also takes a skin link from Minecraft's servers (textures.minecraft.net/texture/...)
async function loadTextureLink(text) {
  const m = text.match(/(?:texture\/)?([0-9a-f]{40,64})$/i);
  if (!m) return false;
  try { loadImage(await fromUrl('https://textures.minecraft.net/texture/' + m[1])); $('status').textContent = 'Loaded the skin from that link.'; }
  catch { $('status').textContent = 'Could not load that skin link.'; }
  return true;
}
const fromUrl = url => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = url; });
$('loadUser').onclick = async () => {
  const name = $('username').value.trim();
  if (await loadTextureLink(name)) return;
  if (!/^[A-Za-z0-9_]{1,16}$/.test(name)) { $('status').textContent = 'That is not a valid Minecraft username.'; return; }
  $('status').textContent = 'Loading ' + name + '…';
  // minotar has the current skin; mc-heads is a backup (it can be out of date)
  for (const src of ['https://minotar.net/skin/', 'https://mc-heads.net/skin/']) {
    try {
      loadImage(await fromUrl(src + name + '?t=' + Date.now())); $('status').textContent = 'Loaded ' + name + '.';
      loadPlayerCape(name); return;
    } catch {}
  }
  $('status').textContent = 'Could not load that skin. Check the name, or use Open PNG.';
};
$('username').addEventListener('keydown', e => { if (e.key === 'Enter') $('loadUser').click(); });
function openFile(f) {
  if (!f) return;
  const url = URL.createObjectURL(f);
  fromUrl(url).then(img => { loadImage(img); URL.revokeObjectURL(url); $('status').textContent = 'Opened ' + f.name; });
}
$('fileIn').onchange = e => openFile(e.target.files[0]);
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); openFile(e.dataTransfer.files[0]); });
$('download').onclick = () => {
  const n = clearUnused(); if (n) changed();
  const a = document.createElement('a');
  a.download = ($('username').value.trim() || 'skin') + (slim ? '_slim' : '') + '.png';
  a.href = skin.toDataURL('image/png'); a.click();
  $('status').textContent = `Downloaded. Upload it in the Minecraft launcher and pick the ${slim ? 'Slim' : 'Classic'} model.`;
};
$('newBlank').onclick = () => { snapshot(); appliedAutos.clear(); drawBlank(); changed(); };

function drawBlank() {
  sctx.clearRect(0, 0, 64, 64);
  const P = parts(), skinTone = '#e8b796', shirt = '#4a7bd1', pants = '#2f3a56', hair = '#5a3a22', shoe = '#2a2a2a';
  for (const f of FACES) fillFace('head', f, false, skinTone);
  fillFace('head', 'top', false, hair); fillFace('head', 'back', false, hair);
  for (const f of ['front', 'left', 'right']) for (let x = 0; x < 8; x++) { putFace('head', f, false, x, 0, hair); if (f !== 'front') putFace('head', f, false, x, 1, hair); }
  [[1, 4, '#fff'], [2, 4, '#3a2a8a'], [5, 4, '#3a2a8a'], [6, 4, '#fff'], [3, 6, '#b5735a'], [4, 6, '#b5735a']].forEach(([x, y, c]) => putFace('head', 'front', false, x, y, c));
  for (const f of FACES) fillFace('body', f, false, shirt);
  for (const k of ['rArm', 'lArm']) {
    for (const f of FACES) fillFace(k, f, false, skinTone);
    for (const f of SIDES) { const w = faceRect(P[k], f, false).w; for (let y = 0; y < 4; y++) for (let x = 0; x < w; x++) putFace(k, f, false, x, y, shirt); }
    fillFace(k, 'top', false, shirt);
  }
  for (const k of ['rLeg', 'lLeg']) {
    for (const f of FACES) fillFace(k, f, false, pants);
    for (const f of SIDES) for (let x = 0; x < 4; x++) { putFace(k, f, false, x, 10, shoe); putFace(k, f, false, x, 11, shoe); }
    fillFace(k, 'bottom', false, shoe);
  }
}

// autosave, so a refresh never loses work
let saveTimer = 0;
function autosave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem('skinworkshop', JSON.stringify({ png: skin.toDataURL(), slim })); } catch {} }, 400);
}
async function restoreSaved() {
  try {
    const s = JSON.parse(localStorage.getItem('skinworkshop'));
    if (!s) return false;
    const img = await fromUrl(s.png);
    sctx.drawImage(img, 0, 0); setSlimFlag(!!s.slim);
    return true;
  } catch { return false; }
}

/* ---------------- refresh ---------------- */
function refresh() { drawEditor(); drawPreview(); }
function changed() { refresh(); updateSkinColors(); syncAutoButtons(); autosave(); }

(async function init() {
  buildButtons();
  setColor(color); setColor2(color2);
  buildRig(); buildPartPicker(); setTool(null);
  if (!(await restoreSaved())) drawBlank();
  changed();
  document.fonts?.ready.then(drawEditor); // redraw labels once the font arrives
})();

window.addEventListener('resize', applyRot);
