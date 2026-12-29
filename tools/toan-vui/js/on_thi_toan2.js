/* Xứ Sở Toán Vui – Ôn thi CUỐI HỌC KÌ II: TOÁN 2 (KNTT)
   Khuôn đề giữ như đề của trường ở kì I: 8 câu trắc nghiệm (4 điểm) + 5 bài tự luận (6 điểm).
   Nội dung kì II: số đến 1000, cộng trừ trong phạm vi 1000 (nhớ tối đa 1 lần), bảng nhân chia 2 và 5,
   dm – m – km, khối trụ / khối cầu, đường gấp khúc, đồng hồ (15, 30 phút), tiền, biểu đồ tranh, chắc chắn / có thể / không thể. */
(function () {
  'use strict';
  const TV = window.TV, H = TV.H;
  const { R, pick, shuffle } = TV;
  const { mcq, numChoices, fin, seeded, uniq, guide, loiGiai, S, calc } = TV.OT;
  const M = '−';

  /* ---------- Sổ tay dạng bài kì II ---------- */
  guide('hk2_so3cs', { ten: 'Đọc, viết, cấu tạo số có ba chữ số', nhan: 'Đọc số, viết số, số gồm … trăm … chục … đơn vị, viết số thành tổng.',
    buoc: ['Chia số thành 3 hàng: <b>trăm – chục – đơn vị</b>. 473 = 4 trăm, 7 chục, 3 đơn vị = 400 + 70 + 3.', 'Đọc lần lượt: "bốn trăm bảy mươi ba". Hàng chục là 0 thì đọc "<b>linh</b>": 403 = bốn trăm linh ba.', 'Viết từ lời đọc: viết đủ <b>3 chữ số</b>; hàng nào không có thì viết <b>0</b> (bảy trăm linh năm = 705; tám trăm = 800).'],
    bay: ['Viết "bảy trăm linh năm" thành 75 hoặc 7005.', 'Viết 732 thành 700 + 300 + 2 là sai; phải là 700 + 30 + 2.', 'Quên chữ "linh" khi đọc 403.'], vd: '832 = 800 + 30 + 2, đọc là tám trăm ba mươi hai.' });
  guide('hk2_sosanh', { ten: 'So sánh, sắp xếp số có ba chữ số', nhan: 'Điền >, <, =; tìm số lớn nhất / bé nhất; sắp xếp từ bé đến lớn.',
    buoc: ['So sánh <b>hàng trăm</b> trước.', 'Hàng trăm bằng nhau → so <b>hàng chục</b>; hàng chục bằng nhau → so <b>hàng đơn vị</b>.', 'Sắp xếp: tìm số bé nhất trước, gạch đi, tìm số bé nhất trong các số còn lại…', 'Đọc lại đề: từ bé đến lớn hay từ lớn đến bé?'],
    bay: ['Nhìn chữ số cuối to (199) mà nghĩ số lớn hơn 760.', 'Sắp xếp ngược chiều đề yêu cầu.'], vd: '757, 753, 843, 841: hàng trăm 7 < 8; 753 < 757 (3 < 7) → bé nhất là 753.' });
  guide('hk2_nhanchia', { ten: 'Bảng nhân, bảng chia 2 và 5', nhan: 'Tính 5 × 7, 18 : 2; tìm số trong ô (2 × □ = 18); gọi tên thừa số, tích, số bị chia, số chia, thương.',
    buoc: ['Thuộc bảng nhân 2, nhân 5. Bảng chia là bảng nhân <b>đọc ngược</b>: 2 × 9 = 18 nên 18 : 2 = 9.', 'Ô trống trong phép nhân: nhẩm "2 nhân mấy bằng 18?" → 9.', 'Tên gọi: thừa số × thừa số = <b>tích</b>; số bị chia : số chia = <b>thương</b>.'],
    bay: ['Nhầm 5 × 7 với 5 + 7.', 'Gọi kết quả phép chia là "tích" (phải là thương).'], vd: '15 : 5 = 3: 15 là số bị chia, 5 là số chia, 3 là thương.' });
  guide('hk2_dodai', { ten: 'Đơn vị đo độ dài: cm, dm, m, km', nhan: 'Đổi đơn vị, chọn đơn vị phù hợp, tính với đơn vị.',
    buoc: ['Nhớ: <b>1 dm = 10 cm</b>; <b>1 m = 10 dm = 100 cm</b>; <b>1 km = 1000 m</b>.', 'Chọn đơn vị: vật nhỏ cầm tay → cm; gang tay → dm; bảng lớp, cửa, sân → m; quãng đường đi xe → km.', 'Tính với đơn vị: tính như số rồi viết đơn vị ở kết quả (20 km − 8 km = 12 km).'],
    bay: ['Viết 1 m = 10 cm.', 'Chọn km cho chiếc bút, cm cho quãng đường.'], vd: '2 m = 200 cm; 5 dm = 50 cm.' });
  guide('hk2_khanang', { ten: 'Chắc chắn, có thể, không thể', nhan: 'Lấy một vật từ túi/hộp mà không nhìn, hỏi việc đó chắc chắn, có thể hay không thể.',
    buoc: ['Đếm xem trong túi có những màu nào.', 'Túi <b>toàn</b> màu đó → <b>chắc chắn</b>.', 'Túi có màu đó <b>và cả màu khác</b> → <b>có thể</b>.', 'Túi <b>không có</b> màu đó → <b>không thể</b>.'],
    bay: ['Thấy nhiều bóng đỏ thì nói "chắc chắn" lấy được đỏ (chỉ là "có thể" nếu còn màu khác).'], vd: 'Túi có 3 bóng đỏ, 2 bóng xanh: lấy được bóng đỏ là <b>có thể</b>; lấy được bóng vàng là <b>không thể</b>.' });
  guide('hk2_hinh', { ten: 'Hình khối, đường gấp khúc, tứ giác', nhan: 'Nhận dạng khối trụ, khối cầu, khối hộp; tính độ dài đường gấp khúc; đếm cạnh.',
    buoc: ['Khối <b>cầu</b>: tròn như quả bóng. Khối <b>trụ</b>: như lon nước, hai đáy tròn. Khối <b>hộp chữ nhật</b>: như hộp bánh. Khối <b>lập phương</b>: như con xúc xắc.', 'Độ dài đường gấp khúc = <b>cộng độ dài tất cả các đoạn</b>, ghi đơn vị.', 'Tứ giác có 4 cạnh, 4 đỉnh.'],
    bay: ['Bỏ sót một đoạn khi cộng đường gấp khúc.', 'Nhầm khối trụ với khối hộp.'], vd: 'Đường gấp khúc 5 cm, 7 cm, 4 cm dài 5 + 7 + 4 = 16 cm.' });
  guide('hk2_lvnhanchia', { ten: 'Bài toán nhân, chia', nhan: '"Mỗi … có …, hỏi … có bao nhiêu" hoặc "chia đều", "mỗi hàng/mỗi hộp … được mấy hàng/hộp".',
    buoc: ['"<b>Mỗi</b> hộp 5 cái, <b>4 hộp</b> có bao nhiêu?" → nhiều nhóm bằng nhau gộp lại → <b>nhân</b>: 5 × 4 (5 được lấy 4 lần).', '"Có 20 cái, <b>chia đều</b> cho 5 bạn, mỗi bạn mấy cái?" → <b>chia</b>: 20 : 5.', '"Có 20 cái, <b>mỗi hộp 5 cái</b>, được mấy hộp?" → cũng là <b>chia</b>: 20 : 5.'],
    bay: ['Thấy hai số là cộng: 5 + 4.', 'Viết 4 × 5 khi đề là "mỗi hộp 5 cái, 4 hộp" – sách viết 5 × 4.'], vd: 'Mỗi bàn tay có 5 ngón, 7 bàn tay có 5 × 7 = 35 ngón tay.' });
  guide('hk2_giotien', { ten: 'Đồng hồ và tiền Việt Nam', nhan: 'Đọc giờ có 15 phút, 30 phút; đếm tiền; trả lại tiền thừa.',
    buoc: ['Kim ngắn chỉ <b>giờ</b>, kim dài chỉ <b>phút</b>: kim dài ở số 3 → 15 phút; số 6 → 30 phút; số 12 → giờ đúng.', 'Kim ngắn nằm <b>giữa</b> hai số thì đọc số mà kim ngắn <b>vừa đi qua</b> (giữa 4 và 5 → 4 giờ …; giữa 12 và 1 → 12 giờ …).', 'Tiền: cộng mệnh giá các tờ. Trả lại = tiền đưa − giá tiền.'],
    bay: ['Đọc kim dài ở số 3 là "3 phút".', 'Kim ngắn giữa 4 và 5 lại đọc 5 giờ (phải là 4 giờ …).'], vd: 'Kim ngắn giữa 6 và 7, kim dài chỉ 6 → 6 giờ 30 phút.' });
  guide('hk2_dattinh', { ten: 'Đặt tính rồi tính trong phạm vi 1000', nhan: 'Cộng, trừ số có ba chữ số (có nhớ một lần).',
    buoc: ['Viết thẳng cột: <b>đơn vị – chục – trăm</b> thẳng nhau; số có hai chữ số lùi sang phải.', 'Tính từ <b>phải sang trái</b>: đơn vị → chục → trăm.', 'Cộng được 10 trở lên: viết chữ số đơn vị, <b>nhớ 1</b> sang hàng bên trái. Trừ không đủ: mượn 10, rồi <b>nhớ 1</b> cộng vào số trừ ở hàng bên trái.'],
    bay: ['Số có hai chữ số (85) viết thẳng dưới hàng trăm.', 'Quên nhớ ở hàng chục: 456 + 237 ra 683.'], vd: '456 + 237: 6 + 7 = 13, viết 3 nhớ 1; 5 + 3 = 8, thêm 1 = 9; 4 + 2 = 6 → <b>693</b>.' });
  guide('hk2_bieudo', { ten: 'Biểu đồ tranh', nhan: 'Bảng có hàng hình vẽ, mỗi hình chỉ 1 đơn vị.',
    buoc: ['Đọc dòng chú thích: <b>mỗi hình là mấy</b>?', 'Đếm hình từng hàng, ghi số bên cạnh.', 'Nhiều nhất / ít nhất: so các số. Hơn kém: lấy số lớn trừ số bé. Tất cả: cộng các hàng.'],
    bay: ['Đếm sót hình cuối hàng.', 'Hỏi "nhiều hơn bao nhiêu" lại cộng.'], vd: 'Tổ 2 có 8 cây, tổ 3 có 5 cây: tổ 2 nhiều hơn 8 − 5 = 3 cây.' });
  guide('hk2_ghepso', { ten: 'Lập số từ các chữ số cho trước', nhan: '"Từ ba thẻ số 5, 0, 8 lập số lớn nhất / bé nhất có ba chữ số (mỗi thẻ dùng một lần)".',
    buoc: ['<b>Lớn nhất</b>: xếp chữ số từ <b>lớn đến bé</b> (8, 5, 0 → 850).', '<b>Bé nhất</b>: xếp từ bé đến lớn, nhưng <b>chữ số 0 không đứng đầu</b>: đặt chữ số bé nhất khác 0 lên hàng trăm, rồi đến 0 (→ 508).', 'Kiểm tra: dùng đủ các thẻ, mỗi thẻ một lần.'],
    bay: ['Viết 058 – không phải số có ba chữ số.', 'Dùng một thẻ hai lần (558).'], vd: 'Thẻ 3, 9, 1: lớn nhất 931, bé nhất 139.' });
  guide('hk2_haibuoc', { ten: 'Bài toán hai bước (nâng cao)', nhan: 'Đề có hai việc nối nhau: chia vào hộp rồi biếu đi, hoặc nhân rồi thêm.',
    buoc: ['Đọc câu hỏi cuối: đề hỏi gì?', 'Tìm <b>cái chưa biết ở giữa</b> trước (ví dụ: có mấy hộp).', 'Dùng kết quả đó làm bước hai. Viết 2 câu lời giải, 2 phép tính.'],
    bay: ['Lấy luôn số ban đầu trừ số hộp biếu (20 − 2), không đổi ra số hộp trước.'], vd: '20 cái bánh, mỗi hộp 5 cái → 20 : 5 = 4 hộp; biếu 2 hộp → còn 4 − 2 = 2 hộp.' });

  guide('hk2_baigiai', Object.assign({}, TV.GUIDES.hk_baigiai, { ten: 'Bài giải trong phạm vi 1000 (cộng, trừ, nhân, chia)', vd: 'Mỗi hộp 5 cái bánh, 4 hộp có bao nhiêu? Bài giải: 4 hộp có số cái bánh là: 5 × 4 = 20 (cái). Đáp số: 20 cái bánh.' }));

  /* ---------- Phần I: lấy từ bộ sinh câu hỏi của ứng dụng ---------- */
  const fromSK = (ids, levels, g, text) => {
    for (let k = 0; k < 40; k++) {
      const id = pick(ids), q = TV.SK[id].gen(pick(levels));
      if (q.svgChoices || q.choices.length < 2) continue;
      const choices = q.choices.map(String);
      const unit = q.unit && q.numeric ? ' ' + q.unit : '';
      return mcq(text ? text(q) : q.text, unit ? choices.map((c) => c + unit) : choices, q.answer + unit, q.explain, g, q.visual ? { visual: q.visual } : undefined);
    }
    throw new Error('fromSK ' + ids);
  };
  const T2 = {
    so3cs: () => fromSK(['so3cs', 'tong_tcd', 'tron_tram_chuc'], [1, 2], 'hk2_so3cs'),
    sosanh: () => fromSK(['sosanh1000'], [2, 3], 'hk2_sosanh'),
    nhanchia: () => fromSK(['nhan_chia_25', 'thanh_phan_chia', 'nhan_chia_25'], [1, 3], 'hk2_nhanchia'),
    dodai: () => fromSK(['do_dai'], [1, 3], 'hk2_dodai'),
    khanang: () => fromSK(['kha_nang'], [1, 2, 3], 'hk2_khanang'),
    hinh: () => fromSK(['hinh_khoi', 'gap_khuc', 'hinh_khoi'], [2], 'hk2_hinh'),
    lvnhanchia: () => fromSK(['lv_nhanchia'], [1, 2, 3], 'hk2_lvnhanchia'),
    giotien: () => (Math.random() < 0.5 ? fromSK(['doc_gio'], [2, 3], 'hk2_giotien') : fromSK(['tien'], [2], 'hk2_giotien')),
  };

  /* ---------- Phần II ---------- */
  function datTinh2(fixed) {
    const specs = [['+', { aMin: 101, aMax: 699, bMin: 101, bMax: 399, max: 999, carry: [1, 1] }], ['+', { aMin: 101, aMax: 899, bMin: 12, bMax: 98, max: 999, carry: [1, 1] }],
      ['-', { aMin: 300, aMax: 999, bMin: 101, bMax: 599, max: 999, carry: [1, 1] }], ['-', { aMin: 200, aMax: 999, bMin: 12, bMax: 98, max: 999, carry: [1, 1] }]];
    const ps = fixed ? fixed.map(([a, o, b]) => ({ a, b, o, r: calc(a, o, b) })) : specs.map(([o, s]) => { const [a, b] = TV.pair(o, s); return { a, b, o, r: calc(a, o, b) }; });
    const L = 'abcd';
    return { text: 'Đặt tính rồi tính:', guide: 'hk2_dattinh', layout: 'dattinh',
      visual: `<div class="dt4">${ps.map((p, i) => `<div><b>${L[i]})</b> ${p.a} ${S(p.o)} ${p.b}</div>`).join('')}</div>`,
      fields: ps.map((p, i) => ({ kind: 'num', label: `${L[i]}) ${p.a} ${S(p.o)} ${p.b} =`, answer: String(p.r), dt: [p.a, p.b, S(p.o)] })),
      explain: ps.map((p, i) => `<h4>${L[i]}) ${p.a} ${S(p.o)} ${p.b}</h4>${TV.colExplain(p.a, p.b, p.o, p.r)}`).join('') };
  }
  const BD = [
    { de: 'Biểu đồ tranh dưới đây cho biết số cây mỗi tổ trồng được (mỗi 🌳 là 1 cây).', icon: '🌳', labels: ['Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4'], dv: 'cây', ai: 'Tổ', ng: 'tổ', viec: 'trồng được' },
    { de: 'Biểu đồ tranh dưới đây cho biết số bông hoa giấy mỗi bạn làm được (mỗi 🌸 là 1 bông).', icon: '🌸', labels: ['Lan', 'Minh', 'Hà', 'Nam'], dv: 'bông hoa', ai: 'Bạn', ng: 'bạn', viec: 'làm được' },
    { de: 'Biểu đồ tranh dưới đây cho biết số quyển truyện mỗi bạn đọc trong tháng (mỗi 📘 là 1 quyển).', icon: '📘', labels: ['An', 'Bình', 'Chi', 'Dũng'], dv: 'quyển truyện', ai: 'Bạn', ng: 'bạn', viec: 'đọc được' },
  ];
  function bieuDo() {
    const c = pick(BD);
    let ns; do { ns = c.labels.map(() => R(2, 9)); } while (new Set(ns).size < 4);
    const rows = c.labels.map((l, i) => ({ icon: c.icon, label: l, n: ns[i] }));
    const mx = Math.random() < 0.5, best = rows.slice().sort((a, b) => (mx ? b.n - a.n : a.n - b.n))[0];
    const one = pick(rows);
    const [x, y] = shuffle(rows).slice(0, 2).sort((a, b) => b.n - a.n);
    const tot = ns.reduce((a, b) => a + b, 0);
    const name = (r) => (c.ai === 'Tổ' ? r.label.toLowerCase() : 'bạn ' + r.label);
    return { text: c.de, guide: 'hk2_bieudo', visual: H.graph(rows),
      fields: [
        { kind: 'choice', label: `a) ${c.ai} nào ${c.viec} ${mx ? 'nhiều' : 'ít'} nhất?`, choices: c.labels.slice(), answer: best.label, pts: 0.5 },
        { kind: 'num', label: `b) ${TV.cap(name(one))} ${c.viec} mấy ${c.dv}?`, answer: String(one.n), pts: 0.5 },
        { kind: 'num', label: `c) ${TV.cap(name(x))} ${c.viec} nhiều hơn ${name(y)} mấy ${c.dv}?`, answer: String(x.n - y.n), pts: 0.5 },
        { kind: 'num', label: `d) Cả bốn ${c.ng} ${c.viec} tất cả bao nhiêu ${c.dv}?`, answer: String(tot), pts: 0.5 },
      ],
      explain: `<p>Đếm từng hàng: ${rows.map((r) => `${r.label}: ${r.n}`).join('; ')}.</p><p>a) ${mx ? 'Nhiều' : 'Ít'} nhất là <b>${best.label}</b> (${best.n}).</p><p>b) Hàng ${one.label} có <b>${one.n}</b> hình.</p><p>c) ${x.n} ${M} ${y.n} = <b>${x.n - y.n}</b>.</p><p>d) ${ns.join(' + ')} = <b>${tot}</b>.</p>` };
  }
  const NC = [ // [mỗi … có, đơn vị nhóm, đồ vật]
    ['hộp', 'cái bánh'], ['túi', 'quả cam'], ['bàn', 'bạn'], ['đĩa', 'quả táo'], ['can', 'lít nước'],
  ];
  function baiGiai2() {
    if (Math.random() < 0.4) {
      const [g, ob] = pick(NC), k = pick([2, 5]), n = R(3, 9), nhan = Math.random() < 0.55;
      const unitShort = ob === 'lít nước' ? 'l' : ob.split(' ')[0];
      const unitFull = ob === 'lít nước' ? 'l nước' : ob;
      const tong = k * n;
      const text = nhan ? (ob === 'bạn' ? `Mỗi bàn có ${k} bạn ngồi. Hỏi ${n} bàn như thế có bao nhiêu bạn?` : `Mỗi ${g} có ${k} ${ob === 'lít nước' ? 'l nước' : ob}. Hỏi ${n} ${g} như thế có bao nhiêu ${ob}?`)
        : (ob === 'bạn' ? `Có ${tong} bạn ngồi đều vào các bàn, mỗi bàn ${k} bạn. Hỏi có mấy bàn?` : (ob === 'lít nước' ? `Có ${tong} l nước rót đều vào các can, mỗi can ${k} l. Hỏi rót được mấy can?` : `Có ${tong} ${ob} xếp đều vào các ${g}, mỗi ${g} ${k} ${ob.split(' ')[0]}. Hỏi xếp được mấy ${g}?`));
      const expr = nhan ? `${k} × ${n}` : `${tong} : ${k}`, ans = nhan ? tong : n;
      const ansUnit = nhan ? unitFull : g, ansShort = nhan ? unitShort : g;
      const lg = nhan ? (ob === 'bạn' ? `${n} bàn có số bạn là:` : `${n} ${g} có số ${ob === 'lít nước' ? 'lít nước' : ob} là:`) : `Số ${g} là:`;
      const wrongE = nhan ? `${k} + ${n}` : `${tong} ${M} ${k}`, wrongV = nhan ? k + n : tong - k;
      return { text, guide: 'hk2_baigiai', guide2: 'hk2_lvnhanchia', layout: 'baigiai',
        fields: [
          { kind: 'choice', label: 'Câu lời giải:', choices: shuffle([lg, lg.replace(/ là:$/, '.'), (text.match(/Hỏi [^?]+\?/) || ['Hỏi?'])[0]]), answer: lg, pts: 0.25 },
          { kind: 'choice', label: 'Phép tính:', choices: shuffle([expr, wrongE]), answer: expr, pts: 0.25 },
          { kind: 'num', label: `Kết quả (${ansShort}):`, answer: String(ans), pts: 0.25 },
          { kind: 'choice', label: 'Đáp số:', choices: shuffle([`${ans} ${ansUnit}`, `${ans}`, `${wrongV} ${ansUnit}`]), answer: `${ans} ${ansUnit}`, pts: 0.25 },
        ],
        explain: `<p class="hint">💡 ${nhan ? `Có ${n} ${g}, mỗi ${g} ${k} → các nhóm bằng nhau gộp lại → <b>nhân</b>: ${k} được lấy ${n} lần.` : `Chia ${tong} thành các phần, mỗi phần ${k} → <b>chia</b>.`}</p><div class="baigiai-mau"><b>Bài giải</b><br>${lg}<br>${expr} = ${ans} (${ansShort})<br>Đáp số: ${ans} ${ansUnit}.</div>` };
    }
    const type = pick(['nhieu', 'it', 'bot', 'gop', 'honkem', 'nhieu', 'it']);
    const q = TV.wordProblem({ range: 'r1000', types: [type] });
    const wp = q.wp, ans = +q.answer, unitFull = wp.unit, unitShort = unitFull.split(' ')[0];
    const lg = loiGiai(q.text), hoi = (q.text.match(/Hỏi [^?]+\?/) || [''])[0];
    const e1 = `${wp.a} + ${wp.b}`, e2 = `${Math.max(wp.a, wp.b)} ${M} ${Math.min(wp.a, wp.b)}`;
    let wrongVal = wp.op === '+' ? Math.abs(wp.a - wp.b) : wp.a + wp.b;
    if (wrongVal < 1 || wrongVal > 1000 || wrongVal === ans) wrongVal = ans + (ans > 500 ? -10 : 10);
    return { text: q.text, guide: 'hk2_baigiai', guide2: 'hk_loivan', layout: 'baigiai',
      fields: [
        { kind: 'choice', label: 'Câu lời giải:', choices: shuffle(uniq([lg, lg.replace(/ là:$/, '.'), hoi])), answer: lg, pts: 0.25 },
        { kind: 'choice', label: 'Phép tính:', choices: shuffle([e1, e2]), answer: wp.expr, pts: 0.25 },
        { kind: 'num', label: `Kết quả (${unitShort}):`, answer: String(ans), pts: 0.25 },
        { kind: 'choice', label: 'Đáp số:', choices: shuffle([`${ans} ${unitFull}`, `${ans}`, `${wrongVal} ${unitFull}`]), answer: `${ans} ${unitFull}`, pts: 0.25 },
      ],
      explain: `${q.explain}<div class="baigiai-mau"><b>Bài giải</b><br>${lg}<br>${wp.expr} = ${ans} (${unitShort})<br>Đáp số: ${ans} ${unitFull}.</div>` };
  }
  function ghepSo(fixed) {
    let d;
    if (fixed) d = fixed; else do { d = [R(0, 9), R(1, 9), R(1, 9)]; if (Math.random() < 0.5) d[0] = R(1, 9); } while (new Set(d).size < 3);
    const desc = d.slice().sort((a, b) => b - a), lon = +desc.join('');
    const asc = d.slice().sort((a, b) => a - b); if (asc[0] === 0) { const t = asc[1]; asc[1] = 0; asc[0] = t; }
    const be = +asc.join(''), has0 = d.includes(0);
    const show = shuffle(d);
    return { text: `Cho ba thẻ số: ${show.map((x) => `<span class="the">${x}</span>`).join(' ')}. Dùng cả ba thẻ, mỗi thẻ một lần:`, guide: 'hk2_ghepso',
      fields: [{ kind: 'num', label: 'a) Số lớn nhất có ba chữ số lập được là:', answer: String(lon) }, { kind: 'num', label: 'b) Số bé nhất có ba chữ số lập được là:', answer: String(be) }],
      explain: `<p>a) Xếp chữ số từ lớn đến bé: <b>${lon}</b>.</p><p>b) Xếp từ bé đến lớn${has0 ? ', nhưng 0 không được đứng đầu: đưa chữ số bé nhất khác 0 lên hàng trăm' : ''}: <b>${be}</b>.</p>` };
  }
  function haiBuoc() {
    if (Math.random() < 0.5) {
      for (;;) {
        const k = pick([2, 5]), hop = R(4, 9), bieu = R(1, hop - 1), tong = k * hop;
        const [g, ob] = pick([['hộp', 'cái bánh'], ['khay', 'quả trứng'], ['túi', 'quả cam']]);
        if (tong > 50) continue;
        return { text: `Mẹ có ${tong} ${ob}, xếp đều vào các ${g}, mỗi ${g} ${k} ${ob.split(' ')[0]}. Mẹ đem biếu bà ${bieu} ${g}. Hỏi mẹ còn lại mấy ${g} ${ob.split(' ').slice(1).join(' ')}?`, guide: 'hk2_haibuoc',
          fields: [{ kind: 'num', label: `Số ${g} còn lại là:`, answer: String(hop - bieu) }],
          explain: `<p>Bước 1 – tìm số ${g}: ${tong} : ${k} = ${hop} (${g}).</p><p>Bước 2 – còn lại: ${hop} ${M} ${bieu} = <b>${hop - bieu}</b> (${g}).</p><p>Không lấy ${tong} ${M} ${bieu}: phải đổi ra số ${g} trước.</p>` };
      }
    }
    const k = pick([2, 5]), n = R(3, 9), them = R(3, 20);
    const [g, u, ob] = pick([['túi', 'kg', 'gạo'], ['bình', 'l', 'nước'], ['cuộn', 'm', 'dây']]);
    return { text: `Mỗi ${g} có ${k} ${u} ${ob}. Mẹ mua ${n} ${g} như thế và mua thêm ${them} ${u} ${ob} nữa. Hỏi mẹ mua tất cả bao nhiêu ${u === 'kg' ? 'ki-lô-gam' : u === 'l' ? 'lít' : 'mét'} ${ob}?`, guide: 'hk2_haibuoc',
      fields: [{ kind: 'num', label: `Mẹ mua tất cả (${u}):`, answer: String(k * n + them) }],
      explain: `<p>Bước 1 – ${n} ${g}: ${k} × ${n} = ${k * n} (${u}).</p><p>Bước 2 – thêm ${them} ${u}: ${k * n} + ${them} = <b>${k * n + them}</b> (${u}).</p>` };
  }

  /* ---------- dựng đề ---------- */
  TV.buildToanHK2 = function (seed) {
    return seeded(seed || (Date.now() % 1e9), () => {
      const order = ['so3cs', 'sosanh', 'nhanchia', 'dodai', ...shuffle(['khanang', 'hinh']), 'lvnhanchia', 'giotien'];
      const p1 = order.map((t, i) => fin(T2[t](), `Câu ${i + 1}`, 0.5));
      return { mon: 'toan', hk: 2, ten: 'Đề ôn tập cuối học kì II – Toán lớp 2', thoigian: 40,
        parts: [
          { ten: 'PHẦN I. TRẮC NGHIỆM (4 điểm)', hd: 'Chọn chữ cái đặt trước câu trả lời đúng (mỗi câu 0,5 điểm).', items: p1 },
          { ten: 'PHẦN II. TỰ LUẬN (6 điểm)', hd: '', items: [fin(datTinh2(), 'Bài 1 (2 điểm)', 2), fin(bieuDo(), 'Bài 2 (2 điểm)', 2), fin(baiGiai2(), 'Bài 3 (1 điểm)', 1), fin(ghepSo(), 'Bài 4 (0,5 điểm)', 0.5), fin(haiBuoc(), 'Bài 5 (0,5 điểm)', 0.5)] },
        ] };
    });
  };
  Object.assign(TV.toanMakers, { hk2_so3cs: T2.so3cs, hk2_sosanh: T2.sosanh, hk2_nhanchia: T2.nhanchia, hk2_dodai: T2.dodai, hk2_khanang: T2.khanang, hk2_hinh: T2.hinh,
    hk2_lvnhanchia: T2.lvnhanchia, hk2_giotien: T2.giotien, hk2_dattinh: datTinh2, hk2_bieudo: bieuDo, hk2_baigiai: baiGiai2, hk2_ghepso: ghepSo, hk2_haibuoc: haiBuoc });
  TV.toanII2 = { datTinh2, bieuDo, baiGiai2, ghepSo, haiBuoc };
  TV.TOAN2_DE_COUNT = 10;
})();
