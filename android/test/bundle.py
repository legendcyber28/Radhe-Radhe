import base64,re,sys
A='/home/sandbox/radhe/app/assets/'
import os
A=os.path.expanduser('~/radhe/app/assets/')
html=open(A+'index.html').read()
css=open(A+'style.css').read(); core=open(A+'core.js').read();data=open(A+'data.js').read();lime=open(A+'lime.js').read(); app=open(A+'app.js').read();names=open(A+'names.js',encoding='utf-8').read();mods=open(A+'modules.js',encoding='utf-8').read()+'</script><script>'+open(A+'modules2.js',encoding='utf-8').read()+'</script><script>'+open(A+'festivals.js',encoding='utf-8').read()+'</script><script>'+open(A+'quotes.js',encoding='utf-8').read()+'</script><script>'+open(A+'modules3.js',encoding='utf-8').read()+'</script><script>'+open(A+'modules4.js',encoding='utf-8').read()
mock=open(os.path.expanduser('~/radhe/test/mock.js')).read()
imgs={n:'data:image/jpeg;base64,'+base64.b64encode(open(A+'img/%s.jpg'%n,'rb').read()).decode() for n in ['radha1','radha2','radha3','radha4','krishna1','krishna2']}
import json
css=css.replace('url(fonts/NotoEmoji.ttf)','url(file://'+A+'fonts/NotoEmoji.ttf)')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
scripts='<script>window.__ASSET="file://'+A+'";</script><script>window.__IMGS='+json.dumps(imgs)+';</script><script>'+mock+'</script><script>'+core+'</script><script>'+data+'</script><script>'+lime+'</script><script>'+names+'</script><script>'+mods+'</script><script>'+app+'</script>'
html=re.sub(r'<script src="core.js"></script>.*?<script src="app.js"></script>',lambda m:scripts,html,flags=re.S)
open(os.path.expanduser('~/radhe/test/testbuild.html'),'w').write(html)
print(len(html))
