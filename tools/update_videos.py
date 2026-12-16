# Tự cập nhật thư viện video: lấy video mới từ RSS của các kênh đã duyệt,
# lọc bỏ Shorts, livestream, bản tổng hợp dài, rồi thêm vào đầu videos.js.
# Chạy hằng ngày bằng GitHub Actions (.github/workflows/update-videos.yml).
import json, os, re, sys, hashlib, urllib.request, xml.etree.ElementTree as ET, datetime, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VJS = os.path.join(ROOT, 'videos.js')
CH_FILE = os.path.join(ROOT, 'tools', 'channels.json')
UA = {'User-Agent': 'Mozilla/5.0 (compatible; be-lon-moi-ngay-updater)', 'Accept-Language': 'vi,en;q=0.8', 'Cookie': 'CONSENT=YES+1; SOCS=CAI'}

PHIM = set('qyorQBDGUOACRL')       # kênh phim hoạt hình -> mã 'f'
ENG = set('SPHNE')                 # kênh tiếng Anh -> mã 'E'
TOPIC = [  # mã chủ đề theo từ khoá trong tên video
    ('m', r'màu|colou?r|rainbow|cầu vồng|hình (tròn|vuông|tam giác)|shapes?'),
    ('s', r'\bsố\b|đếm|numbers?|count|\b1 ?2 ?3\b|cộng|trừ|math'),
    ('c', r'chữ cái|\babc\b|alphabet|phonics|letters?|bảng chữ'),
    ('d', r'con vật|động vật|animals?|dinosaur|khủng long|shark|cá mập|chó|mèo|gà|vịt|bò|lợn|heo con|zoo|farm|nông trại|ocean|biển'),
    ('n', r'bài hát|ca nhạc|songs?|sing|music|nhạc|dance|nhảy'),
    ('k', r'kỹ năng|thói quen|habits?|rửa tay|đánh răng|brush|wash|potty|ngủ|bedtime|chia sẻ|share|cảm ơn|xin lỗi|feelings?|cảm xúc|manners?|ăn uống|healthy'),
    ('a', r'an toàn|safety|careful|cẩn thận|nguy hiểm|cứu hỏa|fire|bác sĩ|doctor|ốm|sick'),
    ('g', r'gia đình|family|mẹ|bố|ông|bà|mommy|daddy|grandma|grandpa|baby|em bé'),
    ('j', r'nghề|jobs?|police|cảnh sát|fire ?fighter|xe (cứu|tải|buýt)|trucks?|cars?|bus|train|tàu|máy bay|airplane|ô tô|vehicles?|công trường|construction'),
    ('t', r'thiên nhiên|nature|cây|hoa|flowers?|plants?|thời tiết|weather|mưa|rain|mùa|seasons?|mặt trời|moon|trăng|sao|space|vũ trụ|nước|water'),
    ('h', r'tết|lunar new year|giáng sinh|christmas|noel|halloween|trung thu'),
]
SKIP = re.compile(r'marathon|best bits|best of|\btop ?\d+|tuyển tập|biên soạn|\d+\+? ?minutes?|\bmv\b|tween|toxic|\blego\b|vinyl|movie|\bai\b|\+ ?more|\bmore (cartoons|episodes|songs|videos)|\d+\+? ?mins?\b|\bmins?!|@\w|\bad\b|sponsored|#shorts|\bshorts?\b|\blive\b|livestream|trực tiếp|premiere|compilation|tổng hợp|liên khúc|full (episodes?|season)|non-?stop|\b\d+\s*(hours?|hrs?|giờ)\b|\b([3-9]\d|\d{3})\s*(min|mins|minutes|phút)\b|trailer|teaser|\bmerch|toys? review', re.I)
LATIN = re.compile(r'[A-Za-zÀ-ỹ]')
NONLATIN = re.compile(r'[぀-ヿ㐀-鿿가-힯฀-๿؀-ۿ]')


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


def load_lib():
    s = open(VJS, encoding='utf-8').read()
    i = s.find('window.LIB=') + len('window.LIB=')
    head = s[:s.find('window.LIB=')]
    return head, json.loads(s[i:s.rstrip().rstrip(';').rfind(']') + 1])


def channel_ids(lib):
    ch = json.load(open(CH_FILE, encoding='utf-8')) if os.path.exists(CH_FILE) else {}
    samples = collections.defaultdict(list)
    for x in lib:
        if len(samples[x[1]]) < 4:
            samples[x[1]].append(x[0])
    for code, vids in samples.items():
        if ch.get(code):
            continue
        for vid in vids:
            try:
                html = get('https://www.youtube.com/watch?v=' + vid)
            except Exception as e:
                print('  không mở được', vid, e)
                continue
            m = re.search(r'"channelId":"(UC[\w-]{22})"', html) or re.search(r'itemprop="channelId" content="(UC[\w-]{22})"', html)
            if m:
                ch[code] = m.group(1)
                print('kênh', code, '->', ch[code])
                break
    json.dump(ch, open(CH_FILE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    return ch


def topics(code, title):
    t = title.lower()
    out = 'f' if code in PHIM else ('E' if code in ENG else '')
    if code == 'N':
        out += 's'
    for k, rx in TOPIC:
        if k not in out and re.search(r'(?<![a-zà-ỹ])(' + rx + r')(?![a-zà-ỹ])', t, re.I):
            out += k
    return out


def recheck(lib, n):
    """Lọc lại n video đầu (do bot thêm) theo luật mới nhất."""
    keep = []
    for x in lib[:n]:
        if SKIP.search(x[4]) or NONLATIN.search(x[4]):
            print('  - bỏ', x)
            continue
        x[3] = topics(x[1], x[4]) or x[3]
        keep.append(x)
    return keep + lib[n:]


def main():
    head, lib = load_lib()
    have = {x[0] for x in lib}
    age = {}
    for code in {x[1] for x in lib}:
        age[code] = collections.Counter(x[2] for x in lib if x[1] == code).most_common(1)[0][0]
    ch = channel_ids(lib)
    new = []
    ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
    for code, cid in sorted(ch.items()):
        try:
            root = ET.fromstring(get('https://www.youtube.com/feeds/videos.xml?channel_id=' + cid))
        except Exception as e:
            print('  không đọc được RSS', code, e)
            continue
        for en in root.findall('a:entry', ns):
            vid = en.findtext('yt:videoId', namespaces=ns)
            title = (en.findtext('a:title', namespaces=ns) or '').strip()
            link = en.find('a:link', ns)
            href = link.get('href') if link is not None else ''
            if not vid or vid in have or '/shorts/' in href:
                continue
            if SKIP.search(title) or not LATIN.search(title) or NONLATIN.search(title):
                continue
            t = topics(code, title)
            if not t:
                continue
            new.append([vid, code, age.get(code, 2), t, title[:90]])
            have.add(vid)
    print('video mới:', len(new))
    for x in new:
        print('  +', x)
    if not new:
        return
    lib = new + lib
    today = datetime.date.today().isoformat()
    head = re.sub(r'/\*.*?\*/', '', head, flags=re.S).strip()
    txt = ('/* Thư viện video đã duyệt: %d video từ kênh thiếu nhi chính thức. Tự cập nhật %s. '
           '[id, kênh, tuổi tối thiểu (năm), mã chủ đề, tên] */\n' % (len(lib), today))
    txt += (head + '\n' if head else '') + 'window.LIB=' + json.dumps(lib, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(VJS, 'w', encoding='utf-8').write(txt)
    # đổi phiên bản bộ nhớ đệm để máy tải danh sách mới
    sw = os.path.join(ROOT, 'sw.js')
    h = hashlib.sha1()
    for f in ['index.html', 'videos.js', 'aud.js']:
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            h.update(open(p, 'rb').read())
    s = open(sw, encoding='utf-8').read()
    s = re.sub(r"const V='bl-[0-9a-f]+';", "const V='bl-%s';" % h.hexdigest()[:10], s, count=1)
    open(sw, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    main()
