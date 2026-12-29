/* Xứ Sở Toán Vui – Ôn thi CUỐI HỌC KÌ II: TIẾNG VIỆT 2 (KNTT)
   Bài đọc do người soạn tự viết theo các chủ điểm tập 2: thiên nhiên, bài học cuộc sống, quê hương, Trái Đất.
   Nội dung kì II: câu hỏi Khi nào? Ở đâu? Vì sao? Để làm gì?; so sánh; từ cùng nghĩa; câu kể, câu hỏi, câu cảm, câu khiến;
   dấu phẩy, dấu hai chấm, dấu ngoặc kép; sắp xếp từ thành câu; chính tả r/d/gi, s/x, iu/ưu, dấu hỏi/ngã. */
(function () {
  'use strict';
  const TV = window.TV;
  const { pick, shuffle } = TV;
  const { mcq, ds, open, tap, doan } = TV.TVH;
  const G = TV.GUIDES;
  const guide = (id, o) => { G[id] = Object.assign({ id, mon: 'tv' }, o); };

  /* ---------- Sổ tay kì II ---------- */
  guide('tv2_cauhoi', { ten: 'Câu hỏi Khi nào? Ở đâu? Vì sao? Để làm gì?', nhan: '"Bộ phận in đậm trả lời cho câu hỏi nào?" hoặc "Tìm bộ phận trả lời câu hỏi …".',
    buoc: ['Đọc bộ phận in đậm, thử ghép từng câu hỏi xem câu nào hợp.', '<b>Khi nào?</b> → chỉ thời gian: buổi sáng, mùa hè, lúc sáu giờ, hôm qua.', '<b>Ở đâu?</b> → chỉ nơi chốn: trong vườn, dưới hồ, ở sân trường.', '<b>Vì sao?</b> → lí do, thường có chữ <b>vì</b>, <b>do</b>, <b>nhờ</b>. <b>Để làm gì?</b> → mục đích, thường có chữ <b>để</b>.'],
    bay: ['Thấy chữ "sáng" trong "sân trường sáng sủa" lại chọn Khi nào.', 'Nhầm "vì" (lí do) với "để" (mục đích).'], vd: '<b>Mùa hè</b>, hoa phượng nở → Khi nào? · Cá bơi <b>dưới hồ</b> → Ở đâu? · Cây héo <b>vì nắng to</b> → Vì sao? · Bố trồng cây <b>để lấy bóng mát</b> → Để làm gì?' });
  guide('tv2_kieucau', { ten: 'Câu kể, câu hỏi, câu cảm, câu khiến', nhan: 'Hỏi câu đã cho thuộc kiểu câu nào.',
    buoc: ['<b>Câu kể</b>: kể, tả, giới thiệu; cuối câu dấu chấm.', '<b>Câu hỏi</b>: dùng để hỏi (ai, gì, đâu, vì sao, không, chưa…); cuối câu dấu chấm hỏi.', '<b>Câu cảm</b>: bộc lộ cảm xúc (ôi, chà, quá, thật, lắm); cuối câu dấu chấm than.', '<b>Câu khiến</b>: đề nghị, yêu cầu, nhờ (hãy, đừng, chớ, nhé, giúp, mời); cuối câu dấu chấm than hoặc dấu chấm.'],
    bay: ['Câu cảm và câu khiến đều có thể có dấu chấm than: xem câu đó <b>bộc lộ cảm xúc</b> hay <b>nhờ, bảo ai làm gì</b>.'], vd: 'Ôi, cầu vồng đẹp quá! → câu cảm · Con đóng cửa giúp mẹ nhé! → câu khiến.' });
  guide('tv2_sosanh', { ten: 'Câu có hình ảnh so sánh', nhan: '"… được so sánh với gì?", "Tìm hình ảnh so sánh".',
    buoc: ['Tìm từ so sánh: <b>như</b>, <b>là</b>, <b>tựa</b>, <b>giống như</b>.', 'Sự vật đứng <b>trước</b> từ so sánh là sự vật được so sánh.', 'Sự vật đứng <b>sau</b> từ so sánh là cái được đem ra so sánh với nó.'],
    bay: ['Chọn từ chỉ đặc điểm (đỏ rực, to) thay vì sự vật đứng sau "như".'], vd: 'Hoa phượng đỏ rực <b>như</b> lửa: hoa phượng được so sánh với <b>lửa</b>.' });
  guide('tv2_dongnghia', { ten: 'Từ có nghĩa giống nhau', nhan: '"Từ nào cùng nghĩa với …?"',
    buoc: ['Nghĩ xem từ đề cho nghĩa là gì, đặt nó vào một câu.', 'Thay từng đáp án vào câu đó: câu vẫn giữ nguyên nghĩa → đó là từ cùng nghĩa.', 'Loại từ trái nghĩa (chăm chỉ ↔ lười biếng).'],
    bay: ['Chọn từ trái nghĩa vì "liên quan".'], vd: 'Bạn Lan rất <b>chăm chỉ</b> = Bạn Lan rất <b>siêng năng</b>.' });
  guide('tv2_daucau2', { ten: 'Dấu phẩy, dấu hai chấm, dấu ngoặc kép', nhan: 'Chọn dấu điền vào chỗ trống, hoặc hỏi công dụng của dấu.',
    buoc: ['<b>Dấu phẩy ,</b> ngăn cách các từ cùng loại đứng liền nhau: gà<b>,</b> vịt<b>,</b> ngan (không đặt dấu phẩy trước "và").', '<b>Dấu hai chấm :</b> đặt trước lời nói của nhân vật (sau "nói", "bảo", "hỏi", "dặn") hoặc trước phần liệt kê.', '<b>Dấu ngoặc kép " "</b> đánh dấu lời nói hoặc ý nghĩ được dẫn nguyên văn.'],
    bay: ['Đặt dấu phẩy trước chữ "và".', 'Quên dấu hai chấm trước lời nói.'], vd: 'Mẹ dặn<b>:</b> "Con nhớ mang áo mưa nhé!"' });
  guide('tv2_sapxep', { ten: 'Sắp xếp từ ngữ thành câu', nhan: 'Cho các cụm từ lộn xộn, xếp thành câu đúng.',
    buoc: ['Tìm cụm chỉ <b>ai / cái gì</b> (thường đứng đầu câu).', 'Tìm cụm chỉ <b>làm gì / thế nào</b> đặt ngay sau.', 'Phần còn lại đặt cuối. Đọc to cả câu xem có xuôi, có nghĩa không. Viết hoa chữ đầu, thêm dấu chấm.'],
    bay: ['Đảo người làm và vật bị làm (Rau tưới bà).'], vd: 'chạy vội / Đàn gà / vào chuồng → <b>Đàn gà chạy vội vào chuồng.</b>' });
  guide('tv2_chinhta', { ten: 'Chính tả: r/d/gi, s/x, iu/ưu, dấu hỏi/ngã', nhan: 'Chọn từ viết đúng chính tả.',
    buoc: ['Đọc to từng từ, nghĩ đến <b>nghĩa</b>: "dậy sớm" (thức dậy) khác "rậy".', 'Nhớ các từ quen: gió, gia đình, giọt mưa, rừng, rộng rãi, dậy; xanh, xinh, sương, sáng; con cừu, cái rìu, nghỉ hưu.', 'Dấu hỏi/ngã: nghỉ (nghỉ ngơi) – nghĩ (suy nghĩ); vẫy tay – vẩy nước.'],
    bay: ['Viết theo cách nói ở địa phương (d/gi/r, s/x lẫn lộn).'], vd: '<b>gió</b> thổi · <b>rừng</b> cây · <b>sương</b> sớm · con <b>cừu</b> · suy <b>nghĩ</b>.' });

  /* ---------- ngân hàng phiếu luyện ---------- */
  const CH = [
    ['<b>Mùa hè</b>, hoa phượng nở đỏ rực.', 'Khi nào?'], ['Em thức dậy <b>lúc sáu giờ</b>.', 'Khi nào?'], ['<b>Sáng thứ Hai</b>, trường em chào cờ.', 'Khi nào?'], ['<b>Tối qua</b>, bà kể chuyện cho em nghe.', 'Khi nào?'],
    ['Đàn cá bơi lội <b>dưới hồ</b>.', 'Ở đâu?'], ['<b>Trong vườn</b>, hoa hồng nở rộ.', 'Ở đâu?'], ['Chim sẻ làm tổ <b>trên mái nhà</b>.', 'Ở đâu?'], ['Các bạn chơi đá cầu <b>ở sân trường</b>.', 'Ở đâu?'],
    ['Cây héo rũ <b>vì trời nắng to</b>.', 'Vì sao?'], ['Nam được cô khen <b>vì chăm học</b>.', 'Vì sao?'], ['<b>Vì trời mưa</b>, buổi cắm trại phải hoãn lại.', 'Vì sao?'], ['Lúa tốt <b>nhờ bác nông dân chăm bón</b>.', 'Vì sao?'],
    ['Bố trồng cây <b>để lấy bóng mát</b>.', 'Để làm gì?'], ['Em tắt điện khi ra khỏi phòng <b>để tiết kiệm điện</b>.', 'Để làm gì?'], ['Lan dậy sớm <b>để tập thể dục</b>.', 'Để làm gì?'], ['Mẹ mua len <b>để đan áo cho em</b>.', 'Để làm gì?'],
  ];
  const CH_WHY = { 'Khi nào?': 'chỉ thời gian', 'Ở đâu?': 'chỉ nơi chốn', 'Vì sao?': 'chỉ lí do (có chữ vì / nhờ)', 'Để làm gì?': 'chỉ mục đích (có chữ để)' };
  const chItem = (s, a) => ({ text: `Bộ phận in đậm trong câu "${s}" trả lời cho câu hỏi nào?`, guide: 'tv2_cauhoi', fields: [{ kind: 'mcq', choices: ['Khi nào?', 'Ở đâu?', 'Vì sao?', 'Để làm gì?'], answer: a }], explain: `<p>Bộ phận in đậm ${CH_WHY[a]} → trả lời câu hỏi <b>${a}</b></p>` });
  const KC4 = {
    'Câu kể': ['Hôm nay trời nắng đẹp.', 'Bà em trồng nhiều rau.', 'Đàn cò bay qua cánh đồng.', 'Ông ngoại ngồi dưới gốc đa.'],
    'Câu hỏi': ['Bạn đã làm bài tập chưa?', 'Vì sao bầu trời có màu xanh?', 'Ai đang hát ngoài sân vậy?', 'Ông ơi, ngày xưa ông chèo đò ở đâu?'],
    'Câu cảm': ['Ôi, cánh đồng lúa đẹp quá!', 'Chà, quả dưa hấu to thật!', 'Bông hoa này thơm quá!', 'Mẹ ơi, cầu vồng đẹp quá!'],
    'Câu khiến': ['Các em hãy giữ trật tự!', 'Con đóng cửa sổ giúp mẹ nhé!', 'Đừng bẻ cành cây!', 'Mời bạn vào nhà chơi!'],
  };
  const KC4_WHY = { 'Câu kể': 'câu kể, tả một sự việc', 'Câu hỏi': 'câu dùng để hỏi', 'Câu cảm': 'câu bộc lộ cảm xúc (ôi, chà, quá, thật)', 'Câu khiến': 'câu đề nghị, yêu cầu, nhờ người khác làm (hãy, đừng, nhé, giúp, mời)' };
  const kcItem = (s, k) => ({ text: `Câu "${s}" là kiểu câu nào?`, guide: 'tv2_kieucau', fields: [{ kind: 'mcq', choices: Object.keys(KC4), answer: k }], explain: `<p>Đây là ${KC4_WHY[k]} → <b>${k}</b>.</p>` });
  const SS = [['Hoa phượng đỏ rực như lửa.', 'Hoa phượng', 'lửa', ['đỏ rực', 'mặt trời', 'lá cây']], ['Mặt hồ phẳng lặng như tấm gương.', 'Mặt hồ', 'tấm gương', ['phẳng lặng', 'bầu trời', 'con thuyền']],
    ['Những đám mây trắng như bông.', 'Những đám mây', 'bông', ['trắng', 'tuyết', 'cánh cò']], ['Lá bàng to như chiếc quạt.', 'Lá bàng', 'chiếc quạt', ['to', 'cái ô', 'cây bàng']],
    ['Mắt bé tròn như hạt nhãn.', 'Mắt bé', 'hạt nhãn', ['tròn', 'viên bi', 'quả cam']], ['Cánh diều cong như con thuyền nhỏ.', 'Cánh diều', 'con thuyền nhỏ', ['cong', 'con chim', 'mặt trăng']]];
  const ssItem = (x) => ({ text: `Trong câu "${x[0]}", ${x[1].toLowerCase()} được so sánh với gì?`, guide: 'tv2_sosanh', fields: [{ kind: 'mcq', choices: shuffle([x[2], ...x[3]]), answer: x[2] }], explain: `<p>Từ so sánh là "như". Đứng sau "như" là <b>${x[2]}</b>: ${x[1].toLowerCase()} được so sánh với ${x[2]}. ("${x[3][0]}" là từ chỉ đặc điểm, không phải sự vật.)</p>` });
  const DN = [['chăm chỉ', 'siêng năng', ['lười biếng', 'vui vẻ', 'cao lớn'], 'Bạn Lan rất X.'], ['xinh đẹp', 'xinh xắn', ['xấu xí', 'nhanh nhẹn', 'thông minh'], 'Em bé rất X.'], ['vui vẻ', 'vui tươi', ['buồn bã', 'cao lớn', 'chăm chỉ'], 'Cả lớp X đón cô giáo.'],
    ['nhỏ bé', 'nhỏ xíu', ['to lớn', 'cao vút', 'đông đúc'], 'Chú kiến X đang tha mồi.'], ['dũng cảm', 'gan dạ', ['nhút nhát', 'chăm chỉ', 'hiền lành'], 'Chú bộ đội rất X.'], ['hiền lành', 'hiền hậu', ['dữ dằn', 'siêng năng', 'nhanh nhẹn'], 'Bà em rất X.'], ['kiên nhẫn', 'nhẫn nại', ['sốt ruột', 'vội vàng', 'lười biếng'], 'Na X chăm cây mỗi ngày.']];
  const dnItem = (x) => ({ text: `Từ nào cùng nghĩa với từ "${x[0]}"?`, guide: 'tv2_dongnghia', fields: [{ kind: 'mcq', choices: shuffle([x[1], ...x[2]]), answer: x[1] }], explain: `<p>Thay vào câu: "${x[3].replace('X', x[0])}" = "${x[3].replace('X', x[1])}" – nghĩa không đổi → <b>${x[1]}</b>. "${x[2][0]}" có nghĩa trái ngược.</p>` });
  const SX = [['Mây đen', 'kéo đến', 'che kín', 'bầu trời'], ['Gió nồm', 'thổi', 'mát rượi'], ['Đàn chim', 'bay về', 'phương nam'], ['Mặt trời', 'sưởi ấm', 'muôn loài'], ['Bác nông dân', 'gặt', 'lúa'], ['Cây đậu', 'leo lên', 'chiếc que'], ['Chú chim chích bông', 'nhảy nhót', 'tìm sâu']];
  const lc = (w) => w.charAt(0).toLowerCase() + w.slice(1);
  const sxItem = (x0) => { const x = x0.map(lc); let it; do { it = shuffle(x); } while (it.join() === x.join()); return { text: 'Sắp xếp các cụm từ thành câu đúng (chạm lần lượt từ cụm đứng đầu câu):', guide: 'tv2_sapxep', fields: [{ kind: 'order', items: it, answer: x.join(', ') }], explain: `<p>Ai/cái gì: <b>${x[0]}</b> → làm gì, thế nào: <b>${x.slice(1).join(' ')}</b>.</p><p>Câu đúng (viết hoa chữ đầu, thêm dấu chấm): <b>${TV.cap(x.join(' '))}.</b></p>` }; };
  const CT2 = [['gió thổi', 'dó thổi'], ['rừng cây', 'dừng cây'], ['gia đình', 'da đình'], ['dậy sớm', 'rậy sớm'], ['rộng rãi', 'dộng dãi'], ['giọt mưa', 'dọt mưa'],
    ['xanh biếc', 'sanh biếc'], ['sương sớm', 'xương sớm'], ['xinh xắn', 'sinh sắn'], ['sáng sủa', 'xáng xủa'],
    ['con cừu', 'con cìu'], ['cái rìu', 'cái rừu'], ['nghỉ hưu', 'nghỉ hiu'], ['nhỏ xíu', 'nhỏ xứu'], ['mưu trí', 'miu trí'],
    ['suy nghĩ', 'suy nghỉ'], ['nghỉ ngơi', 'nghĩ ngơi'], ['vẫy tay chào', 'vẩy tay chào'], ['sạch sẽ', 'sạch sẻ'], ['vững chãi', 'vững chải']];
  const ctF = (x, i) => ({ kind: 'choice', label: `${'abcdefgh'[i]})`, choices: shuffle(x.slice()), answer: x[0] });
  const ctItem = (list) => ({ text: 'Chọn từ viết đúng chính tả:', guide: 'tv2_chinhta', fields: list.map(ctF), explain: `<p>Viết đúng: ${list.map((x) => `<b>${x[0]}</b>`).join(', ')}.</p>` });
  const DC2 = [['Mẹ dặn … "Con nhớ mang áo mưa nhé!"', ':'], ['Vườn nhà bà có cam … bưởi và ổi.', ','], ['Cô giáo hỏi … "Ai đã trực nhật hôm nay?"', ':'], ['Em thích màu xanh … màu vàng và màu đỏ.', ','], ['Bố bảo … "Con tưới cây giúp bố nhé!"', ':'], ['Sân trường có cây bàng … cây phượng và cây xà cừ.', ',']];
  const dcItem = (rows) => ({ text: 'Chọn dấu câu thích hợp điền vào chỗ trống:', guide: 'tv2_daucau2', fields: rows.map((r, i) => ({ kind: 'choice', label: `${i + 1}) ${r[0]}`, choices: [',', ':', '.', '?'], answer: r[1] })), explain: rows.map((r) => `<p>${r[0].replace('…', `<b>${r[1]}</b>`)} – ${r[1] === ':' ? 'dấu hai chấm đặt trước lời nói của nhân vật' : 'dấu phẩy ngăn cách các sự vật đứng liền nhau'}.</p>`).join('') });

  Object.assign(TV.tvMakers, {
    tv2_cauhoi: () => chItem(...pick(CH)), tv2_kieucau: () => { const k = pick(Object.keys(KC4)); return kcItem(pick(KC4[k]), k); },
    tv2_sosanh: () => ssItem(pick(SS)), tv2_dongnghia: () => dnItem(pick(DN)), tv2_sapxep: () => sxItem(pick(SX)),
    tv2_chinhta: () => ctItem(shuffle(CT2).slice(0, 4)), tv2_daucau2: () => dcItem(shuffle(DC2).slice(0, 2)),
  });
  TV.TV2_BANK = { CH, KC4, SS, DN, SX, CT2, DC2 };

  /* ---------- 4 đề ---------- */
  const it = (no, pts, o) => { o.no = no; o.pts = pts; o.fields.forEach((f) => { f.pts = pts / o.fields.length; }); return o; };
  const ctFix = (no, pts, idx) => it(no, pts, ctItem(idx.map((i) => CT2[i])));
  const exam2 = (o) => ({ mon: 'tv', hk: 2, ten: `Đề ôn tập cuối học kì II – Tiếng Việt lớp 2 · Đề số ${o.so}`, bai: o.bai, nghe: o.nghe, parts: [
    { ten: 'A. ĐỌC HIỂU VÀ KIẾN THỨC TIẾNG VIỆT (6 điểm)', hd: 'Đọc thầm bài đọc rồi làm bài.', items: o.doc },
    { ten: 'B. VIẾT (4 điểm)', hd: 'Phần nghe – viết bố mẹ đọc cho con viết ra giấy (xem cuối đề). Phần dưới đây con làm trên máy hoặc ra giấy.', items: o.viet },
  ] });

  TV.DE_TV2 = [
    exam2({ so: 1, bai: { ten: 'Cơn mưa đầu hạ', doan: [
      'Buổi trưa, trời oi ả. Cây cối đứng im, không một chiếc lá nào lay động. Bỗng một cơn gió mát thổi tới. Mây đen kéo đến, che kín bầu trời.',
      'Rồi mưa đổ xuống. Những hạt mưa to như hạt ngô, rơi lộp độp trên mái tôn. Đàn gà chạy vội vào chuồng. Chú chó Vàng nằm dưới hiên, đôi mắt lim dim.',
      'Mưa tạnh. Bầu trời trong xanh, mặt trời lại ló ra. Hàng cây trước ngõ được tắm mát, lá xanh mướt. Mấy chú chim sẻ ríu rít trên cành như reo vui. Bé Hoa chạy ra sân, ngắm chiếc cầu vồng bảy sắc vắt ngang trời.',
      '– Mẹ ơi, cầu vồng đẹp quá!', 'Mẹ cười:', '– Phải có mưa thì mới có cầu vồng con ạ.'] },
      nghe: 'Mưa tạnh. Bầu trời trong xanh, mặt trời lại ló ra. Hàng cây trước ngõ được tắm mát, lá xanh mướt.',
      doc: [
        mcq('Câu 1', 0.5, 'Trước khi mưa, trời thế nào?', ['Oi ả, cây cối đứng im', 'Lạnh, có sương mù', 'Lạnh buốt', 'Có cầu vồng'], 'Oi ả, cây cối đứng im', '<p>"Buổi trưa, trời <b>oi ả</b>. Cây cối <b>đứng im</b>…"</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Mây đen kéo đến, che kín bầu trời.', 'Đ'], ['b) Đàn vịt chạy vội vào chuồng.', 'S'], ['c) Chú chó Vàng nằm dưới hiên.', 'Đ'], ['d) Sau mưa, lá cây xanh mướt.', 'Đ']], '<p>b) sai: bài viết <b>đàn gà</b> chạy vội vào chuồng.</p>'),
        mcq('Câu 3', 0.5, 'Sau cơn mưa, bé Hoa ngắm gì trên bầu trời?', ['Cầu vồng bảy sắc', 'Đàn chim bay', 'Đám mây đen', 'Ông trăng'], 'Cầu vồng bảy sắc', '<p>"Bé Hoa chạy ra sân, ngắm chiếc <b>cầu vồng bảy sắc</b> vắt ngang trời."</p>'),
        open('Câu 4', 1, 'Em thích cảnh trời trước cơn mưa hay sau cơn mưa? Vì sao? Viết 1–2 câu.', 'Em thích cảnh sau cơn mưa vì bầu trời trong xanh, cây cối xanh mướt và có cầu vồng rất đẹp.', ['Nói rõ em thích cảnh nào', 'Nêu được lí do, dùng từ "vì"', 'Viết hoa đầu câu, có dấu chấm']),
        it('Câu 5', 0.5, chItem('<b>Buổi trưa</b>, trời oi ả.', 'Khi nào?')),
        it('Câu 6', 0.5, ssItem(['Những hạt mưa to như hạt ngô.', 'Những hạt mưa', 'hạt ngô', ['to', 'mái tôn', 'viên bi']])),
        it('Câu 7', 0.5, kcItem('Mẹ ơi, cầu vồng đẹp quá!', 'Câu cảm')),
        it('Câu 8', 0.5, sxItem(['Mây đen', 'kéo đến', 'che kín', 'bầu trời'])),
        it('Câu 9', 0.5, dcItem([['Mẹ cười … "Phải có mưa thì mới có cầu vồng con ạ."', ':'], ['Hàng cây … mái nhà và sân gạch đều được mưa rửa sạch.', ',']])),
        tap('Câu 10', 0.5, 'Chạm vào các từ chỉ <b>hiện tượng tự nhiên</b>:', ['mưa', 'gió', 'cầu vồng', 'mái tôn', 'chuồng gà', 'hiên nhà'], [0, 1, 2], '<p>Hiện tượng tự nhiên (do trời đất tạo ra): <b>mưa, gió, cầu vồng</b>. Mái tôn, chuồng gà, hiên nhà do con người làm ra.</p>', 'tv_tim_y'),
      ],
      viet: [ctFix('Bài 1', 1, [0, 6, 10, 15]),
        doan('Bài 2', 3, 'Viết 4–5 câu tả một cơn mưa (hoặc một buổi sáng đẹp trời) mà em đã thấy.', ['Đó là cơn mưa (buổi sáng) lúc nào, ở đâu?', 'Bầu trời, gió, cây cối lúc đó thế nào?', 'Con vật, mọi người làm gì?', 'Em cảm thấy thế nào?'], 'Chiều hôm qua, trời đổ một cơn mưa rào. Trước khi mưa, mây đen kéo kín bầu trời, gió thổi mạnh làm cây nghiêng ngả. Mưa rơi lộp độp trên mái nhà, đàn gà vội chạy vào chuồng. Mưa tạnh, cây cối trong vườn xanh mướt, không khí mát rượi. Em rất thích ngắm cảnh sau cơn mưa.')],
    }),
    exam2({ so: 2, bai: { ten: 'Chiếc bình tưới của Na', doan: [
      'Đầu năm học, cô giáo phát cho mỗi bạn một hạt đậu và một chậu đất nhỏ. Cô dặn:', '– Các con gieo hạt, chăm cây rồi kể cho cả lớp nghe nhé!',
      'Na gieo hạt đậu vào chậu, đặt ở bậu cửa sổ có nắng. Sáng nào Na cũng dùng chiếc bình tưới nhỏ màu vàng để tưới cây. Mấy hôm đầu, chậu đất vẫn im lìm. Na sốt ruột, định bới đất lên xem. Bà nhẹ nhàng bảo:',
      '– Cây cần thời gian cháu ạ. Cứ chăm đều, rồi cây sẽ lớn.',
      'Na nghe lời bà. Một buổi sáng, Na reo lên: hai chiếc lá non xanh mởn đã nhú khỏi mặt đất. Cây đậu lớn dần, leo lên chiếc que Na cắm sẵn.',
      'Cuối tháng, Na mang chậu cây đến lớp. Cô giáo khen Na kiên nhẫn. Na hiểu rằng: muốn có kết quả tốt, phải chăm chỉ từng ngày.'] },
      nghe: 'Na nghe lời bà. Một buổi sáng, Na reo lên: hai chiếc lá non xanh mởn đã nhú khỏi mặt đất.',
      doc: [
        mcq('Câu 1', 0.5, 'Đầu năm học, cô giáo phát cho mỗi bạn những gì?', ['Một hạt đậu và một chậu đất nhỏ', 'Một chậu hoa', 'Một chiếc bình tưới', 'Một quyển sách'], 'Một hạt đậu và một chậu đất nhỏ', '<p>"cô giáo phát cho mỗi bạn <b>một hạt đậu và một chậu đất nhỏ</b>".</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Na đặt chậu ở bậu cửa sổ có nắng.', 'Đ'], ['b) Na tưới cây bằng chiếc bình màu xanh.', 'S'], ['c) Mấy hôm đầu, hạt đậu đã nảy mầm ngay.', 'S'], ['d) Cây đậu leo lên chiếc que Na cắm sẵn.', 'Đ']], '<p>b) sai: bình tưới <b>màu vàng</b>. c) sai: mấy hôm đầu chậu đất <b>vẫn im lìm</b>.</p>'),
        mcq('Câu 3', 0.5, 'Khi Na sốt ruột, bà khuyên Na điều gì?', ['Bới đất lên xem', 'Cây cần thời gian, cứ chăm đều', 'Gieo một hạt khác', 'Đem chậu ra vườn'], 'Cây cần thời gian, cứ chăm đều', '<p>Bà bảo: "Cây cần thời gian cháu ạ. Cứ chăm đều, rồi cây sẽ lớn."</p>'),
        open('Câu 4', 1, 'Câu chuyện khuyên em điều gì? Viết 1–2 câu.', 'Câu chuyện khuyên em phải kiên nhẫn, chăm chỉ từng ngày thì mới có kết quả tốt.', ['Nêu được ý kiên nhẫn / chăm chỉ', 'Câu đủ ý', 'Viết hoa đầu câu, có dấu chấm']),
        it('Câu 5', 0.5, chItem('Na đặt chậu cây <b>ở bậu cửa sổ có nắng</b>.', 'Ở đâu?')),
        it('Câu 6', 0.5, dnItem(DN[6])),
        it('Câu 7', 0.5, kcItem('Các con gieo hạt, chăm cây rồi kể cho cả lớp nghe nhé!', 'Câu khiến')),
        it('Câu 8', 0.5, sxItem(['Cây đậu', 'leo lên', 'chiếc que'])),
        it('Câu 9', 0.5, dcItem([['Bà nhẹ nhàng bảo … "Cây cần thời gian cháu ạ."', ':'], ['Na có chậu đất … hạt đậu và bình tưới.', ',']])),
        tap('Câu 10', 0.5, 'Chạm vào các từ ngữ chỉ <b>hoạt động</b>:', ['gieo hạt', 'tưới cây', 'kiên nhẫn', 'xanh mởn', 'cắm que', 'im lìm'], [0, 1, 4], '<p>Hoạt động (làm gì?): <b>gieo hạt, tưới cây, cắm que</b>. Kiên nhẫn, xanh mởn, im lìm là từ chỉ đặc điểm.</p>'),
      ],
      viet: [ctFix('Bài 1', 1, [3, 7, 11, 16]),
        doan('Bài 2', 3, 'Viết 4–5 câu nêu lí do em thích một nhân vật trong câu chuyện em đã đọc (có thể là bạn Na).', ['Em thích nhân vật nào, trong câu chuyện nào?', 'Nhân vật đó đã làm gì?', 'Vì sao em thích nhân vật đó?', 'Em học được gì từ nhân vật?'], 'Em thích bạn Na trong câu chuyện "Chiếc bình tưới của Na". Sáng nào Na cũng chăm chỉ tưới cây. Khi cây chưa mọc, Na sốt ruột nhưng vẫn nghe lời bà, kiên nhẫn chăm sóc. Em thích Na vì bạn biết lắng nghe và không bỏ cuộc. Em sẽ học tập bạn Na, chăm chỉ học bài mỗi ngày.')],
    }),
    exam2({ so: 3, bai: { ten: 'Bến sông quê ngoại', doan: [
      'Hè nào em cũng về quê ngoại. Quê ngoại em có một dòng sông nhỏ chảy qua làng. Nước sông trong xanh, soi rõ bóng hàng tre hai bên bờ.',
      'Sáng sớm, mặt sông phủ một lớp sương mỏng như tấm khăn voan. Khi mặt trời lên, sương tan dần, mặt nước lấp lánh. Những chiếc thuyền nan chở rau, chở cá xuôi về chợ.',
      'Chiều chiều, lũ trẻ trong xóm ra bến sông thả diều. Gió nồm thổi mát rượi. Những cánh diều bay cao, chao nghiêng trên nền trời xanh. Ông ngoại ngồi dưới gốc đa đầu bến, kể cho em nghe chuyện ngày xưa ông chèo đò đưa khách qua sông.',
      'Em yêu dòng sông quê ngoại. Mỗi lần xa quê, em lại nhớ tiếng gió, nhớ bóng tre và nhớ cánh diều trên bến sông.'] },
      nghe: 'Chiều chiều, lũ trẻ trong xóm ra bến sông thả diều. Gió nồm thổi mát rượi. Những cánh diều bay cao, chao nghiêng trên nền trời xanh.',
      doc: [
        mcq('Câu 1', 0.5, 'Nước sông quê ngoại thế nào?', ['Trong xanh, soi rõ bóng tre', 'Đục ngầu', 'Chảy xiết', 'Mặn chát'], 'Trong xanh, soi rõ bóng tre', '<p>"Nước sông <b>trong xanh, soi rõ bóng hàng tre</b> hai bên bờ."</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Sáng sớm, mặt sông phủ một lớp sương mỏng.', 'Đ'], ['b) Thuyền nan chở gạo lên núi.', 'S'], ['c) Chiều chiều, lũ trẻ ra bến sông thả diều.', 'Đ'], ['d) Ngày xưa ông ngoại làm thợ mộc.', 'S']], '<p>b) sai: thuyền chở <b>rau, cá</b> xuôi về chợ. d) sai: ngày xưa ông <b>chèo đò</b>.</p>'),
        mcq('Câu 3', 0.5, 'Ông ngoại thường ngồi ở đâu kể chuyện cho bạn nhỏ?', ['Dưới gốc đa đầu bến', 'Trên chiếc thuyền nan', 'Trong bếp', 'Ở chợ'], 'Dưới gốc đa đầu bến', '<p>"Ông ngoại ngồi <b>dưới gốc đa đầu bến</b>…"</p>'),
        open('Câu 4', 1, 'Mỗi lần xa quê, bạn nhỏ nhớ những gì? Quê em (hoặc nơi em ở) có cảnh gì đẹp?', 'Bạn nhỏ nhớ tiếng gió, bóng tre và cánh diều trên bến sông. Quê em có cánh đồng lúa xanh mướt.', ['Nêu đủ 3 điều bạn nhỏ nhớ', 'Kể được một cảnh đẹp ở quê em', 'Viết hoa đầu câu, có dấu chấm']),
        it('Câu 5', 0.5, chItem('Lũ trẻ ra bến sông <b>để thả diều</b>.', 'Để làm gì?')),
        it('Câu 6', 0.5, ssItem(['Mặt sông phủ một lớp sương mỏng như tấm khăn voan.', 'Lớp sương', 'tấm khăn voan', ['mỏng', 'mặt sông', 'hàng tre']])),
        it('Câu 7', 0.5, kcItem('Ông ơi, ngày xưa ông chèo đò ở đâu?', 'Câu hỏi')),
        it('Câu 8', 0.5, sxItem(['Gió nồm', 'thổi', 'mát rượi'])),
        it('Câu 9', 0.5, dcItem([['Ông ngoại hỏi … "Cháu có thích thả diều không?"', ':'], ['Thuyền nan chở rau … chở cá về chợ.', ',']])),
        tap('Câu 10', 0.5, 'Chạm vào các từ chỉ <b>đặc điểm</b>:', ['trong xanh', 'lấp lánh', 'thả diều', 'chèo đò', 'mát rượi', 'bến sông'], [0, 1, 4], '<p>Đặc điểm (thế nào?): <b>trong xanh, lấp lánh, mát rượi</b>. Thả diều, chèo đò là hoạt động; bến sông là sự vật.</p>'),
      ],
      viet: [ctFix('Bài 1', 1, [1, 8, 12, 17]),
        doan('Bài 2', 3, 'Viết 4–5 câu tả một cảnh đẹp ở quê hương em (hoặc nơi em ở).', ['Cảnh đẹp đó là gì, ở đâu?', 'Cảnh đó có những gì? Màu sắc, âm thanh ra sao?', 'Mọi người thường làm gì ở đó?', 'Em có tình cảm gì với cảnh đó?'], 'Quê nội em có cánh đồng lúa rộng mênh mông. Mùa lúa chín, cả cánh đồng vàng óng như tấm thảm. Gió thổi qua, lúa rì rào như đang hát. Buổi chiều, các bác nông dân gặt lúa, trẻ con thả diều trên bờ ruộng. Em rất yêu cánh đồng lúa quê em.')],
    }),
    exam2({ so: 4, bai: { ten: 'Đội nhặt rác nhí', doan: [
      'Sáng Chủ nhật, Tuấn cùng các bạn trong khu phố đi nhặt rác ở công viên. Mỗi bạn đeo một đôi găng tay, cầm một chiếc túi to.',
      'Bãi cỏ trong công viên có nhiều vỏ chai nhựa, túi ni lông và giấy kẹo. Tuấn nhặt vỏ chai bỏ vào túi màu xanh. Bé Mai nhặt giấy vụn bỏ vào túi màu vàng. Anh Khoa học lớp Năm dặn các em:',
      '– Rác nào dùng lại được thì để riêng ra nhé!',
      'Chỉ một buổi sáng, bãi cỏ đã sạch bong. Mấy cụ già đang tập thể dục gật gù khen các cháu. Một chú chim chích bông sà xuống bãi cỏ, nhảy nhót tìm sâu.',
      'Trên đường về, Tuấn nghĩ: "Nếu ai cũng bỏ rác đúng chỗ, công viên sẽ luôn sạch đẹp." Từ hôm đó, Tuấn luôn mang theo một chiếc túi nhỏ mỗi khi ra ngoài.'] },
      nghe: 'Chỉ một buổi sáng, bãi cỏ đã sạch bong. Một chú chim chích bông sà xuống bãi cỏ, nhảy nhót tìm sâu.',
      doc: [
        mcq('Câu 1', 0.5, 'Sáng Chủ nhật, Tuấn và các bạn làm gì?', ['Đi nhặt rác ở công viên', 'Đi đá bóng', 'Đi trồng cây', 'Đi tắm biển'], 'Đi nhặt rác ở công viên', '<p>"Tuấn cùng các bạn trong khu phố <b>đi nhặt rác ở công viên</b>."</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Mỗi bạn đeo găng tay và cầm một chiếc túi to.', 'Đ'], ['b) Tuấn nhặt giấy vụn bỏ vào túi màu vàng.', 'S'], ['c) Anh Khoa học lớp Năm.', 'Đ'], ['d) Nhặt rác xong, bãi cỏ vẫn còn rất bẩn.', 'S']], '<p>b) sai: <b>bé Mai</b> nhặt giấy vụn; Tuấn nhặt vỏ chai. d) sai: bãi cỏ <b>sạch bong</b>.</p>'),
        mcq('Câu 3', 0.5, 'Vì sao mấy cụ già gật gù khen các bạn nhỏ?', ['Vì các bạn hát hay', 'Vì các bạn làm sạch bãi cỏ', 'Vì các bạn tập thể dục', 'Vì các bạn trồng hoa'], 'Vì các bạn làm sạch bãi cỏ', '<p>Bài có câu ngay trước đó: "Chỉ một buổi sáng, bãi cỏ đã <b>sạch bong</b>." Các cụ khen vì các bạn đã làm sạch bãi cỏ.</p>'),
        open('Câu 4', 1, 'Em đã làm gì để giữ gìn môi trường? Viết 1–2 câu.', 'Em bỏ rác vào thùng rác và tắt vòi nước sau khi rửa tay.', ['Kể được việc thật, đúng ý bảo vệ môi trường', 'Câu đủ ý', 'Viết hoa đầu câu, có dấu chấm']),
        it('Câu 5', 0.5, chItem('Bãi cỏ sạch bong <b>vì các bạn nhỏ đã nhặt hết rác</b>.', 'Vì sao?')),
        mcq('Câu 6', 0.5, 'Trong câu: Tuấn nghĩ: "Nếu ai cũng bỏ rác đúng chỗ, công viên sẽ luôn sạch đẹp." – dấu ngoặc kép dùng để làm gì?', ['Đánh dấu ý nghĩ của Tuấn', 'Kết thúc một câu hỏi', 'Ngăn cách các sự vật', 'Bắt đầu một đoạn văn mới'], 'Đánh dấu ý nghĩ của Tuấn', '<p>Phần trong ngoặc kép là điều Tuấn <b>nghĩ</b>, được ghi lại nguyên văn.</p>', 'tv2_daucau2'),
        it('Câu 7', 0.5, kcItem('Bãi cỏ trong công viên có nhiều vỏ chai nhựa.', 'Câu kể')),
        it('Câu 8', 0.5, sxItem(['Chú chim chích bông', 'nhảy nhót', 'tìm sâu'])),
        it('Câu 9', 0.5, dcItem([['Anh Khoa dặn … "Rác nào dùng lại được thì để riêng ra nhé!"', ':'], ['Bãi cỏ có vỏ chai … túi ni lông và giấy kẹo.', ',']])),
        tap('Câu 10', 0.5, 'Chạm vào những thứ là <b>rác</b> các bạn nhặt được:', ['vỏ chai nhựa', 'túi ni lông', 'giấy kẹo', 'găng tay', 'chim chích bông', 'bãi cỏ'], [0, 1, 2], '<p>Bài kể: vỏ chai nhựa, túi ni lông, giấy kẹo. Găng tay là đồ các bạn đeo; chim và bãi cỏ không phải rác.</p>', 'tv_tim_y'),
      ],
      viet: [ctFix('Bài 1', 1, [2, 9, 13, 18]),
        doan('Bài 2', 3, 'Viết 4–5 câu kể về một việc em đã làm để bảo vệ môi trường.', ['Em đã làm việc gì?', 'Em làm việc đó khi nào, ở đâu, với ai?', 'Em làm thế nào?', 'Việc đó có ích gì? Em cảm thấy thế nào?'], 'Chủ nhật tuần trước, em cùng bố trồng một cây bàng nhỏ trước cổng nhà. Bố đào hố, em đặt cây xuống rồi vun đất. Sau đó, em tưới nước cho cây. Mai này cây lớn sẽ cho bóng mát và làm không khí trong lành. Em thấy rất vui vì đã làm được một việc tốt.')],
    }),
  ];
})();
