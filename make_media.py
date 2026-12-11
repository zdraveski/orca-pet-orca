"""Rebuild the README and page images from the finished sprite sheet.

Usage: python make_media.py

Reads orca.codex-pet/ (run make_pet.py first) and writes media/moods.png,
media/preview.gif and media/social.png, so the images always show the
current art and the real frame timings. Needs Pillow and Chrome.
Set CHROME to the Chrome or Chromium binary if it is not at the Windows
default, and FONT to a .ttf file for the labels if Segoe UI, DejaVu Sans
or Arial cannot be found.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
PET = os.path.join(HERE, "orca.codex-pet")
MEDIA = os.path.join(HERE, "media")

BG = (13, 17, 23)  # the dark Orca surface the pet sits on
LABEL = (201, 209, 217)
FONTS = [
    os.environ.get("FONT", ""),
    r"C:\Windows\Fonts\segoeui.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    r"C:\Windows\Fonts\arial.ttf",
]

# The moods grid, left to right and top to bottom, with the still each one shows.
GRID = [("idle", 6), ("waiting", 3), ("running", 3), ("review", 2), ("jumping", 3),
        ("running-right", 2), ("running-left", 2), ("failed", 4), ("waving", 5)]
# The GIF plays each mood this many times, in this order.
TOUR = [("idle", 1), ("waiting", 1), ("running", 2), ("review", 1), ("jumping", 2),
        ("running-right", 2), ("failed", 1), ("waving", 2)]


def label_font(size):
    for path in FONTS:
        if path and os.path.exists(path):
            return ImageFont.truetype(path, size)
    sys.exit("No label font found. Set FONT to a .ttf file.")


def flat(frame, size):
    """Shrink a transparent frame and lay it on the dark surface."""
    frame = frame.resize(size, Image.LANCZOS)
    out = Image.new("RGBA", size, BG + (255,))
    out.alpha_composite(frame)
    return out.convert("RGB")


def screenshot(html, png, width, height):
    profile = tempfile.mkdtemp(prefix="make_media-")
    try:
        subprocess.run([CHROME, "--headless=new", f"--user-data-dir={profile}", "--disable-gpu", "--hide-scrollbars",
                        "--force-device-scale-factor=1", f"--window-size={width},{height}", f"--screenshot={png}",
                        "file:///" + html.replace("\\", "/")], check=True, capture_output=True, timeout=300)
        if not os.path.exists(png):
            sys.exit(f"{CHROME} wrote no screenshot. Set CHROME to chrome-headless-shell (see README, Rebuild).")
    finally:
        shutil.rmtree(profile, ignore_errors=True)


def main():
    pet = json.load(open(os.path.join(PET, "pet.json"), encoding="utf-8"))
    sheet = Image.open(os.path.join(PET, "spritesheet.webp")).convert("RGBA")
    fw, fh = pet["frame"]["width"], pet["frame"]["height"]
    anims = pet["animations"]

    def frame(name, k):
        row = anims[name]["row"]
        return sheet.crop((k * fw, row * fh, (k + 1) * fw, (row + 1) * fh))

    os.makedirs(MEDIA, exist_ok=True)

    # moods.png: a labelled still of each mood
    grid = Image.new("RGB", (762, 852), BG)
    draw = ImageDraw.Draw(grid)
    font = label_font(18)
    for i, (name, k) in enumerate(GRID):
        x, y = i % 3 * 254, i // 3 * 280
        grid.paste(flat(frame(name, k), (229, 248)), (x + 12, y + 1))
        draw.text((x + 126, y + 265), name, fill=LABEL, font=font, anchor="mm")
    grid.save(os.path.join(MEDIA, "moods.png"), optimize=True)

    # preview.gif: every mood in turn, at the pet's own frame timings
    frames, durations = [], []
    for name, loops in TOUR:
        a = anims[name]
        for _ in range(loops):
            for k in range(a["frames"]):
                img = Image.new("RGB", (192, 238), BG)
                ImageDraw.Draw(img).text((96, 17), name, fill=LABEL, font=font, anchor="mm")
                img.paste(flat(frame(name, k), (192, 208)), (0, 30))
                frames.append(img)
                durations.append(a["frameDurationsMs"][k])
    # A GIF counts time in 10 ms steps, so running's 95 ms frames play at 90 ms here.
    frames[0].save(os.path.join(MEDIA, "preview.gif"), save_all=True, append_images=frames[1:],
                   duration=durations, loop=0, optimize=True)

    # social.png: the card shown when the page is shared, drawn by Chrome so it can use the page's own font
    work = tempfile.mkdtemp(prefix="make_media-")
    try:
        frame("review", 2).save(os.path.join(work, "whale.png"))
        fonts = os.path.join(MEDIA, "fonts", "young-serif-400-latin.woff2").replace("\\", "/")
        with open(os.path.join(work, "social.html"), "w", encoding="utf-8") as f:
            f.write(f"""<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:"Young Serif";src:url("file:///{fonts}") format("woff2")}}
html,body{{margin:0;width:1200px;height:630px;overflow:hidden}}
body{{position:relative;font-family:"Young Serif",Georgia,serif;color:#e7f2f9;
background:radial-gradient(90% 620px at 72% 0,rgba(127,214,255,.2),transparent 70%),linear-gradient(180deg,#0a3550,#06283d 40%,#020d16)}}
.t{{position:absolute;left:84px;top:150px;width:560px}}
h1{{margin:0;font-weight:400;font-size:132px;line-height:1.1;white-space:nowrap}}
p{{margin:18px 0 0;font-size:54px;line-height:1.15;color:#7fd6ff}}
small{{display:block;margin-top:26px;font:28px/1.3 "Segoe UI",system-ui,sans-serif;color:#a6c3d6}}
img{{position:absolute;right:40px;top:50px;width:530px;height:574px}}
</style><body><div class="t"><h1>Orca Pet</h1><p>Breaches when your agents ship.</p><small>A killer whale pet for the Orca app</small></div>
<img src="whale.png">""")
        shot = os.path.join(work, "social-shot.png")
        screenshot(os.path.join(work, "social.html"), shot, 1200, 630)
        Image.open(shot).convert("RGB").save(os.path.join(MEDIA, "social.png"), optimize=True)
    finally:
        shutil.rmtree(work, ignore_errors=True)

    for name in ("moods.png", "preview.gif", "social.png"):
        print(name, round(os.path.getsize(os.path.join(MEDIA, name)) / 1024), "KB")


if __name__ == "__main__":
    main()
