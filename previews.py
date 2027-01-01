"""Create a 640x360 preview.jpg in every project folder from its screenshots.

Usage (from the repo root):
    pip install pillow
    python previews.py            # skips folders that already have one
    python previews.py --force    # rebuilds all
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
SHOT_DIRS = ("output-images", "output-image", "output-inputs")
TYPES = {".png", ".jpg", ".jpeg"}


def first_screenshot(project: Path) -> Path | None:
    for name in SHOT_DIRS:
        folder = project / name
        if folder.is_dir():
            files = [f for f in folder.iterdir() if f.suffix.lower() in TYPES]
            # natural order, so image-2 comes before image-10
            files.sort(key=lambda f: [int(t) if t.isdigit() else t
                                      for t in re.split(r"(\d+)", f.name.lower())])
            if files:
                return files[0]
    return None


made, skipped = 0, 0
missing: list[str] = []
for index in sorted(ROOT.glob("0*/*/index.html")):
    project = index.parent
    target = project / "preview.jpg"
    if target.exists() and "--force" not in sys.argv:
        skipped += 1
        continue
    source = first_screenshot(project)
    if source is None:
        missing.append(str(project.name))
        continue
    try:
        with Image.open(source) as img:
            # crop to 16:9, keeping the top of the page
            thumb = ImageOps.fit(img.convert("RGB"), (640, 360),
                                 Image.Resampling.LANCZOS, centering=(0.5, 0.0))
            thumb.save(target, "JPEG", quality=82, optimize=True)
        made += 1
    except OSError as error:
        missing.append(f"{project.name} ({error})")

print(f"Created {made}, skipped {skipped}, no usable screenshot: {len(missing)}")
for name in missing:
    print("  -", name)
