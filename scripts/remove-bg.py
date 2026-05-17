"""Remove white background from profile photo using rembg."""
from rembg import remove
from PIL import Image
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = root / "public" / "profile.jpg"
dst = root / "public" / "profile.png"

print(f"Reading {src}")
img = Image.open(src)
print("Running background removal (downloads ~170MB model first time)...")
out = remove(img)
out.save(dst, "PNG")
print(f"Saved {dst} ({dst.stat().st_size // 1024} KB)")
