"""Build an Orca .codex-pet bundle from a pet art script.

Usage: python make_pet.py orca.js

The script (vector SVG art) exports PET, ANIMS, FW, FH, SCALE and COLS. This
renders it with headless Chrome, saves the sheet as WebP and writes pet.json
plus preview-data.js for preview.html. Needs Chrome, Node and Pillow.
Set CHROME to the Chrome or Chromium binary if it is not at the Windows default.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")


def meta(js):
    code = ("const m=require(process.argv[1]);console.log(JSON.stringify({pet:m.PET,fw:m.FW*m.SCALE,"
            "fh:m.FH*m.SCALE,cols:m.COLS,anims:m.ANIMS.map(([n,fr,d],row)=>[n,{row,frames:fr.length,"
            "frameDurationsMs:d}])}))")
    return json.loads(subprocess.check_output(["node", "-e", code, js], text=True))


def main(script):
    js = os.path.join(HERE, script)
    m = meta(js)
    pet = m["pet"]
    out_dir = os.path.join(HERE, pet["id"] + ".codex-pet")
    width, height = m["cols"] * m["fw"], len(m["anims"]) * m["fh"]
    for name, a in m["anims"]:
        assert a["frames"] <= m["cols"] and len(a["frameDurationsMs"]) == a["frames"], name

    html = os.path.join(HERE, "_sheet.html")
    with open(html, "w", encoding="utf-8") as f:
        f.write('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent;'
                f'overflow:hidden}}svg{{display:block}}</style><body><script src="{script}"></script>')
    png = os.path.join(HERE, "_sheet.png")
    # own profile, so a Chrome that is already open cannot take over the call
    profile = tempfile.mkdtemp(prefix="make_pet-")
    try:
        if os.path.exists(png):  # a stale screenshot must not pass for this run's
            os.remove(png)
        subprocess.run([CHROME, "--headless=new", f"--user-data-dir={profile}", "--disable-gpu", "--hide-scrollbars",
                        "--force-device-scale-factor=1", "--default-background-color=00000000",
                        f"--window-size={width},{height}", f"--screenshot={png}",
                        "file:///" + html.replace("\\", "/")], check=True, capture_output=True, timeout=300)
        if not os.path.exists(png):
            sys.exit(f"{CHROME} wrote no screenshot. Set CHROME to chrome-headless-shell (see README, Rebuild).")
        im = Image.open(png).convert("RGBA")
        im.load()
    finally:
        shutil.rmtree(profile, ignore_errors=True)
        if os.path.exists(profile):
            print(f"Could not delete the Chrome profile {profile}; remove it by hand.", file=sys.stderr)
        os.remove(html)
        if os.path.exists(png):
            os.remove(png)
    assert im.size == (width, height), im.size

    os.makedirs(out_dir, exist_ok=True)
    im.save(os.path.join(out_dir, "spritesheet.webp"), "WEBP", quality=92, alpha_quality=100, method=6)
    manifest = {
        **pet,
        "spritesheetPath": "spritesheet.webp",
        "frame": {"width": m["fw"], "height": m["fh"]},
        "fps": 10,
        "defaultAnimation": "idle",
        "animations": dict(m["anims"]),
    }
    with open(os.path.join(out_dir, "pet.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    # preview.html reads this (file:// pages cannot fetch pet.json)
    with open(os.path.join(HERE, "preview-data.js"), "w", encoding="utf-8") as f:
        f.write("const PET_DATA = " + json.dumps({
            "sheet": os.path.basename(out_dir) + "/spritesheet.webp", "name": pet["displayName"],
            "frame": manifest["frame"], "columns": m["cols"], "rows": len(m["anims"]),
            "animations": manifest["animations"]}) + ";\n")
    size = os.path.getsize(os.path.join(out_dir, "spritesheet.webp")) / 1e6
    print(f"sheet {width}x{height}, {size:.1f} MB ->", out_dir)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "orca.js")
