# Orca the Orca 🐋

A realistic killer whale pet for [Orca](https://github.com/stablyai/orca). It reacts to what your agents are doing: it rests and blows spouts while idle, spy-hops while waiting, breaches when work is done, and droops under a rain cloud when something fails.

**[Live preview →](https://zdraveski.github.io/orca-pet-orca/)** See every mood animate at the size Orca uses.

<p align="center"><img src="media/preview.gif" alt="The orca pet cycling through its moods" width="192"></p>

## Moods

<p align="center"><img src="media/moods.png" alt="One frame of each of the nine moods" width="560"></p>

| Orca state | What the orca does |
|---|---|
| `idle` | Rests at the surface, breathes slowly and blows a spout |
| `waiting` | Spy-hops and peeks around |
| `waving` | Spy-hops and waves a flipper |
| `jumping` (hover) | Full breach with a splash |
| `running-right` / `running-left` (drag) | Porpoises along the surface |
| `running` (agent working) | Fast porpoising with heavy spray |
| `review` (agent done) | Airborne breach with droplets and glints |
| `failed` | Drooped fin, bubbles and a small rain cloud |

## Install

1. Download this repository (**Code → Download ZIP**) and unzip it, or clone it.
2. In Orca, open the pet picker and choose **Select a .codex-pet bundle**.
3. Select the `orca.codex-pet` folder.

Use the bundle option, not **Pet image**. Importing `spritesheet.webp` as an image shows the whole sheet as one still picture.

## Bundle format

`orca.codex-pet` is a standard Codex pet bundle:

- `spritesheet.webp`: 12 columns by 9 rows of 384×416 frames, one row per mood
- `pet.json`: frame size, frame counts and per-frame timings for each animation

Frames are twice the default 192×208 size. Orca scales pets with pixelated rendering, and the larger frames keep the smooth art crisp at the default 180 px pet size.

## Edit or rebuild

The art is vector SVG drawn by code in `orca.js`, so every pose, color and timing can be changed there.

```bash
python make_pet.py orca.js
```

This renders the sheet with headless Chrome, then writes `orca.codex-pet/` and the data for `preview.html`. Open `preview.html` in a browser to see every animation at Orca's real size. It needs Chrome, Node and Python with Pillow. Set `CHROME` to your Chrome or Chromium binary if it is not at the Windows default path.

## License

MIT. The art is original and drawn in code; no stock imagery is included.
