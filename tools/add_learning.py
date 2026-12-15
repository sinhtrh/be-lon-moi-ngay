import sys,json
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
exec(open('/home/user/tools/units.py',encoding='utf-8').read())
FIX={'vitri':r'trên dưới|trong ngoài|trước sau|positions?|in, on|on and under|over and under|prepositions?|up and down|lên xuống|where is|ở đâu|trốn tìm|hide and seek',
'mua':r'mùa (xuân|hạ|hè|thu|đông)|bốn mùa|seasons?|ngày và đêm|day and night|thời tiết|weather',
'tunhien':r'cây|hoa|mưa|thời tiết|weather|plants?|gieo hạt|hạt giống|garden',
'thoigian':r'thứ (hai|ba|tư|năm|sáu|bảy)|days? of the week|ngày trong tuần|đồng hồ|clock|what time',
'dihoc':r'đi học|cô giáo|first day|ngày đầu tiên|lớp 1|lớp một|school',
'tachgop':r'numberblock|phép cộng|phép trừ|thêm bớt|adding|addition|subtract|count(ing)?|đếm',
'khoahoc':r'thí nghiệm|khoa học|science|experiment|vì sao|tại sao|khám phá|nổi|chìm'}
lv=[]
for k,n,a0,a1,us in LV:
    lv.append({'k':k,'n':n,'a0':a0,'a1':a1,'u':[{'k':u[0],'d':u[1],'t':u[2],'g':u[3],'h':u[4],'re':FIX.get(u[0],u[5]),'game':u[6]} for u in us]})
def rep(old,new):
    global s
    assert s.count(old)==1,(old[:90],s.count(old))
    s=s.replace(old,new)

# ---- games: letters (tap) and tracing (computer)
rep("""function items(g){return g.max?g.items.slice(0,g.max()):g.items}""",
"""/* pre-school letters, in the order Vietnamese kindergartens introduce them */
const CHU=[['o','o'],['ô','ô'],['ơ','ơ'],['a','a'],['ă','á'],['â','ớ'],['e','e'],['ê','ê'],['u','u'],['ư','ư'],['i','i'],['t','tờ'],['c','cờ'],['b','bờ'],['d','dờ'],['đ','đờ'],['l','lờ'],['m','mờ'],['n','nờ'],['h','hờ'],['k','ca'],['p','pờ'],['q','quy'],['g','gờ'],['y','i dài'],['s','sờ'],['x','xờ'],['v','vờ'],['r','rờ']];
const CHS={};CHU.forEach(([c,r])=>CHS['Chữ '+c.toUpperCase()]=r);
GAMES.chucai={name:'Chữ cái',bg:'#ffc6d9',from:48,items:CHU.map(([c,r],i)=>({n:'Chữ '+c.toUpperCase(),s:'Đây là chữ '+r,svg:`<circle cx="50" cy="50" r="44" fill="${SHPC[i%6]}"/><text x="50" y="66" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="46" fill="#fff">${c.toUpperCase()}${c}</text>`})),ask:n=>'Tìm chữ '+CHS[n],max:()=>ageMonths()<60?11:29};
function items(g){return g.max?g.items.slice(0,g.max()):g.items}""")
rep("""${g.from&&ageMonths()<g.from?'Hợp với bé từ 3,5 tuổi · ':''}""","""${g.from&&ageMonths()<g.from?'Hợp với bé từ '+String(g.from/12).replace('.',',')+' tuổi · ':''}""")
rep(""" dan:{name:'Đàn màu',""",""" tochu:{name:'Tô chữ, tô số',bg:'#b8e6ff',from:48,dom:'tinh',age:'Từ 4 tuổi',tip:'Bé tô màu kín bên trong chữ in và số. Ngồi thẳng, cầm bút (hoặc ngón tay) chắc tay. Chỉ tô cho vui, chưa tập viết.',icon:'<text x="50" y="74" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="72" fill="none" stroke="#1d1a14" stroke-width="2.5" stroke-dasharray="5 4">a</text><path d="M30 60q14-26 40-8" stroke="#e63946" stroke-width="9" fill="none" stroke-linecap="round"/>'},
 dan:{name:'Đàn màu',""")
rep("""({ve:initPaint,ghep:initGhep,lat:initLat,dan:initDan})[k]()""","""({ve:initPaint,ghep:initGhep,lat:initLat,dan:initDan,tochu:initTrace})[k]()""")
rep("""/* drag to silhouette */""","""/* trace letters and numbers */
const TRL=CHU.map(([c,r])=>[c,'chữ '+r]).concat([1,2,3,4,5,6,7,8,9].map(k=>[String(k),'số '+NUM[k-1]]));
let trI=0;
function initTrace(){initPaint();setPrompt('Tô chữ nào!');pc.w=16;
 const pal=board.querySelector('.pal');const ol=pal.querySelector('[data-ol]');if(ol)ol.remove();
 pal.insertAdjacentHTML('beforeend','<button class="tb" data-tr>Chữ khác ▶</button>');
 const cv=$('#cv'),x=cv.getContext('2d');
 const show=()=>{const [c,r]=TRL[trI%TRL.length];$('#ol').innerHTML=`<text x="50" y="58" text-anchor="middle" font-family="Baloo 2,Be Vietnam Pro,sans-serif" font-weight="800" font-size="62" fill="none" stroke="#9a8f74" stroke-width=".9" stroke-dasharray="2.2 1.6">${c}</text>`;setPrompt('Tô '+r);say('Mình cùng tô '+r)};
 pal.addEventListener('click',e=>{const t=e.target.closest('[data-tr]');if(!t)return;trI++;const b=cv.getBoundingClientRect();x.fillStyle='#fff';x.fillRect(0,0,b.width,b.height);show()});
 show()}
/* drag to silhouette */""")
rep("""const GV={convat:""","""const GV={chucai:[/chữ|alphabet|abc|letters?|phonics/i,72],tochu:[/vẽ|draw|tô màu|crayon|paint/i,72],convat:""")

# ---- activity videos
rep("""<button class="more" data-more>Cách chơi</button>
 <div class="det">""","""<div class="abtn"><button class="more" data-more>Cách chơi</button><button class="msv" type="button" data-av="${a[0]}">▶ Video</button></div>
 <div class="det">""")

# ---- learning path markup
rep("""<div class="head"><h2>Học trực tuyến</h2><button class="btn ghost" id="vLock" type="button">Quản lý video (bố mẹ)</button></div>""",
"""<div class="head"><h2>Học theo tuổi</h2><button class="btn ghost" id="vLock" type="button">Quản lý video (bố mẹ)</button></div>
  <div class="path">
   <p style="margin:0 0 10px;max-width:760px">Mỗi lớp có các bài ngắn theo Chương trình giáo dục mầm non và Bộ chuẩn phát triển trẻ 5 tuổi. Mỗi bài có mục tiêu, một việc làm cùng bé ở nhà, video xem cùng và trò chơi luyện tập. Học xong thì đánh dấu.</p>
   <div class="vcats" id="pathTabs" role="tablist" aria-label="Chọn lớp"></div>
   <p class="note" id="pathNote" style="margin:0 0 12px" hidden>Lớp Lá là năm chuẩn bị vào lớp 1: bé <b>làm quen</b> chữ cái, số, cầm bút và nề nếp, <b>không học trước</b> chương trình lớp 1 (theo hướng dẫn của Bộ GD&amp;ĐT). Mỗi lần học dưới 15 phút, học qua chơi là chính.</p>
   <div class="units" id="pathList"></div>
  </div>
  <h3 style="margin:26px 0 8px">Thư viện video</h3>""")

css="""
.path{margin:0 0 8px}
.units{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.unit{border:1px solid var(--line);border-left:8px solid var(--c);border-radius:18px;padding:12px 14px;background:var(--bg);display:flex;flex-direction:column;gap:6px}
.unit.done{background:color-mix(in srgb,var(--c) 10%,var(--bg))}
.unit b{font-size:18px;line-height:1.25}
.unit p{margin:0;font-size:15px}
.unit .home{background:var(--card);border-radius:10px;padding:6px 10px}
.ubtn,.abtn{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ubtn{margin-top:4px}
.ubtn button{border:0;border-radius:12px;padding:8px 12px;min-height:40px;font-weight:700;font-size:14px;background:#fff4c2;color:#1d1a14}
.ubtn .pg{background:var(--c);color:#fff}
.ubtn .ld{background:transparent;border:2px solid var(--line);color:inherit;margin-left:auto}
.unit.done .ld{background:var(--leaf);border-color:var(--leaf);color:#fff}
.abtn .msv{margin-left:0}
#pathTabs button small{font-weight:600}
"""
k=s.find('/* phones: app-style bottom tab bar')
assert k>0
s=s[:k]+css.strip()+'\n'+s[k:]

js="""
/* ---------- learning path by age ---------- */
const LV=%s;
const HLS='be-lon-moi-ngay-hoc-v1';let H={};try{H=JSON.parse(localStorage.getItem(HLS)||'{}')||{}}catch(e){}
const hSave=()=>{try{localStorage.setItem(HLS,JSON.stringify(H))}catch(e){}};
let lvSel='';
function lvAuto(){const a=ageMonths();return a<36?'nt':a<48?'mam':a<60?'choi':'la'}
function renderPath(){const cur=lvSel||lvAuto(),L=LV.find(l=>l.k===cur);
 $('#pathTabs').innerHTML=LV.map(l=>{const d=l.u.filter(u=>H[l.k+'.'+u.k]).length;return `<button data-lt="${l.k}"${l.k===cur?' class="on"':''}>${esc(l.n)}<small>${d}/${l.u.length}</small></button>`}).join('');
 $('#pathNote').hidden=cur!=='la';
 $('#pathList').innerHTML=L.u.map(u=>{const id=L.k+'.'+u.k,dn=H[id],g=u.game&&(GAMES[u.game]||PC[u.game]);
  return `<div class="unit${dn?' done':''}" style="--c:var(--${u.d})"><span class="dom">${DOM[u.d]}</span><b>${esc(u.t)}</b><p>${esc(u.g)}</p><p class="home"><b style="display:inline;font-size:15px">Ở nhà:</b> ${esc(u.h)}</p>
  <div class="ubtn"><button type="button" data-lv="${id}">▶ Video</button>${g?`<button type="button" class="pg" data-lg="${u.game}">Chơi: ${esc(g.name)}</button>`:''}<button type="button" class="ld" data-ld="${id}" aria-pressed="${dn?'true':'false'}">${dn?'✓ Đã học':'Đánh dấu đã học'}</button></div></div>`}).join('')}
function actVids(a){const txt=a[2]+' '+a[5].join(' ');const hit=MSV.filter(([r])=>r.test(txt)).map(([,b])=>b);const re=hit.length?new RegExp(hit.map(r=>r.source).join('|'),'i'):DREG[a[1]];return vidsFor(re,a[7]===24?36:60,10,a[2].length+a[3],a[1]==='camxuc')}
document.addEventListener('click',e=>{const t=e.target.closest('[data-av],[data-lv],[data-lg],[data-ld],[data-lt]');if(!t)return;
 if(t.dataset.av){const a=A.find(x=>x[0]===t.dataset.av);if(a)openPick('Hoạt động: '+a[2],actVids(a))}
 else if(t.dataset.lt){lvSel=t.dataset.lt;renderPath()}
 else if(t.dataset.lg){startPlay(t.dataset.lg)}
 else{const [lk,uk]=(t.dataset.lv||t.dataset.ld).split('.');const L=LV.find(l=>l.k===lk),u=L&&L.u.find(x=>x.k===uk);if(!u)return;
  if(t.dataset.lv)openPick('Bài học: '+u.t,vidsFor(new RegExp(u.re,'i'),L.a1,12,u.t.length+L.a1,false));
  else{const id=lk+'.'+uk;if(H[id])delete H[id];else H[id]=today();hSave();renderPath()}}});
renderPath();
"""%json.dumps(lv,ensure_ascii=False)
anchor="$('#gvids').innerHTML=Object.keys(GV)"
rep(anchor,js.strip()+'\n'+anchor)
open(p,'w',encoding='utf-8').write(s)
print('ok')
