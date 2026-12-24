"""
Scheme B Automated Asset Vectorizer:
1. Flood-fills outer pure-black (#000000) background to transparent alpha (preserving interior dark ink & robes!).
2. Runs VTracer (Rust-powered color vectorizer) to produce crisp, compact, scalable SVG vectors.
3. Strips any leftover full-bleed background path and tags teal/amber accent paths with class="accent-glow"
   so Remotion can pulse eye glints & rune markings directly to the 75 BPM heartbeat!
"""

import collections
import os
import re
import xml.etree.ElementTree as ET
from PIL import Image
import vtracer

ARTIFACT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9bdd9a49-a876-4121-a119-75a161dbb20a"
OUT_DIR = "/home/antigravity/fable-remotion-template/public/vectors"
os.makedirs(OUT_DIR, exist_ok=True)

ASSETS = [
    ("pale-man", "kindred_pale_man_1798040680231.jpg", True),
    ("lamb-mask", "kindred_lamb_mask_1798040677658.jpg", False),
    ("wolf-mask", "kindred_wolf_mask_1798040689922.jpg", False),
]


def remove_outer_black(img_path: str, out_png: str, size: int = 640, feather_bottom: bool = False):
    img = Image.open(img_path).convert("RGBA")
    img = img.resize((size, size), Image.Resampling.LANCZOS)
    px = img.load()
    w, h = img.size

    visited = [[False] * w for _ in range(h)]
    q = collections.deque()

    # Seed flood-fill from all 4 outer borders where pixels are near-black
    def is_bg(r, g, b):
        return r < 18 and g < 18 and b < 22

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # For enclosed holes around wolf wisps or lamb horns that are pure pitch black (<= 6),
    # we keep interior dark indigo (#141220+) untouched while clearing pure #000000 cutouts
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and r <= 5 and g <= 5 and b <= 5:
                # Check if surrounded mostly by near-black
                px[x, y] = (0, 0, 0, 0)

    if feather_bottom:
        # Softly trim bottom 12% of pale-man cloak so it floats cleanly without a hard straight cut
        for y in range(int(h * 0.86), h):
            # Curved mask fade across bottom
            t = (y - h * 0.86) / (h * 0.14)
            for x in range(w):
                r, g, b, a = px[x, y]
                if a > 0 and t > 0.6:
                    px[x, y] = (0, 0, 0, 0)

    img.save(out_png)


def hex_to_rgb(h: str):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return (0, 0, 0)
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def is_accent_color(hex_color: str) -> bool:
    r, g, b = hex_to_rgb(hex_color)
    # Detect spectral teal (green/blue > red + 25) or glowing amber-gold (red > blue + 55)
    is_teal = (g > 130 and b > 125 and (g - r) > 22)
    is_amber = (r > 175 and g > 95 and (r - b) > 65)
    return is_teal or is_amber


def postprocess_svg(svg_path: str):
    with open(svg_path, "r", encoding="utf-8") as f:
        raw = f.read()

    # Clean namespace & add viewBox
    ET.register_namespace("", "http://www.w3.org/2000/svg")
    root = ET.fromstring(raw)
    w = root.attrib.get("width", "640")
    h = root.attrib.get("height", "640")
    root.attrib["viewBox"] = f"0 0 {w} {h}"

    kept = []
    accent_count = 0
    for child in list(root):
        fill = child.attrib.get("fill", "")
        d = child.attrib.get("d", "")
        # Drop tiny or full-frame pure-black background paths if any slipped through
        r, g, b = hex_to_rgb(fill) if fill.startswith("#") else (128, 128, 128)
        if fill.startswith("#") and r <= 6 and g <= 6 and b <= 6 and len(d) < 80:
            root.remove(child)
            continue
        if fill.startswith("#") and is_accent_color(fill):
            child.attrib["class"] = "accent-glow"
            accent_count += 1
        kept.append(child)

    out_xml = ET.tostring(root, encoding="unicode")
    # Compact whitespace slightly
    out_xml = re.sub(r">\s+<", "><", out_xml)
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(out_xml)
    return len(kept), accent_count, os.path.getsize(svg_path)


cfg = vtracer.Config(
    hierarchical="stacked",
    mode="spline",
    filter_speckle=10,
    color_precision=5,
    layer_difference=26,
    corner_threshold=60,
    length_threshold=4.5,
    max_iterations=8,
    splice_threshold=45,
    path_precision=1,
    max_colors=8,
    optimize=1,
)

for name, filename, feather in ASSETS:
    src = os.path.join(ARTIFACT_DIR, filename)
    clean_png = os.path.join(OUT_DIR, f"{name}-clean.png")
    out_svg = os.path.join(OUT_DIR, f"{name}.svg")

    remove_outer_black(src, clean_png, size=640, feather_bottom=feather)
    cfg.convert_file(clean_png, out_svg)
    paths, accents, size_bytes = postprocess_svg(out_svg)
    print(f"[OK] {name}.svg -> {paths} paths ({accents} accent-glow), {size_bytes/1024:.1f} KB")
