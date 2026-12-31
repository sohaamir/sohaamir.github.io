#!/usr/bin/env python3
"""Prepare a book cover for the bookshelf: make_cover.py <book id> <image> [<book id> <image> ...]

Writes public/assets/img/books/<id>.webp (the cover) and <id>.spine.webp (a strip of the cover's left-hand edge, which
becomes the spine's cloth). Prints a readable text colour (`ink`) and the cover's shape for books.yml. Needs Pillow.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parents[2] / "public/assets/img/books"


def luminance(rgb):
    lin = [(c / 255 / 12.92) if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def main(args):
    for book, src in zip(args[::2], args[1::2]):
        im = Image.open(src).convert("RGB")
        im = im.crop((2, 2, im.width - 2, im.height - 2))
        im.thumbnail((520, 800))  # twice the size it is shown at, for sharp screens
        im.save(OUT / f"{book}.webp", quality=76, method=6)
        edge = im.crop((round(im.width * 0.03), 0, round(im.width * 0.1), im.height))
        # Averaged across, then blurred hard down its length: the cover's colours without stripes from its lettering.
        strip = edge.resize((1, 160), Image.BOX).resize((60, 160)).filter(ImageFilter.GaussianBlur(14)).resize((8, 160))
        strip.save(OUT / f"{book}.spine.webp", quality=90)
        mean = strip.resize((1, 1), Image.BOX).getpixel((0, 0))
        ink = "#1d1a17" if luminance(mean) > 0.2 else "#fdf6e6"
        print(f"{book}: ink {ink}  ratio {im.width / im.height:.3f}  mean {mean}")


if __name__ == "__main__":
    main(sys.argv[1:])
