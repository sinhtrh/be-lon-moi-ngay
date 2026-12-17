# Nội dung Tiếng Anh lớp 2, truyện kể, đồng dao. Sinh data JS và danh sách cần thu âm.
import json, re, sys, unicodedata

EN = [
 ('greet','Chào hỏi','👋',[('hello','👋','xin chào'),('goodbye','🙋','tạm biệt'),('thank you','🙏','cảm ơn'),('sorry','😔','xin lỗi'),('good morning','🌅','chào buổi sáng'),('good night','🌙','chúc ngủ ngon'),('yes','👍','vâng, có'),('no','✋','không')]),
 ('colour','Màu sắc','🎨',[('red','🟥','màu đỏ'),('blue','🟦','màu xanh dương'),('yellow','🟨','màu vàng'),('green','🟩','màu xanh lá'),('orange','🟧','màu cam'),('purple','🟪','màu tím'),('brown','🟫','màu nâu'),('black','⬛','màu đen'),('white','⬜','màu trắng'),('pink','🌸','màu hồng')]),
 ('number','Số đếm','🔢',[('one','1','một'),('two','2','hai'),('three','3','ba'),('four','4','bốn'),('five','5','năm'),('six','6','sáu'),('seven','7','bảy'),('eight','8','tám'),('nine','9','chín'),('ten','10','mười'),('eleven','11','mười một'),('twelve','12','mười hai'),('twenty','20','hai mươi')]),
 ('family','Gia đình','👪',[('father','👨','bố'),('mother','👩','mẹ'),('brother','👦','anh, em trai'),('sister','👧','chị, em gái'),('grandfather','👴','ông'),('grandmother','👵','bà'),('baby','👶','em bé'),('family','👪','gia đình')]),
 ('school','Đồ dùng học tập','🎒',[('book','📕','quyển sách'),('pen','🖊️','bút mực'),('pencil','✏️','bút chì'),('ruler','📏','thước kẻ'),('school bag','🎒','cặp sách'),('chair','🪑','cái ghế'),('crayon','🖍️','bút sáp'),('scissors','✂️','cái kéo'),('notebook','📓','quyển vở')]),
 ('toy','Đồ chơi','🧸',[('ball','⚽','quả bóng'),('doll','🪆','búp bê'),('kite','🪁','con diều'),('car','🚗','ô tô'),('robot','🤖','người máy'),('teddy bear','🧸','gấu bông'),('balloon','🎈','bóng bay'),('yo-yo','🪀','con quay yo-yo')]),
 ('pet','Con vật nuôi','🐶',[('cat','🐱','con mèo'),('dog','🐶','con chó'),('bird','🐦','con chim'),('fish','🐟','con cá'),('rabbit','🐰','con thỏ'),('duck','🦆','con vịt'),('cow','🐮','con bò'),('pig','🐷','con lợn'),('chicken','🐔','con gà'),('goat','🐐','con dê')]),
 ('zoo','Sở thú','🦁',[('monkey','🐒','con khỉ'),('elephant','🐘','con voi'),('tiger','🐯','con hổ'),('lion','🦁','con sư tử'),('bear','🐻','con gấu'),('giraffe','🦒','hươu cao cổ'),('zebra','🦓','ngựa vằn'),('snake','🐍','con rắn'),('crocodile','🐊','cá sấu')]),
 ('food','Đồ ăn, thức uống','🍎',[('apple','🍎','quả táo'),('banana','🍌','quả chuối'),('orange juice','🧃','nước cam'),('bread','🍞','bánh mì'),('rice','🍚','cơm'),('egg','🥚','quả trứng'),('milk','🥛','sữa'),('water','💧','nước'),('cake','🍰','bánh ngọt'),('ice cream','🍦','kem')]),
 ('body','Cơ thể','✋',[('eye','👁️','mắt'),('ear','👂','tai'),('nose','👃','mũi'),('mouth','👄','miệng'),('hand','✋','bàn tay'),('foot','🦶','bàn chân'),('leg','🦵','cái chân'),('hair','💇','tóc'),('teeth','🦷','răng')]),
 ('clothes','Quần áo','👕',[('hat','👒','cái mũ'),('shirt','👕','áo sơ mi'),('dress','👗','váy liền'),('shoes','👟','đôi giày'),('socks','🧦','đôi tất'),('jacket','🧥','áo khoác'),('trousers','👖','quần dài'),('gloves','🧤','găng tay')]),
 ('nature','Thời tiết, thiên nhiên','🌈',[('sun','☀️','mặt trời'),('rain','🌧️','mưa'),('cloud','☁️','đám mây'),('wind','🌬️','gió'),('snow','❄️','tuyết'),('rainbow','🌈','cầu vồng'),('tree','🌳','cái cây'),('flower','🌼','bông hoa'),('sea','🌊','biển')]),
 ('place','Nơi chốn, xe cộ','🚌',[('bus','🚌','xe buýt'),('train','🚂','tàu hoả'),('plane','✈️','máy bay'),('bike','🚲','xe đạp'),('boat','⛵','con thuyền'),('house','🏠','ngôi nhà'),('school','🏫','trường học'),('park','🏞️','công viên'),('shop','🏪','cửa hàng')]),
 ('action','Hoạt động','🏃',[('run','🏃','chạy'),('jump','🤸','nhảy'),('swim','🏊','bơi'),('sing','🎤','hát'),('dance','💃','nhảy múa'),('read','📖','đọc'),('draw','🎨','vẽ'),('sleep','😴','ngủ'),('eat','🍽️','ăn'),('play','🎮','chơi')]),
]

STORIES = [
 ('rua','Rùa và Thỏ','🐢',[
  'Ngày xưa, trong khu rừng nọ có một chú Thỏ chạy rất nhanh và một bác Rùa đi rất chậm.',
  'Thỏ hay chê Rùa: "Bác Rùa ơi, bác bò chậm quá, đến tối cũng chưa tới đâu!"',
  'Rùa mỉm cười: "Vậy chúng mình thi chạy xem ai về đích trước nhé."',
  'Cuộc thi bắt đầu. Thỏ phóng vụt đi, chẳng mấy chốc đã bỏ xa Rùa.',
  'Thấy Rùa còn ở tít phía sau, Thỏ nghĩ: "Mình cứ ngủ một giấc đã, kiểu gì cũng thắng."',
  'Còn Rùa thì cứ bò, bò mãi, không dừng lại lần nào.',
  'Khi Thỏ tỉnh dậy thì Rùa đã gần tới đích. Thỏ cuống cuồng chạy theo nhưng không kịp nữa.',
  'Rùa về đích trước. Từ đó Thỏ hiểu rằng: chăm chỉ, kiên trì thì sẽ thành công, còn chủ quan thì dễ thua cuộc.']),
 ('cuu','Cậu bé chăn cừu','🐑',[
  'Có một cậu bé ngày ngày lùa đàn cừu lên đồi ăn cỏ.',
  'Một hôm buồn chán, cậu hét to: "Sói đến! Sói đến! Cứu với!"',
  'Mọi người trong làng vội chạy lên đồi, nhưng chẳng thấy con sói nào. Cậu bé cười khúc khích.',
  'Vài hôm sau, cậu lại hét: "Sói đến!" Mọi người lại chạy lên, và lại bị cậu lừa.',
  'Rồi một ngày, sói đến thật. Cậu bé sợ hãi kêu cứu thật to.',
  'Nhưng lần này không ai chạy lên nữa, vì ai cũng nghĩ cậu lại nói dối.',
  'Đàn cừu chạy tán loạn. Cậu bé buồn lắm và hiểu ra: nói dối thì sẽ không ai tin mình nữa.']),
 ('kien','Kiến và Châu chấu','🐜',[
  'Mùa hè, đàn kiến chăm chỉ tha từng hạt thóc về tổ.',
  'Châu chấu thì nhảy nhót, ca hát cả ngày. Nó hỏi: "Sao các bạn không chơi với tôi?"',
  'Kiến đáp: "Chúng tôi phải để dành thức ăn cho mùa đông lạnh giá."',
  'Châu chấu cười: "Mùa đông còn lâu mà!" rồi lại tiếp tục hát.',
  'Mùa đông đến, tuyết rơi trắng xoá. Châu chấu đói và lạnh, chẳng còn gì để ăn.',
  'Nó gõ cửa nhà kiến. Kiến tốt bụng chia cho châu chấu một ít thóc.',
  'Châu chấu cảm ơn và hứa: "Mùa hè năm sau, tôi sẽ chăm chỉ như các bạn."']),
 ('heo','Ba chú heo con','🐷',[
  'Ba chú heo con lớn lên, mỗi chú tự đi xây một ngôi nhà.',
  'Heo út làm nhà bằng rơm cho nhanh. Heo thứ hai làm nhà bằng gỗ.',
  'Heo anh cả chịu khó xếp từng viên gạch, xây một ngôi nhà thật chắc chắn.',
  'Một hôm, sói đến thổi phù một cái, nhà rơm đổ sập. Heo út chạy sang nhà gỗ.',
  'Sói lại thổi thật mạnh, nhà gỗ cũng đổ. Hai chú heo chạy sang nhà gạch của anh cả.',
  'Sói thổi mãi, thổi mãi mà nhà gạch vẫn đứng vững. Sói mệt quá đành bỏ đi.',
  'Ba anh em ôm nhau vui mừng. Làm việc gì cũng cần cẩn thận và chịu khó.']),
 ('chuot','Sư tử và Chuột nhắt','🦁',[
  'Một con sư tử đang ngủ thì bị chú chuột nhắt chạy qua làm thức giấc.',
  'Sư tử tóm lấy chuột. Chuột run rẩy xin: "Xin ông tha cho tôi, mai sau tôi sẽ giúp ông."',
  'Sư tử bật cười: "Chuột bé tí thì giúp gì được ta?" Nhưng rồi vẫn thả chuột đi.',
  'Ít lâu sau, sư tử bị mắc vào lưới của người đi săn, vùng vẫy mãi không ra.',
  'Chuột nghe tiếng gầm liền chạy đến, dùng răng gặm đứt từng sợi dây lưới.',
  'Sư tử được cứu thoát. Từ đó sư tử hiểu: bạn nhỏ bé cũng có thể giúp được việc lớn.']),
 ('nho','Cáo và chùm nho','🦊',[
  'Một chú cáo đói bụng đi qua vườn nho. Trên giàn, những chùm nho chín mọng.',
  'Cáo nhảy lên thật cao để hái, nhưng không với tới.',
  'Cáo nhảy lần nữa, lần nữa, vẫn không được.',
  'Mỏi chân quá, cáo bỏ đi và lẩm bẩm: "Nho còn xanh lắm, chua lắm, mình chẳng thèm ăn!"',
  'Thật ra nho đã chín rồi. Không làm được thì đừng chê bai, hãy tìm cách khác nhé.']),
 ('khe','Cây khế','⭐',[
  'Ngày xưa có hai anh em. Khi cha mẹ mất, người anh tham lam lấy hết của cải, chỉ để cho em một cây khế.',
  'Người em chăm sóc cây khế chu đáo. Cây ra rất nhiều quả ngọt.',
  'Một hôm, có con chim lớn bay đến ăn khế. Người em buồn rầu nói: "Chim ơi, nhà tôi chỉ có cây khế này thôi."',
  'Chim đáp: "Ăn một quả, trả cục vàng. May túi ba gang, mang đi mà đựng."',
  'Người em may túi ba gang, được chim chở ra đảo xa lấy vàng. Từ đó người em sống đủ đầy và hay giúp đỡ mọi người.',
  'Người anh biết chuyện liền đổi gia tài lấy cây khế, rồi may túi thật to, lấy thật nhiều vàng.',
  'Vàng nặng quá, chim bay không nổi. Người anh vì tham lam mà rơi xuống biển.',
  'Câu chuyện dạy chúng ta: sống hiền lành, biết đủ thì sẽ gặp điều tốt.']),
 ('giong','Thánh Gióng','🐎',[
  'Ngày xưa, ở làng Phù Đổng có một cậu bé lên ba tuổi mà chưa biết nói, biết cười.',
  'Khi giặc Ân kéo đến xâm lược, nhà vua cho sứ giả đi khắp nơi tìm người tài giỏi.',
  'Nghe tiếng sứ giả, cậu bé bỗng cất tiếng nói: "Mẹ ơi, mời sứ giả vào đây cho con."',
  'Cậu xin vua rèn cho ngựa sắt, roi sắt và áo giáp sắt để đi đánh giặc.',
  'Từ hôm đó cậu lớn nhanh như thổi. Bà con cả làng góp gạo nuôi cậu.',
  'Khi giặc đến, cậu vươn vai thành người khổng lồ, mặc giáp sắt, cưỡi ngựa sắt xông ra trận.',
  'Roi sắt gãy, Gióng nhổ những bụi tre bên đường quật vào giặc. Giặc tan tác bỏ chạy.',
  'Thắng giặc, Gióng cưỡi ngựa bay về trời. Nhân dân lập đền thờ, gọi là Thánh Gióng.']),
 ('vusua','Sự tích cây vú sữa','🍈',[
  'Có một cậu bé ham chơi. Một lần bị mẹ mắng, cậu bỏ nhà đi thật xa.',
  'Ở nhà, mẹ ngày ngày đứng ở cổng chờ con về. Mẹ chờ mãi, chờ mãi.',
  'Một hôm, vừa đói vừa rét, cậu bé nhớ mẹ quá, liền tìm đường về nhà.',
  'Về đến nhà thì không thấy mẹ đâu. Cậu khản tiếng gọi: "Mẹ ơi, mẹ ở đâu?"',
  'Bỗng cây xanh trong vườn run rẩy, nở hoa rồi kết những quả tròn, căng mịn.',
  'Cậu bé hái một quả. Từ quả cây chảy ra dòng sữa trắng, ngọt thơm như sữa mẹ.',
  'Lá cây một mặt xanh, một mặt đỏ hoe như mắt mẹ khóc chờ con. Người ta gọi đó là cây vú sữa.',
  'Câu chuyện nhắc chúng ta: hãy luôn yêu thương và nghe lời bố mẹ.']),
 ('quan','Cô bé quàng khăn đỏ','🧣',[
  'Có một cô bé hay quàng chiếc khăn màu đỏ, nên mọi người gọi là cô bé quàng khăn đỏ.',
  'Một hôm, mẹ nhờ cô mang bánh sang biếu bà ở bên kia khu rừng, dặn đi thẳng đường lớn.',
  'Trên đường đi, cô gặp một con sói. Sói hỏi han ngọt ngào và rủ cô đi đường vòng hái hoa.',
  'Cô bé mải hái hoa, còn sói chạy tắt đến nhà bà trước, giả làm bà nằm trên giường.',
  'Đến nơi, cô thấy "bà" lạ quá: "Sao tai bà to thế? Sao răng bà dài thế?"',
  'Sói nhảy ra định bắt cô. Đúng lúc ấy, bác thợ săn đi ngang qua đã đuổi sói đi, cứu cả hai bà cháu.',
  'Cô bé nhớ mãi bài học: phải nghe lời mẹ, không nói chuyện và đi theo người lạ.']),
]

RHYMES = [
 ('chichi','Chi chi chành chành','✋',['Chi chi chành chành,','Cái đanh thổi lửa,','Con ngựa chết trương,','Ba vương ngũ đế,','Chấp chế đi tìm,','Ù à ù ập!']),
 ('taptam','Tập tầm vông','🤲',['Tập tầm vông,','Tay không tay có.','Tập tầm vó,','Tay có tay không.','Tay nào có, tay nào không?']),
 ('nuna','Nu na nu nống','🦶',['Nu na nu nống,','Cái bống nằm trong,','Con ong nằm ngoài,','Củ khoai chấm mật,','Phật ngồi phật khóc,','Con cóc nhảy ra,','Con gà ú ụ,','Nhà mụ thổi xôi,','Nhà tôi nấu chè,','Tay xòe chân rụt!']),
 ('dungdang','Dung dăng dung dẻ','👫',['Dung dăng dung dẻ,','Dắt trẻ đi chơi,','Đến ngõ nhà trời,','Lạy cậu lạy mợ,','Cho cháu về quê,','Cho dê đi học,','Cho cóc ở nhà,','Cho gà bới bếp,','Ngồi xẹp xuống đây!']),
 ('keocua','Kéo cưa lừa xẻ','🪚',['Kéo cưa lừa xẻ,','Ông thợ nào khỏe,','Về ăn cơm vua.','Ông thợ nào thua,','Về bú tí mẹ.']),
 ('voi','Con vỏi con voi','🐘',['Con vỏi con voi,','Cái vòi đi trước,','Hai chân trước đi trước,','Hai chân sau đi sau,','Còn cái đuôi đi sau rốt,','Tôi xin kể nốt,','Cái chuyện con voi.']),
 ('bacong','Bà còng đi chợ','👵',['Bà còng đi chợ trời mưa,','Cái tôm cái tép đi đưa bà còng.','Đưa bà đến quãng đường cong,','Đưa bà vào tận ngõ trong nhà bà.']),
 ('ganh','Gánh gánh gồng gồng','🧺',['Gánh gánh gồng gồng,','Gánh sông gánh núi,','Gánh củi về làng.']),
 ('rongran','Rồng rắn lên mây','🐉',['Rồng rắn lên mây,','Có cây lúc lắc,','Hỏi thăm thầy thuốc,','Có nhà hay không?']),
 ('ongtrang','Ông giẳng ông giăng','🌕',['Ông giẳng ông giăng,','Xuống chơi với tôi,','Có bầu có bạn,','Có ván cơm xôi,','Có nồi cơm nếp.']),
 ('conco','Con cò mà đi ăn đêm','🦩',['Con cò mà đi ăn đêm,','Đậu phải cành mềm lộn cổ xuống ao.','Ông ơi ông vớt tôi nao,','Tôi có lòng nào ông hãy xáo măng.']),
 ('thangba','Bao giờ cho đến tháng ba','🐸',['Bao giờ cho đến tháng ba,','Ếch cắn cổ rắn tha ra ngoài đồng.','Hùm nằm cho lợn liếm lông,','Một chục quả hồng nuốt lão tám mươi.']),
]

def slug(t):
    t = unicodedata.normalize('NFKD', t.lower())
    t = ''.join(c for c in t if not unicodedata.combining(c)).replace('đ', 'd')
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')

jobs = []  # (path, lang, text)
en = []
for k, n, e, words in EN:
    en.append({'k': k, 'n': n, 'e': e, 'w': [[w, p, v] for w, p, v in words]})
    for w, p, v in words:
        jobs.append(('en/' + slug(w) + '.mp3', 'en', w))
st = []
for k, n, e, paras in STORIES:
    st.append({'k': k, 'n': n, 'e': e, 'p': paras})
    jobs.append((f'tr/{k}-t.mp3', 'vi', n))
    for i, p in enumerate(paras):
        jobs.append((f'tr/{k}-{i}.mp3', 'vi', p))
rh = []
for k, n, e, lines in RHYMES:
    rh.append({'k': k, 'n': n, 'e': e, 'p': lines})
    jobs.append((f'tr/{k}-t.mp3', 'vi', n))
    for i, p in enumerate(lines):
        jobs.append((f'tr/{k}-{i}.mp3', 'vi', p))
js = ('const ENT=' + json.dumps(en, ensure_ascii=False, separators=(',', ':')) + ';\n'
      'const STORIES=' + json.dumps(st, ensure_ascii=False, separators=(',', ':')) + ';\n'
      'const RHYMES=' + json.dumps(rh, ensure_ascii=False, separators=(',', ':')) + ';\n'
      'const enSlug=w=>w.toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");\n')
open(sys.argv[1], 'w', encoding='utf-8').write(js)
json.dump(jobs, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
print('words', sum(len(t['w']) for t in en), 'stories', len(st), 'rhymes', len(rh), 'jobs', len(jobs))
