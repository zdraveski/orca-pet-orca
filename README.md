# Orca 🐋

**Breaches when your agents ship.**

A realistic killer whale pet for [Orca](https://github.com/stablyai/orca). It reacts to what your agents are doing: it rests and blows spouts while idle, porpoises while an agent works, breaches when work is done, and spy-hops when an agent needs you.

**[Live preview →](https://zdraveski.github.io/orca-pet-orca/)** Watch it react to an agent session, at the size Orca uses.

<p align="center"><img src="media/preview.gif" alt="The orca pet cycling through its moods" width="192"></p>

## Install

1. **[Download the pet](https://github.com/zdraveski/orca-pet-orca/archive/refs/heads/main.zip)** and unzip it.
2. In Orca, open the pet picker and choose **Select a .codex-pet bundle**. Don't use **Pet image**: it shows the whole sheet as one still picture.
3. Select the `orca.codex-pet` folder.

Tested with Orca 1.4.305 on Windows.

**Update:** Orca keeps its own copy of an imported pet. Remove the old Orca in the pet picker, then import the new folder.

## Moods

<p align="center"><img src="media/moods.png" alt="One frame of each of the nine moods" width="560"></p>

| Animation | When Orca plays it | What the orca does |
|---|---|---|
| `idle` | Nothing is running | Rests at the surface, breathes slowly and blows a spout |
| `waiting` | An agent is blocked and needs you | Spy-hops and peeks around |
| `running` | An agent is working | Fast porpoising with heavy spray |
| `review` | An agent finished | Airborne breach with droplets and glints |
| `jumping` | You hover over the pet | Full breach with a splash |
| `running-right` / `running-left` | You drag the pet | Porpoises along the surface |
| `failed` | Not used by Orca yet | Drooped fin, bubbles and a small rain cloud |
| `waving` | Not used by Orca yet | Spy-hops and waves a flipper |

## Troubleshooting

- **The pet shows as one big grid of whales:** it was imported with **Pet image**. Remove it and import the `orca.codex-pet` folder with **Select a .codex-pet bundle**.
- **The status bar names the pet "spritesheet":** same cause and fix as above.
- **It still looks like the old version after an update:** remove the old pet first, then import again.

## Built into Orca?

[stablyai/orca#64252](https://github.com/stablyai/orca/pull/64252) proposes shipping this orca as a built-in pet. Until it's merged, install it from here.

## Bundle format

`orca.codex-pet` is a Codex pet bundle with its own frame size and timings:

- `spritesheet.webp`: 12 columns by 9 rows of 384×416 frames, one row per animation.
- `pet.json`: frame size, frame counts and per-frame timings for each animation.

The frames are twice Codex's default 192×208. Orca scales pets with pixelated rendering, and the larger frames keep the smooth art crisp at the default 180 px pet size.

## Edit or rebuild

The art is vector SVG drawn in code in `orca.js`, so every pose, color and timing can be changed there.

You need Chrome or Chromium, Node and Python 3 with Pillow (`pip install pillow`). Then run:

```bash
python make_pet.py orca.js
```

This renders the sheet with headless Chrome and writes `orca.codex-pet/` plus `preview-data.js`. Open `preview.html` to check every animation at Orca's real size. On macOS or Linux, set `CHROME` to your browser binary first, for example `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.

| File | What it is |
|---|---|
| `orca.codex-pet/` | The pet bundle you import into Orca |
| `orca.js` | The art and animations, drawn as SVG in code |
| `make_pet.py` | Renders `orca.js` into the bundle |
| `preview.html` | The preview page, also published as the live preview |
| `media/` | README images and the preview page's font |

## License

MIT. The art is original and drawn in code; no stock imagery is included.
