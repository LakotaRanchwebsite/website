import re,json,base64,io,os
from PIL import Image
P='/home/claude/lakota_site/project/'
OUT='/home/claude/squarespace/'
m=json.load(open('/tmp/blobmap.json'))
RT=open('/home/claude/standalone/dc-lite.js').read()
SLUG={'Main':'/lakota','Cattle':'/lakota-cattle','Bull':'/lakota-sire','Store':'/lakota-farm-store','Consulting':'/lakota-consulting','Junior':'/lakota-junior-ranchers','Visit':'/lakota-visit','Game':'/lakota-graze-it','Feed':'/lakota-junior-ranchers'}
cache={}
def datauri(i):
  if i in cache:return cache[i]
  im=Image.open(m[i]);buf=io.BytesIO()
  alpha=im.mode in('RGBA','LA','P') and ('A' in im.mode or 'transparency' in im.info)
  if alpha and im.convert('RGBA').getextrema()[3][0]==255:alpha=False
  if alpha:
    im=im.convert('RGBA')
    if im.width>700 and not m[i].startswith('/home/claude/sprites'):im.thumbnail((700,700))
    im.save(buf,'PNG',optimize=True);mt='image/png'
  else:
    im=im.convert('RGB');im.thumbnail((900,900));im.save(buf,'JPEG',quality=62,optimize=True,progressive=True);mt='image/jpeg'
  cache[i]='data:%s;base64,%s'%(mt,base64.b64encode(buf.getvalue()).decode());return cache[i]
def build(name,out,title):
  s=open(P+name+'.dc.html').read()
  helm=s[s.index('<helmet>')+8:s.index('</helmet>')]
  body=s[s.index('</helmet>')+9:s.index('</x-dc>')]
  script=s[s.index('data-dc-script'):];script=script[script.index('>')+1:script.index('</script>')]
  script=re.sub(r"\b[A-Za-z_]\w*\+'([0-9a-f]{32})'",r"'/_blob/\1'",script)
  helm=re.sub(r'(?<![\w.#-])body\s*\{','.lk-root{',helm)
  fix=lambda t:re.sub(r'\b(Main|Cattle|Bull|Store|Consulting|Junior|Visit|Game|Feed)\.dc\.html',lambda g:SLUG[g.group(1)],t)
  body=fix(body);script=fix(script)
  ids=sorted(set(re.findall(r'/_blob/([0-9a-f]{32})',body+helm+script)))
  miss=[i for i in ids if i not in m]
  for i in ids:
    if i in m:d=datauri(i);body=body.replace('/_blob/'+i,d);script=script.replace('/_blob/'+i,d);helm=helm.replace('/_blob/'+i,d)
  key=name.lower()
  snip=f'''<!-- LAKOTA RANCH: {title}. Paste this whole file into ONE Squarespace Code Block (HTML mode). -->
<style>
html,body{{overflow-x:hidden}}
/* hide the Squarespace site header and footer on this page; the Lakota menu is built in */
#header,header.header,#footer-sections,footer.sections{{display:none!important}}
.lk-root{{width:100vw!important;max-width:none!important;position:relative!important;left:50%!important;margin:0 0 0 -50vw!important}}
.lk-root *{{box-sizing:border-box}}
.lk-root img{{max-width:100%}}
</style>
{helm.strip()}
<div class="lk-root" id="lk-{key}"></div>
<template id="lk-tpl-{key}">{body}</template>
<script>if(!window.dcMount){{{RT}}}</script>
<script>(function(){{
{script}
dcMount(document.getElementById('lk-{key}'),'lk-tpl-{key}',Component);
}})();</script>
'''
  open(OUT+out,'w').write(snip);print(f'{out:34s}{len(snip)//1024:6d} KB missing {miss}')
for n,f,t in [('Main','1-home.html','Home'),('Cattle','2-cattle.html','Cattle & Genetics'),('Bull','3-sire.html','Sire detail'),('Store','4-farm-store.html','Farm Store'),('Consulting','5-consulting.html','Consulting'),('Junior','6-junior-ranchers.html','Junior Ranchers'),('Visit','7-visit.html','Booking at Lakota'),('Game','8-graze-it.html','Graze It!')]:
  build(n,f,t)
