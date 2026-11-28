import re,json,base64,sys,io
from PIL import Image
P='/home/claude/lakota_site/project/'
m=json.load(open('/tmp/blobmap.json'))
m['c729b2c250922d556402c24fa1eb83b7']='/home/claude/sprites/calf.png'
m['e76537537db8d59403ce79d1fead0373']='/home/claude/sprites/jdance/jd2.png'
RT=open('dc-lite.js').read()
def datauri(path):
  b=open(path,'rb').read();mt='image/png' if path.endswith('.png') else 'image/jpeg'
  return 'data:%s;base64,%s'%(mt,base64.b64encode(b).decode())
def build(name,out,title):
  s=open(P+name).read()
  helm=s[s.index('<helmet>')+8:s.index('</helmet>')]
  body=s[s.index('</helmet>')+9:s.index('</x-dc>')]
  script=s[s.index('data-dc-script'):];script=script[script.index('>')+1:script.index('</script>')]
  # drop site header wrapper (Wix supplies its own) and canvas-only back links
  body=re.sub(r'<div style="font-family:\'Source Sans 3\',sans-serif;font-size:16px"><header[\s\S]*?</header></div>\n?','',body,count=1)
  body=re.sub(r'<div style="max-width:1100px;margin:0 auto;padding:12px 4vw 0"><a href="Junior\.dc\.html"[\s\S]*?</a></div>','',body)
  body=re.sub(r'<a href="Junior\.dc\.html"[^>]*>&lt; (BACK TO )?JUNIOR RANCHERS</a>','<span></span>',body)
  ids=sorted(set(re.findall(r'/_blob/([0-9a-f]{32})',body+helm+script)))
  missing=[i for i in ids if i not in m]
  for i in ids:
    if i in m:body=body.replace('/_blob/'+i,datauri(m[i]));script=script.replace('/_blob/'+i,datauri(m[i]))
  html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
{helm.strip()}
<style>html,body{{margin:0}}</style>
</head>
<body>
<div id="app"></div>
<template id="dc-tpl">{body}</template>
<script>{RT}</script>
<script>{script}
dcMount(document.getElementById('app'),'dc-tpl',Component);</script>
</body>
</html>
'''
  open(out,'w').write(html);print(out,len(html)//1024,'KB missing',missing)
#build('Game.dc.html','graze-it.html','Graze It! | Lakota Ranch')
build('Feed.dc.html','whos-hungry.html',"Who's Hungry? | Lakota Ranch")
