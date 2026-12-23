from PIL import Image, ImageDraw
import os
os.makedirs("public/icons", exist_ok=True)
for size in (192, 512):
    img = Image.new("RGB", (size, size), (23, 23, 23))
    d = ImageDraw.Draw(img)
    m = size * 0.08
    d.rounded_rectangle([m, m, size - m, size - m], radius=size * 0.18, fill=(214, 173, 85))
    # simple leaf shape
    cx, cy, r = size / 2, size / 2, size * 0.26
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(23, 23, 23))
    d.polygon([(cx - r * 0.7, cy + r * 0.7), (cx + r * 0.75, cy - r * 0.75), (cx + r * 0.1, cy + r * 0.1)], fill=(214, 173, 85))
    img.save(f"public/icons/icon-{size}.png")
print("icons written")
