import os
from collections import deque
from PIL import Image, ImageFilter

WEB_OUT = "/home/antigravity/fable-remotion-template/public/web-assets"
CLEAN_OUT = "/home/antigravity/fable-remotion-template/public/clean-v3"
os.makedirs(WEB_OUT, exist_ok=True)
os.makedirs(CLEAN_OUT, exist_ok=True)

# (name, src_path, mode, crop_margin_px)
# mode: "scene" = full-bleed 16:9 scene (keep color bg, remove watermark, optional border crop)
# mode: "cutout" = pure black bg -> remove watermark + flood-fill outer black to alpha
ITEMS = [
    ("withered-hand-dog",      "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-s5erav.jpg", "scene",  12),
    ("window-peeking-eyes",    "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-g66vwr.jpg", "scene",  34),
    ("frozen-lake-reflection", "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-dunm78.jpg", "scene",  10),
    ("pale-man-blizzard",      "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-bfjz3q.jpg", "scene",  26),
    ("splitting-soul-burst",   "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-dgedwk.jpg", "cutout", 0),
    ("wrecked-troupe-wagon",   "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-b4c39o.jpg", "scene",  36),
    ("magga-young-hiding",     "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-8myspa.png", "cutout", 0),
    ("kindred-mist-barrow",    "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-48uvf6.jpg", "cutout", 0),
    ("magga-acting-no-moon",   "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-25kf1f.jpg", "cutout", 0),
    ("wolf-snapping-fangs",    "/home/antigravity/upload/dc2de111-fb6a-427e-ae19-eef909a1d82d/photo-20261224-014755-z1vkfz.jpg", "cutout", 0),
    ("magga-fleeing-forest",   "/home/antigravity/upload/d59ea053-b981-4e09-b605-4ce690e0b004/photo-20261224-014817-6reb8e.png", "cutout", 0),
    ("grand-royal-theater",    "/home/antigravity/upload/d59ea053-b981-4e09-b605-4ce690e0b004/photo-20261224-014817-4qjo69.jpg", "scene",  34),
    ("magga-old-masks-stage",  "/home/antigravity/upload/d59ea053-b981-4e09-b605-4ce690e0b004/photo-20261224-014817-mc3us0.jpg", "cutout", 0),
    ("audience-lamb-wolf-faces","/home/antigravity/upload/d59ea053-b981-4e09-b605-4ce690e0b004/photo-20261224-014817-mmrme9.jpg", "scene",  12),
    ("dawn-road-horizon",      "/home/antigravity/upload/d59ea053-b981-4e09-b605-4ce690e0b004/photo-20261224-014817-06vrpi.jpg", "scene",  12),
]

def remove_star_scene(im):
    """Clone-patch bottom-right Gemini star watermark cleanly from immediately left/above region."""
    w, h = im.size
    box_w, box_h = int(w * 0.075), int(h * 0.115)
    x0, y0 = w - box_w, h - box_h
    # Take patch slightly to the left and blend smoothly
    patch = im.crop((x0 - box_w, y0, x0, h))
    # Create soft feather mask
    mask = Image.new("L", (box_w, box_h), 255)
    mpix = mask.load()
    for y in range(box_h):
        for x in range(box_w):
            fx = min(1.0, x / max(1, box_w * 0.25))
            fy = min(1.0, y / max(1, box_h * 0.25))
            mpix[x, y] = int(255 * fx * fy)
    im.paste(patch, (x0, y0), mask)
    return im

def process_cutout(im):
    im = im.convert("RGBA")
    w, h = im.size
    pix = im.load()

    # 1. Paint out bottom-right Gemini star box completely black before flood-fill
    sw, sh = int(w * 0.11), int(h * 0.11)
    for y in range(h - sh, h):
        for x in range(w - sw, w):
            pix[x, y] = (0, 0, 0, 255)

    # 2. Flood-fill from all 4 border edges for near-black pixels (handles JPEG compression noise)
    visited = bytearray(w * h)
    q = deque()
    THRESH = 28

    def is_bg(x, y):
        r, g, b, _ = pix[x, y]
        return r <= THRESH and g <= THRESH and b <= THRESH

    for x in range(w):
        for y in (0, h - 1):
            if is_bg(x, y):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg(x, y):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        pix[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx] and is_bg(nx, ny):
                    visited[idx] = 1
                    q.append((nx, ny))

    # 3. Soften 1px dark halo on boundary pixels adjacent to transparent background
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = pix[x, y]
            if a > 0 and max(r, g, b) < 55:
                if (pix[x-1, y][3] == 0 or pix[x+1, y][3] == 0 or pix[x, y-1][3] == 0 or pix[x, y+1][3] == 0):
                    lum = max(r, g, b)
                    na = int(max(0, min(255, (lum - 14) * 6)))
                    pix[x, y] = (r, g, b, na)

    # Trim tight around non-transparent content with small padding
    bbox = im.getbbox()
    if bbox:
        pad = 8
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        im = im.crop((x0, y0, x1, y1))
    return im

for name, src, mode, margin in ITEMS:
    im = Image.open(src)
    if mode == "scene":
        im = im.convert("RGB")
        im = remove_star_scene(im)
        if margin > 0:
            w, h = im.size
            # Keep 16:9 aspect ratio cleanly while cropping border
            mx = margin
            my = int(margin * 9 / 16)
            im = im.crop((mx, my, w - mx, h - my))
        im = im.resize((960, 540), Image.Resampling.LANCZOS)
        im.save(os.path.join(CLEAN_OUT, f"{name}.png"))
        wp = os.path.join(WEB_OUT, f"{name}.webp")
        im.save(wp, "WEBP", quality=78, method=6)
        print(f"[scene ] {name:26s} -> {os.path.getsize(wp)/1024:5.1f} KB (960x540)")
    else:
        im = process_cutout(im)
        im.save(os.path.join(CLEAN_OUT, f"{name}.png"))
        # Resize smoothly for web preview
        im.thumbnail((760, 760), Image.Resampling.LANCZOS)
        wp = os.path.join(WEB_OUT, f"{name}.webp")
        im.save(wp, "WEBP", quality=80, method=6)
        print(f"[cutout] {name:26s} -> {os.path.getsize(wp)/1024:5.1f} KB ({im.size[0]}x{im.size[1]})")

print("ALL 15 NEW ASSETS PROCESSED SUCCESSFULLY!")
