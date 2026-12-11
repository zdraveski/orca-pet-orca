<p align="center">
  <img src="media/preview.gif" alt="The orca pet cycling through its moods" width="192">
</p>

<h1 align="center">Orca Pet 🐋</h1>

<p align="center"><strong>Breaches when your agents ship.</strong></p>

<p align="center">
  A realistic killer whale pet for the <a href="https://github.com/stablyai/orca">Orca</a> app. It spouts when nothing is running, porpoises while an agent works, breaches when the work is done and spy-hops when an agent needs&nbsp;you.
</p>

<p align="center">
  <a href="https://zdraveski.github.io/orca-pet-orca/"><strong>Live preview</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/zdraveski/orca-pet-orca/releases/latest/download/orca.codex-pet.zip"><strong>Download</strong></a>
  &nbsp;·&nbsp;
  <a href="#install"><strong>Install</strong></a>
</p>

<br>

## Install

Requires the Orca desktop app. Tested with Orca 1.4.305 on Windows.

1. **[Download the pet](https://github.com/zdraveski/orca-pet-orca/releases/latest/download/orca.codex-pet.zip)** (`orca.codex-pet.zip`, 1.3 MB) and unzip it.
2. In the Orca app, open the pet picker and choose **Select a .codex-pet bundle**.
3. Select the unzipped `orca.codex-pet` folder.

> [!IMPORTANT]
> Use **Select a .codex-pet bundle**, not **Pet image**. Pet image shows the whole sprite sheet as one still picture.

> [!TIP]
> **Updating?** Orca keeps its own copy of an imported pet. Remove the old one in the pet picker, then import the new folder.

## Moods

<p align="center">
  <img src="media/moods.png" alt="One frame of each of the nine moods" width="440">
</p>

| Animation | When Orca plays it | What the orca does |
| --- | --- | --- |
| `idle` | Nothing is running | Rests at the surface, breathes slowly and blows a spout |
| `waiting` | An agent is blocked and needs you | Spy-hops and peeks around |
| `running` | An agent is working | Porpoises fast, throwing spray |
| `review` | An agent has finished | Rests at the surface, then leaps clear with sparkles and splashes back in |
| `jumping` | You hover over the pet | A full breach with a splash |
| `running-right`<br>`running-left` | You drag the pet | Porpoises along the surface |
| `failed` | *Not used by Orca yet* | Droops its fin under a small rain cloud |
| `waving` | *Not used by Orca yet* | Spy-hops and waves a flipper |

## Troubleshooting

**It shows as a grid of whales, or the status bar calls it "spritesheet".**
It was imported with **Pet image**. Remove it, then import the `orca.codex-pet` folder with **Select a .codex-pet bundle**.

**It still looks like the old version after an update.**
Remove the old pet first, then import the new folder.

## Built into Orca?

[stablyai/orca#64252](https://github.com/stablyai/orca/pull/64252) proposes shipping this orca as a built-in pet. Until it's merged, install it from here.

## For developers

### Bundle format

`orca.codex-pet` is a Codex pet bundle with its own frame size and timings.

| File | Contents |
| --- | --- |
| `spritesheet.webp` | 12 columns × 9 rows of 384×416 frames, one row per animation |
| `pet.json` | Frame size, frame counts and per-frame timings for each animation |

| Row | Animation | Frames | One loop |
| --- | --- | --- | --- |
| 0 | `idle` | 12 | 5.5 s |
| 1 | `running-right` | 8 | 0.72 s |
| 2 | `running-left` | 8 | 0.72 s |
| 3 | `waving` | 8 | 0.88 s |
| 4 | `jumping` | 8 | 0.96 s |
| 5 | `failed` | 12 | 1.8 s |
| 6 | `waiting` | 12 | 2.6 s, with a pause on each peek |
| 7 | `running` | 10 | 0.95 s |
| 8 | `review` | 12 | 2.8 s, with a pause at the start |

The frames are twice Codex's default 192×208, so the art stays crisp at every pet size Orca offers, up to 360 px. The copy proposed for Orca's built-in pets is halved to 192×208 frames to keep the app small: it is sharp up to about 192 px and turns slightly blocky above that, because Orca scales pets with pixelated rendering.

### Rebuild

The art is SVG drawn by code in `orca.js`, so every pose, color and timing can be changed there. Rebuilding needs Chrome or Chromium, Node and Python 3 with Pillow.

On macOS or Linux, first point `CHROME` at your browser:

```bash
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

Then build:

```bash
pip install pillow
python make_pet.py orca.js
```

If the build says Chrome wrote no screenshot, point `CHROME` at Playwright's `chrome-headless-shell` instead, which `npx playwright install chromium-headless-shell` downloads.

This writes `orca.codex-pet/` and `preview-data.js`. Open `preview.html` to check every animation at Orca's real size.

Then redraw the images in `media/` (the moods grid, the animated preview at the top and the card shown when the page is shared) from the new sheet:

```bash
python make_media.py
```

It needs Pillow and the same `CHROME`. Labels use Segoe UI, Arial or DejaVu Sans; set `FONT` to a `.ttf` file to use another.

### Repository layout

| Path | What it is |
| --- | --- |
| `orca.codex-pet/` | The pet bundle you import into Orca |
| `orca.js` | The art and animations, drawn as SVG in code |
| `make_pet.py` | Renders `orca.js` into the bundle |
| `make_media.py` | Redraws the images in `media/` from the sheet |
| `preview.html` | The preview page, also published as the live preview |
| `media/` | README images and the preview page's font |

## License

[MIT](LICENSE). The art is original and drawn in code. No stock imagery is included.
