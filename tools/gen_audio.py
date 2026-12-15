import json,re,sys,os,hashlib,time,urllib.parse,subprocess
src,out=sys.argv[1],sys.argv[2]
P=json.load(open(src,encoding='utf-8'))
CHU=[('o','o'),('ô','ô'),('ơ','ơ'),('a','a'),('ă','á'),('â','ớ'),('e','e'),('ê','ê'),('u','u'),('ư','ư'),('i','i'),('t','tờ'),('c','cờ'),('b','bờ'),('d','dờ'),('đ','đờ'),('l','lờ'),('m','mờ'),('n','nờ'),('h','hờ'),('k','ca'),('p','pờ'),('q','quy'),('g','gờ'),('y','i dài'),('s','sờ'),('x','xờ'),('v','vờ'),('r','rờ')]
SND={c.upper():r for c,r in CHU}
def nk(t): return re.sub(r'\s+',' ',re.sub(r'[!?.,:;]',' ',t.lower())).strip()
def speak(t):
    return re.sub(r'Chữ (\S)$',lambda m:'Chữ '+SND.get(m.group(1),m.group(1)),t)
os.makedirs(os.path.join(out,'a'),exist_ok=True)
aud={}
for t in P:
    k=nk(t)
    if k in aud: continue
    f=hashlib.sha1(k.encode()).hexdigest()[:10]+'.mp3'
    aud[k]=f;fp=os.path.join(out,'a',f)
    if os.path.exists(fp) and os.path.getsize(fp)>1000: continue
    q=urllib.parse.quote(speak(t))
    for i in range(4):
        r=subprocess.run(['curl','-sf','-o',fp,'-A','Mozilla/5.0',f'https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=vi&ttsspeed=0.9&q={q}'])
        if r.returncode==0 and os.path.getsize(fp)>1000: break
        time.sleep(2+i*3)
    else: print('FAIL',t); aud.pop(k); 
    time.sleep(0.35)
open(os.path.join(out,'aud.js'),'w',encoding='utf-8').write('window.AUD='+json.dumps(aud,ensure_ascii=False,separators=(',',':'))+';\n')
print('clips',len(aud))
