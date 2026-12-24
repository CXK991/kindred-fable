"""
Process all 6 uploaded Gemini artworks + 3 existing hero portraits:
1. Cleanly removes bottom-right Gemini 4-point star watermark.
2. Removes pure black (#000000) outer background while preserving interior dark woodcut ink & silhouettes.
3. Saves real VTracer scalable SVGs into public/vectors/ (for Remotion 4K final export).
4. Saves ultra-crisp, compact transparent WebP images into public/web-assets/ (for 60fps instant web preview).
"""

import collections
import os
from PIL import Image, ImageDraw
import vtracer

UPLOAD_DIR = "/home/antigravity/upload/90d8619d-cced-44f2-8523-b48950ef1a8b"
ARTIFACT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9bdd9a49-a876-4121-a119-75a161dbb20a"
VEC_DIR = "/home/antigravity/fable-remotion-template/public/vectors"
WEB_DIR = "/home/antigravity/fable-remotion-template/public/web-assets"
os.makedirs(VEC_DIR, exist_ok=True)
os.makedirs(WEB_DIR, exist_ok=True)

# (slug, full_path, erase_gemini_watermark, remove_black_bg, max_dim, feather_bottom)
ALL_ASSETS = [
    ("pale-man", os.path.join(ARTIFACT_DIR, "kindred_pale_man_1798040680231.jpg"), False, True, 640, True),
    ("lamb-mask", os.path.join(ARTIFACT_DIR, "kindred_lamb_mask_1798040677658.jpg"), False, True, 560, False),
    ("wolf-mask", os.path.join(ARTIFACT_DIR, "kindred_wolf_mask_1798040689922.jpg"), False, True, 560, False),
    ("village-houses", os.path.join(UPLOAD_DIR, "photo-20261224-005150-vn0ix7.png"), True, True, 1024, False),
    ("dark-forest", os.path.join(UPLOAD_DIR, "photo-20261224-005150-opj5eh.png"), True, True, 1024, False),
    ("crescent-axe", os.path.join(UPLOAD_DIR, "photo-20261224-005150-9ctaw9.png"), True, True, 680, False),
    ("lamb-archer", os.path.join(UPLOAD_DIR, "photo-20261224-005150-bdcs15.png"), True, True, 720, False),
    ("twins-dialogue", os.path.join(UPLOAD_DIR, "photo-20261224-005150-xll9fh.png"), True, True, 900, False),
    ("twins-walking", os.path.join(UPLOAD_DIR, "photo-20261224-005151-qqu6jz.jpg"), True, False, 860, False),
]


def clean_asset(src_path, erase_wm, remove_bg, max_dim, feather_bottom):
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    if max(w, h) > max_dim:
        scale = max_dim / max(w, h)
        img = img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
        w, h = img.size

    px = img.load()

    # 1. Cleanly paint out bottom-right Gemini star watermark (approx bottom-right 8.5% corner)
    if erase_wm:
        wm_w = int(w * 0.085)
        wm_h = int(h * 0.105)
        # Sample clean background color right next to watermark region
        bg_fill = (0, 0, 0, 255) if remove_bg else (6, 6, 10, 255)
        for y in range(h - wm_h, h):
            for x in range(w - wm_w, w):
                # For village-houses or twins-walking, preserve dark ground hue if not removing bg
                if not remove_bg:
                    r, g, b, _ = px[x, y]
                    if r > 70 and g > 70 and b > 70 and abs(r - g) < 15 and abs(g - b) < 15:
                        px[x, y] = (7, 7, 12, 255)
                else:
                    px[x, y] = bg_fill

    # 2. Flood-fill outer pure black background -> transparent alpha
    if remove_bg:
        visited = [[False] * w for _ in range(h)]
        q = collections.deque()

        def is_bg(r, g, b):
            return r < 18 and g < 18 and b < 22

        for x in range(w):
            for y in (0, h - 1):
                if is_bg(*px[x, y][:3]) and not visited[y][x]:
                    visited[y][x] = True
                    q.append((x, y))
        for y in range(h):
            for x in (0, w - 1):
                if is_bg(*px[x, y][:3]) and not visited[y][x]:
                    visited[y][x] = True
                    q.append((x, y))

        while q:
            cx, cy = q.popleft()
            px[cx, cy] = (0, 0, 0, 0)
            for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                    if is_bg(*px[nx, ny][:3]):
                        visited[ny][nx] = True
                        q.append((nx, ny))

        # Soft 1-pixel anti-alias cleanup on near-black fringe touching transparency
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                r, g, b, a = px[x, y]
                if a > 0 and r <= 12 and g <= 12 and b <= 15:
                    if any(px[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        px[x, y] = (r, g, b, 0)

    if feather_bottom:
        start_y = int(h * 0.78)
        for y in range(start_y, h):
            alpha_mult = max(0.0, 1.0 - (y - start_y) / (h - start_y))
            for x in range(w):
                r, g, b, a = px[x, y]
                if a > 0:
                    px[x, y] = (r, g, b, int(a * alpha_mult))

    return img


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

for slug, src, wm, rem_bg, max_d, feather in ALL_ASSETS:
    cleaned = clean_asset(src, wm, rem_bg, max_d, feather)
    clean_png = os.path.join(VEC_DIR, f"{slug}-clean.png")
    out_webp = os.path.join(WEB_DIR, f"{slug}.webp")
    out_svg = os.path.join(VEC_DIR, f"{slug}.svg")

    cleaned.save(clean_png)
    cleaned.save(out_webp, "WEBP", quality=84, method=4)

    # Vectorize all 6 newly uploaded assets (the first 3 already have SVGs)
    if wm:
        cfg.convert_file(clean_png, out_svg)
        svg_kb = os.path.getsize(out_svg) / 1024
    else:
        svg_kb = os.path.getsize(out_svg) / 1024 if os.path.exists(out_svg) else 0

    webp_kb = os.path.getsize(out_webp) / 1024
    print(f"[OK] {slug:16s} | {cleaned.size[0]}x{cleaned.size[1]} | WebP: {webp_kb:5.1f} KB | SVG: {svg_kb:6.1f} KB")
