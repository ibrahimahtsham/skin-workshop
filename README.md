# Skin Workshop

A Minecraft skin editor that runs in your browser. Paint pixels, try on one-click outfits, hide silly faces under your chin, and make remixes of any skin. Nothing to install: it's plain HTML, CSS and JavaScript.

**Try it:** https://ibrahimahtsham.github.io/skin-workshop/

![The editor](docs/editor.png)

## What it does

**Edit**
- Paint on the flat skin or right on the 3D model. Tools: pencil, eraser, fill, color picker, replace color, stamp, shade, line and box, with brush sizes 1 to 3.
- Mirror mode paints both sides of the body at once.
- Opacity slider for see-through pixels on the 2nd layer.
- Undo and redo, keyboard shortcuts (press `?`), and autosave, so you don't lose work if you close the tab.

**Look at it**
- 3D preview you can spin and zoom, with a walk animation.
- Show or hide each body part on either layer.
- Tilt the head up and down like in game, with the neck as the pivot.

**Silly faces under the chin**

![Chin faces](docs/chin-faces.png)

In game, the head turns on the neck, so only half of the underside ever shows. The **front half** shows when you look up, and the **back half** shows to people behind you when you look down. The other half hides inside the body. The editor marks both halves, and its chin faces are sized to fit, from `:P` and `UwU` to `x x` and a creepy eye. Face colors adjust to what's under them, so they show up on skin and on dark hair. They can go on the 2nd layer (easy to undo) or the skin layer (always shows).

**One-click features**
- Over 30 add-ons that draw themselves in the right spots and come off with a second click: cat ears, hoodies, animal hoodies, eyes on top of the head, crowns, halos, headphones, scarves, wings, sneakers, overalls and more.
- Stamps for faces and fun bits: glasses, heart eyes, tears, scars, freckles and more.

**Patterns and colors**
- Stripes, plaid, checker, polka dots, zigzag and gradients for the shirt, sleeves, pants or head.
- Touch-ups: auto shading, noise, a faded look, and darker edges.
- Recolor: swap one color for another while keeping the shading, find pixels a recolor missed, or shift the hue, brightness and saturation of the whole skin.

**Variations**

![Variations](docs/variations.png)

One click makes about 18 remixes of the skin you have open, like color swaps, pastel, a frog hoodie or a spooky ghost. Click one to use it.

**Load and save**
- Load any player's current skin by username, or paste a `textures.minecraft.net` skin link.
- Open or drag in a PNG. Old 64×32 skins are converted.
- Switch between Classic and Slim arms. The editor keeps your pixels instead of cutting them off.
- Keep your own skins in the **My skins** tab, saved in your browser.
- Download a PNG that's ready to upload.

## Using your skin in Minecraft

1. Press **Download PNG**.
2. **Java Edition:** in the Minecraft Launcher, open **Skins**, then **New skin**, and pick the file. Or upload it from your profile on minecraft.net. Choose Classic or Slim to match the arms.
3. **Bedrock:** use the Dressing Room in game.

## Run it yourself

Any static file server works:

```sh
python -m http.server 8000
# then open http://localhost:8000
```

## Notes

- Player skins load through [minotar.net](https://minotar.net), with [mc-heads.net](https://mc-heads.net) as a backup.
- To list a player's older skins, put the PNGs in `skins/players/` and list them in `skins/players/list.json`, like `{"name": ["skins/players/name_1.png"]}`. That folder is git-ignored, so your skins stay on your computer.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
