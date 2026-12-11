// Skin Workshop, part 6: a player's skins. Minecraft only gives out the skin a player wears now, and
// NameMC (which keeps the old ones) doesn't let other pages read it. So the editor shows:
//  - skins saved in skins/players/, listed in skins/players/list.json like {"name": ["skins/players/a.png"]}
//    (that folder stays on your computer: it is not uploaded with the site),
//  - every skin it has seen for that player before (kept in this browser, so future changes are caught).
'use strict';

let PLAYER_FILES = {};
fetch('skins/players/list.json').then(r => r.ok ? r.json() : {}).then(j => { PLAYER_FILES = j; }).catch(() => {});
const SEEN_KEY = 'skinworkshop.seen';
const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch { return {}; } };

function rememberSkin(name) {
  const all = readSeen(), key = name.toLowerCase(), png = skin.toDataURL();
  const list = (all[key] || []).filter(p => p !== png);
  all[key] = [png, ...list].slice(0, 12);
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(all)); } catch {}
}

async function showPlayerSkins(name) {
  const bar = $('playerSkins'), key = name.toLowerCase();
  const files = Object.entries(PLAYER_FILES).find(([k]) => k.toLowerCase() === key)?.[1] || [];
  const srcs = [...(readSeen()[key] || []), ...files];
  // the same skin can be both a file and a remembered one: compare the pixels, keep one
  const seen = new Set(), items = [];
  for (const src of srcs) {
    try {
      const img = await fromUrl(src);
      const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
      c.getContext('2d').drawImage(img, 0, 0, 64, img.height === 32 ? 32 : 64);
      const sig = c.toDataURL(); if (seen.has(sig)) continue;
      seen.add(sig); items.push({ img, c });
    } catch {}
  }
  bar.innerHTML = '';
  if (!items.length) { bar.hidden = true; return; }
  bar.hidden = false;
  bar.append(Object.assign(document.createElement('span'), { textContent: `${name}'s skins:` }));
  items.forEach(({ img, c }, i) => {
    const b = document.createElement('button');
    b.title = i === 0 ? 'The skin they wear now' : 'An older skin';
    const pic = flatViews(c); pic.className = 'pskin';
    b.append(pic, i === 0 ? 'Now' : `#${i + 1}`);
    b.onclick = () => { loadImage(img); $('status').textContent = `Opened ${name}'s ${i === 0 ? 'current' : 'older'} skin.`; };
    bar.appendChild(b);
  });
  bar.append(Object.assign(document.createElement('span'), { className: 'hint',
    textContent: 'More old skins: open one on NameMC, press Download, and drop the PNG here.' }));
}

// Load also takes a skin link from Minecraft's servers (textures.minecraft.net/texture/...)
async function loadTextureLink(text) {
  const m = text.match(/(?:texture\/)?([0-9a-f]{40,64})$/i);
  if (!m) return false;
  try { loadImage(await fromUrl('https://textures.minecraft.net/texture/' + m[1])); $('status').textContent = 'Loaded the skin from that link.'; }
  catch { $('status').textContent = 'Could not load that skin link.'; }
  return true;
}
