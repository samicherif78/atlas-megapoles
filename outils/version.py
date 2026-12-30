# Estampille : à lancer avant chaque mise en ligne
import re,glob,hashlib,json,os
O='./';p=O+'index.html';s=open(p).read()
s=re.sub(r'<!--v-->.*?<!--/v-->','',s,flags=re.S);s=re.sub(r'(style\.css|app\.js)\?v=\w+',r'\1',s)
h=hashlib.sha1(s.encode())
for f in sorted(glob.glob(O+'*.js')+glob.glob(O+'lib/*.js')+glob.glob(O+'style.css')+glob.glob(O+'data/*')):h.update(open(f,'rb').read())
v=h.hexdigest()[:8]
M={'./'+f[len(O):]:'./'+f[len(O):]+'?v='+v for f in sorted(glob.glob(O+'*.js')+glob.glob(O+'lib/*.js'))}
b=f'''<!--v--><meta name="version" content="{v}"><script type="importmap">{json.dumps({"imports":M},separators=(',',':'))}</script><script>fetch('index.html?t='+Date.now(),{{cache:'no-store'}}).then(r=>r.text()).then(t=>{{const n=t.match(/name="version" content="(\\w+)"/)?.[1];if(n&&n!='{v}'&&!location.search.includes(n))location.replace('?v='+n+location.hash)}}).catch(()=>{{}})</script><!--/v-->'''
s=s.replace('<link rel="stylesheet" href="style.css">',b+f'<link rel="stylesheet" href="style.css?v={v}">').replace('src="app.js"',f'src="app.js?v={v}"')
assert s.count('?v='+v)==len(M)+2;open(p,'w').write(s);print(v)
