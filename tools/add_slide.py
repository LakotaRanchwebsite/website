"""Add a photo to a slideshow.

Run from the repo root:
    python3 tools/add_slide.py path/to/photo.jpg "Short description of the photo"
        (home page slideshow, images/slideshow/)
    python3 tools/add_slide.py --folder snow path/to/photo.jpg "Short description"
        (Devons in the Virginia snow, on the Lakota Genetics page, images/snow/)

It makes two resized copies in images/slideshow/ (fit inside 1600x1200 and 800x600, GPS and
camera data removed) and adds a line to images/slideshow/photos.txt. Push to main and
the new photo joins the loop in about 10 minutes. To remove a photo, delete its line
in photos.txt. To change the order, move the lines.
"""
import os, re, sys
from PIL import Image, ImageOps

def main():
    args = sys.argv[1:]
    folder = 'slideshow'
    if args[:1] == ['--folder'] and len(args) > 1:
        folder, args = args[1], args[2:]
    if len(args) < 2 or not re.match(r'^[a-z0-9-]+$', folder):
        sys.exit(__doc__)
    DIR = os.path.join('images', folder)
    LIST = os.path.join(DIR, 'photos.txt')
    if not os.path.isdir(DIR):
        sys.exit('No folder %s (make it first, with a photos.txt inside)' % DIR)
    src, alt = args[0], args[1].replace('|', '-').strip()
    lines = open(LIST).read().splitlines() if os.path.exists(LIST) else []
    used = [int(m.group(1)) for l in lines for m in [re.match(r'\s*(\d+)-', l)] if m]
    n = max(used, default=0) + 1
    slug = re.sub(r'[^a-z0-9]+', '-', alt.lower()).strip('-')[:40].strip('-') or 'photo'
    name = '%02d-%s' % (n, slug)
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    for w in (1600, 800):
        c = im.copy()
        c.thumbnail((w, w * 3 // 4), Image.LANCZOS)  # tall photos are capped by height, so they stay small
        c.save(os.path.join(DIR, '%s-%d.jpg' % (name, w)), 'JPEG', quality=80, optimize=True, progressive=True)
    lines = [l for l in lines if l.strip()] + ['%s | %s' % (name, alt)]
    open(LIST, 'w').write('\n'.join(lines) + '\n')
    print('Added', name)


if __name__ == '__main__':
    main()
