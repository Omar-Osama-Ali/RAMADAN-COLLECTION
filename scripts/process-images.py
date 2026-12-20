#!/usr/bin/env python3
"""Turn the original WhatsApp photos in assets-src/ into optimized WebP files
(public/products/) plus a manifest (src/data/images.generated.json) holding
width / height / average colour so the UI can reserve space and avoid layout shift.
Never upscales. Trims solid-black letterbox bars (screen-recording artefacts)."""
import json, re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "public" / "products"
OUT.mkdir(parents=True, exist_ok=True)
TARGETS = [480, 960]
MAX_W = 1200

def trim_black(im):
    g = im.convert("L")
    w, h = g.size
    px = g.load()
    def row_dark(y):
        return max(px[x, y] for x in range(0, w, 4)) < 28
    def col_dark(x):
        return max(px[x, y] for y in range(0, h, 4)) < 28
    top = 0
    while top < h // 3 and row_dark(top): top += 1
    bot = h
    while bot > h * 2 // 3 and row_dark(bot - 1): bot -= 1
    left = 0
    while left < w // 3 and col_dark(left): left += 1
    right = w
    while right > w * 2 // 3 and col_dark(right - 1): right -= 1
    if (top, bot, left, right) != (0, h, 0, w):
        return im.crop((left, top, right, bot))
    return im

manifest = {}
# 1) original catalog photos: IMG-<date>-WA<nnnn>.jpg -> key p<nnnn>
# 2) later additions live in assets-src/<batch>/<descriptive-name>.jpg -> key = file name (optional crops.json beside them)
sources = []
for f in sorted(SRC.glob("IMG-*-WA*.jpg")):
    sources.append(("p" + re.search(r"WA(\d+)", f.name).group(1), f, None))
for batch in sorted(p for p in SRC.iterdir() if p.is_dir()):
    crops = json.loads((batch / "crops.json").read_text()) if (batch / "crops.json").exists() else {}
    for f in sorted(batch.glob("*.jpg")):
        sources.append((f.stem, f, crops.get(f.stem)))
for key, f, box in sources:
    im = Image.open(f).convert("RGB")
    if box: im = im.crop(tuple(box))
    im = trim_black(im)
    w, h = im.size
    base_w = min(w, MAX_W)
    widths = sorted({t for t in TARGETS if t < base_w} | {base_w})
    for tw in widths:
        th = round(h * tw / w)
        im.resize((tw, th), Image.LANCZOS).save(OUT / f"{key}-{tw}.webp", "WEBP", quality=80, method=6)
    avg = im.resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    manifest[key] = {"w": base_w, "h": round(h * base_w / w), "widths": widths,
                     "color": "#%02x%02x%02x" % avg}

# hero reference photo (mood reference, used as atmosphere only)
hero = Image.open(SRC / "hero-lanterns.jpg").convert("RGB")
hero.save(ROOT / "public" / "hero-lanterns.webp", "WEBP", quality=86, method=6)

(ROOT / "src" / "data" / "images.generated.json").write_text(json.dumps(manifest, indent=1))
print(f"{len(manifest)} images processed")
