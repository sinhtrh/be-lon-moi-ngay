import sys,re
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    assert s.count(old)==count,(old[:80],s.count(old))
    s=s.replace(old,new)
# 1. colour fallbacks for browsers without light-dark()
i=s.find(':root{color-scheme:light dark;'); j=s.find('}',i)+1
root=s[i:j]
plain=re.sub(r'light-dark\(([^,]+),[^)]+\)',r'\1',root).replace('color-scheme:light dark;','')
s=s[:i]+plain+'\n@supports (color:light-dark(#000,#fff)){'+root+'}'+s[j:]
# 2. selected chip: sunny, always readable
rep('.chip.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}',
    'a.chip{text-decoration:none;color:inherit;display:inline-flex;align-items:center}\n.chip.on{background:#ffd84d;color:#1d1a14;border-color:#f2a900;box-shadow:0 3px 0 #f2a900}')
rep('data-j="${mo}" style="text-decoration:none;color:inherit"','data-j="${mo}"')
# 3. nav with colourful icons; bottom tab bar on phones
I={
'sun':'<circle cx="12" cy="12" r="5" fill="#f2a900"/><g stroke="#f2a900" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g>',
'ball':'<circle cx="12" cy="12" r="9" fill="#ff7a45"/><path d="M3.5 10c4 1.5 13 1.5 17 0M12 3c-3 4-3 14 0 18" stroke="#fff" stroke-width="1.8" fill="none"/>',
'flag':'<path d="M6 3v18" stroke="#2bb673" stroke-width="2.6" stroke-linecap="round"/><path d="M7 4h11l-3 4 3 4H7z" fill="#2bb673"/>',
'blocks':'<rect x="3" y="12" width="8" height="8" rx="2" fill="#e8457c"/><rect x="13" y="12" width="8" height="8" rx="2" fill="#3a86ff"/><rect x="8" y="3" width="8" height="8" rx="2" fill="#f2a900"/>',
'book':'<path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z" fill="#3a86ff"/><path d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z" fill="#6ea8ff"/>',
'tv':'<rect x="2.5" y="5" width="19" height="14" rx="3.5" fill="#9b5de5"/><path d="M10 9l5 3-5 3z" fill="#fff"/>',
'kid':'<circle cx="12" cy="9" r="5" fill="#ff9e6b"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5z" fill="#2bb673"/><circle cx="10.2" cy="9" r=".9" fill="#1d1a14"/><circle cx="13.8" cy="9" r=".9" fill="#1d1a14"/>',
}
items=[('hom-nay','sun','Hôm nay','Hôm nay'),('hoat-dong','ball','Hoạt động','Hoạt động'),('moc-phat-trien','flag','Mốc phát triển','Mốc'),('be-choi','blocks','Bé chơi','Bé chơi'),('hoc-truc-tuyen','book','Học trực tuyến','Học'),('phim-hoat-hinh','tv','Phim hoạt hình','Phim'),('ho-so','kid','Hồ sơ','Hồ sơ')]
old_nav='<a href="#hom-nay">Hôm nay</a><a href="#hoat-dong">Hoạt động</a><a href="#moc-phat-trien">Mốc phát triển</a><a href="#be-choi">Bé chơi</a><a href="#hoc-truc-tuyen">Học trực tuyến</a><a href="#phim-hoat-hinh">Phim hoạt hình</a><a href="#ho-so">Hồ sơ</a>'
new_nav=''.join(f'<a href="#{h}" aria-label="{lf}"><svg viewBox="0 0 24 24" aria-hidden="true">{I[ic]}</svg><span class="lf">{lf}</span><span class="ls">{ls}</span></a>' for h,ic,lf,ls in items)
rep(old_nav,new_nav)
rep('nav a{flex:none;text-decoration:none;color:inherit;padding:10px 16px;border-radius:14px 14px 0 0;font-weight:600;min-height:44px}',
    'nav a{flex:none;text-decoration:none;color:inherit;padding:10px 16px;border-radius:14px 14px 0 0;font-weight:600;min-height:44px;display:flex;align-items:center;gap:8px}\nnav svg{width:24px;height:24px;flex:none}nav .ls{display:none}')
extra='''
/* phones: app-style bottom tab bar, compact header, roomy milestone rows */
@media(max-width:700px){
header{padding-top:env(safe-area-inset-top)}
.top{padding-top:14px;padding-bottom:16px;gap:4px 12px;align-items:baseline}
h1{font-size:30px}.kid{font-size:15px}.kid b{font-size:20px}#today{font-size:14px}
nav{position:fixed;left:0;right:0;bottom:0;z-index:15;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;overflow:visible;padding:6px 2px calc(6px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #ece3c8;box-shadow:0 -4px 16px rgba(29,26,20,.08);color:#6a6458}
nav a{flex-direction:column;justify-content:flex-start;gap:3px;padding:2px 0;border-radius:0;min-height:52px;font-size:12px;line-height:1.15;text-align:center}
nav svg{width:44px;height:30px;padding:3px 10px;border-radius:15px;box-sizing:border-box;transition:background .2s,transform .2s}
nav .lf{display:none}nav .ls{display:block}
nav a.on{background:transparent;color:#1d1a14;font-weight:800}
nav a.on svg{background:#ffe58a;transform:translateY(-1px) scale(1.08)}
body{padding-bottom:calc(76px + env(safe-area-inset-bottom))}
main{padding-top:18px}
h2{font-size:26px}
.ms{flex-wrap:wrap;gap:6px 12px;padding:12px 0}
.ms label{flex:1 1 calc(100% - 40px);font-size:16px;line-height:1.4}
.ms .tag{margin-left:38px}
.msv{margin-left:0;padding:6px 12px;min-height:32px}
.jump{flex-wrap:nowrap;overflow-x:auto;padding:2px 2px 8px;margin-inline:-2px;scrollbar-width:none}
.jump::-webkit-scrollbar{display:none}
.jump .chip{flex:none}
}
@media(max-width:700px) and (prefers-color-scheme:dark){nav{background:#1e2229;border-top-color:#2e333c;color:#b3ad9f}nav a.on{color:#f3efe6}nav a.on svg{background:#3a3110}}
:root[data-theme=light] nav{}
@media(prefers-reduced-motion:reduce){nav svg{transition:none}}
</style>'''
k=s.rfind('</style>',0,s.find('</head>'))
s=s[:k]+extra+s[k+len('</style>'):]
open(p,'w',encoding='utf-8').write(s)
print('ok')
