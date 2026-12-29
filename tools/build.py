import sys, os, shutil, math, hashlib, json
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
# ---- make the page run on older iPhones (iOS 12+, e.g. iPhone 7 Plus): lower JS syntax and CSS
import subprocess, re as _re
ESB='/home/user/jd/node_modules/.bin/esbuild'
def _esb(code, loader):
    r=subprocess.run([ESB,'--loader='+loader,'--target=safari12','--supported:destructuring=true','--charset=utf8','--log-level=error'],input=code.encode(),capture_output=True)
    if r.returncode: raise SystemExit(r.stderr.decode())
    return r.stdout.decode()
def lower(html):
    html=_re.sub(r'<script>([\s\S]*?)</script>',lambda m:'<script>'+_esb(m.group(1),'js')+'</script>',html)
    html=_re.sub(r'<style>([\s\S]*?)</style>',lambda m:'<style>'+_esb(m.group(1),'css')+'</style>',html)
    return html

os.makedirs(out, exist_ok=True)
s = open(os.path.join(src,'index.html'), encoding='utf-8').read()
old = "const LOCAL=/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)&&location.protocol==='http:';"
assert s.count(old)==1, 'LOCAL line not found'
s = s.replace(old, "const LOCAL=(/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)&&location.protocol==='http:')||(location.protocol==='https:'&&/\\.github\\.io$/.test(location.hostname));")
head = '''<script>window.addEventListener('error',function(e){try{var d=document.getElementById('jserr');if(!d){d=document.createElement('div');d.id='jserr';d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#fff0f0;color:#900;border:2px solid #c00;border-radius:12px;padding:10px;font:14px/1.4 system-ui;white-space:pre-wrap';(document.body||document.documentElement).appendChild(d)}d.textContent+='Lỗi: '+e.message+' (dòng '+e.lineno+':'+e.colno+')\\n'+navigator.userAgent+'\\n'}catch(x){}});</script>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#ffd84d">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Bé lớn">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<style>@media all and (display-mode:standalone){header{padding-top:env(safe-area-inset-top)}body{padding-bottom:env(safe-area-inset-bottom)}}</style>
<script>if('serviceWorker' in navigator&&location.protocol==='https:'){var had=!!navigator.serviceWorker.controller,done=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(had&&!done){done=true;location.reload()}});addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(g){try{g.update()}catch(x){}}).catch(function(){})})}</script>
</head>'''
assert s.count('</head>')==1
s = s.replace('</head>', head)
s = s.replace('content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, viewport-fit=cover"',1)
s=lower(s)
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
if os.path.exists(os.path.join(src,'songs.js')): shutil.copy(os.path.join(src,'songs.js'), os.path.join(out,'songs.js'))
_ov=os.path.join(out,'videos.js')
if os.path.exists(_ov) and 'Tự cập nhật' in open(_ov,encoding='utf-8').read(300):
    shutil.copy(_ov, os.path.join(src,'videos.js'))  # giữ danh sách đã tự cập nhật trên GitHub
else:
    shutil.copy(os.path.join(src,'videos.js'), _ov)
aud=sorted(f for f in os.listdir(os.path.join(out,'a')) if f.endswith('.mp3')) if os.path.isdir(os.path.join(out,'a')) else []
if aud and os.path.exists(os.path.join(out,'aud.js')):
    s2=open(os.path.join(out,'index.html'),encoding='utf-8').read()
    assert s2.count('<script src="videos.js"></script>')==1
    s2=s2.replace('<script src="videos.js"></script>','<script src="aud.js"></script>\n<script src="videos.js"></script>')
    open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s2)
# ---- Xứ Sở Toán Vui: gộp tools/toan-vui thành toan-vui/{index.html,app.js,app.css}
TVS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'toan-vui'); TVO=os.path.join(out,'toan-vui'); os.makedirs(TVO,exist_ok=True)
_rd=lambda *p: open(os.path.join(TVS,*p),encoding='utf-8').read()
_js=_esb('\n'.join(_rd('js',f+'.js') for f in ['core','cau_noi','hinh','cau_hoi','chuong_trinh','tro_choi','on_thi_toan','de_tv','on_thi_toan2','de_tv2','on_thi','app']),'js')
_css=_esb(_rd('css','app.css'),'css')
tvv=hashlib.sha1((_js+_css).encode()).hexdigest()[:8]
_h=_rd('index.html').replace('href="app.css"','href="app.css?v='+tvv+'"').replace('src="app.js"','src="app.js?v='+tvv+'"')
for _f,_t in [('app.js',_js),('app.css',_css),('index.html',_h)]: open(os.path.join(TVO,_f),'w',encoding='utf-8').write(_t)
# icon: sunny ground, six-petal skill flower
cols=['#ff7a45','#f2a900','#e8457c','#3a86ff','#9b5de5','#2bb673']
def icon(n, pad=1.0):
    S=n*4; im=Image.new('RGB',(S,S),'#ffd84d'); d=ImageDraw.Draw(im)
    c=S/2; R=S*0.21*pad; r=S*0.15*pad
    for i,col in enumerate(cols):
        a=math.radians(-90+60*i); x=c+R*math.cos(a); y=c+R*math.sin(a)
        d.ellipse([x-r,y-r,x+r,y+r], fill=col)
    k=S*0.11*pad; d.ellipse([c-k,c-k,c+k,c+k], fill='#ffffff')
    k2=S*0.06*pad; d.ellipse([c-k2,c-k2,c+k2,c+k2], fill='#2bb673')
    return im.resize((n,n), Image.LANCZOS)
icon(180).save(os.path.join(out,'icon-180.png'))
icon(192).save(os.path.join(out,'icon-192.png'))
icon(512).save(os.path.join(out,'icon-512.png'))
icon(512,0.8).save(os.path.join(out,'icon-maskable-512.png'))
open(os.path.join(out,'manifest.webmanifest'),'w',encoding='utf-8').write('''{
 "name": "Bé lớn mỗi ngày",
 "short_name": "Bé lớn",
 "lang": "vi",
 "start_url": "./",
 "scope": "./",
 "display": "standalone",
 "background_color": "#ffffff",
 "theme_color": "#ffd84d",
 "icons": [
  {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
  {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
  {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
 ]
}
''')
h=hashlib.sha1()
for f in ['index.html','videos.js','songs.js']+(['aud.js'] if aud else [])+['toan-vui/index.html']: h.update(open(os.path.join(out,f),'rb').read())
ver=h.hexdigest()[:10]
open(os.path.join(out,'sw.js'),'w',encoding='utf-8').write('''// Bé lớn mỗi ngày: dùng được khi không có mạng
const V='bl-%s';
const CORE=['./','index.html','videos.js','songs.js','aud.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','toan-vui/index.html','toan-vui/app.js?v=%s','toan-vui/app.css?v=%s'];
const AUDIO=%s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>Promise.all(AUDIO.map(f=>c.add('a/'+f).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||r.headers.get('range'))return;
  const u=new URL(r.url);
  const same=u.origin===location.origin, font=/fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname);
  if(!same&&!font)return;
  if(same&&r.mode==='navigate'){
    const page=/\\/toan-vui\\//.test(u.pathname)?'toan-vui/index.html':'index.html';
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(page,c));return res}).catch(()=>caches.match(page)));return;
  }
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r,same?{cache:'no-cache'}:{}).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>hit);
    return hit||net;
  }));
});
'''%(ver,tvv,tvv,json.dumps(aud)))
open(os.path.join(out,'.nojekyll'),'w').close()
print('ok',ver)
