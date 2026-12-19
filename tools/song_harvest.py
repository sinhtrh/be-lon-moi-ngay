import json,sys,time,re
src=open('/home/user/tools/song_search.py',encoding='utf-8').read().split('res=[];miss=[]')[0]
g={};exec(src,g)
TR={'UC6eq3sR4CtbvGdmInchzWUA':'K','UC9W4Bja7KjfN0VZn7DybSOg':'X','UCJSqD3sSdMr0mnSwv-_gD4Q':'P','UC5ezaYrzZpyItPSRG27MLpg':'P'}
CH={'K':'BHMEDIA','X':'Xuân Mai','P':'POPS Kids'}
KW=['con vật','con mèo','con gà','con cá','con voi','con thỏ','chim','con vịt','con ong bướm','gia đình','mẹ','bố','ông bà','anh chị em','cô giáo','trường mầm non','đi học','bạn bè','bé ngoan','đánh răng rửa tay','ăn ngoan','ngủ ngoan','mùa xuân','mùa hè','trời mưa','mặt trời mặt trăng','cây xanh hoa lá','tết','trung thu','noel giáng sinh','8 3 tặng mẹ','20 11 cô giáo','chú bộ đội','quê hương','dân ca','đồng dao','xe ô tô tàu hỏa','múa hát','vui nhộn','bé khánh vy','candy ngọc hà','xuân mai','bé bảo an','minchu','tập đếm','học chữ','sinh nhật','ru ngủ','biển','nông trại','ếch','heo con','khủng long','siêu nhân','búp bê đồ chơi']
seen={};n=0
for k in KW:
    for cn in ['BHMEDIA','Xuân Mai','POPS Kids']:
        try:r=g['search'](f'{k} nhạc thiếu nhi {cn}')
        except Exception as e:print('ERR',k,e,file=sys.stderr);time.sleep(3);continue
        for v in r:
            if v['ch'] in TR and v['id'] not in seen and not g['BAD'].search(v['t']) and 60<=g['sec'](v['len'])<=420:
                seen[v['id']]=[v['id'],TR[v['ch']],v['t'],g['sec'](v['len'])]
        n+=1;time.sleep(1.0)
    print(k,len(seen),file=sys.stderr)
json.dump(list(seen.values()),open(sys.argv[1],'w'),ensure_ascii=False)
