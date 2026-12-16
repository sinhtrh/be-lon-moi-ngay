# Sinh danh sách bài cho Đàn màu: bài dân gian/thiếu nhi quốc tế đã hết bản quyền
# + giai điệu ngắn tự sáng tác theo chủ đề (phím 0..7 = Đô..Đố, ":n" = số phách).
import json, random, sys

PD = [  # (chủ đề, tên, emoji, giai điệu)
 ('quen','Cá mập con','🦈','0 1 3 3 3 3 3 3 3 0 1 3 3 3 3 3 3 3 0 1 3 3 3 3 3 3 3 3 3 2:2'),
 ('quen','Bánh xe xe buýt','🚌','0 3 3 3 3 5 7 5 3:2 4 2 0:2 7 5 3:2 0 3 3 3 3 5 7 5 3:2 4:2 0 0 3:2'),
 ('quen','Kìa con bướm vàng','🦋','0 1 2 0 0 1 2 0 2 3 4:2 2 3 4:2 4 5 4 3 2 0 4 5 4 3 2 0 0 4 0:2 0 4 0:2'),
 ('quen','Ngôi sao lấp lánh','⭐','0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2 4 4 3 3 2 2 1:2 4 4 3 3 2 2 1:2 0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2'),
 ('quen','Ông MacDonald','🐮','0 0 0 4 5 5 4:2 2 2 1 1 0:2 4 0 0 0 4 5 5 4:2 2 2 1 1 0:2'),
 ('quen','Mưa ơi mưa đi đi','🌧️','4:2 2:2 4 4 2:2 4 4 2 5 4 4 2:2'),
 ('quen','Chèo chèo thuyền','⛵','0 0 0 1 2:2 2 1 2 3 4:2 7 7 7 4 4 4 2 2 2 0 0 0 4 3 2 1 0:2'),
 ('quen','Mary và chú cừu','🐑','2 1 0 1 2 2 2:2 1 1 1:2 2 4 4:2 2 1 0 1 2 2 2 2 1 1 2 1 0:4'),
 ('le','Chuông ngân Noel','🔔','2 2 2:2 2 2 2:2 2 4 0 1 2:4 3 3 3 3 3 2 2 2 2 1 1 2 1:2 4:2'),
 ('quen','Bánh nóng hổi','🥐','2 1 0:2 2 1 0:2 0 0 0 0 1 1 1 1 2 1 0:2'),
 ('ru','Dưới ánh trăng','🌙','0 0 0 1 2:2 1:2 0 2 1 1 0:4 0 0 0 1 2:2 1:2 0 2 1 1 0:4'),
 ('quen','Thuyền nhẹ trôi','🚣','4 2 2:2 3 1 1:2 0 1 2 3 4 4 4:2 4 2 2 2 3 1 1 1 0 2 4 4 0:4'),
 ('quen','Bài ca vui','🎉','2 2 3 4 4 3 2 1 0 0 1 2 2 1 1:2 2 2 3 4 4 3 2 1 0 0 1 2 1 0 0:2'),
 ('quen','Cầu London','🌉','4 5 4 3 2 3 4:2 1 2 3:2 2 3 4:2 4 5 4 3 2 3 4:2 1 4 2 0:2'),
 ('vd','Đoàn diễu hành','🥁','0 2 3 4:4 0 2 3 4:4 0 2 3 4:2 2:2 0:2 2:2 1:4'),
 ('quen','Ông cụ vui tính','👴','4 2 4:2 4 2 4:2 5 4 3 2 1 2 3:2 2 3 4 0 0 0 0 0 1 2 3 4:2 4 1 1 3 2 1 0:2'),
 ('convat','Ngỗng xám','🪿','2:2 2 1 0:2 0:2 1:2 1 3 2 1 0:4'),
 ('quen','Trên cầu Avignon','🏰','0 0 0:2 1 1 1:2 2 3 4 4 0:2 0 0 0:2 1 1 1:2 2 1 0:4'),
 ('quen','Chú bé Susanna','🪕','0 1 2 4 4 5 4 2 0 1 2 2 1 0 1:2 0 1 2 4 4 5 4 2 0 1 2 2 1 1 0:2'),
]

TOPICS = [
 ('convat','Con vật','🐾',[('Mèo con rửa mặt','🐱'),('Vịt con lạch bạch','🦆'),('Gà con chiếp chiếp','🐤'),('Chú chó cún','🐶'),('Ếch con nhảy','🐸'),('Thỏ con tai dài','🐰'),('Voi con đi dạo','🐘'),('Cá vàng bơi','🐠'),('Ong chăm chỉ','🐝'),('Khỉ con leo cây','🐒'),('Chim sẻ hót','🐦'),('Rùa con chậm chạp','🐢')]),
 ('tunhien','Thiên nhiên','🌈',[('Ông mặt trời','☀️'),('Cầu vồng bảy sắc','🌈'),('Gió thổi vi vu','🍃'),('Hoa nở sáng nay','🌼'),('Mây trắng bay','☁️'),('Hạt mưa tí tách','💧'),('Lá vàng rơi','🍂'),('Biển xanh','🌊'),('Cây xanh lớn','🌳'),('Ngôi sao đêm','✨'),('Tuyết rơi','❄️'),('Hạt giống nảy mầm','🌱')]),
 ('be','Bé và gia đình','👨‍👩‍👧',[('Chào buổi sáng','🌅'),('Bé đánh răng','🪥'),('Bé rửa tay','🧼'),('Bé ăn ngoan','🍚'),('Yêu mẹ','💗'),('Bố bế bé','🧔'),('Ông bà kể chuyện','👵'),('Đi nhà trẻ','🎒'),('Chơi cùng bạn','🤝'),('Bé tắm vui','🛁'),('Dọn đồ chơi','🧸'),('Cảm ơn ạ','🙏')]),
 ('xe','Xe cộ','🚗',[('Ô tô bíp bíp','🚗'),('Tàu hoả xình xịch','🚂'),('Máy bay bay cao','✈️'),('Xe cứu hoả','🚒'),('Xe đạp leng keng','🚲'),('Thuyền buồm','⛵'),('Xe máy xúc','🚜'),('Tên lửa','🚀'),('Xe cứu thương','🚑'),('Trực thăng','🚁'),('Tàu ngầm','🛳️'),('Xe buýt đỏ','🚌')]),
 ('vd','Vận động','💃',[('Vỗ tay nào','👏'),('Dậm chân bình bịch','🦶'),('Nhảy lò cò','🤸'),('Xoay xoay vòng','🌀'),('Giơ tay lên cao','🙌'),('Đi đều bước','🥁'),('Lắc lư theo nhạc','🎶'),('Chạy thật nhanh','🏃'),('Đá bóng','⚽'),('Bơi lội','🏊'),('Kéo co','🪢')]),
 ('le','Lễ hội','🎊',[('Tết đến rồi','🧧'),('Pháo hoa','🎆'),('Rước đèn Trung thu','🏮'),('Bánh chưng xanh','🟩'),('Ông già Noel','🎅'),('Sinh nhật bé','🎂'),('Múa lân','🦁'),('Hoa mai vàng','🌼')]),
 ('ru','Ru ngủ','🌙',[('Ầu ơ bé ngủ','😴'),('Trăng tròn','🌕'),('Gối mềm','🛏️'),('Gấu bông ngủ ngon','🧸'),('Sao nhỏ chúc ngủ ngon','🌟'),('Đêm yên lành','🌌'),('Mơ đẹp nhé','💤')]),
 ('tap','Luyện ngón','🎯',[('Leo cầu thang','🪜'),('Xuống cầu thang','⬇️'),('Nhảy cóc','🦘'),('Đi lên đi xuống','🎢'),('Hai nốt bạn thân','👯'),('Ba chú heo','🐷'),('Sóng lăn tăn','〰️'),('Tiếng vọng','📣')]),
]

STEP = {'tap': None}

def gen(seed, mood):
    r = random.Random(seed)
    lo, hi = (0, 5) if mood == 'ru' else (0, 7)
    def phrase(start, end, n=7):
        notes = [start]
        cur = start
        for i in range(n - 2):
            step = r.choice([-2, -1, -1, 0, 1, 1, 2] if mood != 'vd' else [-2, -1, 0, 0, 1, 2, 3])
            cur = max(lo, min(hi, cur + step))
            notes.append(cur)
        notes.append(end)
        return notes
    def rhythm(ns, last=2):
        out = []
        for i, n in enumerate(ns):
            b = last if i == len(ns) - 1 else (2 if (mood == 'ru' and r.random() < .3) else 1)
            out.append(f'{n}' if b == 1 else f'{n}:{b}')
        return out
    a = phrase(r.choice([0, 2, 4]), r.choice([4, 1, 2]))
    b = phrase(r.choice([4, 5, 2]) if hi > 5 else 4, r.choice([4, 2]))
    a2 = a[:-1] + [0]
    seq = rhythm(a) + rhythm(a2) + rhythm(b) + rhythm(a2, 3)
    return ' '.join(seq)

def drills():
    return {
     'Leo cầu thang':'0 1 2 3 4 5 6 7:2', 'Xuống cầu thang':'7 6 5 4 3 2 1 0:2',
     'Nhảy cóc':'0 2 4 2 0:2 1 3 5 3 1:2 2 4 6 4 2:2 0 4 7:2', 'Đi lên đi xuống':'0 1 2 3 4:2 4 3 2 1 0:2 0 2 4 7:2 7 4 2 0:2',
     'Hai nốt bạn thân':'0 1 0 1 2 3 2 3 4 5 4 5 6 7:2', 'Ba chú heo':'0 0 0:2 2 2 2:2 4 4 4:2 7:2',
     'Sóng lăn tăn':'2 3 2 1 2 3 2 1 4 5 4 3 2:2', 'Tiếng vọng':'0 2 4:2 0 2 4:2 1 3 5:2 1 3 5:2 4 2 0:2',
    }

out = []
for t, n, e, m in PD:
    out.append({'c': t, 'n': n, 'e': e, 'm': m})
dr = drills()
for k, tn, te, songs in TOPICS:
    for n, e in songs:
        m = dr.get(n) or gen(n, k)
        out.append({'c': k, 'n': n, 'e': e, 'm': m})
cats = [('quen', 'Quen thuộc', '🎵')] + [(k, tn, te) for k, tn, te, _ in TOPICS]
print(len(out), file=sys.stderr)
js = 'const SCATS=' + json.dumps([{'k': k, 'n': n, 'e': e} for k, n, e in cats], ensure_ascii=False) + ';\nconst SONGS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '.map(x=>({c:x.c,n:x.n,e:x.e,m:x.m.split(\' \').map(t=>{const [k,b]=t.split(\':\');return [+k,+(b||1)]})}));\n'
open(sys.argv[1], 'w', encoding='utf-8').write(js)
