import json,sys,os,time,urllib.parse,subprocess
jobs=json.load(open(sys.argv[1],encoding='utf-8'));out=sys.argv[2]
fail=0
for path,lang,text in jobs:
    fp=os.path.join(out,'a',path);os.makedirs(os.path.dirname(fp),exist_ok=True)
    if os.path.exists(fp) and os.path.getsize(fp)>800: continue
    q=urllib.parse.quote(text);sp='0.9' if lang=='vi' else '0.8'
    for i in range(4):
        r=subprocess.run(['curl','-sf','-o',fp+'.tmp','-A','Mozilla/5.0',f'https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl={lang}&ttsspeed={sp}&q={q}'])
        if r.returncode==0 and os.path.getsize(fp+'.tmp')>800:
            # mono 24k 32k like the rest
            subprocess.run(['ffmpeg','-loglevel','error','-y','-i',fp+'.tmp','-ac','1','-ar','24000','-b:a','32k',fp]);os.remove(fp+'.tmp');break
        time.sleep(2+i*3)
    else: print('FAIL',path,text);fail+=1
    time.sleep(0.3)
print('done fail',fail)
