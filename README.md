# record-wall

An interactive living-room wall with a pull-out vinyl shelf. A photo of a bright white room fills the screen; its
blank wall carries a smart-home music interface, and 44 record spines stand on the ledge below. Browse the album
covers on the wall, or pull a record from the shelf: the sleeve rises out of its spine and unfolds on the wall, the
vinyl slides out, a tonearm appears, and play drops the needle and spins the record with generated sound.

Live site: https://kristantosaputra2-jpg.github.io/record-wall/

One HTML file with plain CSS and vanilla JavaScript. No libraries, no build step, no audio files.

## Run it

Because the page is a single file, any static server works:

```bash
# from this folder
npx serve .
# or
python -m http.server 8000
```

Then open the address it prints. Opening `index.html` directly also works while you are online (the room photo,
covers and fonts load from the internet).

**Offline copy:** `node tools/build-offline.mjs` (Node 18+) writes `record-wall-offline.html`, with every image and
both fonts embedded. It opens with a double-click and needs no internet afterwards.

## Publish on GitHub Pages

`.github/workflows/deploy.yml` publishes `index.html` on every push to `main`.

1. Create a public repository and push this folder (keep the hidden `.github` folder).
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Open **Actions** and wait for "Deploy to GitHub Pages" to turn green. If the very first run failed because Pages
   wasn't switched on yet, press **Run workflow**.
4. The site is live at `https://<your-username>.github.io/<repo-name>/`.

## Files

```
index.html                    the whole page: styles, markup, album data and all interaction
tools/build-offline.mjs       builds the offline single file
.github/workflows/deploy.yml  GitHub Pages deploy
.nojekyll                     tells Pages to serve the file as is
```

## How it behaves

- **Scaling:** the room photo sits on a 1600 × 893 design canvas scaled to cover the screen; everything is
  positioned in canvas pixels, so it stays locked to the photo at any size. On narrow or tall screens the interface
  shrinks to the visible part of the wall and the shelf shows only the spines that fit.
- **Wall view:** twelve album covers in a row with one in focus (1.3×) and its caption. Drag, scroll, use the arrow
  keys or click a cover to change focus; click the focused cover to pull it.
- **Shelf:** 44 spines (12 illustrated albums spread through 32 plain ones). Hover lifts a spine and shows a tooltip;
  click pulls the record. The pulled spine stays raised and darker.
- **Pulled record:** the sleeve unfolds from the spine (0.82 s), the vinyl slides out (0.8 s), the tonearm appears,
  the title block and a frosted player card fade in. The wall stays white.
- **Playback:** click the vinyl, the play button or press Space. The arm swings onto the record, the disc spins, the
  equaliser bounces, and a crackle + pad + arpeggio is synthesised with the Web Audio API. Each record sounds
  different (root, note order and tempo come from its shelf position).
- **Putting it back:** click the sleeve, press Escape or choose "Wall".
- **Keys:** ← → change focus (or step through the shelf while a record is out), Space plays/pauses, Escape puts back.
- **Reduced motion:** all transitions and the unfold animation become instant.

## Make it yours

Everything is in `index.html`:

- **Albums:** the `ILLUSTRATED` list (title, artist, year, spine colour, grade, price, first track, cover image id)
  and the `PLAIN` list (title — artist (colour)). Plain albums get a drawn sleeve automatically.
- **Images:** `ROOM`, `AVATAR` and the cover ids use the `IMG()` helper; swap in your own URLs there. If you change
  the room photo, update the wall and ledge coordinates in `W` and `LEDGE`.
- **Header:** the name "Michael", the weather text and the icons are plain HTML in the `.head` block.
- **Colours and fonts:** the CSS variables at the top (`--ink`, `--bg`, `--cream`, `--sans`, `--mono`).
- **Sound:** the `play()` function (volume, scale, tempo range).
