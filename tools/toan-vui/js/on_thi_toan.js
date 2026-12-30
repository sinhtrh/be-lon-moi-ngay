/* Xứ Sở Toán Vui – Ôn thi học kì: TOÁN
   Các dạng bài hay gặp trong đề cuối học kì 1 Toán 2 (KNTT) + dựng đề theo khuôn
   "Phần I trắc nghiệm 8 câu (4 điểm) – Phần II tự luận 5 bài (6 điểm)".
   Mỗi câu (item): { no, pts, text, visual?, fields:[{kind:'mcq'|'choice'|'num', label?, choices?, answer, pts}], explain, guide }
*/
(function () {
  'use strict';
  const TV = window.TV, H = TV.H;
  const { R, pick, shuffle } = TV;
  const M = '−';
  const S = (o) => (o === '+' ? '+' : M);
  const calc = (a, o, b) => (o === '+' ? a + b : a - b);

  /* ---------- Sổ tay dạng bài ---------- */
  const G = (TV.GUIDES = TV.GUIDES || {});
  const guide = (id, o) => { G[id] = Object.assign({ id, mon: 'toan' }, o); };

  guide('hk_docso', { ten: 'Đọc, viết số có hai chữ số', nhan: 'Đề cho số bằng chữ (tám mươi lăm) và hỏi viết thế nào, hoặc ngược lại.',
    buoc: ['Tách lời đọc làm hai phần: phần "… mươi" là <b>hàng chục</b>, phần sau là <b>hàng đơn vị</b>.', 'Viết chữ số hàng chục trước, hàng đơn vị sau: tám mươi | lăm → 8 | 5 → <b>85</b>.', '"mốt" là 1, "tư" là 4, "lăm" là 5; "mười" đứng đầu là 1 chục (mười lăm = 15).'],
    bay: ['Viết thêm số 0 ở giữa: 805 là số có <b>ba</b> chữ số, sai.', 'Đảo ngược thành 58.', 'Viết 850 vì nghe "mươi" tưởng có số 0.'],
    vd: 'Số tám mươi lăm viết là: <b>85</b> (8 chục, 5 đơn vị).' });
  guide('hk_ketqua', { ten: 'Phép tính nào có kết quả lớn nhất / bé nhất', nhan: 'Đề cho 4 phép tính, hỏi phép nào có kết quả bé nhất (hoặc lớn nhất).',
    buoc: ['<b>Tính hết</b> cả 4 phép, ghi kết quả bên cạnh từng phép.', 'So sánh 4 kết quả.', 'Khoanh phép có kết quả bé nhất (lớn nhất) – khoanh <b>phép tính</b>, không khoanh số.'],
    bay: ['Nhìn số to nhất trong phép rồi đoán, không tính.', 'Tính đúng nhưng khoanh kết quả lớn nhất khi đề hỏi bé nhất (hoặc ngược lại).'],
    vd: '15 − 8 = 7; 14 − 6 = 8; 13 − 4 = 9; 12 − 3 = 9. Kết quả bé nhất là 7 → chọn <b>15 − 8</b>.' });
  guide('hk_thanhphan', { ten: 'Biết thành phần, tính tổng / hiệu', nhan: 'Đề nói "số bị trừ là…, số trừ là…, hiệu là?" hoặc "số hạng là…, tổng là?".',
    buoc: ['Nhớ: <b>tổng</b> là kết quả phép <b>cộng</b>; <b>hiệu</b> là kết quả phép <b>trừ</b>.', 'Hỏi hiệu → lấy số bị trừ trừ số trừ. Hỏi tổng → cộng hai số hạng.', 'Tính rồi chọn đáp án.'],
    bay: ['Thấy hai số là cộng ngay: 75 + 32 = 107 là sai vì đề hỏi <b>hiệu</b>.', 'Lấy số bé trừ số lớn.'],
    vd: 'Số bị trừ 75, số trừ 32 → hiệu = 75 − 32 = <b>43</b>.' });
  guide('hk_lonnhat', { ten: 'Số lớn nhất / bé nhất trong các số', nhan: 'Đề cho một dãy số, hỏi số lớn nhất hoặc bé nhất.',
    buoc: ['So sánh <b>hàng chục</b> trước: số nào có chữ số hàng chục bé hơn thì bé hơn.', 'Nếu hàng chục bằng nhau thì so sánh <b>hàng đơn vị</b>.', 'Đọc lại đề: hỏi lớn nhất hay bé nhất?'],
    bay: ['Thấy chữ số 6 to rồi chọn 56 – phải xem hàng chục trước (5 chục < 6 chục).', 'Đọc nhầm "bé nhất" thành "lớn nhất".'],
    vd: '56, 65, 50, 60: hàng chục 5 bé hơn 6 → còn 56 và 50; so hàng đơn vị: 0 < 6 → bé nhất là <b>50</b>.' });
  guide('hk_daytinh', { ten: 'Dãy tính có hai dấu phép tính', nhan: 'Có 3 số và 2 dấu (+, −), ví dụ 35 − 12 + 8.',
    buoc: ['Tính lần lượt <b>từ trái sang phải</b>: làm phép thứ nhất trước.', 'Lấy kết quả vừa có làm tiếp phép thứ hai.', 'Câu chọn đáp án: tính hết từng dãy, so với số đề cho.'],
    bay: ['Làm phép bên phải trước: 35 − 12 + 8 tính 12 + 8 = 20 rồi 35 − 20 = 15 là <b>sai</b>.'],
    vd: '35 − 12 + 8: 35 − 12 = 23; 23 + 8 = <b>31</b>.' });
  guide('hk_hinh', { ten: 'Ba điểm thẳng hàng', nhan: 'Hình có các điểm và đường thẳng, hỏi ba điểm nào thẳng hàng.',
    buoc: ['Đặt cạnh thước (hoặc dóng mắt) qua hai điểm.', 'Nếu điểm thứ ba nằm <b>đúng trên mép thước</b> thì ba điểm thẳng hàng.', 'Thử từng bộ ba điểm trong các đáp án.'],
    bay: ['Chọn ba điểm "gần nhau" mà không nằm trên cùng một đường thẳng.', 'Không đặt thước mà nhìn ước chừng: điểm hơi lệch vẫn tưởng thẳng hàng.'],
    vd: 'Đường đi qua A và B kéo dài tới C → <b>A, B, C</b> thẳng hàng; D nằm trên đường khác.' });
  guide('hk_donvi', { ten: 'Chọn đơn vị đo', nhan: 'Hỏi đơn vị nào dùng để đo cân nặng, lượng nước, độ dài, thời gian.',
    buoc: ['<b>kg</b> (ki-lô-gam): đo cân nặng – nặng, nhẹ.', '<b>l</b> (lít): đo lượng nước, sữa, dầu – đựng, chứa.', '<b>cm</b> (xăng-ti-mét): đo độ dài – dài, ngắn, cao.', '<b>giờ, phút</b>: đo thời gian.'],
    bay: ['Không đọc kĩ đề hỏi đo gì: chọn cm cho cân nặng, kg cho độ dài.', 'Chọn cm cho can nước – nước phải đo bằng lít (l).'],
    vd: 'Đơn vị dùng để đo cân nặng là <b>kg</b>.' });
  guide('hk_loivan', { ten: 'Bài toán có lời văn (nhiều hơn, ít hơn, thêm, bớt)', nhan: 'Đề kể chuyện có hai số, câu cuối hỏi "Hỏi … bao nhiêu …?".',
    buoc: ['Đọc câu hỏi trước: đề hỏi <b>cái gì</b>, của <b>ai</b>?', 'Cái được hỏi là phần <b>lớn hơn</b> (cả hai, lúc sau khi thêm, bạn có nhiều hơn) → <b>cộng</b>. Là phần <b>bé hơn</b> (còn lại, một phần, bạn có ít hơn) hoặc <b>hơn kém bao nhiêu</b> → <b>trừ</b>.', 'Trình bày: câu lời giải – phép tính có đơn vị trong ngoặc – đáp số có đơn vị.'],
    bay: ['Thấy chữ "nhiều hơn" là cộng ngay: phải xem <b>ai</b> nhiều hơn.', 'Chép lại câu hỏi "Hỏi…?" làm câu lời giải.', 'Quên đơn vị ở đáp số (27 thay vì 27 quả).'],
    vd: 'Lan có 18 nhãn vở, Hà nhiều hơn Lan 7 nhãn vở. Hà có nhiều hơn → số lớn → cộng: 18 + 7 = <b>25 nhãn vở</b>.' });
  guide('hk_baychu', { ten: 'Bẫy chữ trong bài toán có lời văn', nhan: 'Đề có chữ quen như "nhiều hơn", "kém", "cho", "còn lại", "thêm" nhưng phép tính lại ngược với chữ đó.',
    buoc: ['Đọc <b>câu hỏi</b> trước, gạch chân <b>ai</b> hoặc <b>cái gì</b> được hỏi.', 'Tự hỏi: cái được hỏi là phần <b>lớn hơn</b> hay <b>bé hơn</b> số đã biết? Lớn hơn → cộng; bé hơn hoặc hỏi phần chênh lệch → trừ.', 'Đếm số trong đề: có <b>ba số</b> thì tìm số thừa, gạch đi.', 'Thử lại: đáp số có hợp lí không (con không thể nhiều tuổi hơn bố, phần còn lại không thể nhiều hơn lúc đầu).'],
    bay: ['<b>"hơn" mà trừ</b>: Anh 12 tuổi, anh hơn em 4 tuổi. Hỏi em? → em ít tuổi hơn → 12 − 4 = 8.', '<b>"kém" mà cộng</b>: Em 8 tuổi, em kém anh 4 tuổi. Hỏi anh? → anh nhiều tuổi hơn → 8 + 4 = 12.', '<b>"nhiều hơn" mà trừ</b>: Lan có 20 bi, Lan nhiều hơn Hà 5 bi. Hỏi Hà? → 20 − 5 = 15.', '<b>"ít hơn" mà cộng</b>: Hà có 15 bi, Hà ít hơn Lan 5 bi. Hỏi Lan? → 15 + 5 = 20.', '<b>"được cho" là cộng</b>: An có 9 kẹo, An được Bình cho 4 kẹo. Hỏi bây giờ An? → 9 + 4 = 13.', '<b>"cho" là trừ, dù không có chữ "còn lại"</b>: An có 9 kẹo, An cho Bình 4 kẹo. Hỏi bây giờ An? → 9 − 4 = 5.', '<b>"còn lại" mà cộng</b>: Đàn gà có 12 con trống, còn lại là 8 con mái. Hỏi cả đàn? → 12 + 8 = 20.', '<b>"thêm" mà trừ</b>: Mai có 7 bông hoa, Hoa có 10. Mai cần thêm mấy bông để bằng Hoa? → 10 − 7 = 3.', '<b>Số thừa</b>: Vườn có 30 cây cam và 12 cây bưởi, chặt 5 cây cam. Còn mấy cây cam? → 30 − 5 = 25 (số 12 không dùng).'],
    vd: 'Câu hỏi "Hỏi <u>em</u> bao nhiêu tuổi?", đề nói anh <b>hơn</b> em → em là người <b>ít tuổi hơn</b> → trừ.' });
  guide('hk_dattinh', { ten: 'Đặt tính rồi tính (có nhớ)', nhan: 'Đề ghi "Đặt tính rồi tính" với phép cộng, trừ có hai chữ số.',
    buoc: ['Viết số thứ nhất, số thứ hai ở dưới sao cho <b>đơn vị thẳng đơn vị, chục thẳng chục</b>. Số có một chữ số (7, 9) viết thẳng cột đơn vị.', 'Viết dấu ở bên trái, kẻ gạch ngang.', 'Tính từ <b>phải sang trái</b>: hàng đơn vị trước, hàng chục sau.', 'Cộng: được từ 10 trở lên thì viết chữ số đơn vị, <b>nhớ 1</b> sang hàng chục. Trừ: không trừ được thì <b>mượn 10</b> (lấy 1 + chữ số đó), rồi <b>nhớ 1</b> cộng vào số trừ ở hàng chục.'],
    bay: ['39 + 7: viết 7 thẳng dưới số 3 – sai cột.', 'Quên cộng "nhớ 1": 28 + 45 ra 63.', 'Phép trừ lấy số dưới trừ số trên: 61 − 24, hàng đơn vị lấy 4 − 1 = 3 là sai.'],
    vd: '61 − 24: 1 không trừ được 4, lấy 11 trừ 4 bằng 7, viết 7, nhớ 1; 2 thêm 1 bằng 3, 6 trừ 3 bằng 3, viết 3 → <b>37</b>.' });
  guide('hk_lich', { ten: 'Xem lịch tháng', nhan: 'Có tờ lịch một tháng, hỏi thứ của một ngày, có mấy ngày thứ…, ngày cuối tháng.',
    buoc: ['Tìm ngày trên lịch, <b>dóng thẳng lên đầu cột</b> để biết thứ (T2 = thứ Hai, CN = Chủ nhật).', 'Cùng thứ đó của <b>tuần sau</b>: cộng thêm 7. Tuần trước: trừ đi 7.', 'Đếm số ngày thứ… : đếm hết các số trong cột đó (từ trên xuống dưới).', 'Ngày cuối tháng là số <b>lớn nhất</b> trên tờ lịch (30 hoặc 31; tháng 2 có 28 hoặc 29).'],
    bay: ['Dóng nhầm sang cột bên cạnh.', 'Quên ô số 1 nằm lẻ ở hàng đầu (ví dụ ngày 1 là Chủ nhật).', 'Tuần sau lại cộng 1 thay vì cộng 7.'],
    vd: 'Lịch tháng 11/2026: ngày 20 nằm cột T6 → <b>thứ Sáu</b>; thứ Sáu tuần sau là 20 + 7 = <b>27</b>.' });
  guide('hk_baigiai', { ten: 'Trình bày bài giải', nhan: 'Có chữ "Bài giải" và chỗ trống để viết.',
    buoc: ['Dòng 1 – <b>câu lời giải</b>: dựa vào câu hỏi, bỏ chữ "Hỏi", thay "bao nhiêu" bằng "số", thêm "là:". Ví dụ "Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?" → "Cửa hàng còn lại số quả dưa hấu là:".', 'Dòng 2 – <b>phép tính</b>, đơn vị trong ngoặc: 45 − 18 = 27 (quả).', 'Dòng 3 – <b>Đáp số</b>: 27 quả dưa hấu.'],
    bay: ['Chép nguyên câu hỏi "Hỏi …?" làm lời giải.', 'Viết phép tính không có đơn vị trong ngoặc, đáp số không có đơn vị.', 'Chọn sai phép tính (xem thẻ "Bài toán có lời văn").'],
    vd: 'Cửa hàng còn lại số quả dưa hấu là:<br>45 − 18 = 27 (quả)<br>Đáp số: 27 quả dưa hấu.' });
  guide('hk_sochuso', { ten: 'Số lớn nhất / bé nhất có hai chữ số theo điều kiện', nhan: '"Số lớn nhất (bé nhất) có hai chữ số mà tổng (hiệu) hai chữ số bằng …".',
    buoc: ['Số có hai chữ số: chữ số <b>hàng chục</b> quyết định to hay nhỏ nhất.', '<b>Lớn nhất</b>: cho hàng chục to nhất có thể (thử 9 trước), rồi tìm hàng đơn vị cho đúng điều kiện.', '<b>Bé nhất</b>: cho hàng chục nhỏ nhất có thể (thử 1 trước; chữ số hàng đơn vị không quá 9).', '<b>Thử lại</b>: cộng (trừ) hai chữ số xem có đúng điều kiện không.'],
    bay: ['Bé nhất với tổng 12: thử hàng chục 1 thì hàng đơn vị phải là 11 – không được (chữ số chỉ từ 0 đến 9), nên tăng dần: 2 → 10 (không được), 3 → 9 được → <b>39</b>.', 'Quên thử lại.'],
    vd: 'Tổng hai chữ số bằng 12: lớn nhất là <b>93</b> (9 + 3 = 12), bé nhất là <b>39</b> (3 + 9 = 12).' });
  guide('hk_thaydoi', { ten: 'Tổng, hiệu thay đổi khi đổi một số', nhan: '"Hai số có tổng (hiệu) bằng … Nếu tăng / giảm … thì tổng (hiệu) mới là?".',
    buoc: ['Tổng: số hạng <b>thêm</b> bao nhiêu thì tổng <b>thêm</b> bấy nhiêu; số hạng <b>bớt</b> bao nhiêu thì tổng <b>bớt</b> bấy nhiêu.', 'Hiệu: số bị trừ thêm (bớt) bao nhiêu thì hiệu thêm (bớt) bấy nhiêu. Nhưng <b>số trừ thêm thì hiệu bớt</b>, số trừ bớt thì hiệu thêm.', 'Viết phép tính từ tổng (hiệu) cũ, rồi tính lần lượt từ trái sang phải.', 'Không biết hai số cũng làm được! Muốn chắc, tự chọn hai số thử.'],
    bay: ['Đi tìm hai số ban đầu (không cần và không tìm được).', 'Giảm số trừ mà lại trừ hiệu.'],
    vd: 'Tổng 56, số hạng thứ nhất thêm 9, số hạng thứ hai bớt 23: 56 + 9 − 23 = <b>42</b>.' });
  guide('hk_nguoc', { ten: 'Tìm một số (nghĩ ngược)', nhan: '"Tìm một số, biết rằng lấy số đó cộng … rồi trừ … thì được …".',
    buoc: ['Đi ngược từ kết quả: phép <b>trừ</b> cuối thì làm ngược bằng <b>cộng</b>; phép <b>cộng</b> thì làm ngược bằng <b>trừ</b>.', 'Làm ngược từng bước, từ bước cuối lên bước đầu.', 'Thử lại theo đúng đề.'],
    bay: ['Làm xuôi theo đề với kết quả.', 'Quên thử lại.'],
    vd: 'Số đó + 25 − 18 = 40. Ngược: 40 + 18 = 58; 58 − 25 = <b>33</b>. Thử lại: 33 + 25 = 58; 58 − 18 = 40 ✓.' });
  guide('hk_timso', { ten: 'Tìm số trong ô trống', nhan: 'Phép tính có ô trống: □ + 17 = 35, 62 − □ = 27…',
    buoc: ['Đọc thành câu hỏi: "mấy cộng 17 bằng 35?".', 'Tìm bằng phép ngược: 35 − 17 = 18.', 'Thử lại: 18 + 17 = 35 ✓.'],
    bay: ['Cộng hai số đề cho: 35 + 17.', 'Không thử lại.'],
    vd: '□ + 17 = 35 → 35 − 17 = <b>18</b>.' });
  guide('hk_giochieu', { ten: 'Giờ buổi chiều, buổi tối', nhan: '"17 giờ còn gọi là mấy giờ chiều?" hoặc ngược lại.',
    buoc: ['Giờ từ 13 đến 18 là buổi chiều, 19 đến 21 là buổi tối.', 'Đổi sang cách gọi chiều/tối: <b>bớt 12</b> (17 − 12 = 5 → 5 giờ chiều).', 'Ngược lại: <b>thêm 12</b> (8 giờ tối = 8 + 12 = 20 giờ).'],
    bay: ['Bớt 10 thay vì bớt 12.'], vd: '17 giờ = 5 giờ chiều.' });
  guide('hk_sosanh', { ten: 'Điền dấu >, <, =', nhan: 'So sánh một phép tính với một số.',
    buoc: ['Tính phép tính trước.', 'So sánh kết quả với số kia.', 'Đầu nhọn của dấu chỉ vào số bé.'], bay: ['Không tính mà so sánh luôn số đầu.'], vd: '45 + 8 = 53; 53 > 52 → 45 + 8 <b>&gt;</b> 52.' });

  /* ---------- trợ giúp ---------- */
  const mcq = (text, choices, answer, explain, guideId, extra) => Object.assign({ text, fields: [{ kind: 'mcq', choices: choices.map(String), answer: String(answer) }], explain, guide: guideId }, extra || {});
  const uniq = (arr) => arr.filter((x, i) => arr.indexOf(x) === i);
  // phương án số: đúng + nhiễu, đủ 4, không trùng
  function numChoices(ans, extra, min, max) {
    const c = uniq([ans, ...extra.filter((x) => Number.isInteger(x) && x >= min && x <= max && x !== ans)]);
    for (const d of shuffle([1, -1, 10, -10, 2, -2, 9, 11])) { if (c.length >= 4) break; const v = ans + d; if (v >= min && v <= max && !c.includes(v)) c.push(v); }
    return shuffle(c.slice(0, 4));
  }

  /* ---------- PHẦN I: các dạng trắc nghiệm ---------- */
  const T = {};
  T.docso = () => {
    let n, c, d; do { n = R(21, 99); c = Math.floor(n / 10); d = n % 10; } while (d === 0 || c === d);
    const w = TV.docSo(n), wc = TV.docSo(c * 10), wd = w.replace(wc, '').trim();
    const ex = `<p>"${w}": phần <b>${wc}</b> là ${c} chục, phần <b>${wd}</b> là ${d} đơn vị.</p><p>Viết ${c} (hàng chục) rồi ${d} (hàng đơn vị): <b>${n}</b>. Không viết số 0 ở giữa (${c}0${d} là số có ba chữ số).</p>`;
    if (Math.random() < 0.6) return mcq(`Số ${w} viết là:`, shuffle([n, d * 10 + c, c * 100 + d, n * 10]), n, ex, 'hk_docso');
    return mcq(`Số ${n} đọc là:`, shuffle([...new Set([w, TV.docSo(d * 10 + c), TV.docSo(c * 10 + (d === 9 ? 8 : d + 1)), TV.docSo((c === 9 ? 8 : c + 1) * 10 + d)])]), w, ex, 'hk_docso');
  };
  T.ketqua = () => {
    const add = Math.random() < 0.4, small = Math.random() < 0.6;
    for (;;) {
      const ps = [];
      while (ps.length < 4) {
        let a, b; if (add) { a = R(3, 9); b = R(3, 9); if (a + b < 11) continue; } else { a = R(11, 18); b = R(3, 9); if (a - b >= 10) continue; }
        const key = a + ',' + b; if (ps.some((p) => p.k === key)) continue;
        ps.push({ k: key, t: `${a} ${add ? '+' : M} ${b}`, v: add ? a + b : a - b });
      }
      const best = small ? Math.min(...ps.map((p) => p.v)) : Math.max(...ps.map((p) => p.v));
      if (ps.filter((p) => p.v === best).length !== 1) continue;
      const ans = ps.find((p) => p.v === best).t;
      return mcq(`Phép tính nào dưới đây có kết quả ${small ? 'bé' : 'lớn'} nhất?`, ps.map((p) => p.t), ans,
        `<p>Tính hết: ${ps.map((p) => `${p.t} = ${p.v}`).join('; ')}.</p><p>Kết quả ${small ? 'bé' : 'lớn'} nhất là ${best}, nên chọn <b>${ans}</b>.</p>`, 'hk_ketqua');
    }
  };
  T.thanhphan = () => {
    if (Math.random() < 0.6) {
      const [a, b] = TV.pair('-', { aMin: 40, aMax: 99, bMin: 11, bMax: 60, max: 99, carry: [0, 1] });
      return mcq(`Số bị trừ là ${a}, số trừ là ${b}. Hiệu của hai số đó là:`, numChoices(a - b, [a + b, a - b + 10, a - b - 10], 1, 200), a - b,
        `<p><b>Hiệu</b> là kết quả của phép <b>trừ</b>: số bị trừ − số trừ.</p><p>${a} ${M} ${b} = <b>${a - b}</b>.</p>`, 'hk_thanhphan');
    }
    const [a, b] = TV.pair('+', { aMin: 11, aMax: 70, bMin: 11, bMax: 50, max: 99, carry: [0, 1] });
    return mcq(`Hai số hạng là ${a} và ${b}. Tổng của hai số đó là:`, numChoices(a + b, [a - b > 0 ? a - b : b - a, a + b - 10, a + b + 10], 1, 120), a + b,
      `<p><b>Tổng</b> là kết quả của phép <b>cộng</b>.</p><p>${a} + ${b} = <b>${a + b}</b>.</p>`, 'hk_thanhphan');
  };
  T.lonnhat = () => {
    let a, b; do { a = R(2, 9); b = R(1, 9); } while (a === b);
    const nums = shuffle([a * 10 + b, b * 10 + a, a * 10, b * 10].filter((x) => x >= 10));
    if (nums.length < 4) nums.push(Math.max(...nums) + 1);
    const mx = Math.random() < 0.5, ans = mx ? Math.max(...nums) : Math.min(...nums);
    return mcq(`Số ${mx ? 'lớn' : 'bé'} nhất trong các số ${nums.join(', ')} là:`, nums, ans,
      `<p>So sánh hàng chục trước, hàng chục bằng nhau thì so hàng đơn vị.</p><p>${nums.slice().sort((x, y) => x - y).join(' < ')}. Số ${mx ? 'lớn' : 'bé'} nhất là <b>${ans}</b>.</p>`, 'hk_lonnhat');
  };
  T.daytinh = () => {
    for (;;) {
      const a = R(20, 60), b = R(5, 19), c = R(2, 9); if (b === c) continue;
      const ex = [[a, '-', b, '+', c], [a, '+', b, '-', c], [a, '-', b, '-', c], [b, '+', c, '+', a]];
      const val = (e) => calc(calc(e[0], e[1], e[2]), e[3], e[4]);
      const vs = ex.map(val); if (new Set(vs).size < 4 || vs.some((v) => v < 0 || v > 100)) continue;
      const k = R(0, 3), txt = (e) => `${e[0]} ${S(e[1])} ${e[2]} ${S(e[3])} ${e[4]}`;
      const order = shuffle([0, 1, 2, 3]);
      return mcq(`Dãy tính nào dưới đây có kết quả bằng ${vs[k]}?`, order.map((i) => txt(ex[i])), txt(ex[k]),
        `<p>Tính <b>từ trái sang phải</b> từng dãy:</p><ul>${order.map((i) => { const e = ex[i], s1 = calc(e[0], e[1], e[2]); return `<li>${txt(e)}: ${e[0]} ${S(e[1])} ${e[2]} = ${s1}; ${s1} ${S(e[3])} ${e[4]} = <b>${vs[i]}</b></li>`; }).join('')}</ul><p>Dãy có kết quả ${vs[k]} là <b>${txt(ex[k])}</b>.</p>`, 'hk_daytinh');
    }
  };
  T.hinh = () => { const q = TV.SK.thang_hang.gen(1); return mcq('Quan sát hình vẽ. Ba điểm nào dưới đây thẳng hàng?', q.choices, q.answer, q.explain, 'hk_hinh', { visual: q.visual }); };
  T.baychu = () => {
    const type = pick(TV.BAY_ALL);
    const q = TV.wordProblem({ range: 'r100', types: [type] });
    const m = q.text.match(/bao nhiêu ([^?]+?)(?: nữa để bằng [^?]+)?\?/); const u = q.wp.unit === 'tuổi' ? 'tuổi' : m ? m[1].replace(/ năm nay$/, '') : q.wp.unit;
    const wp = q.wp, ans = +q.answer, wrong = wp.op === '+' ? Math.abs(wp.a - wp.b) : wp.a + wp.b;
    const vals = numChoices(ans, [wrong, wp.c ? (wp.op === '+' ? wp.a + wp.b + wp.c : wp.a - wp.b - wp.c) : ans + 10, ans + 1], 1, 100);
    return mcq(q.text, vals.map((v) => `${v} ${u}`), `${ans} ${u}`, q.explain, 'hk_baychu');
  };
  T.loivan = () => {
    if (Math.random() < 0.3) { const it = T.baychu(); it.guide2 = 'hk_baychu'; it.guide = 'hk_loivan'; return it; }
    const type = pick(['nhieu', 'it', 'them', 'bot', 'gop', 'nhieu', 'it']);
    const q = TV.wordProblem({ range: 'r100', types: [type] });
    const m = q.text.match(/bao nhiêu ([^?]+)\?/); const u = m ? m[1] : '';
    const wp = q.wp, wrong = wp.op === '+' ? Math.abs(wp.a - wp.b) : wp.a + wp.b, ans = +q.answer;
    const vals = numChoices(ans, [wrong, ans + 1, ans - 10], 1, 100);
    return mcq(q.text, vals.map((v) => `${v} ${u}`), `${ans} ${u}`, q.explain, 'hk_loivan');
  };
  T.donvi = () => {
    const F = [['Đơn vị nào dưới đây dùng để đo cân nặng?', 'kg'], ['Đơn vị nào dưới đây dùng để đo lượng nước?', 'l'], ['Đơn vị nào dưới đây dùng để đo độ dài?', 'cm'], ['Đơn vị nào dưới đây dùng để đo thời gian?', 'giờ'],
      ['Quả dưa hấu nặng khoảng 3 …', 'kg'], ['Can nước đựng được 5 …', 'l'], ['Chiếc bút chì dài khoảng 15 …', 'cm'], ['Một ngày có 24 …', 'giờ'], ['Bao gạo cân nặng 10 …', 'kg'], ['Cái xô đựng được 8 …', 'l']];
    const f = pick(F);
    const nm = { kg: 'ki-lô-gam (đo cân nặng)', l: 'lít (đo lượng nước, sữa…)', cm: 'xăng-ti-mét (đo độ dài)', 'giờ': 'giờ (đo thời gian)' };
    return mcq(f[0], shuffle(['cm', 'l', 'kg', 'giờ']), f[1], `<p>kg – cân nặng; l – lượng nước; cm – độ dài; giờ – thời gian.</p><p>Chọn <b>${f[1]}</b>: ${nm[f[1]]}.</p>`, 'hk_donvi');
  };
  T.giochieu = () => { const q = TV.SK.gio_chieu.gen(1); return mcq(q.text, q.choices, q.answer, q.explain, 'hk_giochieu'); };
  T.timso = () => {
    const v = R(0, 2);
    if (v === 0) { const [a, b] = TV.pair('+', { aMin: 11, aMax: 60, bMin: 8, bMax: 39, max: 99, carry: [0, 1] }); return mcq(`Số thích hợp điền vào ô trống: □ + ${b} = ${a + b}`, numChoices(a, [a + b + b, a + 10], 1, 100), a, `<p>Nghĩ: mấy cộng ${b} bằng ${a + b}? Lấy ${a + b} ${M} ${b} = <b>${a}</b>.</p><p>Thử lại: ${a} + ${b} = ${a + b} ✓</p>`, 'hk_timso'); }
    if (v === 1) { const [a, b] = TV.pair('-', { aMin: 30, aMax: 99, bMin: 8, bMax: 40, max: 99, carry: [0, 1] }); return mcq(`Số thích hợp điền vào ô trống: □ ${M} ${b} = ${a - b}`, numChoices(a, [a - b - b > 0 ? a - b - b : a + 1, a - 10], 1, 100), a, `<p>Nghĩ: số nào trừ ${b} còn ${a - b}? Lấy ${a - b} + ${b} = <b>${a}</b>.</p><p>Thử lại: ${a} ${M} ${b} = ${a - b} ✓</p>`, 'hk_timso'); }
    const [a, b] = TV.pair('-', { aMin: 30, aMax: 99, bMin: 8, bMax: 40, max: 99, carry: [0, 1] }); return mcq(`Số thích hợp điền vào ô trống: ${a} ${M} □ = ${a - b}`, numChoices(b, [a + a - b > 99 ? b + 2 : a + a - b, b + 10], 1, 100), b, `<p>Nghĩ: ${a} trừ mấy còn ${a - b}? Lấy ${a} ${M} ${a - b} = <b>${b}</b>.</p><p>Thử lại: ${a} ${M} ${b} = ${a - b} ✓</p>`, 'hk_timso');
  };
  T.sosanh = () => {
    for (;;) {
      const add = Math.random() < 0.5; const [a, b] = TV.pair(add ? '+' : '-', add ? { aMin: 20, aMax: 80, bMin: 3, bMax: 19, max: 99, carry: [0, 1] } : { aMin: 30, aMax: 99, bMin: 3, bMax: 19, max: 99, carry: [0, 1] });
      const r = calc(a, add ? '+' : '-', b), n = r + pick([-1, 0, 1, 10, -10]); if (n < 1 || n > 99) continue;
      const s = r > n ? '>' : r < n ? '<' : '=';
      return mcq(`Dấu thích hợp điền vào chỗ chấm: ${a} ${add ? '+' : M} ${b} … ${n}`, ['>', '<', '='], s, `<p>Tính trước: ${a} ${add ? '+' : M} ${b} = ${r}.</p><p>${r} ${s} ${n} → điền <b>${s}</b>.</p>`, 'hk_sosanh');
    }
  };

  /* ---------- PHẦN II ---------- */
  function datTinh(fixed) {
    const specs = [['+', { aMin: 11, aMax: 79, bMin: 11, bMax: 79, max: 99, carry: [1, 1] }], ['+', { aMin: 11, aMax: 89, bMin: 2, bMax: 9, max: 99, carry: [1, 1] }],
      ['-', { aMin: 30, aMax: 99, bMin: 11, bMax: 79, max: 99, carry: [1, 1] }], ['-', { aMin: 20, aMax: 99, bMin: 2, bMax: 9, max: 99, carry: [1, 1] }]];
    const ps = fixed ? fixed.map(([a, o, b]) => ({ a, b, o, r: calc(a, o, b) })) : specs.map(([o, s]) => { const [a, b] = TV.pair(o, s); return { a, b, o, r: calc(a, o, b) }; });
    const L = 'abcd';
    return {
      text: 'Đặt tính rồi tính:', guide: 'hk_dattinh', layout: 'dattinh',
      visual: `<div class="dt4">${ps.map((p, i) => `<div><b>${L[i]})</b> ${p.a} ${S(p.o)} ${p.b}</div>`).join('')}</div>`,
      fields: ps.map((p, i) => ({ kind: 'num', label: `${L[i]}) ${p.a} ${S(p.o)} ${p.b} =`, answer: String(p.r), dt: [p.a, p.b, S(p.o)] })),
      explain: ps.map((p, i) => `<h4>${L[i]}) ${p.a} ${S(p.o)} ${p.b}</h4>${TV.colExplain(p.a, p.b, p.o, p.r)}`).join(''),
    };
  }
  const LE = { 9: [2, 'Ngày Quốc khánh 2 tháng 9'], 10: [20, 'Ngày Phụ nữ Việt Nam 20 tháng 10'], 11: [20, 'Ngày Nhà giáo Việt Nam 20 tháng 11'], 12: [22, 'Ngày Quân đội nhân dân Việt Nam 22 tháng 12'] };
  function lich(fixMonth, fixX) {
    const y = 2026, m = fixMonth || pick([9, 10, 11, 12]), n = TV.daysIn(y, m), THU = TV.THU;
    const [dl, ten] = LE[m];
    const thuDl = THU[TV.thuOf(y, m, dl)];
    // b) đếm một thứ
    const x = fixX === undefined ? R(0, 6) : fixX, ds = []; for (let d = 1; d <= n; d++) if (TV.thuOf(y, m, d) === x) ds.push(d);
    const lists = uniq([ds.join(', '), ds.map((d) => d + 1).filter((d) => d <= n).join(', '), ds.slice(0, -1).join(', '), ds.map((d) => d - 1).filter((d) => d >= 1).join(', ')]).filter((s) => s);
    while (lists.length < 3) lists.push(ds.map((d) => d + 2).filter((d) => d <= n).join(', '));
    // c) cùng thứ tuần sau / tuần trước
    const fwd = dl + 7 <= n;
    const cAns = fwd ? dl + 7 : dl - 7;
    const last = THU[TV.thuOf(y, m, n)];
    const thuCh = THU.slice();
    return {
      text: `Xem tờ lịch tháng ${m} năm ${y} rồi trả lời:`, guide: 'hk_lich', visual: H.calendar(y, m),
      fields: [
        { kind: 'choice', label: `a) ${ten} là:`, choices: thuCh, answer: thuDl, pts: 0.5 },
        { kind: 'num', label: `b) Tháng ${m} có mấy ngày ${THU[x].replace('Thứ', 'thứ')}?`, answer: String(ds.length), pts: 0.25 },
        { kind: 'choice', label: `   Đó là các ngày:`, choices: shuffle(lists.slice(0, 4)), answer: ds.join(', '), pts: 0.25 },
        { kind: 'num', label: `c) ${thuDl} của tuần ${fwd ? 'tiếp theo sau' : 'liền trước'} ngày ${dl} tháng ${m} là ngày:`, answer: String(cAns), pts: 0.5 },
        { kind: 'num', label: `d) Ngày cuối cùng của tháng ${m} là ngày:`, answer: String(n), pts: 0.25 },
        { kind: 'choice', label: `   Hôm đó là:`, choices: thuCh, answer: last, pts: 0.25 },
      ],
      explain: `<p>a) Tìm số ${dl} trên lịch, dóng lên đầu cột: <b>${thuDl}</b>.</p>
        <p>b) Đếm cột ${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][x]} từ trên xuống: ${ds.join(', ')} → có <b>${ds.length}</b> ngày ${THU[x].replace('Thứ', 'thứ')}.</p>
        <p>c) Một tuần có 7 ngày. ${fwd ? `Tuần sau: ${dl} + 7 = <b>${cAns}</b>` : `Tuần trước: ${dl} ${M} 7 = <b>${cAns}</b>`}.</p>
        <p>d) Số lớn nhất trên tờ lịch là <b>${n}</b>, nằm ở cột <b>${last}</b>.</p>`,
    };
  }
  // câu lời giải từ câu hỏi
  function loiGiai(text) {
    const m = text.match(/Hỏi ([^?]+)\?/); if (!m) return null;
    let s = m[1].replace(/^(.+) năm nay bao nhiêu tuổi$/, 'Tuổi của $1 năm nay là').replace(/^(.+) cần có thêm bao nhiêu (.+) nữa để bằng .+$/, 'Số $2 $1 cần có thêm là').replace(/ dài bao nhiêu (xăng-ti-mét|mét)$/, ' dài là').replace(/bao nhiêu tiền/, 'số tiền là').replace(/bao nhiêu /, 'số ');
    if (!/ là$/.test(s)) s += ' là';
    return TV.cap(s.trim()) + ':';
  }
  function baiGiai() {
    const type = pick(['bot', 'them', 'gop', 'tach', 'nhieu', 'it', 'honkem', 'bot', 'nhieu', 'it']);
    const meas = Math.random() < 0.25 ? pick(['kg', 'l']) : null;
    const q = TV.wordProblem(Object.assign({ range: 'r100', types: [type] }, meas ? { meas } : {}));
    const wp = q.wp, ans = +q.answer;
    const unitFull = wp.unit;
    const unitShort = meas ? unitFull : unitFull.split(' ')[0];
    const lg = loiGiai(q.text);
    const hoi = (q.text.match(/Hỏi [^?]+\?/) || [''])[0];
    const lgWrong = lg.replace(/ là:$/, '.');
    const e1 = `${wp.a} + ${wp.b}`, e2 = `${Math.max(wp.a, wp.b)} ${M} ${Math.min(wp.a, wp.b)}`;
    const wrongVal = wp.op === '+' ? Math.abs(wp.a - wp.b) : wp.a + wp.b;
    return {
      text: `${q.text}`, guide: 'hk_baigiai', layout: 'baigiai',
      fields: [
        { kind: 'choice', label: 'Câu lời giải:', choices: shuffle(uniq([lg, lgWrong, hoi])), answer: lg, pts: 0.25 },
        { kind: 'choice', label: 'Phép tính:', choices: shuffle([e1, e2]), answer: wp.expr, pts: 0.25 },
        { kind: 'num', label: `Kết quả (${unitShort}):`, answer: String(ans), pts: 0.25 },
        { kind: 'choice', label: 'Đáp số:', choices: shuffle([`${ans} ${unitFull}`, `${ans}`, `${wrongVal} ${unitFull}`]), answer: `${ans} ${unitFull}`, pts: 0.25 },
      ],
      explain: `${q.explain}<div class="baigiai-mau"><b>Bài giải</b><br>${lg}<br>${wp.expr} = ${ans} (${unitShort})<br>Đáp số: ${ans} ${unitFull}.</div>`,
      guide2: 'hk_loivan',
    };
  }
  function soChuSo(fixK) {
    const v = fixK ? 'tong' : pick(['tong', 'tong', 'hieu', 'khac']);
    let a, b, cond, exA, exB;
    if (v === 'tong') {
      const k = fixK || R(5, 17);
      if (k >= 10) { a = 90 + (k - 9); b = (k - 9) * 10 + 9; exA = `Hàng chục lớn nhất là 9, hàng đơn vị là ${k} ${M} 9 = ${k - 9} → <b>${a}</b>.`; exB = `Hàng đơn vị lớn nhất là 9, nên hàng chục bé nhất là ${k} ${M} 9 = ${k - 9} → <b>${b}</b> (thử hàng chục bé hơn thì hàng đơn vị phải lớn hơn 9, không được).`; }
      else { a = k * 10; b = 10 + (k - 1); exA = `Hàng chục lớn nhất có thể là ${k} (vì ${k} + 0 = ${k}), hàng đơn vị là 0 → <b>${a}</b>.`; exB = `Hàng chục bé nhất là 1, hàng đơn vị là ${k} ${M} 1 = ${k - 1} → <b>${b}</b>.`; }
      cond = `tổng hai chữ số bằng ${k}`;
    } else if (v === 'hieu') {
      const k = R(2, 7);
      a = 90 + (9 - k); b = 10 + (1 + k);
      cond = `hai chữ số hơn kém nhau ${k} đơn vị`;
      exA = `Hàng chục lớn nhất là 9; chữ số còn lại là 9 ${M} ${k} = ${9 - k} → <b>${a}</b>.`;
      exB = `Hàng chục bé nhất là 1; chữ số còn lại là 1 + ${k} = ${1 + k} (không lấy 1 ${M} ${k} được) → <b>${b}</b>.`;
    } else {
      a = 98; b = 10; cond = 'hai chữ số khác nhau';
      exA = 'Hàng chục lớn nhất là 9, hàng đơn vị lớn nhất mà khác 9 là 8 → <b>98</b>.'; exB = 'Hàng chục bé nhất là 1, hàng đơn vị bé nhất mà khác 1 là 0 → <b>10</b>.';
    }
    const ck = (n) => `${Math.floor(n / 10)} và ${n % 10}`;
    return {
      text: 'Viết số thích hợp vào chỗ chấm:', guide: 'hk_sochuso',
      fields: [{ kind: 'num', label: `a) Số lớn nhất có hai chữ số mà ${cond} là:`, answer: String(a) }, { kind: 'num', label: `b) Số bé nhất có hai chữ số mà ${cond} là:`, answer: String(b) }],
      explain: `<p>a) ${exA}</p><p>b) ${exB}</p><p>Thử lại: ${a} có hai chữ số ${ck(a)}; ${b} có hai chữ số ${ck(b)} – đều đúng điều kiện "${cond}".</p>`,
    };
  }
  function thayDoi() {
    const v = pick(['tong', 'tong', 'hieu', 'nguoc']);
    if (v === 'tong') {
      for (;;) {
        const S0 = R(30, 90), a = R(3, 25), b = R(3, 30), up1 = Math.random() < 0.6, dn2 = Math.random() < 0.7;
        const r = S0 + (up1 ? a : -a) + (dn2 ? -b : b); if (r < 1 || r > 100 || a === b || S0 + (up1 ? a : 0) > 100 || S0 + (dn2 ? 0 : b) > 100) continue;
        const x = R(5, S0 - 5), y = S0 - x; if (!up1 && x - a < 0) continue; if (up1 && x + a > 100) continue; if (!dn2 && y + b > 100) continue; if (dn2 && y - b < 0) continue;
        const e = `${S0} ${up1 ? '+' : M} ${a} ${dn2 ? M : '+'} ${b}`;
        return { text: `Hai số có tổng bằng ${S0}. Nếu ${up1 ? 'tăng' : 'giảm'} số hạng thứ nhất ${up1 ? 'thêm' : 'đi'} ${a} đơn vị và ${dn2 ? 'giảm' : 'tăng'} số hạng thứ hai ${dn2 ? 'đi' : 'thêm'} ${b} đơn vị thì tổng mới là:`, guide: 'hk_thaydoi',
          fields: [{ kind: 'num', label: 'Tổng mới là:', answer: String(r) }],
          explain: `<p>Số hạng thứ nhất ${up1 ? 'thêm' : 'bớt'} ${a} → tổng ${up1 ? 'thêm' : 'bớt'} ${a}. Số hạng thứ hai ${dn2 ? 'bớt' : 'thêm'} ${b} → tổng ${dn2 ? 'bớt' : 'thêm'} ${b}.</p><p>Tổng mới: ${e} = <b>${r}</b>.</p><p>Thử với hai số thật: ${x} + ${y} = ${S0}. Đổi đi: ${up1 ? x + a : x - a} + ${dn2 ? y - b : y + b} = ${r} ✓</p>` };
      }
    }
    if (v === 'hieu') {
      for (;;) {
        const H0 = R(15, 60), k = R(3, 15), w = pick(['bitru+', 'tru-', 'tru+']);
        const r = w === 'tru+' ? H0 - k : H0 + k; if (r < 1) continue;
        const sbt = H0 + R(10, 30), st = sbt - H0; if (w === 'tru-' && st - k < 0) continue; if (sbt + k > 100 || r > 100) continue;
        const txt = { 'bitru+': `tăng số bị trừ thêm ${k} đơn vị và giữ nguyên số trừ`, 'tru-': `giảm số trừ đi ${k} đơn vị và giữ nguyên số bị trừ`, 'tru+': `tăng số trừ thêm ${k} đơn vị và giữ nguyên số bị trừ` }[w];
        const why = { 'bitru+': `Số bị trừ thêm ${k} thì hiệu cũng thêm ${k}`, 'tru-': `Số trừ <b>bớt</b> ${k} thì bị trừ đi ít hơn, nên hiệu <b>thêm</b> ${k}`, 'tru+': `Số trừ <b>thêm</b> ${k} thì bị trừ đi nhiều hơn, nên hiệu <b>bớt</b> ${k}` }[w];
        const s2 = w === 'bitru+' ? sbt + k : sbt, t2 = w === 'tru-' ? st - k : w === 'tru+' ? st + k : st;
        return { text: `Hiệu của hai số là ${H0}. Nếu ${txt} thì hiệu mới là:`, guide: 'hk_thaydoi',
          fields: [{ kind: 'num', label: 'Hiệu mới là:', answer: String(r) }],
          explain: `<p>${why}: ${H0} ${w === 'tru+' ? M : '+'} ${k} = <b>${r}</b>.</p><p>Thử với hai số thật: ${sbt} ${M} ${st} = ${H0}. Đổi đi: ${s2} ${M} ${t2} = ${r} ✓</p>` };
      }
    }
    for (;;) {
      const x = R(10, 60), a = R(5, 30), b = R(5, 30), c = x + a - b; if (c < 1 || x + a > 99) continue;
      return { text: `Tìm một số, biết rằng lấy số đó cộng với ${a} rồi trừ đi ${b} thì được ${c}.`, guide: 'hk_nguoc',
        fields: [{ kind: 'num', label: 'Số đó là:', answer: String(x) }],
        explain: `<p>Đi ngược từ kết quả ${c}:</p><p>Trước khi trừ ${b}: ${c} + ${b} = ${c + b}.</p><p>Trước khi cộng ${a}: ${c + b} ${M} ${a} = <b>${x}</b>.</p><p>Thử lại: ${x} + ${a} = ${x + a}; ${x + a} ${M} ${b} = ${c} ✓</p>` };
    }
  }

  /* ---------- dựng đề (có thể cố định bằng hạt giống) ---------- */
  function seeded(seed, fn) {
    const old = Math.random; let s = seed >>> 0;
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = old; }
  }
  TV.seeded = seeded;
  const fin = (it, no, pts) => {
    it.no = no; it.pts = pts;
    const free = it.fields.filter((f) => f.pts === undefined);
    const used = it.fields.reduce((a, f) => a + (f.pts || 0), 0);
    free.forEach((f) => { f.pts = (pts - used) / free.length; });
    return it;
  };
  TV.finItem = fin;
  // Phần I: 8 ô, mỗi ô chọn một dạng (giống thứ tự đề thật)
  const SLOT = [['docso', 'docso', 'sosanh'], ['ketqua'], ['thanhphan', 'thanhphan', 'timso'], ['lonnhat'], ['daytinh'], ['hinh'], ['loivan'], ['donvi', 'donvi', 'giochieu']];
  TV.buildToanHK1 = function (seed) {
    return seeded(seed || (Date.now() % 1e9), () => ({
      mon: 'toan', ten: 'Đề ôn tập cuối học kì I – Toán lớp 2', thoigian: 40,
      parts: [
        { ten: 'PHẦN I. TRẮC NGHIỆM (4 điểm)', hd: 'Chọn chữ cái đặt trước câu trả lời đúng (mỗi câu 0,5 điểm).', items: SLOT.map((s, i) => fin(T[pick(s)](), `Câu ${i + 1}`, 0.5)) },
        { ten: 'PHẦN II. TỰ LUẬN (6 điểm)', hd: '', items: [fin(datTinh(), 'Bài 1 (2 điểm)', 2), fin(lich(), 'Bài 2 (2 điểm)', 2), fin(baiGiai(), 'Bài 3 (1 điểm)', 1), fin(soChuSo(), 'Bài 4 (0,5 điểm)', 0.5), fin(thayDoi(), 'Bài 5 (0,5 điểm)', 0.5)] },
      ],
    }));
  };
  // phiếu luyện một dạng: n câu cùng dạng
  const MAKERS = { hk_docso: T.docso, hk_ketqua: T.ketqua, hk_thanhphan: T.thanhphan, hk_lonnhat: T.lonnhat, hk_daytinh: T.daytinh, hk_hinh: T.hinh, hk_loivan: T.loivan, hk_baychu: T.baychu, hk_donvi: T.donvi, hk_giochieu: T.giochieu, hk_timso: T.timso, hk_sosanh: T.sosanh,
    hk_dattinh: datTinh, hk_lich: lich, hk_baigiai: baiGiai, hk_sochuso: soChuSo, hk_thaydoi: thayDoi, hk_nguoc: thayDoi };
  TV.OT = { mcq, numChoices, fin, seeded, uniq, guide, loiGiai, S, calc };
  TV.toanMakers = MAKERS; TV.toanT = T; TV.toanII = { datTinh, lich, baiGiai, soChuSo, thayDoi };
  TV.buildPractice = function (gid, n) {
    const mk = MAKERS[gid] || (TV.tvMakers && TV.tvMakers[gid]);
    const items = []; let guard = 0;
    while (items.length < n && guard++ < 80) {
      let it = mk(); if (gid === 'hk_nguoc' && it.guide !== 'hk_nguoc') continue;
      if (gid === 'hk_thaydoi' && it.guide !== 'hk_thaydoi') continue;
      if (guard < 40 && items.some((x) => x.text === it.text && JSON.stringify(x.fields.map((f) => f.answer)) === JSON.stringify(it.fields.map((f) => f.answer)))) continue;
      const fixed = it.fields.every((f) => f.pts !== undefined) ? it.fields.reduce((a, f) => a + f.pts, 0) : 1;
      items.push(fin(it, `Câu ${items.length + 1}`, fixed));
    }
    return { mon: G[gid].mon, ten: 'Phiếu luyện: ' + G[gid].ten, practice: gid, parts: [{ ten: '', hd: '', items }] };
  };

  /* Đề của trường con mang về (cuối HK1, Đề số 2) – số liệu giữ nguyên để con làm lại và xem lời giải.
     Phương án nhiễu ở vài câu và hình vẽ câu 6 được vẽ lại, có thể khác bản giấy. */
  TV.buildDeTruong = function () {
    return seeded(20262, () => {
      const c = (no, text, ch, ans, ex, g, extra) => fin(mcq(text, ch, ans, ex, g, extra), no, 0.5);
      const hinh6 = H.collinear(['A', 'B', 'C', 'D'], [0, 1, 2]);
      const truong = {
        text: 'Cửa hàng có 45 quả dưa hấu. Cửa hàng đã bán 18 quả dưa hấu. Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?', guide: 'hk_baigiai', layout: 'baigiai',
        fields: [
          { kind: 'choice', label: 'Câu lời giải:', choices: ['Cửa hàng còn lại số quả dưa hấu là:', 'Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?', 'Cửa hàng còn lại số quả dưa hấu.'], answer: 'Cửa hàng còn lại số quả dưa hấu là:', pts: 0.25 },
          { kind: 'choice', label: 'Phép tính:', choices: ['45 + 18', `45 ${M} 18`], answer: `45 ${M} 18`, pts: 0.25 },
          { kind: 'num', label: 'Kết quả (quả):', answer: '27', pts: 0.25 },
          { kind: 'choice', label: 'Đáp số:', choices: ['27 quả dưa hấu', '27', '63 quả dưa hấu'], answer: '27 quả dưa hấu', pts: 0.25 },
        ],
        explain: `<p class="hint">💡 Đề hỏi số dưa hấu <b>còn lại</b> sau khi bán – phần bé hơn → làm phép <b>trừ</b>.</p>${H.bar({ type: 'pw', a: 27, b: 18, la: 'còn lại', lb: 'đã bán', ask: 'a' })}<div class="baigiai-mau"><b>Bài giải</b><br>Cửa hàng còn lại số quả dưa hấu là:<br>45 ${M} 18 = 27 (quả)<br>Đáp số: 27 quả dưa hấu.</div>`,
      };
      const tongDoi = { text: 'Hai số có tổng bằng 56. Nếu tăng số hạng thứ nhất thêm 9 đơn vị và giảm số hạng thứ hai đi 23 đơn vị thì tổng mới là:', guide: 'hk_thaydoi',
        fields: [{ kind: 'num', label: 'Tổng mới là:', answer: '42' }],
        explain: `<p>Số hạng thứ nhất thêm 9 → tổng thêm 9. Số hạng thứ hai bớt 23 → tổng bớt 23.</p><p>Tổng mới: 56 + 9 ${M} 23 = 65 ${M} 23 = <b>42</b>.</p><p>Thử với hai số thật: 30 + 26 = 56. Đổi đi: 39 + 3 = 42 ✓</p>` };
      return {
        mon: 'toan', ten: 'Đề kiểm tra cuối học kì I – Đề số 2 (đề của trường, làm lại)', thoigian: 40, truong: true,
        parts: [
          { ten: 'PHẦN I. TRẮC NGHIỆM (4 điểm)', hd: 'Khoanh vào chữ cái đặt trước câu trả lời đúng.', items: [
            c('Câu 1', 'Số tám mươi lăm viết là:', ['805', '58', '85', '850'], '85', '<p>"tám mươi" là 8 chục, "lăm" là 5 đơn vị → <b>85</b>. 805 và 850 là số có ba chữ số; 58 là đảo ngược.</p>', 'hk_docso'),
            c('Câu 2', 'Phép tính nào dưới đây có kết quả bé nhất?', [`15 ${M} 8`, `14 ${M} 6`, `13 ${M} 4`, `12 ${M} 3`], `15 ${M} 8`, `<p>Tính hết: 15 ${M} 8 = 7; 14 ${M} 6 = 8; 13 ${M} 4 = 9; 12 ${M} 3 = 9.</p><p>Bé nhất là 7 → chọn <b>15 ${M} 8</b>. Đừng chọn theo số to hay nhỏ trong phép tính.</p>`, 'hk_ketqua'),
            c('Câu 3', 'Số bị trừ là 75, số trừ là 32. Hiệu là:', ['107', '43', '53', '33'], '43', `<p>Hiệu = số bị trừ ${M} số trừ: 75 ${M} 32 = <b>43</b>. Chọn 107 là đã cộng nhầm.</p>`, 'hk_thanhphan'),
            c('Câu 4', 'Số bé nhất trong các số 56, 65, 50, 60 là:', ['56', '65', '60', '50'], '50', '<p>Hàng chục: 5 bé hơn 6 → còn 56 và 50. So hàng đơn vị: 0 < 6 → <b>50</b>.</p>', 'hk_lonnhat'),
            c('Câu 5', 'Dãy tính nào dưới đây có kết quả bằng 31?', [`35 ${M} 12 + 8`, `40 ${M} 12 + 5`, `20 + 15 ${M} 6`, `45 ${M} 20 + 8`], `35 ${M} 12 + 8`, `<p>Tính từ trái sang phải: 35 ${M} 12 = 23; 23 + 8 = <b>31</b> ✓. (40 ${M} 12 + 5 = 33; 20 + 15 ${M} 6 = 29; 45 ${M} 20 + 8 = 33.)</p>`, 'hk_daytinh'),
            c('Câu 6', 'Quan sát hình vẽ. Ba điểm nào dưới đây thẳng hàng?', ['A, B, D', 'B, C, D', 'A, C, D', 'A, B, C'], 'A, B, C', '<p>Đặt thước qua A và B: C nằm trên mép thước, D nằm ngoài → <b>A, B, C</b> thẳng hàng.</p>', 'hk_hinh', { visual: hinh6 }),
            c('Câu 7', 'Lan có 18 nhãn vở, Hà có nhiều hơn Lan 7 nhãn vở. Hỏi Hà có bao nhiêu nhãn vở?', ['11 nhãn vở', '25 nhãn vở', '24 nhãn vở', '26 nhãn vở'], '25 nhãn vở', `<p class="hint">💡 Người được hỏi là <b>Hà</b>, mà Hà có <b>nhiều hơn</b> → Hà là phần lớn → cộng.</p>${H.bar({ type: 'cmp', big: 25, small: 18, lbig: 'Hà', lsmall: 'Lan', ask: 'big' })}<p>18 + 7 = <b>25 nhãn vở</b>.</p>`, 'hk_loivan'),
            c('Câu 8', 'Đơn vị nào dưới đây dùng để đo cân nặng?', ['cm', 'l', 'kg', 'giờ'], 'kg', '<p>kg (ki-lô-gam) đo cân nặng; l đo lượng nước; cm đo độ dài; giờ đo thời gian → <b>kg</b>.</p>', 'hk_donvi'),
          ] },
          { ten: 'PHẦN II. TỰ LUẬN (6 điểm)', hd: '', items: [
            fin(datTinh([[28, '+', 45], [39, '+', 7], [61, '-', 24], [83, '-', 9]]), 'Bài 1 (2 điểm)', 2),
            fin(lich(11, 5), 'Bài 2 (2 điểm)', 2),
            fin(truong, 'Bài 3 (1 điểm)', 1),
            fin(soChuSo(12), 'Bài 4 (0,5 điểm)', 0.5),
            fin(tongDoi, 'Bài 5 (0,5 điểm)', 0.5),
          ] },
        ],
      };
    });
  };
  TV.TOAN_DE_COUNT = 10;
})();
