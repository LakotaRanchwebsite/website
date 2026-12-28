"""Build squarespace/<file>.txt from design/<Name>.dc.html.
Run from the repo root:  python3 tools/build_pages.py Kennels Weddings ...   (no names = all pages)
Images (/_blob/<id>) are packed into the page as data URIs, using images/blobmap.json."""
import re, json, base64, io, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'design') + '/'
OUT = os.path.join(ROOT, 'squarespace') + '/'
BLOBS = json.load(open(os.path.join(ROOT, 'images', 'blobmap.json')))
RT = open(os.path.join(ROOT, 'tools', 'dc-lite.js')).read()
# design page -> (squarespace file, title, slug)
PAGES = {
  'Main': ('1-home', 'Home', '/lakota'),
  'Cattle': ('2-cattle', 'Cattle & Genetics', '/lakota-cattle'),
  'Bulls': ('17-bulls', 'Bulls, Semen & Embryos', '/lakota-cattle?page=bulls'),  # loader.js picks this page from ?page=bulls
  'Awards': ('18-awards', 'Awards, Talks & Articles', '/lakota-podcast?page=awards'),  # loader.js picks this page from ?page=awards
  'Bull': ('3-sire', 'Sire detail', '/lakota-sire'),
  'Store': ('4-farm-store', 'Farm Store', '/lakota-farm-store'),
  'Consulting': ('5-consulting', 'Consulting', '/lakota-consulting'),
  'Junior': ('6-junior-ranchers', 'Junior Ranchers and Petting Zoo', '/lakota-junior-ranchers'),
  'Visit': ('7-visit', 'Booking at Lakota', '/lakota-visit'),
  'Game': ('8-graze-it', 'Graze It!', '/lakota-graze-it'),
  'Story': ('9-lakota-story', 'The Lakota Devon Story', '/lakota-story'),
  'Management': ('10-management', 'Management Philosophy', '/lakota-management'),
  'Kennels': ('11-kennels', 'Kennels & Stock Dogs', '/lakota-kennels'),
  'Weddings': ('12-weddings', 'Lakota Weddings', '/lakota-weddings'),
  'Hunt': ('13-hunt-club', 'Lakota Hunt Club', '/lakota-hunt-club'),
  # 'Zoo' (14-petting-zoo) was merged into Junior Ranchers (#popup) on Dec 14, 2026; 14-petting-zoo.txt now just forwards there.
  'Wildlife': ('15-wildlife', 'Lakota Wildlife', '/lakota-wildlife'),
  'Podcast': ('16-podcast', 'The Devon Corner Podcast', '/lakota-podcast'),
}
SLUG = {k: v[2] for k, v in PAGES.items()}
SLUG['Feed'] = '/lakota-junior-ranchers'
SLUG['Zoo'] = '/lakota-junior-ranchers#popup'
HEAD = '''<style>
html,body{overflow-x:hidden}
/* hide the Squarespace site header and footer on this page; the Lakota menu is built in */
#header,header.header,#footer-sections,footer.sections{display:none!important}
.lk-root{width:100vw!important;max-width:none!important;position:relative!important;left:50%!important;margin:0 0 0 -50vw!important;line-height:1.5;font-size:16px;text-align:left}
.lk-root *{box-sizing:border-box;min-width:0}
.lk-root{overflow-wrap:break-word}
.lk-root button,.lk-root a[style*="Press Start"]{white-space:normal}
.lk-root img{max-width:100%}
.lk-root h1,.lk-root h2,.lk-root h3,.lk-root h4,.lk-root h5,.lk-root p,.lk-root li,.lk-root a,.lk-root span,.lk-root label,.lk-root blockquote{color:inherit;letter-spacing:inherit;text-transform:inherit;font-family:inherit}
.lk-root h1,.lk-root h2,.lk-root h3{line-height:1.1}
.lk-root a{text-decoration:inherit}
</style>'''
cache = {}
def datauri(i):
  if i in cache: return cache[i]
  im = Image.open(os.path.join(ROOT, 'images', BLOBS[i])); buf = io.BytesIO()
  alpha = im.mode in ('RGBA', 'LA', 'P') and ('A' in im.mode or 'transparency' in im.info)
  if alpha and im.convert('RGBA').getextrema()[3][0] == 255: alpha = False
  if alpha:
    im = im.convert('RGBA')
    if im.width > 700: im.thumbnail((700, 700))
    im.save(buf, 'PNG', optimize=True); mt = 'image/png'
  else:
    im = im.convert('RGB'); im.thumbnail((900, 900)); im.save(buf, 'JPEG', quality=62, optimize=True, progressive=True); mt = 'image/jpeg'
  cache[i] = 'data:%s;base64,%s' % (mt, base64.b64encode(buf.getvalue()).decode()); return cache[i]
def build(name):
  out, title, _ = PAGES[name]
  s = open(D + name + '.dc.html').read()
  helm = s[s.index('<helmet>') + 8:s.index('</helmet>')]
  body = s[s.index('</helmet>') + 9:s.index('</x-dc>')]
  script = s[s.index('data-dc-script'):]; script = script[script.index('>') + 1:script.index('</script>')]
  script = re.sub(r"\b[A-Za-z_]\w*\+'([0-9a-f]{32})'", r"'/_blob/\1'", script)
  helm = re.sub(r'(?<![\w.#-])body\s*\{', '.lk-root{', helm)
  fix = lambda t: re.sub(r'\b(' + '|'.join(SLUG) + r')\.dc\.html', lambda g: SLUG[g.group(1)], t)
  body = fix(body); script = fix(script)
  # grids shrink on phones: minmax(220px,1fr) -> minmax(min(220px,100%),1fr)
  body = re.sub(r'minmax\((\d+px),1fr\)', r'minmax(min(\1,100%),1fr)', body)
  ids = sorted(set(re.findall(r'/_blob/([0-9a-f]{32})', body + helm + script)))
  miss = [i for i in ids if i not in BLOBS]
  for i in ids:
    if i in BLOBS:
      d = datauri(i); body = body.replace('/_blob/' + i, d); script = script.replace('/_blob/' + i, d); helm = helm.replace('/_blob/' + i, d)
  key = name.lower()
  snip = f'''<!-- LAKOTA RANCH: {title}. Paste this whole file into ONE Squarespace Code Block (HTML mode). -->
{HEAD}
{helm.strip()}
<div class="lk-root" id="lk-{key}"></div>
<template id="lk-tpl-{key}">{body}</template>
<script>if(!window.dcMount){{{RT}}}</script>
<script>(function(){{
{script}
dcMount(document.getElementById('lk-{key}'),'lk-tpl-{key}',Component);
}})();</script>
'''
  open(OUT + out + '.txt', 'w').write(snip); print(f'{out:22s}{len(snip)//1024:6d} KB  missing images: {miss}')
for n in (sys.argv[1:] or PAGES): build(n)
