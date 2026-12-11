// Skin Workshop, part 5: "My skins", a small library of saved skins kept in this browser.
'use strict';

const LIB_KEY = 'skinworkshop.library';
const readLib = () => { try { return JSON.parse(localStorage.getItem(LIB_KEY)) || []; } catch { return []; } };
const writeLib = list => localStorage.setItem(LIB_KEY, JSON.stringify(list));

function renderLibrary() {
  const grid = $('library'); grid.innerHTML = '';
  const list = readLib();
  if (!list.length) { grid.innerHTML = '<p class="hint">Nothing saved yet.</p>'; return; }
  list.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'variant libitem';
    const pic = Object.assign(document.createElement('img'), { src: item.thumb, alt: item.name });
    pic.style.cssText = 'width:132px;height:96px;image-rendering:pixelated;background:#0d0d0f;border:2px solid #000';
    const acts = document.createElement('div'); acts.className = 'acts';
    const load = Object.assign(document.createElement('button'), { textContent: 'Open' });
    load.onclick = async () => {
      const img = await fromUrl(item.png);
      snapshot(); appliedAutos.clear();
      sctx.clearRect(0, 0, 64, 64); sctx.drawImage(img, 0, 0);
      setSlimFlag(!!item.slim); $('libName').value = item.name;
      changed(); $('status').textContent = `Opened "${item.name}" from My skins.`;
    };
    const del = Object.assign(document.createElement('button'), { textContent: 'Delete' });
    del.onclick = () => { // two clicks, so nothing gets deleted by accident
      if (del.dataset.armed) { const l = readLib(); l.splice(idx, 1); writeLib(l); renderLibrary(); return; }
      del.dataset.armed = '1'; del.textContent = 'Sure?';
      setTimeout(() => { del.textContent = 'Delete'; delete del.dataset.armed; }, 2500);
    };
    acts.append(load, del);
    card.append(pic, Object.assign(document.createElement('span'), { textContent: item.name }), acts);
    grid.appendChild(card);
  });
}

$('libSave').onclick = () => {
  const name = $('libName').value.trim() || $('username').value.trim() || `Skin ${readLib().length + 1}`;
  const list = readLib().filter(i => i.name !== name); // same name = replace it
  list.unshift({ name, png: skin.toDataURL(), slim, thumb: flatViews(skin).toDataURL(), saved: Date.now() });
  try { writeLib(list); } catch { $('status').textContent = 'The browser storage is full. Delete a few saved skins first.'; return; }
  renderLibrary();
  $('status').textContent = `Saved "${name}" to My skins.`;
};
$('libName').addEventListener('keydown', e => { if (e.key === 'Enter') $('libSave').click(); });
document.querySelector('[data-tab=library]').addEventListener('click', renderLibrary);
