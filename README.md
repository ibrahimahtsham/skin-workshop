# Skin Workshop

A Minecraft skin editor that runs in your browser. Paint pixels on the flat skin or right on the 3D model, try on any Minecraft cape, and hide silly faces under your chin. Nothing to install: it's plain HTML, CSS and JavaScript.

**Try it:** https://ibrahimahtsham.github.io/skin-workshop/

![The editor](docs/editor.png)

## What it does

The page fits one desktop screen: tools on the left, the 3D model in the middle, the flat skin on the right.

**Edit**
- Paint on the flat skin or right on the 3D model. Tools: pencil, eraser, fill, color picker, shade, replace color, line and box, with brush sizes 1 to 3.
- Mirror mode paints both sides of the body at once.
- Opacity slider for see-through pixels on the 2nd layer.
- Undo and redo, keyboard shortcuts (press `?`), and autosave, so you don't lose work if you close the tab.

**See where you are**
- Hover a pixel and its whole side lights up on the flat skin and on the 3D model, with the part's name in the corner.
- **Full view** (or `G`) opens the flat skin big. You can keep painting in it.
- Toggle the grid and part labels. Fully see-through pixels get a pink hatch, so holes are easy to spot.
- Show or hide each body part on either layer.

**Look at it**
- 3D preview you can spin and zoom, with a walk animation.
- Tilt the head up and down like in game, with the neck as the pivot.
- Capes: pick any of the 50 Minecraft capes, a cape PNG of your own, or the cape of the player you loaded.

**Faces under the chin**

In game, the head turns on the neck, so only half of the underside ever shows. The **front half** shows when you look up, and the **back half** shows to people behind you when you look down. The other half hides inside the body. Three faces fit there: `:P` tongue out, `:O` shocked and drooling. Their colors adjust to what's under them, so they show up on skin and on dark hair. They can go on the 2nd layer (easy to undo) or the skin layer (always shows).

**Load and save**
- Load any player's current skin and cape by username, or paste a `textures.minecraft.net` skin link.
- Open or drag in a PNG. Old 64×32 skins are converted.
- Switch between Classic and Slim arms. The editor keeps your pixels instead of cutting them off.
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
- A loaded player's cape comes through [playerdb.co](https://playerdb.co).
- The cape list lives in `capes/` (one PNG per cape plus `capes/list.json`), taken from [NameMC's cape page](https://namemc.com/capes). When a new cape comes out, add its PNG and a line to the list.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
