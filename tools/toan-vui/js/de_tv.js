/* Xứ Sở Toán Vui – Ôn thi học kì: TIẾNG VIỆT 2 (KNTT, cuối học kì I)
   Bài đọc do người soạn tự viết (không chép từ sách hay đề có bản quyền).
   Khuôn đề giống đề của trường: đọc hiểu 10 câu + bài tập chính tả + viết đoạn văn. */
(function () {
  'use strict';
  const TV = window.TV;
  const { R, pick, shuffle } = TV;
  const G = (TV.GUIDES = TV.GUIDES || {});
  const guide = (id, o) => { G[id] = Object.assign({ id, mon: 'tv' }, o); };

  /* ---------- Sổ tay dạng bài Tiếng Việt ---------- */
  guide('tv_tim_y', { ten: 'Câu hỏi về nội dung bài đọc', nhan: '"Khoanh vào chữ cái trước ý đúng" – hỏi Ai? Cái gì? Làm gì? Vì sao?',
    buoc: ['Đọc kĩ câu hỏi, gạch chân chữ để hỏi: <b>Ai</b>, <b>cái gì</b>, <b>làm gì</b>, <b>vì sao</b>, <b>thế nào</b>.', 'Quay lại bài đọc, tìm <b>đoạn có từ giống trong câu hỏi</b>.', 'Đọc lại đoạn đó, so từng đáp án với bài. Chỉ chọn ý <b>có trong bài</b>, không chọn theo ý thích của mình.'],
    bay: ['Chọn ý "nghe hay hay" nhưng bài không nói.', 'Nhầm người làm: mẹ đi chợ nhưng lại chọn bạn nhỏ đi chợ.'], vd: 'Hỏi "Vì sao…?" → tìm câu có chữ "vì", "nhớ", "nên" trong bài.' });
  guide('tv_dung_sai', { ten: 'Đúng ghi Đ, sai ghi S', nhan: 'Bảng có nhiều câu, mỗi câu ghi Đ hoặc S.',
    buoc: ['Mỗi câu là một "lời khai" – con làm thám tử kiểm tra trong bài.', 'Tìm trong bài câu nói về cùng người, cùng việc.', 'Giống hệt ý trong bài → <b>Đ</b>. Sai người, sai việc, sai số, sai màu → <b>S</b>.'],
    bay: ['Câu gần giống nhưng đổi người (bạn Ngọc lau bảng, không phải quét lớp).', 'Đoán theo cảm giác, không mở bài ra xem.'], vd: '"Bạn Ngọc quét lớp" – bài viết "bạn Quân quét lớp, bạn Ngọc lau bảng" → <b>S</b>.' });
  guide('tv_tra_loi', { ten: 'Trả lời câu hỏi bằng câu đủ ý', nhan: 'Có dòng kẻ để con tự viết câu trả lời.',
    buoc: ['Dùng lại từ ngữ của câu hỏi để mở đầu: hỏi "Minh đã làm gì cho bà?" → viết "Minh đã …".', 'Tìm ý trả lời trong bài, viết <b>đủ các việc</b> (thường có 2 ý).', 'Viết hoa chữ đầu câu, cuối câu có dấu chấm.'],
    bay: ['Chỉ viết một chữ ("gỡ cá") – thiếu ý, thiếu câu.', 'Quên dấu chấm cuối câu.'], vd: 'Minh gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà.' });
  guide('tv_tu_loai', { ten: 'Từ chỉ sự vật, hoạt động, đặc điểm', nhan: 'Tìm từ chỉ người, đồ vật, con vật (sự vật); từ chỉ việc làm (hoạt động); từ chỉ màu sắc, hình dáng, tính nết (đặc điểm).',
    buoc: ['<b>Sự vật</b>: người (mẹ, bạn Lan), đồ vật (cặp, bút), con vật (mèo, gà), cây cối (cây bàng, hoa). Thử hỏi: "<b>Ai? Cái gì? Con gì? Cây gì?</b>"', '<b>Hoạt động</b>: việc làm, cử động – quét, lau, đọc, chạy. Thử hỏi: "<b>Làm gì?</b>"', '<b>Đặc điểm</b>: màu sắc, hình dáng, tính nết – xanh, cao, chăm chỉ, hiền. Thử hỏi: "<b>Thế nào?</b>"'],
    bay: ['Nhầm "mua", "đi" (hoạt động) thành sự vật.', 'Bỏ sót từ lặp lại: "mua cá, mua rau" có hai từ "mua".', 'Chọn tên người khi đề hỏi hoạt động.'], vd: 'Mẹ đi chợ mua cá: <b>Mẹ</b>, chợ, cá – sự vật; <b>đi</b>, <b>mua</b> – hoạt động.' });
  guide('tv_kieu_cau', { ten: 'Câu giới thiệu, câu nêu hoạt động, câu nêu đặc điểm', nhan: 'Hỏi câu đã cho thuộc kiểu câu nào.',
    buoc: ['Tìm bộ phận trả lời câu hỏi "Ai (cái gì, con gì)?" ở đầu câu.', 'Xem phần sau trả lời câu hỏi nào:', '"<b>là gì?</b>" (có chữ <b>là</b>) → câu <b>giới thiệu</b>. "<b>làm gì?</b>" → câu nêu <b>hoạt động</b>. "<b>thế nào?</b>" → câu nêu <b>đặc điểm</b>.'],
    bay: ['Câu có chữ "là" ở giữa cụm khác ("Lớp học là ngôi nhà thứ hai" vẫn là câu giới thiệu).', 'Câu "Quai cặp êm." ngắn quá nên nghĩ không phải câu – vẫn là câu nêu đặc điểm.'], vd: 'Bố em là bác sĩ. → giới thiệu · Mẹ đang nấu cơm. → hoạt động · Bà em hiền hậu. → đặc điểm.' });
  guide('tv_abc', { ten: 'Xếp tên theo thứ tự bảng chữ cái', nhan: 'Sắp xếp các tên người theo thứ tự trong bảng chữ cái.',
    buoc: ['Thuộc bảng chữ cái: a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y.', 'Nhìn <b>chữ cái đầu</b> mỗi tên, chữ nào đứng trước trong bảng thì tên đó đứng trước.', 'Hai tên cùng chữ cái đầu thì so <b>chữ thứ hai</b>.', 'Dấu thanh (sắc, huyền…) không làm đổi thứ tự: "Ánh" xếp như "Anh".'],
    bay: ['Quên ă, â đứng sau a; đ đứng sau d; ô, ơ đứng sau o; ư đứng sau u.', 'Xếp theo độ dài tên hoặc theo thứ tự đề cho.'], vd: 'Minh, Bích, Hoa, Đạt → <b>Bích, Đạt, Hoa, Minh</b> (b – đ – h – m).' });
  guide('tv_dau_cau', { ten: 'Dấu chấm, dấu chấm hỏi, dấu chấm than', nhan: 'Chọn dấu đặt cuối câu.',
    buoc: ['Câu <b>hỏi</b> (có từ: gì, ai, mấy, bao giờ, không, chưa, vì sao, ở đâu…) → dấu <b>chấm hỏi ?</b>', 'Câu <b>bộc lộ cảm xúc</b> – ngạc nhiên, vui mừng, khen (ôi, chà, ồ, quá!) hoặc lời đề nghị, nhờ → dấu <b>chấm than !</b>', 'Câu <b>kể</b>, nói lại một việc → dấu <b>chấm .</b>'],
    bay: ['Có chữ "không" nhưng không hỏi ("Hưng không mắng em") → dấu chấm.', 'Có "quá" là câu cảm, dù không có "ôi".'], vd: 'Bạn tên là gì? · Ôi, đẹp quá! · Em đang học bài.' });
  guide('tv_chinh_ta', { ten: 'Chính tả: c/k, g/gh, ng/ngh, ch/tr, s/x, l/n', nhan: 'Điền chữ còn thiếu vào chỗ chấm.',
    buoc: ['Nhớ quy tắc: trước <b>i, e, ê</b> viết <b>k, gh, ngh</b>; trước các chữ khác (a, o, ô, ơ, u, ư…) viết <b>c, g, ng</b>.', 'ch/tr, s/x, l/n không có quy tắc: đọc to từ đó, nghĩ đến <b>nghĩa</b> và những từ quen (trường học, chăm chỉ, sân trường, màu xanh, năm học, lá cây).', 'Điền xong đọc lại cả từ.'],
    bay: ['Viết "ghà", "kái" – sai quy tắc trước a.', 'Viết "ngỉ" thay vì "nghỉ".'], vd: 'kể chuyện (trước ê viết k) · gà (trước a viết g) · nghỉ ngơi (trước i viết ngh).' });
  guide('tv_chon_tu', { ten: 'Chọn từ trong ngoặc', nhan: 'Chọn từ đúng chính tả hoặc đúng nghĩa trong ngoặc đơn.',
    buoc: ['Đọc cả câu với từng từ trong ngoặc.', 'Nghĩ xem từ nào có nghĩa hợp và viết đúng chính tả (dấu hỏi/ngã, s/x, ch/tr…).', 'Nếu bài đọc có từ đó thì dò lại trong bài.'], bay: ['Chọn từ đọc nghe giống nhưng sai nghĩa (vẩy nước / vẫy tay).'], vd: 'Bin ra cổng (vẫy / vẩy) tay → <b>vẫy</b> tay.' });
  guide('tv_doan_van', { ten: 'Viết đoạn văn 3–4 câu', nhan: 'Giới thiệu đồ dùng học tập, tả đồ chơi, kể về người thân, kể một việc em làm…',
    buoc: ['<b>Câu 1 – giới thiệu</b>: Đó là gì / là ai? (Đồ dùng em yêu thích là chiếc bút chì.)', '<b>Câu 2–3 – tả, kể</b>: hình dáng, màu sắc; dùng để làm gì; người đó làm gì cho em.', '<b>Câu cuối – tình cảm</b>: em yêu, em quý, em giữ gìn thế nào.', 'Viết hoa chữ đầu câu và tên riêng, cuối mỗi câu có dấu chấm; không lặp một từ quá nhiều.'],
    bay: ['Viết một câu rất dài, không có dấu chấm.', 'Chỉ liệt kê, không có câu nói tình cảm.', 'Lạc đề: đề hỏi đồ dùng học tập lại viết về đồ chơi.'], vd: 'Đồ dùng học tập em yêu thích là chiếc thước kẻ. Thước dài 20 xăng-ti-mét, màu xanh lá. Em dùng thước để kẻ lề và đo độ dài. Em giữ thước cẩn thận để không bị gãy.' });

  /* ---------- Ngân hàng cho phiếu luyện ---------- */
  // từ loại: sv = sự vật, hd = hoạt động, dd = đặc điểm, o = từ khác
  const TL = [
    'Mẹ/sv đi/hd chợ/sv mua/hd rau/sv', 'Bà/sv khâu/hd áo/sv cho/o cháu/sv', 'Chú_mèo/sv nằm/hd trên/o ghế/sv', 'Bông_hồng/sv đỏ_thắm/dd và/o thơm_ngát/dd',
    'Bầu_trời/sv cao/dd và/o xanh/dd', 'Minh/sv chăm_chỉ/dd quét/hd sân/sv', 'Bố/sv đọc/hd báo/sv bên/o cửa_sổ/sv', 'Các_bạn/sv nhảy_dây/hd trên/o sân_trường/sv',
    'Cô_giáo/sv viết/hd lên/o bảng/sv', 'Mặt_hồ/sv phẳng_lặng/dd như/o tấm_gương/sv', 'Ông/sv đeo/hd kính/sv đọc/hd sách/sv', 'Chú_chó/sv nằm/hd trước/o cổng/sv',
    'Quả_cam/sv chín/dd vàng_óng/dd', 'Lan/sv gấp/hd quần_áo/sv gọn_gàng/dd', 'Chiếc_cặp/sv của/o Hưng/sv rất/o mới/dd', 'Bạn_Ngọc/sv lau/hd bảng/sv sạch_sẽ/dd',
    'Chú_gà_trống/sv gáy/hd trên/o mái_nhà/sv', 'Cây_bàng/sv cao/dd ở/o sân_trường/sv', 'Em_bé/sv cười/hd rất/o tươi/dd', 'Hà/sv tưới/hd hoa/sv ngoài/o vườn/sv',
  ];
  const TL_NAME = { sv: 'sự vật (người, đồ vật, con vật, cây cối)', hd: 'hoạt động', dd: 'đặc điểm' };
  const tok = (s) => s.split(' ').map((w) => { const [t, k] = w.split('/'); return { t: t.replace(/_/g, ' '), k }; });
  function mkTuLoai() {
    for (;;) {
      const s = tok(pick(TL)), k = pick(['sv', 'hd', 'dd', 'hd']);
      const ans = s.map((w, i) => (w.k === k ? i : -1)).filter((i) => i >= 0); if (!ans.length) continue;
      const q = { sv: 'Ai? Cái gì? Con gì?', hd: 'Làm gì?', dd: 'Thế nào?' }[k];
      const sent = TV.cap(s.map((w) => w.t).join(' ')) + '.';
      return { text: `Trong câu "${sent}", chạm vào <b>tất cả</b> các từ chỉ ${TL_NAME[k]}.`, guide: 'tv_tu_loai',
        fields: [{ kind: 'tap', words: s.map((w, i) => (i === 0 ? TV.cap(w.t) : w.t)), answer: ans.join(',') }],
        explain: `<p>Hỏi "<b>${q}</b>" để tìm. Các từ chỉ ${TL_NAME[k]}: <b>${ans.map((i) => s[i].t).join(', ')}</b>.</p><p>Các từ còn lại: ${s.filter((w) => w.k !== k).map((w) => `${w.t} (${w.k === 'o' ? 'từ khác, không thuộc ba nhóm' : TL_NAME[w.k].split(' (')[0]})`).join('; ')}.</p>` };
    }
  }
  const KC = {
    gt: ['Bố em là bác sĩ.', 'Đây là chiếc bút chì của em.', 'Bạn Lan là lớp trưởng lớp 2A.', 'Mèo Mướp là bạn thân của em.', 'Trường em là Trường Tiểu học Hoa Sen.', 'Cô Hoa là cô giáo chủ nhiệm lớp em.'],
    hd: ['Mẹ đang nấu cơm.', 'Các bạn chơi đá cầu ở sân trường.', 'Ông tưới cây mỗi sáng.', 'Bé Na đánh răng rồi rửa mặt.', 'Bố sửa chiếc xe đạp cho em.', 'Chị Mai giặt khăn quàng đỏ.'],
    dd: ['Bầu trời mùa thu xanh và cao.', 'Chiếc cặp mới của em rất đẹp.', 'Bà em hiền hậu.', 'Bông hoa hồng đỏ thắm.', 'Con mèo nhà em lông trắng muốt.', 'Sân trường rộng và sạch sẽ.'],
  };
  const KC_TEN = { gt: 'Câu giới thiệu', hd: 'Câu nêu hoạt động', dd: 'Câu nêu đặc điểm' };
  const KC_WHY = { gt: 'phần sau trả lời câu hỏi "là gì?" (có chữ "là")', hd: 'phần sau trả lời câu hỏi "làm gì?"', dd: 'phần sau trả lời câu hỏi "thế nào?"' };
  function mkKieuCau() {
    const k = pick(['gt', 'hd', 'dd']), s = pick(KC[k]);
    return { text: `Câu "${s}" là kiểu câu nào?`, guide: 'tv_kieu_cau', fields: [{ kind: 'mcq', choices: ['Câu giới thiệu', 'Câu nêu hoạt động', 'Câu nêu đặc điểm'], answer: KC_TEN[k] }],
      explain: `<p>Trong câu "${s}", ${KC_WHY[k]} → <b>${KC_TEN[k]}</b>.</p>` };
  }
  // so sánh theo bảng chữ cái tiếng Việt (bỏ dấu thanh, giữ ă â đ ê ô ơ ư)
  const ABC = 'aăâbcdđeêghiklmnoôơpqrstuưvxy';
  const base = (s) => s.toLowerCase().normalize('NFD').replace(/[̣̀́̃̉]/g, '').normalize('NFC');
  TV.viCompare = function (x, y) {
    const a = base(x), b = base(y);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const p = ABC.indexOf(a[i]), q = ABC.indexOf(b[i]);
      if (p !== q) return p - q;
    }
    return a.length - b.length;
  };
  const NAMES = ['An', 'Ân', 'Ánh', 'Bình', 'Bích', 'Cường', 'Cúc', 'Dũng', 'Đức', 'Đạt', 'Giang', 'Hà', 'Hưng', 'Khoa', 'Lan', 'Long', 'Minh', 'Mai', 'Nga', 'Ngọc', 'Oanh', 'Phúc', 'Quân', 'Sơn', 'Thảo', 'Tú', 'Uyên', 'Vy', 'Xuân', 'Yến'];
  const firstL = (n) => base(n)[0];
  function mkAbc() {
    let ns;
    do { ns = shuffle(NAMES).slice(0, 4); } while (new Set(ns.map(base)).size < 4);
    const sorted = ns.slice().sort(TV.viCompare);
    const same = sorted.some((n, i) => i && firstL(n) === firstL(sorted[i - 1]));
    return { text: `Sắp xếp các tên sau theo thứ tự trong bảng chữ cái: ${ns.join(', ')}. Chạm lần lượt từ tên đứng đầu.`, guide: 'tv_abc',
      fields: [{ kind: 'order', items: ns, answer: sorted.join(', ') }],
      explain: `<p>Chữ cái đầu: ${ns.map((n) => `${n} → <b>${firstL(n)}</b>`).join(', ')}.</p>${same ? '<p>Có tên cùng chữ cái đầu: so sánh chữ cái thứ hai.</p>' : ''}<p>Theo bảng chữ cái: <b>${sorted.join(', ')}</b>.</p>` };
  }
  const DC = [['Bạn tên là gì', '?'], ['Ôi, bông hoa đẹp quá', '!'], ['Em đang học bài', '.'], ['Hôm nay bạn có đi học không', '?'], ['Chà, chiếc cặp mới xinh quá', '!'], ['Mẹ em là giáo viên', '.'],
    ['Mấy giờ thì lớp mình tan học', '?'], ['Bố mua cho em một quyển truyện', '.'], ['Ồ, trời mưa to quá', '!'], ['Vì sao bạn đến muộn', '?'], ['Hưng không mắng em', '.'], ['Bạn ở đâu', '?'], ['Ngoan quá', '!'], ['Cả lớp đang tập thể dục', '.']];
  const DC_WHY = { '?': 'đây là câu hỏi', '!': 'câu bộc lộ cảm xúc (ngạc nhiên, vui, khen)', '.': 'câu kể hoặc giới thiệu bình thường, không hỏi, không bộc lộ cảm xúc' };
  function mkDauCau() {
    const ss = shuffle(DC).slice(0, 3);
    return { text: 'Chọn dấu câu thích hợp cho cuối mỗi câu:', guide: 'tv_dau_cau',
      fields: ss.map((s, i) => ({ kind: 'choice', label: `${i + 1}) ${s[0]} …`, choices: ['.', '?', '!'], answer: s[1] })),
      explain: ss.map((s) => `<p>${s[0]}<b>${s[1]}</b> – ${DC_WHY[s[1]]}.</p>`).join('') };
  }
  const CT = {
    ck: [['…ái kéo', 'c'], ['…ể chuyện', 'k'], ['con …iến', 'k'], ['cái …ốc', 'c'], ['…ính râm', 'k'], ['con …á', 'c'], ['…em đánh răng', 'k'], ['…ây bút', 'c']],
    ggh: [['…ế gỗ', 'gh'], ['con …à', 'g'], ['…i nhớ', 'gh'], ['con …ấu', 'g'], ['…ọn gàng', 'g'], ['…ép hình', 'gh'], ['…ấp chăn', 'g']],
    ngngh: [['…ỉ ngơi', 'ngh'], ['…ôi nhà', 'ng'], ['bắp …ô', 'ng'], ['…e nhạc', 'ngh'], ['con …é', 'ngh'], ['…ủ trưa', 'ng'], ['suy …ĩ', 'ngh']],
    chtr: [['…ăm chỉ', 'ch'], ['…ường học', 'tr'], ['quả …anh', 'ch'], ['…ang sách', 'tr'], ['cây …uối', 'ch'], ['…ò chơi', 'tr'], ['…ực nhật', 'tr']],
    sx: [['…ân trường', 's'], ['màu …anh', 'x'], ['quyển …ách', 's'], ['…e đạp', 'x'], ['hoa …en', 's'], ['…ếp hàng', 'x'], ['…ạch sẽ', 's']],
    ln: [['…ăm học', 'n'], ['…á cây', 'l'], ['…ước uống', 'n'], ['…ớp học', 'l'], ['cái …ón', 'n'], ['…au bảng', 'l'], ['…ắng vàng', 'n']],
  };
  const CT_OPT = { ck: ['c', 'k'], ggh: ['g', 'gh'], ngngh: ['ng', 'ngh'], chtr: ['ch', 'tr'], sx: ['s', 'x'], ln: ['l', 'n'] };
  const ctWhy = (g, w, a) => {
    if (g === 'ck' || g === 'ggh' || g === 'ngngh') { const v = base(w.split('…')[1][0]); return `đứng trước ${v} viết <b>${a}</b> (k, gh, ngh chỉ đứng trước i, e, ê)`; }
    return 'không có quy tắc, nhớ theo nghĩa của từ';
  };
  TV.ctField = (g, it) => ({ kind: 'choice', label: it[0], choices: CT_OPT[g], answer: it[1] });
  TV.ctExplain = (g, it) => `<p>${it[0].replace('…', `<b>${it[1]}</b>`)} – ${ctWhy(g, it[0], it[1])}.</p>`;
  function mkChinhTa() {
    const gs = shuffle(Object.keys(CT)).slice(0, 4);
    const its = gs.map((g) => [g, pick(CT[g])]);
    return { text: 'Điền chữ còn thiếu vào chỗ chấm:', guide: 'tv_chinh_ta', fields: its.map(([g, it]) => TV.ctField(g, it)), explain: its.map(([g, it]) => TV.ctExplain(g, it)).join('') };
  }
  TV.CT_BANK = CT;
  TV.tvMakers = { tv_tu_loai: mkTuLoai, tv_kieu_cau: mkKieuCau, tv_abc: mkAbc, tv_dau_cau: mkDauCau, tv_chinh_ta: mkChinhTa };
  TV.TL_BANK = TL; TV.KC_BANK = KC; TV.DC_BANK = DC;

  /* ---------- 4 đề Tiếng Việt (bài đọc tự viết) ---------- */
  const mcq = (no, pts, text, choices, answer, explain, guideId) => ({ no, pts, text, guide: guideId || 'tv_tim_y', fields: [{ kind: 'mcq', choices, answer, pts }], explain });
  const ds = (no, pts, text, rows, explain) => ({ no, pts, text, guide: 'tv_dung_sai', fields: rows.map((r) => ({ kind: 'choice', label: r[0], choices: ['Đ', 'S'], answer: r[1], pts: pts / rows.length })), explain });
  const open = (no, pts, text, sample, check, guideId) => ({ no, pts, text, guide: guideId || 'tv_tra_loi', fields: [{ kind: 'open', sample, check, pts }], explain: `<p><b>Câu trả lời mẫu:</b> ${sample}</p>` });
  const tap = (no, pts, text, words, ansIdx, explain, guideId) => ({ no, pts, text, guide: guideId || 'tv_tu_loai', fields: [{ kind: 'tap', words, answer: ansIdx.join(','), pts }], explain });
  const brk = (no, pts, rows, explain) => ({ no, pts, text: 'Chọn từ đúng trong ngoặc để hoàn thành câu:', guide: 'tv_chon_tu', fields: rows.map((r) => ({ kind: 'choice', label: r[0], choices: r[1], answer: r[2], pts: pts / rows.length })), explain });
  const kieu = (no, pts, s, k) => ({ no, pts, text: `Câu "${s}" thuộc kiểu câu nào?`, guide: 'tv_kieu_cau', fields: [{ kind: 'mcq', choices: ['Câu giới thiệu', 'Câu nêu hoạt động', 'Câu nêu đặc điểm'], answer: KC_TEN[k], pts }], explain: `<p>${KC_WHY[k]} → <b>${KC_TEN[k]}</b>.</p>` });
  const abc = (no, pts, ns) => { const s = ns.slice().sort(TV.viCompare); return { no, pts, text: `Viết tên các bạn ${ns.join(', ')} theo thứ tự trong bảng chữ cái (chạm lần lượt từ tên đứng đầu):`, guide: 'tv_abc', fields: [{ kind: 'order', items: ns, answer: s.join(', '), pts }], explain: `<p>Chữ cái đầu: ${ns.map((n) => `${n} → <b>${firstL(n)}</b>`).join(', ')}. Theo bảng chữ cái: <b>${s.join(', ')}</b>.</p>` }; };
  const dau = (no, pts, rows) => ({ no, pts, text: 'Chọn dấu câu thích hợp cho cuối mỗi câu:', guide: 'tv_dau_cau', fields: rows.map((r, i) => ({ kind: 'choice', label: `${i + 1}) ${r[0]} …`, choices: ['.', '?', '!'], answer: r[1], pts: pts / rows.length })), explain: rows.map((r) => `<p>${r[0]}<b>${r[1]}</b> – ${DC_WHY[r[1]]}.</p>`).join('') });
  const ct = (no, pts, list) => ({ no, pts, text: 'Điền chữ còn thiếu vào chỗ chấm:', guide: 'tv_chinh_ta', fields: list.map(([g, i]) => Object.assign(TV.ctField(g, CT[g][i]), { pts: pts / list.length })), explain: list.map(([g, i]) => TV.ctExplain(g, CT[g][i])).join('') });
  const doan = (no, pts, de, goi, mau) => ({ no, pts, text: de, guide: 'tv_doan_van', goiy: goi, fields: [{ kind: 'open', sample: mau, check: ['Có câu giới thiệu đúng đề', 'Có 2 câu tả hoặc kể', 'Có câu nói tình cảm của em', 'Viết hoa đầu câu, cuối câu có dấu chấm', 'Chữ viết rõ, không sai chính tả nhiều'], pts }], explain: `<p><b>Đoạn văn mẫu:</b> ${mau}</p>` });
  TV.TVH = { mcq: (...a) => mcq(...a), ds: (...a) => ds(...a), open: (...a) => open(...a), tap: (...a) => tap(...a), brk: (...a) => brk(...a), doan: (...a) => doan(...a), KC_WHY, base };
  const exam = (o) => ({ mon: 'tv', ten: `Đề ôn tập cuối học kì I – Tiếng Việt lớp 2 · Đề số ${o.so}`, bai: o.bai, nghe: o.nghe, parts: [
    { ten: 'A. ĐỌC HIỂU VÀ KIẾN THỨC TIẾNG VIỆT (6 điểm)', hd: 'Đọc thầm bài đọc rồi làm bài.', items: o.doc },
    { ten: 'B. VIẾT (4 điểm)', hd: 'Phần nghe – viết bố mẹ đọc cho con viết ra giấy (xem cuối đề). Phần dưới đây con làm trên máy hoặc ra giấy.', items: o.viet },
  ] });

  TV.DE_TV = [
    exam({ so: 1, bai: { ten: 'Bữa cơm có bà', doan: [
      'Chủ nhật, bà nội từ quê lên chơi. Cả nhà Minh vui như Tết. Mẹ đi chợ mua cá, mua rau. Bố lau lại bộ bàn ghế. Minh quét nhà, sắp bát đũa lên mâm.',
      'Minh nhớ răng bà yếu, không nhai được đồ cứng. Em bảo mẹ:', '– Mẹ ơi, mẹ nấu cháo cá cho bà nhé!', 'Mẹ gật đầu, cười:', '– Con trai mẹ chu đáo quá!',
      'Đến bữa, Minh mời bà ngồi vào chỗ đẹp nhất. Em gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà. Bà ăn ngon lành, khen cháo thơm. Bà kể chuyện ngày bố Minh còn bé cũng hay gắp thức ăn cho ông. Cả nhà cười vang.',
      'Tối hôm ấy, bà xoa đầu Minh:', '– Cháu bà lớn thật rồi!', 'Minh sung sướng lắm. Em mong tuần nào bà cũng lên chơi.'] },
      nghe: 'Đến bữa, Minh mời bà ngồi vào chỗ đẹp nhất. Em gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà. Bà ăn ngon lành, khen cháo thơm.',
      doc: [
        mcq('Câu 1', 0.5, 'Ai từ quê lên chơi nhà Minh?', ['Ông nội', 'Bà nội', 'Bà ngoại', 'Cô Út'], 'Bà nội', '<p>Câu đầu bài: "Chủ nhật, <b>bà nội</b> từ quê lên chơi."</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Mẹ đi chợ mua cá, mua rau.', 'Đ'], ['b) Minh quét nhà, sắp bát đũa lên mâm.', 'Đ'], ['c) Mẹ nấu canh cua cho bà.', 'S'], ['d) Minh mời bà ngồi vào chỗ đẹp nhất.', 'Đ']], '<p>c) sai: mẹ nấu <b>cháo cá</b>, không phải canh cua. Các câu a, b, d có trong bài.</p>'),
        mcq('Câu 3', 0.5, 'Vì sao Minh muốn mẹ nấu cháo cá cho bà?', ['Vì bà thích ăn cá rán', 'Vì răng bà yếu, không nhai được đồ cứng', 'Vì nhà hết gạo', 'Vì Minh thích ăn cháo'], 'Vì răng bà yếu, không nhai được đồ cứng', '<p>Bài viết: "Minh nhớ <b>răng bà yếu, không nhai được đồ cứng</b>."</p>'),
        open('Câu 4', 1, 'Trong bữa cơm, Minh đã làm những gì cho bà? Viết câu trả lời.', 'Minh mời bà ngồi chỗ đẹp nhất, gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà.', ['Nêu được việc mời bà ngồi chỗ đẹp nhất', 'Nêu được việc gỡ cá, nhặt xương, gắp cho bà', 'Viết hoa đầu câu, có dấu chấm']),
        tap('Câu 5', 0.5, 'Trong câu "Mẹ đi chợ mua cá, mua rau.", chạm vào <b>tất cả</b> các từ chỉ hoạt động.', ['Mẹ', 'đi', 'chợ', 'mua', 'cá', 'mua', 'rau'], [1, 3, 5], '<p>Hỏi "làm gì?": <b>đi</b>, <b>mua</b>, <b>mua</b> (từ "mua" có hai lần, chạm cả hai). Mẹ, chợ, cá, rau là từ chỉ sự vật.</p>'),
        brk('Câu 6', 0.5, [['Minh (…) từng miếng cá.', ['gỡ', 'gõ'], 'gỡ'], ['Bà (…) đầu Minh.', ['xoa', 'soa'], 'xoa']], '<p><b>gỡ</b> cá (lấy xương ra); "gõ" là đập nhẹ. <b>xoa</b> đầu viết bằng x.</p>'),
        kieu('Câu 7', 0.5, 'Minh quét nhà, sắp bát đũa lên mâm.', 'hd'),
        abc('Câu 8', 0.5, ['Minh', 'Bích', 'Hoa', 'Đạt']),
        dau('Câu 9', 0.5, [['Bà ơi, cháo có ngon không ạ', '?'], ['Ôi, cháo thơm quá', '!'], ['Minh gắp cá cho bà', '.']]),
        tap('Câu 10', 0.5, 'Chạm vào những việc <b>Minh</b> đã làm để đón bà (không chọn việc của bố, mẹ):', ['quét nhà', 'sắp bát đũa', 'đi chợ', 'lau bàn ghế', 'xem ti vi'], [0, 1], '<p>Minh <b>quét nhà, sắp bát đũa</b>. Đi chợ là việc của mẹ, lau bàn ghế là việc của bố; bài không nói xem ti vi.</p>', 'tv_tim_y'),
      ],
      viet: [ct('Bài 1', 1, [['ck', 1], ['ggh', 0], ['ngngh', 0], ['chtr', 1]]),
        doan('Bài 2', 3, 'Viết 3–4 câu kể về một việc em đã làm để giúp đỡ ông bà hoặc bố mẹ.', ['Em đã làm việc gì? Giúp ai?', 'Em làm việc đó thế nào?', 'Làm xong, người thân nói gì? Em cảm thấy thế nào?'], 'Chủ nhật vừa rồi, em giúp mẹ nhặt rau. Em ngồi cạnh mẹ, nhặt từng cọng rau muống, bỏ lá úa đi. Mẹ khen em khéo tay và ngoan. Em thấy rất vui vì đã giúp được mẹ.')],
    }),
    exam({ so: 2, bai: { ten: 'Cây bút màu xanh', doan: [
      'Giờ Mĩ thuật, cô giáo cho cả lớp vẽ biển. Lan mở hộp bút màu mới bố vừa mua. Hộp có mười hai cây bút, cây nào cũng thẳng tắp, thơm mùi gỗ.',
      'Ngồi bên cạnh, Mai cứ lục cặp mãi. Mai quên hộp bút màu ở nhà. Mai buồn, mắt đỏ hoe.', 'Lan nghĩ một lát, rồi đẩy hộp bút vào giữa bàn:', '– Mai ơi, mình dùng chung nhé!',
      'Hai bạn chụm đầu vẽ. Lan tô bầu trời, Mai tô những con sóng. Cây bút màu xanh được dùng nhiều nhất nên mòn đi một đoạn. Bức tranh của hai bạn có biển xanh, cánh buồm đỏ và đàn hải âu trắng.',
      'Cô giáo giơ bức tranh lên cho cả lớp xem:', '– Hai bạn vẽ đẹp, lại biết chia sẻ với nhau. Cô khen cả hai!',
      'Sáng hôm sau, Mai tặng Lan một chiếc thẻ đánh dấu sách tự làm. Trên thẻ, Mai vẽ một cây bút màu xanh và viết: "Cảm ơn bạn!"'] },
      nghe: 'Hai bạn chụm đầu vẽ. Lan tô bầu trời, Mai tô những con sóng. Bức tranh của hai bạn có biển xanh, cánh buồm đỏ và đàn hải âu trắng.',
      doc: [
        mcq('Câu 1', 0.5, 'Giờ Mĩ thuật, cô giáo cho cả lớp vẽ gì?', ['Vẽ biển', 'Vẽ núi', 'Vẽ trường học', 'Vẽ vườn hoa'], 'Vẽ biển', '<p>Câu đầu bài: "cô giáo cho cả lớp <b>vẽ biển</b>".</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Hộp bút của Lan có mười hai cây bút.', 'Đ'], ['b) Mai quên hộp bút màu ở nhà.', 'Đ'], ['c) Lan không cho Mai dùng chung bút.', 'S'], ['d) Mai tô những con sóng.', 'Đ']], '<p>c) sai: Lan đẩy hộp bút vào giữa bàn và nói "mình dùng chung nhé!".</p>'),
        mcq('Câu 3', 0.5, 'Vì sao cây bút màu xanh mòn đi một đoạn?', ['Vì Lan làm rơi bút', 'Vì bút được dùng nhiều nhất', 'Vì bút đã cũ', 'Vì Mai gọt bút'], 'Vì bút được dùng nhiều nhất', '<p>Bài viết: "Cây bút màu xanh <b>được dùng nhiều nhất nên</b> mòn đi một đoạn." Chữ "nên" cho biết lí do đứng ngay trước.</p>'),
        open('Câu 4', 1, 'Cô giáo khen hai bạn vì những điều gì? Viết câu trả lời.', 'Cô giáo khen hai bạn vẽ đẹp và biết chia sẻ với nhau.', ['Nêu được ý "vẽ đẹp"', 'Nêu được ý "biết chia sẻ với nhau"', 'Viết hoa đầu câu, có dấu chấm']),
        tap('Câu 5', 0.5, 'Trong câu "Bức tranh có biển xanh, cánh buồm đỏ và đàn hải âu trắng.", chạm vào <b>tất cả</b> các từ chỉ đặc điểm (màu sắc).', ['Bức tranh', 'có', 'biển', 'xanh', 'cánh buồm', 'đỏ', 'và', 'đàn', 'hải âu', 'trắng'], [3, 5, 9], '<p>Hỏi "thế nào?": biển <b>xanh</b>, cánh buồm <b>đỏ</b>, hải âu <b>trắng</b>. Bức tranh, biển, cánh buồm, hải âu là từ chỉ sự vật; có, và, đàn là từ khác.</p>'),
        brk('Câu 6', 0.5, [['Mai cứ (…) cặp mãi.', ['lục', 'lụt'], 'lục'], ['Hai bạn (…) đầu vẽ.', ['chụm', 'trụm'], 'chụm']], '<p><b>lục</b> cặp (tìm kiếm, bới tìm) có âm cuối c; "lụt" là nước ngập. <b>chụm</b> đầu viết bằng ch.</p>'),
        kieu('Câu 7', 0.5, 'Lan là bạn ngồi cạnh Mai.', 'gt'),
        abc('Câu 8', 0.5, ['Lan', 'Mai', 'Cúc', 'Ánh']),
        dau('Câu 9', 0.5, [['Mai ơi, bạn có muốn dùng chung không', '?'], ['Chà, bức tranh đẹp quá', '!'], ['Lan tô bầu trời', '.']]),
        tap('Câu 10', 0.5, 'Chạm vào những từ chỉ <b>đồ dùng học tập</b>:', ['bút màu', 'thước kẻ', 'cánh buồm', 'hộp bút', 'hải âu', 'con sóng'], [0, 1, 3], '<p>Đồ dùng học tập: <b>bút màu, thước kẻ, hộp bút</b>. Cánh buồm, hải âu, con sóng là những thứ được vẽ trong tranh.</p>'),
      ],
      viet: [ct('Bài 1', 1, [['ck', 0], ['sx', 1], ['ln', 3], ['chtr', 5]]),
        doan('Bài 2', 3, 'Viết 3–4 câu giới thiệu một đồ dùng học tập của em.', ['Đó là đồ dùng gì? Ai mua (tặng) cho em?', 'Nó có hình dáng, màu sắc thế nào?', 'Em dùng nó để làm gì? Em giữ gìn nó ra sao?'], 'Đồ dùng học tập em yêu thích là hộp bút màu xanh. Hộp bút do mẹ mua cho em vào đầu năm học. Trong hộp có hai chiếc bút chì, một cục tẩy và một chiếc thước kẻ. Em luôn đóng nắp hộp cẩn thận để bút không bị rơi.')],
    }),
    exam({ so: 3, bai: { ten: 'Chiếc cặp của Hưng', doan: [
      'Năm nay Hưng lên lớp Hai. Bố mua cho Hưng một chiếc cặp màu xanh lam. Cặp có hai ngăn lớn và một ngăn nhỏ phía trước. Quai cặp êm, đeo lên vai không thấy đau.',
      'Tối nào Hưng cũng tự soạn cặp. Ngăn thứ nhất để sách, ngăn thứ hai để vở. Ngăn nhỏ là chỗ của hộp bút, cục tẩy và chiếc thước kẻ. Nhờ xếp gọn gàng nên sáng ra Hưng không phải tìm đồ.',
      'Một hôm, em Bin lấy bút sáp vẽ lên cặp của anh. Hưng không mắng em. Hưng lấy khăn ẩm lau sạch vết bút rồi bảo:', '– Chiếc cặp này là bạn của anh đấy. Bin giữ giúp anh nhé!',
      'Bin gật đầu. Từ hôm ấy, Bin không vẽ lên cặp nữa. Sáng nào Bin cũng ra cổng vẫy tay chào anh đi học.'] },
      nghe: 'Tối nào Hưng cũng tự soạn cặp. Ngăn thứ nhất để sách, ngăn thứ hai để vở. Ngăn nhỏ là chỗ của hộp bút, cục tẩy và chiếc thước kẻ.',
      doc: [
        mcq('Câu 1', 0.5, 'Bố mua cho Hưng chiếc cặp màu gì?', ['Màu đỏ', 'Màu xanh lam', 'Màu vàng', 'Màu nâu'], 'Màu xanh lam', '<p>"Bố mua cho Hưng một chiếc cặp <b>màu xanh lam</b>."</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Cặp có hai ngăn lớn và một ngăn nhỏ.', 'Đ'], ['b) Mẹ soạn cặp giúp Hưng mỗi tối.', 'S'], ['c) Ngăn nhỏ đựng hộp bút, cục tẩy và thước kẻ.', 'Đ'], ['d) Hưng mắng em Bin.', 'S']], '<p>b) sai: Hưng <b>tự</b> soạn cặp. d) sai: "Hưng <b>không</b> mắng em".</p>'),
        mcq('Câu 3', 0.5, 'Khi Bin vẽ lên cặp, Hưng đã làm gì?', ['Mắng em', 'Mách mẹ', 'Lau sạch vết bút và dặn em giữ giúp cặp', 'Vứt cặp đi'], 'Lau sạch vết bút và dặn em giữ giúp cặp', '<p>Hưng "lấy khăn ẩm <b>lau sạch vết bút</b> rồi bảo: …Bin giữ giúp anh nhé!"</p>'),
        open('Câu 4', 1, 'Em học được điều gì ở bạn Hưng? Viết 1–2 câu.', 'Em học được bạn Hưng tự soạn cặp gọn gàng mỗi tối. Bạn còn nhẹ nhàng, không mắng em nhỏ.', ['Nêu được một điều tốt của Hưng (tự soạn cặp, gọn gàng, hiền với em)', 'Câu rõ ý, dùng từ "em học được…" hoặc tương tự', 'Viết hoa đầu câu, có dấu chấm']),
        tap('Câu 5', 0.5, 'Trong câu "Ngăn nhỏ là chỗ của hộp bút, cục tẩy và chiếc thước kẻ.", chạm vào các từ chỉ <b>đồ dùng học tập</b>.', ['Ngăn nhỏ', 'là', 'chỗ', 'của', 'hộp bút', 'cục tẩy', 'và', 'chiếc', 'thước kẻ'], [4, 5, 8], '<p>Đồ dùng học tập: <b>hộp bút, cục tẩy, thước kẻ</b>. "Ngăn nhỏ" là một phần của cái cặp.</p>'),
        brk('Câu 6', 0.5, [['Sáng nào Bin cũng ra cổng (…) tay chào anh.', ['vẫy', 'vẩy'], 'vẫy'], ['Hưng xếp chiếc (…) kẻ vào ngăn nhỏ.', ['thước', 'thướt'], 'thước']], '<p><b>vẫy</b> tay (dấu ngã); "vẩy" là vẩy nước. <b>thước</b> kẻ có âm cuối c.</p>'),
        kieu('Câu 7', 0.5, 'Quai cặp êm.', 'dd'),
        abc('Câu 8', 0.5, ['Hưng', 'Bin', 'Giang', 'Khoa']),
        dau('Câu 9', 0.5, [['Bin ơi, ai vẽ lên cặp của anh thế', '?'], ['Ôi, cặp mới đẹp quá', '!'], ['Hưng tự soạn cặp', '.']]),
        tap('Câu 10', 0.5, 'Chạm vào các từ chỉ <b>hoạt động</b>:', ['soạn cặp', 'lau vết bút', 'gọn gàng', 'vẫy tay', 'êm', 'xanh lam'], [0, 1, 3], '<p>Hoạt động (làm gì?): <b>soạn cặp, lau vết bút, vẫy tay</b>. Gọn gàng, êm, xanh lam là từ chỉ đặc điểm.</p>'),
      ],
      viet: [ct('Bài 1', 1, [['ggh', 2], ['ngngh', 3], ['sx', 0], ['ck', 4]]),
        doan('Bài 2', 3, 'Viết 3–4 câu tả chiếc cặp sách (hoặc một đồ chơi) của em.', ['Đó là đồ vật gì? Ai mua cho em?', 'Nó có hình dáng, màu sắc, các bộ phận thế nào?', 'Em dùng nó làm gì? Em giữ gìn thế nào?'], 'Chiếc cặp sách của em do bố mua hồi đầu năm. Cặp màu hồng, có hình chú thỏ ở mặt trước. Cặp có hai ngăn để sách vở và hai quai đeo êm. Em luôn giữ cặp sạch sẽ, không vẽ bậy lên cặp.')],
    }),
    exam({ so: 4, bai: { ten: 'Phiên trực nhật đầu tiên', doan: [
      'Thứ Hai, cô giáo dán bảng phân công trực nhật lên tường. Tuần này đến lượt tổ của Thảo. Sáng sớm, Thảo đến lớp khi sân trường còn vắng.',
      'Thảo mở cửa sổ cho gió mát ùa vào. Bạn Quân quét lớp, bạn Ngọc lau bảng. Thảo tưới mấy chậu hoa mười giờ đặt bên cửa sổ. Những bông hoa đỏ thắm như đang cười.',
      'Khi các bạn đến, lớp học đã sạch sẽ, thơm tho. Cô giáo bước vào, nhìn quanh rồi mỉm cười:', '– Hôm nay lớp mình sạch quá! Cô cảm ơn tổ trực nhật.',
      'Thảo thấy vui. Em nghĩ: "Lớp học là ngôi nhà thứ hai của mình. Mình sẽ giữ cho lớp luôn sạch đẹp."'] },
      nghe: 'Thảo mở cửa sổ cho gió mát ùa vào. Bạn Quân quét lớp, bạn Ngọc lau bảng. Những bông hoa đỏ thắm như đang cười.',
      doc: [
        mcq('Câu 1', 0.5, 'Tuần này tổ nào trực nhật?', ['Tổ của Hà', 'Tổ của Thảo', 'Cả lớp cùng trực nhật', 'Tổ của cô giáo'], 'Tổ của Thảo', '<p>"Tuần này đến lượt <b>tổ của Thảo</b>."</p>'),
        ds('Câu 2', 1, 'Đúng ghi Đ, sai ghi S:', [['a) Thảo đến lớp khi sân trường còn vắng.', 'Đ'], ['b) Bạn Ngọc quét lớp.', 'S'], ['c) Thảo tưới mấy chậu hoa mười giờ.', 'Đ'], ['d) Cô giáo cảm ơn tổ trực nhật.', 'Đ']], '<p>b) sai: <b>Quân</b> quét lớp, Ngọc <b>lau bảng</b>. Đổi người là bẫy hay gặp.</p>'),
        mcq('Câu 3', 0.5, 'Những bông hoa mười giờ được tả thế nào?', ['Trắng muốt', 'Đỏ thắm như đang cười', 'Vàng rực', 'Tím biếc'], 'Đỏ thắm như đang cười', '<p>"Những bông hoa <b>đỏ thắm như đang cười</b>."</p>'),
        open('Câu 4', 1, 'Em đã làm gì để giữ lớp học sạch đẹp? Viết 1–2 câu.', 'Em nhặt giấy rác bỏ vào thùng và xếp ghế ngay ngắn trước khi ra về.', ['Kể được một việc thật, đúng ý giữ lớp sạch đẹp', 'Câu đủ ý', 'Viết hoa đầu câu, có dấu chấm']),
        tap('Câu 5', 0.5, 'Trong câu "Bạn Quân quét lớp, bạn Ngọc lau bảng.", chạm vào <b>tất cả</b> các từ chỉ hoạt động.', ['Bạn', 'Quân', 'quét', 'lớp', 'bạn', 'Ngọc', 'lau', 'bảng'], [2, 6], '<p>Hỏi "làm gì?": <b>quét</b>, <b>lau</b>. Bạn, Quân, bạn, Ngọc, lớp, bảng là từ chỉ sự vật.</p>'),
        brk('Câu 6', 0.5, [['Thảo mở cửa sổ cho gió mát ùa (…).', ['vào', 'dào'], 'vào'], ['Lớp học sạch sẽ, (…).', ['thơm tho', 'thơm tro'], 'thơm tho']], '<p>ùa <b>vào</b>; <b>thơm tho</b> viết bằng th.</p>'),
        kieu('Câu 7', 0.5, 'Lớp học là ngôi nhà thứ hai của em.', 'gt'),
        abc('Câu 8', 0.5, ['Thảo', 'Quân', 'Ngọc', 'Ân']),
        dau('Câu 9', 0.5, [['Hôm nay tổ nào trực nhật', '?'], ['Ôi, lớp mình sạch quá', '!'], ['Thảo mở cửa sổ', '.']]),
        tap('Câu 10', 0.5, 'Chạm vào những việc tổ trực nhật đã làm:', ['quét lớp', 'lau bảng', 'tưới hoa', 'vẽ tranh', 'đá cầu'], [0, 1, 2], '<p>Bài kể: quét lớp, lau bảng, tưới hoa (và mở cửa sổ). Vẽ tranh, đá cầu không có trong bài.</p>', 'tv_tim_y'),
      ],
      viet: [ct('Bài 1', 1, [['chtr', 6], ['ln', 5], ['ggh', 5], ['ngngh', 5]]),
        doan('Bài 2', 3, 'Viết 3–4 câu kể về một người thân của em.', ['Người đó là ai? Bao nhiêu tuổi, làm nghề gì?', 'Hình dáng, tính tình người đó thế nào?', 'Người đó thường làm gì cho em? Em yêu quý người đó ra sao?'], 'Người em yêu quý nhất là bà ngoại. Năm nay bà đã bảy mươi tuổi, tóc bà bạc trắng. Tối nào bà cũng kể chuyện cổ tích cho em nghe. Em yêu bà và mong bà luôn khoẻ mạnh.')],
    }),
  ];
})();
