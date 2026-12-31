#!/usr/bin/env python3
"""Prepare an ice cream or ping pong photo: make_photo.py <name> <image> [<name> <image> ...]

Writes public/assets/img/photos/<name>.webp (1200 px on its longer side) and a 240 px square copy in thumbs/, turned the
right way up, in sRGB, and without the photo's hidden data (GPS, camera, time). Prints the date and place for photos.yml.
Needs Pillow.
"""
import io
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

OUT = Path(__file__).resolve().parents[2] / "public/assets/img/photos"


def degrees(gps, value, ref):
    if value not in gps:
        return None
    d, m, s = (float(x) for x in gps[value])
    return round((d + m / 60 + s / 3600) * (-1 if gps.get(ref) in ("S", "W") else 1), 4)


def make(job):
    name, src = job
    im = Image.open(src)
    exif, icc = im.getexif(), im.info.get("icc_profile")
    gps, taken = exif.get_ifd(0x8825), exif.get_ifd(0x8769).get(0x9003) or exif.get(0x0132) or ""
    im = ImageOps.exif_transpose(im).convert("RGB")
    if icc:
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"))
    big = im.copy()
    big.thumbnail((1200, 1200), Image.LANCZOS)
    small = ImageOps.fit(im, (240, 240), Image.LANCZOS)
    for pic, path, quality in ((big, OUT / f"{name}.webp", 78), (small, OUT / "thumbs" / f"{name}.webp", 72)):
        clean = Image.new("RGB", pic.size)  # a fresh image carries none of the original's metadata
        clean.paste(pic)
        clean.save(path, quality=quality, method=6)
    return f"{name}: date {taken[:10].replace(':', '-')}  lat {degrees(gps, 2, 1)}  lon {degrees(gps, 4, 3)}"


if __name__ == "__main__":
    (OUT / "thumbs").mkdir(parents=True, exist_ok=True)
    args = sys.argv[1:]
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(make, list(zip(args[::2], args[1::2]))):
            print(line)
