import re,json,sys,time,urllib.parse,urllib.request
SONGS=["Một con vịt","Cả nhà thương nhau","Bé lên ba","Chú ếch con","Con cào cào","Rửa mặt như mèo","Đàn gà con","Con chim non","Bà còng đi chợ","Gà trống mèo con và cún con","Chú voi con ở bản Đôn","Em đi mẫu giáo","Cháu yêu bà","Bông hoa mừng cô","Mẹ yêu không nào","Ba ngọn nến lung linh","Cá vàng bơi","Con heo đất","Bé bé bằng bông","Tập tầm vông","Cái mũi","Đi học về","Chim vành khuyên","Bàn tay mẹ","Em yêu cây xanh","Trường chúng cháu là trường mầm non","Cho con","Bé khỏe bé ngoan","Lý cây xanh","Lớp chúng ta đoàn kết","Ở trường cô dạy em thế","Bài ca đi học","Em là bông hồng nhỏ","Cháu thương chú bộ đội","Hai bàn tay của em","Chiếc đèn ông sao","Rước đèn tháng tám","Sắp đến Tết rồi","Ngày Tết quê em","Con chuồn chuồn","Chú mèo lười","Con mèo ra bờ sông","Ông trăng xuống chơi","Cháu vẽ ông mặt trời","Mời bạn ăn","Đi cầu đi quán","Thật đáng chê","Búp bê","Em tập lái ô tô","Đoàn tàu nhỏ xíu","Tiếng chú gà trống gọi","Chú cuội chơi trăng","Quà 8-3","Mùa xuân đến rồi","Nắng sớm","Bé quét nhà","Bé tập đánh răng","Cô và mẹ","Ngày đầu tiên đi học","Thằng cuội","Đếm sao","Cò lả","Ba thương con","Con gà trống","Gà gáy le te","Chú thỏ con","Vườn trường mùa thu","Em yêu trường em","Đội kèn tí hon","Hạt gạo làng ta","Bé làm bao nhiêu nghề","Cô giáo em","Em như chim bồ câu trắng","Trái đất này là của chúng mình","Tia nắng hạt mưa","Chú bộ đội","Bắc kim thang","Chi chi chành chành","Lý ngựa ô","Mèo con đi học"]
TR={'UC6eq3sR4CtbvGdmInchzWUA':'K','UCJdEBbLDnwYoQPRBqWSY0uw':'T'}
BAD=re.compile(r'liên khúc|\blk\b|tuyển tập|nonstop|playlist|tổng hợp|\d+ bài|top \d|karaoke|remix|beat',re.I)
def sec(t):
    p=[int(x) for x in t.split(':')];return p[-1]+60*p[-2]+(3600*p[-3] if len(p)>2 else 0)
def search(q):
    u='https://www.youtube.com/results?search_query='+urllib.parse.quote(q)
    s=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0','Accept-Language':'vi'}),timeout=30).read().decode('utf-8')
    d=json.loads(re.search(r'var ytInitialData = (\{.*?\});</script>',s).group(1));out=[]
    def walk(o):
        if isinstance(o,dict):
            if 'videoRenderer' in o:
                v=o['videoRenderer'];ow=v.get('ownerText',{}).get('runs',[{}])[0]
                out.append(dict(id=v.get('videoId'),t=v['title']['runs'][0]['text'],ch=ow.get('navigationEndpoint',{}).get('browseEndpoint',{}).get('browseId'),cn=ow.get('text'),len=v.get('lengthText',{}).get('simpleText','0:0')))
            for x in o.values():walk(x)
        elif isinstance(o,list):
            for x in o:walk(x)
    walk(d);return out
def norm(s):
    import unicodedata
    return re.sub(r'\s+',' ',unicodedata.normalize('NFC',s).lower())
res=[];miss=[]
for sname in SONGS:
    got=None
    for q in [sname+' BHMEDIA thiếu nhi',sname+' nhạc thiếu nhi THIẾU NHI TV']:
        try:r=search(q)
        except Exception as e:print('ERR',sname,e,file=sys.stderr);time.sleep(3);continue
        for v in r:
            if v['ch'] in TR and norm(sname) in norm(v['t']) and not BAD.search(v['t']) and 60<=sec(v['len'])<=480:
                got=v;break
        time.sleep(1.2)
        if got:break
    if got:res.append([sname,TR[got['ch']],got['id'],got['t'],got['len']]);print('OK',sname,'|',got['cn'],got['len'],got['t'][:70],file=sys.stderr)
    else:miss.append(sname);print('--',sname,file=sys.stderr)
json.dump({'res':res,'miss':miss},open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
