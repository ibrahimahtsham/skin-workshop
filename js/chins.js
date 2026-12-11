// Skin Workshop: silly faces for under the head (the chin).
'use strict';

// How the chin works in game: the head turns on the neck (the middle of its underside).
//  - Looking up, the FRONT half of the underside (texture rows 4-7) swings forward and faces people in
//    front of you. The back half sinks into the body and is never seen.
//  - Looking down, the BACK half (rows 0-3) faces people behind you, and the front half sinks into the chest.
// So every face here fits in 8 x 4 pixels. Rows are written the normal way (top row = top of the face);
// drawChin turns them to match how the game shows that half.
// Sized like a real hand-drawn chin :P seen on a popular skin: about 6 wide, 1-pixel eyes, and the eyes share their row with the mouth.
// The first row of the visible strip (the edge right under the face) is left clear, like on the real skin.
const CHIN_FACES = [
  { name: ':P Tongue out', rows: ['k.kk.k', '...P..'] },
  { name: ':D Grin', rows: ['k.kk.k', '..RR..'] },
  { name: ':) Smile', rows: ['k....k', '.kkkk.'] },
  { name: ':( Sad', rows: ['k....k', '..kk..', '.k..k.'] },
  { name: ':O Shocked', rows: ['k.kk.k', '..gk..'] }, // eyes and mouth on one row, a grey pixel under the mouth
  { name: '>_<', rows: ['k....k', '.kkkk.', 'k....k'] },
  { name: ';) Wink', rows: ['kk...k', '.kkkk.'] },
  { name: '-_- Sleepy', rows: ['kk..kk', '..kk..'] },
  { name: 'T_T Crying', rows: ['k.kk.k', 'l....l'] },
  { name: 'x x Dead', rows: ['k.kk.k', '.k..k.', 'k.kk.k'] },
  { name: '>:( Angry', rows: ['kk..kk', '..kk..', '.k..k.'] },
  { name: 'Drooling', rows: ['k.kk.k', '...l..'] },
  { name: 'Smirk', rows: ['k....k', '..kkk.'] },
  { name: 'Kissy :*', rows: ['k....k', '..PP..'] },
  { name: 'Blushing', rows: ['k....k', 'p.kk.p'] },
  { name: 'Love struck', rows: ['r....r', '.kkkk.'] },
  { name: 'Derp', rows: ['k.....', '....k.', '.kkkk.'] },
  { name: 'Vampire', rows: ['r....r', '.kkkk.', '.w..w.'] },
  { name: 'Bunny', rows: ['k....k', '..PP..', '..ww..'] },
  { name: 'Pig', rows: ['k....k', '.PkkP.'] },
  { name: 'Clown', rows: ['k....k', '..rr..', '.kkkk.'] },
  { name: 'Mustache', rows: ['k....k', '.nnnn.'] },
  { name: 'Creepy eye', rows: ['.ww.', 'wkrw', '.ww.'] },
  { name: 'HI', rows: ['k.k.k', 'kkk.k', 'k.k.k'] },
];

let chinHalf = 'front';
let chinLayer = 'ov'; // 'ov' = 2nd layer (easy to undo), 'base' = skin layer (always shows, like a hand-drawn chin face)
// centered across, starting one row in from the edge under the face (where hand-drawn chin eyes usually sit)
function chinPlace(rows) {
  const w = Math.max(...rows.map(r => r.length));
  return { ox: Math.floor((8 - w) / 2), oy: rows.length >= 4 ? 0 : 1 };
}
function drawChin(rows, ov = chinLayer === 'ov', half = chinHalf) {
  const { ox, oy } = chinPlace(rows);
  // front half: its top is the front edge (row 7). back half: its top is the back edge (row 0),
  // and it is seen from behind, so left and right swap.
  const spot = (x, y) => half === 'front' ? [x, 7 - y] : [7 - x, y];
  const cells = [];
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') cells.push([ch, ...spot(ox + i, oy + j)]); }));
  const ink = chinInk(ov, half);
  for (const [ch, x, y] of cells) putFace('head', 'bottom', ov, x, y, ink(ch, x, y));
}
// Pick face colors that show up on whatever is under each pixel: dark lines on skin, light lines on
// dark hair. The lines take on a bit of the color underneath so they blend in like hand-drawn pixels.
const lum = hex => { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
function chinInk(ov = true, half = chinHalf) {
  // what shows under a pixel: on the 2nd layer, whatever is already there (like Chin color), else the skin
  const r = faceRect(parts().head, 'bottom', false), o = faceRect(parts().head, 'bottom', true);
  const count = new Map(), y0 = half === 'front' ? 4 : 0;
  for (let y = y0; y < y0 + 4; y++) for (let x = 0; x < 8; x++) { const h = getHex(r.x + x, r.y + y); if (h) count.set(h, (count.get(h) || 0) + 1); }
  const main = [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  return (ch, x, y) => {
    // on the skin layer the face replaces what's there (maybe an old face), so go by the half's main color
    const under = ov ? (getHex(o.x + x, o.y + y) || getHex(r.x + x, r.y + y)) : main;
    if (!under) return palColor(ch);
    const L = lum(under), dark = L < 0.35;
    if (ch === 'k') return dark ? mix(under, '#ffffff', 0.95) : mix(under, '#000000', 0.88); // near-white on dark hair
    if (ch === 'w') return L > 0.8 ? PAL.g : PAL.w;
    if (ch === 'n') return dark ? '#c08850' : PAL.n;
    if (ch === 'R') return dark ? PAL.r : PAL.R;
    if ((ch === 'p' || ch === 'P') && Math.abs(lum(PAL[ch]) - L) < 0.12) return dark ? shade(PAL[ch], 1.2) : shade(PAL[ch], 0.8);
    return palColor(ch);
  };
}

// Chin faces go on the 2nd layer, so the skin under them is never touched.
const CHIN_ITEMS = [
  ...CHIN_FACES.map(f => ({ name: f.name, rows: f.rows, chin: true, run: () => drawChin(f.rows) })),
  { name: 'Chin color 🎨', rows: ['cccccccc', 'cccccccc', 'cccccccc', 'cccccccc'], chin: 'bg', run: () => {
    const r = faceRect(parts().head, 'bottom', chinLayer === 'ov'), y0 = chinHalf === 'front' ? 4 : 0;
    for (let y = y0; y < y0 + 4; y++) for (let x = 0; x < 8; x++) setPx(r.x + x, r.y + y, color);
  } },
];

// Tilt the head and move the camera so the chosen half is in view.
function showChinHalf() {
  if (chinHalf === 'front') { setPitch(90); [rotX, rotY] = [-8, 22]; }
  else { setPitch(-90); [rotX, rotY] = [-8, 202]; }
  zoom = 2; panY = 170; // close up on the head
  applyRot();
}
document.querySelectorAll('#chinHalf button').forEach(b => b.onclick = () => {
  chinHalf = b.dataset.half;
  document.querySelectorAll('#chinHalf button').forEach(x => x.classList.toggle('on', x === b));
  syncChinButtons();
  showChinHalf();
});
document.querySelectorAll('#chinLayer button').forEach(b => b.onclick = () => {
  chinLayer = b.dataset.layer;
  document.querySelectorAll('#chinLayer button').forEach(x => x.classList.toggle('on', x === b));
  $('status').textContent = chinLayer === 'ov'
    ? "Chin faces go on the 2nd layer: easy to undo, but players who hide that layer can't see them."
    : 'Chin faces go on the skin layer, like a hand-drawn :P. Everyone sees them, even with the 2nd layer off.';
});
