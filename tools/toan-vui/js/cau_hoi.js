/* Xứ Sở Toán Vui – bộ sinh câu hỏi Toán 2 (KNTT)
   Mỗi kĩ năng: TV.SK[id] = { name, gen(level) -> câu hỏi, pair?:true (dùng cho lật thẻ) }
   Câu hỏi: { text, answer, choices[], explain(html), visual(svg)?, short?, meta?, wp? } */
(function () {
  'use strict';
  const TV = window.TV, H = TV.H;
  const { R, pick, shuffle } = TV;
  const SK = (TV.SK = {});
  const M = '−'; // dấu trừ hiển thị

  function Q(o) {
    const q = Object.assign({ visual: null, explain: '', meta: {} }, o);
    q.answer = String(q.answer);
    if (!q.choices) q.choices = TV.mkChoices(q.answer, q.distractors || [], q.nChoices || 4);
    delete q.distractors;
    q.numeric = /^\d+$/.test(q.answer);
    return q;
  }
  const numQ = (o, min, max, extra) =>
    Q(Object.assign(o, { distractors: TV.numDistractors(+o.answer, min, max, 3, extra) }));
  const def = (id, name, gen, opt) => { SK[id] = Object.assign({ id, name, gen }, opt || {}); };

  /* ======================= CỘNG TRỪ CỘT ======================= */
  const COL = ['đơn vị', 'chục', 'trăm'];
  function stepsAdd(a, b) {
    const out = []; let k = 0, A = a, B = b, i = 0;
    while (A > 0 || B > 0) {
      const hasA = A > 0, hasB = B > 0, x = A % 10, y = B % 10, s = x + y + k;
      const more = Math.floor(A / 10) > 0 || Math.floor(B / 10) > 0;
      let t;
      if (hasA && hasB) t = `${x} cộng ${y} bằng ${x + y}` + (k ? `, thêm 1 bằng ${s}` : '');
      else { const z = hasA ? x : y; t = k ? `${z} thêm 1 bằng ${s}` : `hạ ${z}`; }
      if (s >= 10 && more) { t += `, viết ${s % 10}, nhớ 1`; k = 1; }
      else { if (!t.startsWith('hạ')) t += `, viết ${s}`; k = 0; }
      out.push(`<b>Hàng ${COL[i]}:</b> ${t}.`);
      A = Math.floor(A / 10); B = Math.floor(B / 10); i++;
    }
    return out;
  }
  function stepsSub(a, b) {
    const out = []; let k = 0, A = a, B = b, i = 0;
    while (A > 0) {
      const hasB = B > 0, x = A % 10, y = B % 10, yy = y + k;
      const lead = A < 10;
      let t;
      if (!hasB && !k) t = `hạ ${x}`;
      else {
        const pre = k ? (hasB ? `${y} thêm 1 bằng ${yy}; ` : '') : '';
        if (x >= yy) { const r = x - yy; t = pre + `${x} trừ ${yy} bằng ${r}` + (lead && r === 0 ? '' : `, viết ${r}`); k = 0; }
        else { t = pre + `${x} không trừ được ${yy}, lấy ${x + 10} trừ ${yy} bằng ${x + 10 - yy}, viết ${x + 10 - yy}, nhớ 1`; k = 1; }
      }
      out.push(`<b>Hàng ${COL[i]}:</b> ${t}.`);
      A = Math.floor(A / 10); B = Math.floor(B / 10); i++;
    }
    return out;
  }
  TV.stepsAdd = stepsAdd; TV.stepsSub = stepsSub;
  const colExplain = (a, b, op, r) =>
    `<div class="ex-row">${H.datTinh(a, b, op === '+' ? '+' : M, r)}<ol class="steps">${(op === '+' ? stepsAdd(a, b) : stepsSub(a, b)).map((s) => `<li>${s}</li>`).join('')}</ol></div><p>Vậy <b>${a} ${op === '+' ? '+' : M} ${b} = ${r}</b>.</p>`;

  // Sinh cặp số: spec {aMin,aMax,bMin,bMax,max,carry:[min,max]}
  function pair(op, s) {
    for (let g = 0; g < 2000; g++) {
      const a = R(s.aMin, s.aMax), b = R(s.bMin, s.bMax);
      if (op === '+') {
        const r = a + b; if (r > s.max || (s.min && r < s.min)) continue;
        const c = TV.countCarry(a, b); if (c < s.carry[0] || c > s.carry[1]) continue;
        return [a, b];
      } else {
        const r = a - b; if (r < (s.minRes === undefined ? 1 : s.minRes)) continue;
        const c = TV.countBorrow(a, b); if (c < s.carry[0] || c > s.carry[1]) continue;
        return [a, b];
      }
    }
    throw new Error('pair: không sinh được ' + JSON.stringify(s));
  }
  TV.pair = pair;
  TV.Q = Q; TV.numQ = numQ; TV.defSkill = def; TV.colExplain = colExplain;

  // Câu hỏi tính cột, 3 mức: L1 ngang, L2 đặt tính (hình), L3 tìm số trong ô
  function arith(op, spec, L, opts) {
    opts = opts || {};
    const [a, b] = pair(op, spec);
    const r = op === '+' ? a + b : a - b;
    const sym = op === '+' ? '+' : M;
    const maxV = spec.max >= 1000 ? 1000 : spec.max;
    const carryErr = op === '+' ? r - 10 : r + 10;
    const meta = { a, b, op, r, carry: op === '+' ? TV.countCarry(a, b) : TV.countBorrow(a, b) };
    const ex = opts.simple ? opts.simple(a, b, r) : colExplain(a, b, op, r);
    if (L >= 3 && opts.missing !== false && Math.random() < 0.5) {
      // □ ở số hạng / số trừ
      if (op === '+') return numQ({ text: `${a} + □ = ${r}`, answer: b, explain: `<p>Nghĩ: ${a} cộng mấy bằng ${r}? Lấy ${r} ${M} ${a} = <b>${b}</b>.</p><p>Thử lại: ${a} + ${b} = ${r}. Đúng!</p>`, meta: Object.assign(meta, { miss: true }) }, 0, maxV, [r + a > maxV ? r - 1 : r + a]);
      return numQ({ text: `${a} ${M} □ = ${r}`, answer: b, explain: `<p>Nghĩ: ${a} trừ mấy còn ${r}? Lấy ${a} ${M} ${r} = <b>${b}</b>.</p><p>Thử lại: ${a} ${M} ${b} = ${r}. Đúng!</p>`, meta: Object.assign(meta, { miss: true }) }, 0, maxV, [a + r <= maxV ? a + r : b + 1]);
    }
    if (L >= 2 && opts.vertical !== false && spec.max > 20) {
      return numQ({ text: 'Đặt tính rồi tính:', visual: `<div class="vis-dt">${H.datTinh(a, b, sym, '?')}</div>`, answer: r, short: `${a} ${sym} ${b}`, explain: ex, meta }, 0, maxV, [carryErr]);
    }
    return numQ({ text: `${a} ${sym} ${b} = ?`, short: `${a} ${sym} ${b}`, answer: r, explain: ex, meta }, 0, maxV, [carryErr]);
  }

  /* Tách để làm tròn 10 (bảng cộng, bảng trừ qua 10) */
  function exAdd10(a, b) {
    let x = a, y = b, swap = '';
    if (a < b) { x = b; y = a; swap = `Đổi chỗ: ${a} + ${b} = ${b} + ${a}. `; }
    const need = 10 - x, rest = y - need;
    return `<p>${swap}${x} cần thêm <b>${need}</b> để được 10. Tách ${y} = ${need} + ${rest}.</p><p>${x} + ${need} = 10; 10 + ${rest} = <b>${x + y}</b>.</p>`;
  }
  function exSub10(a, b) {
    const u = a - 10, rest = b - u;
    if (rest <= 0) return `<p>${a} ${M} ${b} = ${a - b}.</p>`;
    return `<p>Tách ${b} = ${u} + ${rest}.</p><p>${a} ${M} ${u} = 10; 10 ${M} ${rest} = <b>${a - b}</b>.</p>`;
  }

  /* ======================= TOÁN LỜI VĂN ======================= */
  const NAMES = ['An', 'Bình', 'Mai', 'Lan', 'Nam', 'Hoa', 'Minh', 'Hà', 'Tú', 'Linh', 'Khôi', 'Ngọc', 'Phúc', 'Vy'];
  const NAMES_BIG = ['Thư viện trường', 'Trường Hoa Mai', 'Trường Sao Mai', 'Cửa hàng sách', 'Nhà sách Ánh Dương'];
  const OBJ_BIG = ['quyển sách', 'quyển truyện', 'quyển vở', 'tờ giấy màu', 'cái bút chì'];
  const OBJ = ['viên bi', 'quả cam', 'bông hoa', 'quyển vở', 'cái kẹo', 'con tem', 'chiếc bút chì', 'quả táo', 'cái nhãn vở', 'chiếc lá', 'ngôi sao giấy', 'cái bánh'];
  const WP_TYPES = {
    gop: { op: '+', ten: 'Gộp hai nhóm', hint: 'Biết hai phần, đề hỏi <b>cả hai</b> (gồm cả hai phần, là số lớn) → làm <b>phép cộng</b>.' },
    them: { op: '+', ten: 'Thêm vào', hint: 'Lúc đầu có, rồi được thêm. Đề hỏi số <b>lúc sau</b> → lúc sau nhiều hơn lúc đầu → làm <b>phép cộng</b>.' },
    bot: { op: '−', ten: 'Bớt đi', hint: 'Lúc đầu có, rồi cho đi / lấy đi. Đề hỏi số <b>còn lại</b> → còn lại ít hơn lúc đầu → làm <b>phép trừ</b>.' },
    tach: { op: '−', ten: 'Biết tất cả, tìm một phần', hint: 'Đã biết <b>tất cả</b> và một phần, đề hỏi <b>phần kia</b> (số bé hơn tất cả) → lấy tất cả <b>trừ</b> phần đã biết.' },
    nhieu: { op: '+', ten: 'Nhiều hơn', hint: 'Xem <b>bạn được hỏi</b>: bạn ấy có nhiều hơn bạn kia → số của bạn ấy là <b>số lớn</b> → làm <b>phép cộng</b>.' },
    it: { op: '−', ten: 'Ít hơn', hint: 'Xem <b>bạn được hỏi</b>: bạn ấy có ít hơn bạn kia → số của bạn ấy là <b>số bé</b> → làm <b>phép trừ</b>.' },
    honkem: { op: '−', ten: 'Hơn kém bao nhiêu', hint: 'Đề hỏi <b>hơn / kém nhau bao nhiêu</b> → tìm phần chênh lệch → lấy số lớn <b>trừ</b> số bé.' },
    nguoc_nhieu: { op: '−', ten: 'Bẫy "nhiều hơn"', hint: 'Xem <b>bạn được hỏi</b>: bạn kia nhiều hơn, nên bạn được hỏi có <b>số bé</b> → làm <b>phép trừ</b>. Thấy chữ "nhiều hơn" chưa chắc là cộng!' },
    nguoc_it: { op: '+', ten: 'Bẫy "ít hơn"', hint: 'Xem <b>bạn được hỏi</b>: bạn kia ít hơn, nên bạn được hỏi có <b>số lớn</b> → làm <b>phép cộng</b>. Thấy chữ "ít hơn" chưa chắc là trừ!' },
    nguoc_them: { op: '−', ten: 'Tìm lúc đầu (đã thêm)', hint: 'Số "có tất cả" là <b>sau khi được thêm</b>. Đề hỏi lúc đầu → lúc đầu ít hơn → làm <b>phép trừ</b>.' },
    nguoc_bot: { op: '+', ten: 'Tìm lúc đầu (đã bớt)', hint: 'Số "còn lại" là <b>sau khi cho đi</b>. Đề hỏi lúc đầu → lúc đầu nhiều hơn → làm <b>phép cộng</b>.' },
    // ---- bẫy chữ bổ sung ----
    tuoi_hon: { op: '+', ten: 'Hơn tuổi', hint: 'Người được hỏi <b>hơn</b> tuổi người kia → nhiều tuổi hơn → số lớn → làm <b>phép cộng</b>.' },
    tuoi_kem: { op: '−', ten: 'Kém tuổi', hint: 'Người được hỏi <b>kém</b> tuổi người kia → ít tuổi hơn → số bé → làm <b>phép trừ</b>.' },
    nguoc_hon_tuoi: { op: '−', ten: 'Bẫy "hơn … tuổi"', hint: 'Đề cho tuổi người <b>lớn</b>, hỏi tuổi người <b>nhỏ</b>. Thấy chữ "hơn" chưa chắc là cộng: người được hỏi ít tuổi hơn → làm <b>phép trừ</b>.' },
    nguoc_kem: { op: '+', ten: 'Bẫy "kém … tuổi"', hint: 'Đề cho tuổi người <b>nhỏ</b>, hỏi tuổi người <b>lớn</b>. Thấy chữ "kém" chưa chắc là trừ: người được hỏi nhiều tuổi hơn → làm <b>phép cộng</b>.' },
    bay_cho: { op: '+', ten: 'Bẫy "được cho"', hint: 'Chữ "cho" chưa chắc là trừ. Xem <b>ai nhận</b>: người được hỏi <b>được cho, được tặng</b> → có nhiều lên → làm <b>phép cộng</b>.' },
    bay_cho_tru: { op: '−', ten: 'Đem cho (không có chữ "còn lại")', hint: 'Người được hỏi <b>đem cho, tặng</b> người khác → có ít đi → làm <b>phép trừ</b>, dù câu hỏi không có chữ "còn lại".' },
    bay_conlai: { op: '+', ten: 'Bẫy "còn lại"', hint: 'Ở đây "số còn lại là …" đã cho biết <b>phần thứ hai</b>. Đề hỏi <b>tất cả</b> → gộp hai phần → làm <b>phép cộng</b>. Khi đề cho <b>tất cả</b> rồi hỏi phần "còn lại" thì mới trừ.' },
    bay_them_bang: { op: '−', ten: 'Bẫy "thêm … để bằng"', hint: 'Hỏi <b>cần thêm bao nhiêu để bằng</b> → tìm phần chênh lệch → lấy số lớn <b>trừ</b> số bé. Thấy chữ "thêm" chưa chắc là cộng.' },
    thua_cong: { op: '+', ten: 'Bẫy số thừa (cộng)', hint: 'Đề có <b>ba số</b> nhưng câu hỏi chỉ hỏi về hai nhóm. Gạch bỏ số không liên quan, chỉ <b>cộng</b> hai số được hỏi.' },
    thua_tru: { op: '−', ten: 'Bẫy số thừa (trừ)', hint: 'Đề có <b>ba số</b>. Câu hỏi hỏi loại nào thì chỉ dùng số của loại đó. Gạch bỏ số thừa rồi mới <b>trừ</b>.' },
  };
  const BAY_NEW = ['tuoi_hon', 'tuoi_kem', 'nguoc_hon_tuoi', 'nguoc_kem', 'bay_cho', 'bay_cho_tru', 'bay_conlai', 'bay_them_bang', 'thua_cong', 'thua_tru'];
  const BAY_ALL = ['nguoc_nhieu', 'nguoc_it', 'nguoc_them', 'nguoc_bot', 'nguoc_hon_tuoi', 'nguoc_kem', 'bay_cho', 'bay_cho_tru', 'bay_conlai', 'bay_them_bang', 'thua_cong', 'thua_tru'];
  TV.BAY_NEW = BAY_NEW; TV.BAY_ALL = BAY_ALL;
  // tuổi: [người lớn (đầu câu), người lớn (giữa câu), người nhỏ (đầu câu), người nhỏ (giữa câu), hiệu tuổi min, max, tuổi người nhỏ min, max]
  const AGE = [['Ông', 'ông', 'Bố', 'bố', 25, 32, 30, 45], ['Bố', 'bố', 'Con', 'con', 24, 35, 5, 12], ['Mẹ', 'mẹ', 'Lan', 'Lan', 22, 33, 6, 10], ['Anh Nam', 'anh Nam', 'Em Bình', 'em Bình', 2, 8, 3, 12], ['Chị Hoa', 'chị Hoa', 'Em Mai', 'em Mai', 2, 7, 4, 12]];
  TV.WP_TYPES = WP_TYPES;
  const RANGES = {
    r20: { add: { aMin: 2, aMax: 16, bMin: 2, bMax: 9, max: 20, carry: [0, 1] }, sub: { aMin: 6, aMax: 20, bMin: 2, bMax: 9, max: 20, carry: [0, 1] } },
    // bài 7–10: đã học cộng qua 10, chưa học trừ qua 10
    r20a: { add: { aMin: 2, aMax: 16, bMin: 2, bMax: 9, max: 20, carry: [0, 1] }, sub: { aMin: 6, aMax: 20, bMin: 2, bMax: 9, max: 20, carry: [0, 0] } },
    // bài 19–23: đã học cộng có nhớ, chưa vững trừ có nhớ
    r100a: { add: { aMin: 10, aMax: 89, bMin: 3, bMax: 60, max: 100, carry: [0, 1] }, sub: { aMin: 20, aMax: 99, bMin: 3, bMax: 70, max: 99, carry: [0, 0] } },
    r1000n: { add: { aMin: 100, aMax: 800, bMin: 20, bMax: 500, max: 999, carry: [0, 0] }, sub: { aMin: 150, aMax: 999, bMin: 20, bMax: 600, max: 999, carry: [0, 0] } },
    r100n: { add: { aMin: 10, aMax: 88, bMin: 2, bMax: 60, max: 99, carry: [0, 0] }, sub: { aMin: 20, aMax: 99, bMin: 2, bMax: 70, max: 99, carry: [0, 0] } },
    r100: { add: { aMin: 10, aMax: 89, bMin: 3, bMax: 60, max: 100, carry: [0, 1] }, sub: { aMin: 20, aMax: 100, bMin: 3, bMax: 70, max: 100, carry: [0, 1] } },
    r1000: { add: { aMin: 100, aMax: 800, bMin: 20, bMax: 500, max: 1000, carry: [0, 1] }, sub: { aMin: 150, aMax: 999, bMin: 20, bMax: 600, max: 1000, carry: [0, 1] } },
  };
  const LV_SET = {
    1: ['them', 'bot', 'gop', 'nhieu', 'it'],
    2: ['them', 'bot', 'gop', 'nhieu', 'it', 'tach', 'honkem'],
    3: ['them', 'bot', 'gop', 'nhieu', 'it', 'tach', 'honkem', 'nguoc_nhieu', 'nguoc_it', 'nguoc_them', 'nguoc_bot', 'nguoc_kem', 'nguoc_hon_tuoi', 'bay_cho', 'bay_cho_tru', 'bay_them_bang', 'thua_tru'],
  };
  // Chọn dạng: ưu tiên dạng bé hay chọn nhầm phép tính
  function chooseType(types) {
    const p = TV.player && TV.player();
    const w = types.map((t) => {
      const o = p && p.op[t];
      if (!o || o.n < 3) return 2;
      return 1 + 4 * (1 - o.c / o.n);
    });
    let s = w.reduce((x, y) => x + y, 0), r = Math.random() * s;
    for (let i = 0; i < types.length; i++) { r -= w[i]; if (r <= 0) return types[i]; }
    return types[types.length - 1];
  }
  TV.chooseType = chooseType;

  // Bối cảnh đo lường
  const MEAS = {
    kg: { u: 'kg', ten: 'ki-lô-gam', it1: 'Bao gạo', it2: 'bao ngô', v: 'nặng', more: 'nặng hơn', less: 'nhẹ hơn', both: 'cả hai bao' },
    l: { u: 'l', ten: 'lít', it1: 'Can thứ nhất', it2: 'can thứ hai', v: 'đựng', more: 'đựng nhiều hơn', less: 'đựng ít hơn', both: 'cả hai can', suf: ' nước' },
    cm: { u: 'cm', ten: 'xăng-ti-mét', it1: 'Sợi dây đỏ', it2: 'sợi dây xanh', v: 'dài', more: 'dài hơn', less: 'ngắn hơn', both: 'cả hai sợi dây' },
    m: { u: 'm', ten: 'mét', it1: 'Tấm vải hoa', it2: 'tấm vải trắng', v: 'dài', more: 'dài hơn', less: 'ngắn hơn', both: 'cả hai tấm vải' },
    dong: { u: 'đồng', ten: 'đồng', it1: 'Hộp bút chì', it2: 'quyển vở', v: 'có giá', more: 'đắt hơn', less: 'rẻ hơn', both: 'cả hai thứ' },
  };

  /* Sinh một bài toán lời văn.
     cfg: {range:'r20'|..., types:[...], meas?: 'kg'|'l'|'cm'|'m'|'dong', round100?:bool} */
  function wordProblem(cfg) {
    let type = chooseType(cfg.types);
    // các dạng bẫy chữ mới không có bối cảnh đo lường: chọn lại trong các dạng còn lại
    const AGE_T = ['tuoi_hon', 'tuoi_kem', 'nguoc_hon_tuoi', 'nguoc_kem'];
    const drop = cfg.meas ? BAY_NEW : /^r1000/.test(cfg.range) ? AGE_T : [];
    if (drop.includes(type)) { const rest = cfg.types.filter((t) => !drop.includes(t)); return wordProblem(Object.assign({}, cfg, { types: rest.length ? rest : ['gop', 'bot'] })); }
    // bối cảnh đo lường: "thêm" viết như "gộp", "tách" viết như "bớt" → dùng đúng dấu hiệu
    if (cfg.meas && type === 'them') type = 'gop';
    if (cfg.meas && type === 'tach') type = 'bot';
    const T = WP_TYPES[type];
    const add = T.op === '+';
    const isRev = type.startsWith('nguoc');
    const rg = RANGES[cfg.range];
    let a, b;
    if (cfg.round100) { // tiền: bội của 100
      do { a = R(2, 9) * 100; b = R(1, 8) * 100; } while (add ? a + b > 1000 : a - b < 100);
    } else {
      // dạng cộng "nhiều hơn/ít hơn/bẫy": a + b ; dạng trừ: a − b
      [a, b] = pair(add ? '+' : '-', add ? rg.add : rg.sub);
    }
    let ag = null, c3 = 0;
    if (type.includes('tuoi') || type === 'nguoc_kem') {
      const small = /^r20/.test(cfg.range), noBorrow = !add && rg.sub.carry[1] === 0;
      for (;;) {
        ag = pick(small ? AGE.slice(3) : AGE);
        const d = R(ag[4], ag[5]), y = R(ag[6], ag[7]);
        if (small && y + d > 20) continue;
        if (y === d) continue;
        if (add) { a = y; b = d; if (rg.add.carry[1] === 0 && a % 10 + b % 10 > 9) continue; } else { a = y + d; b = d; if (noBorrow && a % 10 < b % 10) continue; }
        break;
      }
    }
    if (type === 'thua_cong' || type === 'thua_tru') { const lo = add ? rg.add.bMin : rg.sub.bMin, hi = add ? rg.add.aMax : rg.sub.aMax, an = add ? a + b : a - b; do { c3 = R(lo, hi); } while (c3 === a || c3 === b || Math.abs(c3 - an) < 2); }
    const ans = add ? a + b : a - b;
    const big = cfg.range === 'r1000' || cfg.range === 'r1000n';
    const NM = big && !cfg.meas ? NAMES_BIG : NAMES;
    const A = pick(NM); let B = pick(NM); while (B === A) B = pick(NM);
    const ob = pick(big ? OBJ_BIG : OBJ);
    const ms = cfg.meas && !BAY_NEW.includes(type) ? MEAS[cfg.meas] : null;
    const U = ms ? ' ' + ms.u : '';
    let text = '', bar = null, unitWord = ms ? ms.ten : ob;

    if (ms) {
      const s = ms.suf || '';
      const it2C = TV.cap(ms.it2);
      switch (type) {
        case 'gop': case 'them':
          text = `${ms.it1} ${ms.v} ${a}${U}${s}, ${ms.it2} ${ms.v} ${b}${U}${s}. Hỏi ${ms.both} ${ms.v} tất cả bao nhiêu ${ms.ten}?`;
          if (cfg.meas === 'dong') text = `${ms.it1} có giá ${a} đồng, ${ms.it2} có giá ${b} đồng. Hỏi mua ${ms.both} hết bao nhiêu tiền?`;
          bar = { type: 'pw', a, b, la: ms.it1.toLowerCase(), lb: ms.it2, ask: 'whole', unit: ms.u }; break;
        case 'bot': case 'tach':
          if (cfg.meas === 'kg') text = `Cửa hàng có ${a} kg gạo. Cửa hàng đã bán ${b} kg gạo. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam gạo?`;
          else if (cfg.meas === 'l') text = `Can có ${a} l nước. Mẹ đã dùng ${b} l nước để nấu ăn. Hỏi trong can còn lại bao nhiêu lít nước?`;
          else if (cfg.meas === 'dong') text = `${A} có ${a} đồng. ${A} mua một cái thước hết ${b} đồng. Hỏi ${A} còn lại bao nhiêu tiền?`;
          else text = `Sợi dây dài ${a}${U}. Bố cắt đi ${b}${U}. Hỏi sợi dây còn lại dài bao nhiêu ${ms.ten}?`;
          bar = { type: 'pw', a: a - b, b, la: 'còn lại', lb: 'đã bớt', ask: 'a', unit: ms.u }; break;
        case 'nhieu':
          text = `${ms.it1} ${ms.v} ${a}${U}${s}. ${it2C} ${ms.more} ${ms.it1.toLowerCase()} ${b}${U}. Hỏi ${ms.it2} ${ms.v} bao nhiêu ${ms.ten}?`;
          bar = { type: 'cmp', big: a + b, small: a, lbig: ms.it2, lsmall: ms.it1.toLowerCase(), ask: 'big', unit: ms.u }; break;
        case 'it':
          text = `${ms.it1} ${ms.v} ${a}${U}${s}. ${it2C} ${ms.less} ${ms.it1.toLowerCase()} ${b}${U}. Hỏi ${ms.it2} ${ms.v} bao nhiêu ${ms.ten}?`;
          bar = { type: 'cmp', big: a, small: a - b, lbig: ms.it1.toLowerCase(), lsmall: ms.it2, ask: 'small', unit: ms.u }; break;
        case 'honkem':
          text = `${ms.it1} ${ms.v} ${a}${U}${s}, ${ms.it2} ${ms.v} ${b}${U}${s}. Hỏi ${ms.it1.toLowerCase()} ${ms.more} ${ms.it2} bao nhiêu ${ms.ten}?`;
          bar = { type: 'cmp', big: a, small: b, lbig: ms.it1.toLowerCase(), lsmall: ms.it2, ask: 'diff', unit: ms.u }; break;
        case 'nguoc_nhieu':
          text = `${ms.it1} ${ms.v} ${a}${U}${s}. ${ms.it1} ${ms.more} ${ms.it2} ${b}${U}. Hỏi ${ms.it2} ${ms.v} bao nhiêu ${ms.ten}?`;
          bar = { type: 'cmp', big: a, small: a - b, lbig: ms.it1.toLowerCase(), lsmall: ms.it2, ask: 'small', unit: ms.u }; break;
        case 'nguoc_it':
          text = `${ms.it1} ${ms.v} ${a}${U}${s}. ${ms.it1} ${ms.less} ${ms.it2} ${b}${U}. Hỏi ${ms.it2} ${ms.v} bao nhiêu ${ms.ten}?`;
          bar = { type: 'cmp', big: a + b, small: a, lbig: ms.it2, lsmall: ms.it1.toLowerCase(), ask: 'big', unit: ms.u }; break;
        case 'nguoc_them':
          text = `Can có một ít nước. Mẹ đổ thêm ${b} l nước thì trong can có tất cả ${a} l nước. Hỏi lúc đầu trong can có bao nhiêu lít nước?`;
          if (cfg.meas !== 'l') return wordProblem(Object.assign({}, cfg, { types: cfg.types.filter((t) => t !== 'nguoc_them' && t !== 'nguoc_bot') }));
          bar = { type: 'pw', a: a - b, b, la: 'lúc đầu', lb: 'đổ thêm', ask: 'a', unit: 'l' }; break;
        case 'nguoc_bot':
          if (cfg.meas !== 'l') return wordProblem(Object.assign({}, cfg, { types: cfg.types.filter((t) => t !== 'nguoc_them' && t !== 'nguoc_bot') }));
          text = `Mẹ dùng ${b} l nước trong can để nấu ăn thì trong can còn lại ${a} l nước. Hỏi lúc đầu trong can có bao nhiêu lít nước?`;
          bar = { type: 'pw', a, b, la: 'còn lại', lb: 'đã dùng', ask: 'whole', unit: 'l' }; break;
      }
    } else {
      switch (type) {
        case 'gop':
          text = pick([
            `${A} có ${a} ${ob}, ${B} có ${b} ${ob}. Hỏi cả hai ${big ? 'nơi' : 'bạn'} có tất cả bao nhiêu ${ob}?`,
            (ob === 'ngôi sao giấy' || ob === 'bông hoa') && !big
              ? `Tổ Một gấp được ${a} ${ob}, tổ Hai gấp được ${b} ${ob}. Hỏi cả hai tổ gấp được bao nhiêu ${ob}?`
              : big ? `${A} có ${a} ${ob}. ${B} có ${b} ${ob}. Hỏi cả hai nơi có tất cả bao nhiêu ${ob}?`
                : `Tổ Một có ${a} ${ob}, tổ Hai có ${b} ${ob}. Hỏi cả hai tổ có tất cả bao nhiêu ${ob}?`,
          ]);
          bar = { type: 'pw', a, b, la: A, lb: B, ask: 'whole' }; break;
        case 'them':
          text = pick([
            `${A} có ${a} ${ob}. ${B} cho ${A} thêm ${b} ${ob}. Hỏi ${A} có tất cả bao nhiêu ${ob}?`,
            big ? `${A} có ${a} ${ob}. ${A} mua thêm ${b} ${ob} nữa. Hỏi bây giờ ${A} có bao nhiêu ${ob}?` : `${A} có ${a} ${ob}. Mẹ mua thêm cho ${A} ${b} ${ob} nữa. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`,
          ]);
          if (ob === 'chiếc lá' || ob === 'ngôi sao giấy') text = `${A} có ${a} ${ob}. ${A} làm thêm được ${b} ${ob} nữa. Hỏi ${A} có tất cả bao nhiêu ${ob}?`;
          bar = { type: 'pw', a, b, la: 'lúc đầu', lb: 'thêm', ask: 'whole' }; break;
        case 'bot':
          text = pick([
            `${A} có ${a} ${ob}. ${A} cho ${B} ${b} ${ob}. Hỏi ${A} còn lại bao nhiêu ${ob}?`,
            big ? `${A} có ${a} ${ob}. ${A} đã bán ${b} ${ob}. Hỏi ${A} còn lại bao nhiêu ${ob}?` : `Trên bàn có ${a} ${ob}. ${A} lấy đi ${b} ${ob}. Hỏi trên bàn còn lại bao nhiêu ${ob}?`,
          ]);
          bar = { type: 'pw', a: a - b, b, la: 'còn lại', lb: 'bớt đi', ask: 'a' }; break;
        case 'tach': {
          const c = cfg.conlai ? 3 : pick([0, 1, 2, 3]);
          if (c === 3) {
            const K = big ? ['Trang trại', 'con gà', 'gà trống', 'gà mái'] : pick([['Đàn gà', 'con gà', 'gà trống', 'gà mái'], ['Hộp bút', 'chiếc bút', 'bút chì', 'bút màu']]);
            text = `${K[0]} có ${a} ${K[1]}, trong đó có ${b} ${K[1].split(' ')[0]} ${K[2]}, còn lại là ${K[3]}. Hỏi ${K[0].toLowerCase()} có bao nhiêu ${K[1].split(' ')[0]} ${K[3]}?`;
            unitWord = K[1].split(' ')[0] + ' ' + K[3];
            bar = { type: 'pw', a: b, b: a - b, la: K[2], lb: K[3], ask: 'b' };
          } else if (c === 0 && cfg.range !== 'r20') {
            text = `Lớp 2A có ${a} học sinh, trong đó có ${b} bạn nữ. Hỏi lớp 2A có bao nhiêu bạn nam?`;
            if (a > 45) text = a > 150 ? `Trường em có ${a} học sinh, trong đó có ${b} bạn nữ. Hỏi trường em có bao nhiêu bạn nam?` : `Khối lớp Hai có ${a} bạn đi tham quan, trong đó có ${b} bạn nữ. Hỏi có bao nhiêu bạn nam đi tham quan?`;
            unitWord = 'bạn';
            bar = { type: 'pw', a: b, b: a - b, la: 'bạn nữ', lb: 'bạn nam', ask: 'b' };
          } else if (c === 1) {
            text = `${A} và ${B} có tất cả ${a} ${ob}. Trong đó ${A} có ${b} ${ob}. Hỏi ${B} có bao nhiêu ${ob}?`;
            bar = { type: 'pw', a: b, b: a - b, la: A, lb: B, ask: 'b' };
          } else {
            text = `Trong giỏ có ${a} quả cam và quả quýt, trong đó có ${b} quả cam. Hỏi trong giỏ có bao nhiêu quả quýt?`;
            if (big) { text = `Vườn nhà bác Tư có ${a} cây cam và cây bưởi, trong đó có ${b} cây cam. Hỏi vườn có bao nhiêu cây bưởi?`; unitWord = 'cây bưởi'; bar = { type: 'pw', a: b, b: a - b, la: 'cam', lb: 'bưởi', ask: 'b' }; break; }
            unitWord = 'quả quýt';
            bar = { type: 'pw', a: b, b: a - b, la: 'cam', lb: 'quýt', ask: 'b' };
          }
          break;
        }
        case 'nhieu':
          text = `${A} có ${a} ${ob}. ${B} có nhiều hơn ${A} ${b} ${ob}. Hỏi ${B} có bao nhiêu ${ob}?`;
          bar = { type: 'cmp', big: a + b, small: a, lbig: B, lsmall: A, ask: 'big' }; break;
        case 'it':
          text = `${A} có ${a} ${ob}. ${B} có ít hơn ${A} ${b} ${ob}. Hỏi ${B} có bao nhiêu ${ob}?`;
          bar = { type: 'cmp', big: a, small: a - b, lbig: A, lsmall: B, ask: 'small' }; break;
        case 'honkem':
          text = Math.random() < 0.5
            ? `${A} có ${a} ${ob}, ${B} có ${b} ${ob}. Hỏi ${A} có nhiều hơn ${B} bao nhiêu ${ob}?`
            : `${A} có ${a} ${ob}, ${B} có ${b} ${ob}. Hỏi ${B} có ít hơn ${A} bao nhiêu ${ob}?`;
          bar = { type: 'cmp', big: a, small: b, lbig: A, lsmall: B, ask: 'diff' }; break;
        case 'nguoc_nhieu':
          text = `${A} có ${a} ${ob}. ${A} có nhiều hơn ${B} ${b} ${ob}. Hỏi ${B} có bao nhiêu ${ob}?`;
          bar = { type: 'cmp', big: a, small: a - b, lbig: A, lsmall: B, ask: 'small' }; break;
        case 'nguoc_it':
          text = `${A} có ${a} ${ob}. ${A} có ít hơn ${B} ${b} ${ob}. Hỏi ${B} có bao nhiêu ${ob}?`;
          bar = { type: 'cmp', big: a + b, small: a, lbig: B, lsmall: A, ask: 'big' }; break;
        case 'nguoc_them':
          text = `${A} có một số ${ob}. ${B} cho ${A} thêm ${b} ${ob} thì ${A} có tất cả ${a} ${ob}. Hỏi lúc đầu ${A} có bao nhiêu ${ob}?`;
          bar = { type: 'pw', a: a - b, b, la: 'lúc đầu', lb: 'được thêm', ask: 'a' }; break;
        case 'nguoc_bot':
          text = `${A} cho ${B} ${b} ${ob} thì ${A} còn lại ${a} ${ob}. Hỏi lúc đầu ${A} có bao nhiêu ${ob}?`;
          bar = { type: 'pw', a, b, la: 'còn lại', lb: 'đã cho', ask: 'whole' }; break;
        case 'tuoi_hon': case 'nguoc_kem': {
          const [O, o, Y, y] = ag; unitWord = 'tuổi';
          text = type === 'tuoi_hon' ? `${Y} năm nay ${a} tuổi. ${O} hơn ${y} ${b} tuổi. Hỏi ${o} năm nay bao nhiêu tuổi?` : `${Y} năm nay ${a} tuổi. ${Y} kém ${o} ${b} tuổi. Hỏi ${o} năm nay bao nhiêu tuổi?`;
          bar = { type: 'cmp', big: a + b, small: a, lbig: o, lsmall: y, ask: 'big', unit: 'tuổi' }; break;
        }
        case 'tuoi_kem': case 'nguoc_hon_tuoi': {
          const [O, o, Y, y] = ag; unitWord = 'tuổi';
          text = type === 'tuoi_kem' ? `${O} năm nay ${a} tuổi. ${Y} kém ${o} ${b} tuổi. Hỏi ${y} năm nay bao nhiêu tuổi?` : `${O} năm nay ${a} tuổi. ${O} hơn ${y} ${b} tuổi. Hỏi ${y} năm nay bao nhiêu tuổi?`;
          bar = { type: 'cmp', big: a, small: a - b, lbig: o, lsmall: y, ask: 'small', unit: 'tuổi' }; break;
        }
        case 'bay_cho':
          text = pick([
            `${A} có ${a} ${ob}. ${A} được ${B} cho ${b} ${ob}. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`,
            `${A} có ${a} ${ob}. ${B} tặng ${A} ${b} ${ob}. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`,
            `${A} có ${a} ${ob}. Hôm nay ${A} nhận được của ${B} ${b} ${ob}. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`,
          ]);
          bar = { type: 'pw', a, b, la: 'lúc đầu', lb: 'được cho', ask: 'whole' }; break;
        case 'bay_cho_tru':
          text = pick([
            `${A} có ${a} ${ob}. ${A} cho ${B} ${b} ${ob}. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`,
            `${A} có ${a} ${ob}. ${A} tặng ${B} ${b} ${ob}. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`,
            ...(big ? [] : [`${A} có ${a} ${ob}. Mẹ bảo ${A} đem cho ${B} ${b} ${ob}. Hỏi bây giờ ${A} có bao nhiêu ${ob}?`]),
          ]);
          bar = { type: 'pw', a: a - b, b, la: 'bây giờ', lb: 'đem cho', ask: 'a' }; break;
        case 'bay_conlai': {
          const K = big
            ? [[`Thư viện có ${a} quyển truyện, số còn lại là ${b} quyển sách giáo khoa. Hỏi thư viện có tất cả bao nhiêu quyển sách?`, 'quyển sách', 'truyện', 'sách giáo khoa'],
              [`Trang trại có ${a} con gà trống, số còn lại là ${b} con gà mái. Hỏi trang trại có tất cả bao nhiêu con gà?`, 'con gà', 'gà trống', 'gà mái']]
            : [[`Đàn gà có ${a} con gà trống, số còn lại là ${b} con gà mái. Hỏi đàn gà có tất cả bao nhiêu con?`, 'con gà', 'gà trống', 'gà mái'],
              [`Hộp bút có ${a} chiếc bút chì, số còn lại là ${b} chiếc bút màu. Hỏi hộp bút có tất cả bao nhiêu chiếc bút?`, 'chiếc bút', 'bút chì', 'bút màu'],
              [`Trong giỏ có ${a} quả cam, số còn lại là ${b} quả quýt. Hỏi trong giỏ có tất cả bao nhiêu quả?`, 'quả', 'cam', 'quýt']];
          const k = pick(K); text = k[0]; unitWord = k[1];
          bar = { type: 'pw', a, b, la: k[2], lb: k[3], ask: 'whole' }; break;
        }
        case 'bay_them_bang':
          text = `${A} có ${b} ${ob}, ${B} có ${a} ${ob}. Hỏi ${A} cần có thêm bao nhiêu ${ob} nữa để bằng số ${ob} của ${B}?`;
          bar = { type: 'cmp', big: a, small: b, lbig: B, lsmall: A, ask: 'diff' }; break;
        case 'thua_cong': {
          const K = big
            ? [`Trường Hoa Mai quyên góp được ${a} quyển sách, Trường Sao Mai quyên góp được ${b} quyển sách và ${c3} quyển vở. Hỏi cả hai trường quyên góp được tất cả bao nhiêu quyển sách?`, 'quyển sách', 'Hoa Mai', 'Sao Mai']
            : pick([[`Tổ Một hái được ${a} quả cam, tổ Hai hái được ${b} quả cam, tổ Ba hái được ${c3} quả bưởi. Hỏi tổ Một và tổ Hai hái được tất cả bao nhiêu quả cam?`, 'quả cam', 'tổ Một', 'tổ Hai'],
              ...(c3 <= 9 ? [[`${A} có ${a} ${ob}, ${B} có ${b} ${ob}. ${A} còn có ${c3} cái thước kẻ. Hỏi cả hai bạn có tất cả bao nhiêu ${ob}?`, ob, A, B]] : [])]);
          text = K[0]; unitWord = K[1];
          bar = { type: 'pw', a, b, la: K[2], lb: K[3], ask: 'whole' }; break;
        }
        case 'thua_tru': {
          const K = big
            ? [`Trang trại có ${a} con gà và ${c3} con vịt. Bác chủ trại đã bán ${b} con gà. Hỏi trang trại còn lại bao nhiêu con gà?`, 'con gà']
            : pick([[`Trong vườn có ${a} cây cam và ${c3} cây bưởi. Bác Tư chặt đi ${b} cây cam già. Hỏi trong vườn còn lại bao nhiêu cây cam?`, 'cây cam'],
              [`Trong chuồng có ${a} con gà và ${c3} con vịt. Mẹ bán đi ${b} con gà. Hỏi trong chuồng còn lại bao nhiêu con gà?`, 'con gà']]);
          text = K[0]; unitWord = K[1];
          bar = { type: 'pw', a: a - b, b, la: 'còn lại', lb: /chặt/.test(text) ? 'chặt đi' : 'đã bán', ask: 'a' }; break;
        }
      }
    }
    const sym = add ? '+' : M;
    const expr = `${a} ${sym} ${b}`;
    const wrongOp = add ? a - b : a + b;
    const maxV = big || cfg.round100 ? 1000 : /^r20/.test(cfg.range) ? 20 : 100;
    const extra = [];
    const wrongVal = add ? Math.abs(a - b) : wrongOp;
    if (wrongVal > 0 && wrongVal <= maxV && wrongVal !== ans) extra.push(wrongVal);
    if (c3) { const w3 = add ? a + b + c3 : a - b - c3; const w4 = add ? a + c3 : c3 - b; const w5 = add ? b + c3 : a + b; [w3, w4, w5].forEach((w) => { if (w > 0 && w <= maxV && w !== ans && !extra.includes(w)) extra.push(w); }); }
    const unitAns = ms ? ' ' + ms.u : ' ' + unitWord;
    const thua = c3 ? `<p>Số <b>${c3}</b> là số thừa: không dùng để tính.</p>` : '';
    const explain = `<p class="hint">💡 ${T.hint}</p>${thua}${H.bar(bar)}<p>Phép tính: <b>${expr} = ${ans}</b>. Đáp số: <b>${ans}${unitAns}</b>.</p>`;
    void isRev;
    return Q({
      text, answer: ans, explain,
      distractors: cfg.round100
        ? shuffle([ans + 100, ans - 100, ans + 200, ans - 200, ...extra].filter((x, i, arr) => x >= 100 && x <= 1000 && x !== ans && arr.indexOf(x) === i)).slice(0, 3)
        : TV.numDistractors(ans, 1, maxV, 3, extra),
      unit: ms ? ms.u : '',
      wp: { type, op: sym, a, b, c: c3 || undefined, expr, unit: ms ? ms.u : unitWord, wrongExpr: add ? `${Math.max(a, b)} ${M} ${Math.min(a, b)}` : `${a} + ${b}`, opts: ['+', M], hint: T.hint, bar },
      meta: { a, b, op: add ? '+' : '-', r: ans, wp: type },
    });
  }
  TV.wordProblem = wordProblem;
  // Bẫy chữ: toàn bộ dạng bẫy, xen vài dạng thường để bé phải đọc kĩ
  def('lv_bay', 'Lời văn: dạng bẫy chữ', () => wordProblem({ range: pick(['r20', 'r100', 'r100']), types: [...BAY_ALL, 'nhieu', 'it', 'tuoi_hon', 'tuoi_kem'] }));
  // Luyện một loại bẫy: 70% đúng loại đó, 30% loại "đối" có chữ giống mà phép tính ngược lại
  const BAY_DOI = { nguoc_nhieu: 'nhieu', nguoc_it: 'it', nguoc_them: 'them', nguoc_bot: 'bot', nguoc_hon_tuoi: 'tuoi_hon', nguoc_kem: 'tuoi_kem', bay_cho: 'bay_cho_tru', bay_cho_tru: 'bay_cho', bay_conlai: 'tach', bay_them_bang: 'them', thua_cong: 'thua_tru', thua_tru: 'thua_cong' };
  TV.BAY_DOI = BAY_DOI;
  BAY_ALL.forEach((t) => def('bay_' + t, 'Bẫy chữ: ' + WP_TYPES[t].ten, () => wordProblem({ range: pick(['r20', 'r100', 'r100']), types: [Math.random() < 0.7 ? t : BAY_DOI[t]], conlai: t === 'bay_conlai' })));
  const lvGen = (range, setFn, extra) => (L) => wordProblem(Object.assign({ range, types: setFn(L) }, extra || {}));

  /* ======================= CĐ1 – ÔN TẬP ======================= */
  def('so100_cautao', 'Cấu tạo số đến 100', (L) => {
    const n = R(11, 99), c = Math.floor(n / 10), d = n % 10;
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([1, 2, 3]) : pick([3, 4, 5]);
    if (t === 0) return numQ({ text: 'Có bao nhiêu khối vuông?', visual: H.blocks(0, c, d), answer: n, explain: `<p>${c} thanh chục là ${c * 10}, thêm ${d} khối lẻ: <b>${n}</b>.</p>` }, 10, 99, [d * 10 + c]);
    if (t === 1) return numQ({ text: `Số gồm ${c} chục và ${d} đơn vị là số nào?`, answer: n, explain: `<p>${c} chục là ${c * 10}; ${c * 10} + ${d} = <b>${n}</b>.</p>` }, 10, 99, [d * 10 + c]);
    if (t === 2) return numQ({ text: `Số "${TV.docSo(n)}" viết là:`, answer: n, explain: `<p>"${TV.docSo(n)}" viết là <b>${n}</b>.</p>` }, 10, 99, [d * 10 + c]);
    if (t === 3) {
      const wrong = shuffle([R(11, 99), d * 10 + c, n + 10, n - 1].filter((x) => x !== n && x >= 10 && x <= 99)).slice(0, 3).map(TV.docSo);
      return Q({ text: `Số ${n} đọc là:`, answer: TV.docSo(n), distractors: wrong, explain: `<p>${n} đọc là <b>${TV.docSo(n)}</b>.</p>` });
    }
    if (t === 4) return Q({ text: `Số ${n} gồm:`, answer: `${c} chục và ${d} đơn vị`, distractors: [`${d} chục và ${c} đơn vị`, `${c} chục và ${(d + 1) % 10} đơn vị`, `${c + 1 > 9 ? c - 1 : c + 1} chục và ${d} đơn vị`], explain: `<p>${n} = ${c * 10} + ${d}: <b>${c} chục và ${d} đơn vị</b>.</p>` });
    return numQ({ text: `${n} = ${c * 10} + □`, answer: d, explain: `<p>${n} gồm ${c} chục và ${d} đơn vị: ${n} = ${c * 10} + <b>${d}</b>.</p>` }, 0, 9, [c]);
  });
  function cmpQ(a, b, show) {
    const s = a > b ? '>' : a < b ? '<' : '=';
    return Q({ text: `${show ? show[0] : a} □ ${show ? show[1] : b}`, answer: s, choices: ['>', '<', '='], explain: `<p>${show ? `Đổi về cùng đơn vị: ${show[0]} = ${a} ${show[2] || ''}; ${show[1]} = ${b} ${show[2] || ''}. ` : ''}${a} ${s} ${b}, nên điền dấu <b>${s}</b>.</p>` });
  }
  TV.cmpQ = cmpQ;
  function orderQ(nums, asc) {
    const sorted = nums.slice().sort((x, y) => (asc ? x - y : y - x));
    const ans = sorted.join('; ');
    const d = new Set();
    while (d.size < 3) { const s = shuffle(nums).join('; '); if (s !== ans) d.add(s); if (d.size < 3 && nums.length < 4 && d.size >= 2) break; }
    return Q({ text: `Sắp xếp các số ${shuffle(nums).join('; ')} theo thứ tự từ ${asc ? 'bé đến lớn' : 'lớn đến bé'}:`, answer: ans, distractors: [...d], explain: `<p>So sánh từng hàng, từ hàng cao nhất. Thứ tự đúng: <b>${ans}</b>.</p>` });
  }
  function maxMinQ(nums, max) {
    const ans = max ? Math.max(...nums) : Math.min(...nums);
    return Q({ text: `Số ${max ? 'lớn nhất' : 'bé nhất'} trong các số ${nums.join('; ')} là:`, answer: ans, choices: shuffle(nums.map(String)), explain: `<p>So sánh hàng cao nhất trước, rồi đến các hàng tiếp theo. Số ${max ? 'lớn nhất' : 'bé nhất'} là <b>${ans}</b>.</p>` });
  }
  const distinct = (k, lo, hi) => { const s = new Set(); while (s.size < k) s.add(R(lo, hi)); return [...s]; };
  def('so100_sosanh', 'So sánh số đến 100', (L) => {
    if (L === 1) { const a = R(10, 99); let b = Math.random() < 0.15 ? a : R(10, 99); if (Math.random() < 0.4) b = (a % 10) * 10 + Math.floor(a / 10); if (b < 10) b = a; return cmpQ(a, b); }
    if (L === 2) { const ns = distinct(4, 10, 99); return maxMinQ(ns, Math.random() < 0.5); }
    return orderQ(distinct(4, 10, 99), Math.random() < 0.5);
  });
  def('lien_truoc_sau', 'Tia số, số liền trước, số liền sau', (L) => {
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([2, 3]);
    if (t === 0) { const n = R(10, 98); return numQ({ text: `Số liền sau của ${n} là:`, answer: n + 1, explain: `<p>Số liền sau thì <b>thêm 1</b>: ${n} + 1 = <b>${n + 1}</b>.</p>` }, 0, 100, [n - 1]); }
    if (t === 1) { const n = R(11, 99); return numQ({ text: `Số liền trước của ${n} là:`, answer: n - 1, explain: `<p>Số liền trước thì <b>bớt 1</b>: ${n} ${M} 1 = <b>${n - 1}</b>.</p>` }, 0, 100, [n + 1]); }
    const step = t === 2 ? 1 : 10, cnt = 7;
    const start = step === 1 ? R(10, 92) : 0, hide = R(1, cnt - 2);
    return numQ({ text: 'Số nào ở ô "?" trên tia số?', visual: H.numberLine(start, step, cnt, [hide], true), answer: start + hide * step, explain: `<p>Mỗi vạch hơn vạch trước ${step}. Ô "?" là <b>${start + hide * step}</b>.</p>` }, 0, 100);
  });
  def('thanh_phan', 'Số hạng, tổng, số bị trừ, số trừ, hiệu', (L) => {
    const add = Math.random() < 0.5;
    let a, b;
    do { [a, b] = pair(add ? '+' : '-', add ? RANGES.r100n.add : RANGES.r100n.sub); } while (a === b || a - b === b);
    const r = add ? a + b : a - b;
    const names = ['số hạng', 'tổng', 'số bị trừ', 'số trừ', 'hiệu'];
    if (L <= 2 && Math.random() < 0.6) {
      const which = pick([0, 1, 2]);
      const val = [a, b, r][which];
      const ans = add ? ['số hạng', 'số hạng', 'tổng'][which] : ['số bị trừ', 'số trừ', 'hiệu'][which];
      return Q({ text: `Trong phép tính ${a} ${add ? '+' : M} ${b} = ${r}, số ${val} gọi là gì?`, answer: ans, choices: shuffle(add ? ['số hạng', 'tổng', 'hiệu', 'số trừ'] : ['số bị trừ', 'số trừ', 'hiệu', 'tổng']), explain: add ? `<p>${a} + ${b} = ${r}: ${a} và ${b} là <b>số hạng</b>, ${r} là <b>tổng</b>.</p>` : `<p>${a} ${M} ${b} = ${r}: ${a} là <b>số bị trừ</b>, ${b} là <b>số trừ</b>, ${r} là <b>hiệu</b>.</p>` });
    }
    void names;
    if (add) return numQ({ text: `Tổng của ${a} và ${b} là:`, answer: r, explain: `<p>Tìm tổng thì làm phép cộng: ${a} + ${b} = <b>${r}</b>.</p>` }, 0, 99, [a - b > 0 ? a - b : r + 2]);
    return numQ({ text: L === 3 ? `Số bị trừ là ${a}, số trừ là ${b}. Hiệu là:` : `Hiệu của ${a} và ${b} là:`, answer: r, explain: `<p>Tìm hiệu thì làm phép trừ: ${a} ${M} ${b} = <b>${r}</b>.</p>` }, 0, 99, [a + b <= 99 ? a + b : r + 2]);
  });
  def('hon_kem', 'Hơn, kém nhau bao nhiêu', (L) => {
    const [a, b] = pair('-', L === 1 ? { aMin: 5, aMax: 20, bMin: 1, bMax: 15, max: 20, carry: [0, 0] } : RANGES.r100n.sub);
    const r = a - b;
    if (L <= 2) return numQ({ text: Math.random() < 0.5 ? `Số ${a} hơn số ${b} bao nhiêu đơn vị?` : `Số ${b} kém số ${a} bao nhiêu đơn vị?`, answer: r, explain: `<p>Hơn (kém) nhau bao nhiêu thì lấy số lớn trừ số bé: ${a} ${M} ${b} = <b>${r}</b>.</p>` }, 0, 99, [a + b <= 99 ? a + b : r + 1]);
    return wordProblem({ range: 'r100n', types: ['honkem'] });
  });
  def('cong_tru_kn100', 'Cộng, trừ không nhớ trong phạm vi 100', (L) => {
    const add = Math.random() < 0.5;
    return arith(add ? '+' : '-', add ? RANGES.r100n.add : RANGES.r100n.sub, L);
  }, { pair: true });

  /* ======================= CĐ2 – PHẠM VI 20 ======================= */
  def('cong_qua10', 'Phép cộng (qua 10) trong phạm vi 20', (L) => {
    let a, b;
    do { a = L === 1 ? pick([9, 8]) : R(2, 9); b = R(2, 9); } while (a + b < 11);
    if (L === 3 && Math.random() < 0.5) return numQ({ text: `${a} + □ = ${a + b}`, answer: b, explain: `<p>${a} thêm mấy để được ${a + b}? ${a + b} ${M} ${a} = <b>${b}</b>.</p>${exAdd10(a, b)}`, meta: { a, b, op: '+', r: a + b, miss: true } }, 1, 9);
    return numQ({ text: `${a} + ${b} = ?`, short: `${a} + ${b}`, answer: a + b, explain: exAdd10(a, b), meta: { a, b, op: '+', r: a + b } }, 10, 20, [a + b - 10, a + b + 1]);
  }, { pair: true });
  def('tru_qua10', 'Phép trừ (qua 10) trong phạm vi 20', (L) => {
    let a, b;
    do { a = R(11, 18); b = R(2, 9); } while (a - b >= 10 || (L === 1 && a > 15));
    if (L === 3 && Math.random() < 0.5) return numQ({ text: `${a} ${M} □ = ${a - b}`, answer: b, explain: `<p>${a} bớt mấy thì còn ${a - b}? ${a} ${M} ${a - b} = <b>${b}</b>.</p>`, meta: { a, b, op: '-', r: a - b, miss: true } }, 1, 9);
    return numQ({ text: `${a} ${M} ${b} = ?`, short: `${a} ${M} ${b}`, answer: a - b, explain: exSub10(a, b), meta: { a, b, op: '-', r: a - b } }, 1, 12, [a - b + 10 <= 20 ? a - b + 10 : a - b + 2, a + b <= 20 ? a + b : a - b - 1]);
  }, { pair: true });
  def('bang_cong_tru', 'Bảng cộng, bảng trừ (qua 10)', (L) => (Math.random() < 0.5 ? SK.cong_qua10.gen(L) : SK.tru_qua10.gen(L)), { pair: true });
  def('tinh_2dau', 'Tính có hai dấu phép tính', (L) => {
    for (;;) {
      const a = R(2, 9), b = R(2, 9), c = R(2, 9);
      const o1 = pick(['+', '-']), o2 = pick(['+', '-']);
      const s1 = o1 === '+' ? a + b : a - b; if (s1 < 0 || s1 > 20) continue;
      const s2 = o2 === '+' ? s1 + c : s1 - c; if (s2 < 0 || s2 > 20) continue;
      if (L === 1 && (s1 > 10 || s2 > 10)) continue;
      const S = (o) => (o === '+' ? '+' : M);
      return numQ({ text: `${a} ${S(o1)} ${b} ${S(o2)} ${c} = ?`, answer: s2, explain: `<p>Tính lần lượt <b>từ trái sang phải</b>: ${a} ${S(o1)} ${b} = ${s1}; ${s1} ${S(o2)} ${c} = <b>${s2}</b>.</p>`, meta: { chain: [a, o1, b, o2, c], r: s2 } }, 0, 20);
    }
  });
  def('so_sanh_tong', 'So sánh phép tính với số', (L) => {
    let a, b; do { a = R(2, 9); b = R(2, 9); } while (a + b < 11);
    const add = L === 1 || Math.random() < 0.5;
    const v = add ? a + b : a + b - b; // khi trừ: (a+b) − b = a
    const n = v + pick([-1, 0, 1]);
    const left = add ? `${a} + ${b}` : `${a + b} ${M} ${b}`;
    return cmpQ(v, n, [left, n]);
  });
  def('lv20a', 'Bài toán thêm, bớt (phạm vi 20, chưa trừ qua 10)', lvGen('r20a', (L) => (L === 1 ? ['them', 'bot'] : L === 2 ? ['them', 'bot', 'gop', 'tach'] : ['them', 'bot', 'gop', 'tach', 'nguoc_them', 'nguoc_bot'])));
  def('lv20', 'Bài toán thêm, bớt (phạm vi 20)', lvGen('r20', (L) => (L === 1 ? ['them', 'bot'] : L === 2 ? ['them', 'bot', 'gop', 'tach'] : ['them', 'bot', 'gop', 'tach', 'nguoc_them', 'nguoc_bot'])));
  def('lv20_ss', 'Bài toán nhiều hơn, ít hơn (phạm vi 20)', lvGen('r20', (L) => (L === 1 ? ['nhieu', 'it'] : L === 2 ? ['nhieu', 'it', 'honkem'] : ['nhieu', 'it', 'honkem', 'nguoc_nhieu', 'nguoc_it'])));

  /* ======================= CĐ3 – KG, LÍT ======================= */
  const FRUIT = ['🍉', '🎃', '🍍', '🥥', '🍈'];
  def('kg', 'Ki-lô-gam', (L) => {
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) {
      const ws = shuffle([1, 2, 5, 1, 2]).slice(0, R(1, 3)); const s = ws.reduce((x, y) => x + y, 0);
      return numQ({ text: 'Cân thăng bằng. Quả bên trái nặng mấy ki-lô-gam?', visual: H.scale(pick(FRUIT), ws), answer: s, explain: `<p>Cân thăng bằng nên quả nặng bằng các quả cân: ${ws.join(' kg + ')} kg = <b>${s} kg</b>.</p>` }, 1, 15);
    }
    if (t === 1) { const add = Math.random() < 0.5; const [a, b] = pair(add ? '+' : '-', add ? RANGES.r100n.add : RANGES.r100n.sub); const r = add ? a + b : a - b; return numQ({ text: `${a} kg ${add ? '+' : M} ${b} kg = ? kg`, answer: r, explain: `<p>Tính như với số rồi viết thêm <b>kg</b>: ${a} ${add ? '+' : M} ${b} = ${r}, vậy là <b>${r} kg</b>.</p>` }, 0, 100, [add ? r - 10 : r + 10]); }
    return wordProblem({ range: pick(['r20', 'r100n']), types: LV_SET[2], meas: 'kg' });
  });
  def('lit', 'Lít', (L) => {
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) { const k = R(2, 8); return numQ({ text: 'Rót hết nước trong can vào đầy các ca 1 l như hình. Can có bao nhiêu lít nước?', visual: H.cups(k), answer: k, explain: `<p>Mỗi ca 1 l, có ${k} ca: can có <b>${k} l</b>.</p>` }, 1, 12); }
    if (t === 1) { const add = Math.random() < 0.5; const [a, b] = pair(add ? '+' : '-', add ? RANGES.r20.add : RANGES.r20.sub); const r = add ? a + b : a - b; return numQ({ text: `${a} l ${add ? '+' : M} ${b} l = ? l`, answer: r, explain: `<p>${a} ${add ? '+' : M} ${b} = ${r}, vậy là <b>${r} l</b>.</p>` }, 0, 20); }
    return wordProblem({ range: 'r20', types: LV_SET[3], meas: 'l' });
  });
  def('lv_kgl', 'Bài toán về ki-lô-gam, lít', (L) => wordProblem({ range: L === 1 ? 'r20' : pick(['r20', 'r100n']), types: LV_SET[L], meas: pick(['kg', 'l']) }));

  /* ======================= CĐ4 – CÓ NHỚ PHẠM VI 100 ======================= */
  def('cong_nho_21', 'Cộng có nhớ: số có hai chữ số với số có một chữ số', (L) => arith('+', { aMin: 11, aMax: 94, bMin: 2, bMax: 9, max: 100, carry: [1, 1] }, L), { pair: true });
  def('cong_nho_22', 'Cộng có nhớ: số có hai chữ số với số có hai chữ số', (L) => arith('+', { aMin: 11, aMax: 89, bMin: 11, bMax: 89, max: 100, carry: [1, 1] }, L), { pair: true });
  def('tru_nho_21', 'Trừ có nhớ: số có hai chữ số trừ số có một chữ số', (L) => arith('-', { aMin: 20, aMax: 98, bMin: 2, bMax: 9, max: 100, carry: [1, 1] }, L), { pair: true });
  def('tru_nho_22', 'Trừ có nhớ: số có hai chữ số trừ số có hai chữ số', (L) => arith('-', { aMin: 30, aMax: 100, bMin: 11, bMax: 89, max: 100, carry: [1, 1] }, L), { pair: true });
  def('cong_tru_100', 'Cộng, trừ trong phạm vi 100', (L) => {
    const add = Math.random() < 0.5;
    return arith(add ? '+' : '-', add ? RANGES.r100.add : RANGES.r100.sub, L);
  }, { pair: true });
  def('lv100', 'Toán lời văn (phạm vi 100)', (L) => wordProblem({ range: 'r100', types: LV_SET[L] }));
  def('lv100n', 'Toán lời văn không nhớ (phạm vi 100)', (L) => wordProblem({ range: 'r100n', types: LV_SET[Math.min(L, 2)] }));
  def('lv100a', 'Toán lời văn (phạm vi 100, chưa trừ có nhớ)', (L) => wordProblem({ range: 'r100a', types: LV_SET[L] }));

  /* ======================= CĐ5 – HÌNH PHẲNG ======================= */
  const LT = { doan: 'Đoạn thẳng', duong: 'Đường thẳng', cong: 'Đường cong', gapkhuc: 'Đường gấp khúc' };
  def('loai_duong', 'Đoạn thẳng, đường thẳng, đường cong, đường gấp khúc', () => {
    const t = pick(Object.keys(LT));
    const ex = { doan: 'Đoạn thẳng có <b>hai đầu</b> là hai điểm A, B.', duong: 'Đường thẳng <b>kéo dài mãi về hai phía</b>, không có điểm đầu, điểm cuối.', cong: 'Đường <b>cong</b> không thẳng chỗ nào.', gapkhuc: 'Đường gấp khúc gồm <b>nhiều đoạn thẳng nối tiếp nhau</b>.' };
    return Q({ text: 'Hình vẽ dưới đây là gì?', visual: H.lineType(t), answer: LT[t], choices: shuffle(Object.values(LT)), explain: `<p>${ex[t]}</p>` });
  });
  def('thang_hang', 'Ba điểm thẳng hàng', () => {
    const labels = shuffle(['A', 'B', 'C', 'D']);
    const idx = shuffle([0, 1, 2, 3]).slice(0, 3).sort();
    const ans = idx.map((i) => labels[i]).sort().join(', ');
    const all = [['A', 'B', 'C'], ['A', 'B', 'D'], ['A', 'C', 'D'], ['B', 'C', 'D']].map((x) => x.join(', '));
    return Q({ text: 'Ba điểm nào thẳng hàng?', visual: H.collinear(labels, idx), answer: ans, choices: shuffle(all), explain: `<p>Đặt thước thẳng: ba điểm <b>${ans}</b> cùng nằm trên một đường thẳng.</p>` });
  });
  def('tu_giac', 'Hình tứ giác', (L) => {
    if (L >= 2 && Math.random() < 0.5) {
      const n = pick([3, 4, 5, 4]);
      const nm = { 3: 'hình tam giác', 4: 'hình tứ giác', 5: 'hình có 5 cạnh' }[n];
      return numQ({ text: 'Hình dưới đây có mấy cạnh?', visual: H.polygon(n, '#FFC93C'), answer: n, explain: `<p>Đếm các cạnh: có <b>${n}</b> cạnh, đó là ${nm}. Hình tứ giác có 4 cạnh.</p>` }, 3, 6);
    }
    const opts = shuffle([3, 4, 5, 0]);
    const cols = ['#3DB9F5', '#FF8FA3', '#5DCB61', '#B37CFF'];
    const svgs = opts.map((n, i) => H.polygon(n, cols[i]));
    const ans = svgs[opts.indexOf(4)];
    return Q({ text: 'Hình nào là hình tứ giác?', answer: ans, choices: svgs, explain: '<p>Hình tứ giác có <b>4 cạnh</b> và 4 đỉnh.</p>', svgChoices: true });
  });
  def('gap_khuc', 'Độ dài đường gấp khúc', (L) => {
    const n = L === 1 ? 2 : pick([3, 4]);
    const unit = L === 3 ? pick(['cm', 'dm']) : 'cm';
    const lens = Array.from({ length: n }, () => R(2, L === 1 ? 9 : 15));
    const s = lens.reduce((x, y) => x + y, 0);
    return numQ({ text: `Độ dài đường gấp khúc là bao nhiêu ${unit === 'cm' ? 'xăng-ti-mét' : 'đề-xi-mét'}?`, visual: H.polyLen(lens, unit), answer: s, explain: `<p>Cộng độ dài các đoạn thẳng: ${lens.join(' + ')} = <b>${s} ${unit}</b>.</p>`, unit }, 2, 80);
  });

  /* ======================= CĐ6 – GIỜ, LỊCH ======================= */
  const gioTxt = (h, m) => (m === 0 ? `${h} giờ` : `${h} giờ ${m} phút`);
  TV.gioTxt = gioTxt;
  def('doc_gio', 'Xem đồng hồ', (L) => {
    const ms = L === 1 ? [0] : L === 2 ? [0, 30] : [0, 15, 30];
    const h = R(1, 12), m = pick(ms);
    const nx = h === 12 ? 1 : h + 1;
    const exM = m === 0 ? 'Kim dài chỉ số 12: giờ đúng.' : m === 15 ? 'Kim dài chỉ số 3: 15 phút.' : 'Kim dài chỉ số 6: 30 phút (rưỡi).';
    const exH = m === 0 ? `Kim ngắn chỉ số ${h}.` : `Kim ngắn đã qua số ${h}, chưa tới số ${nx}: vẫn là ${h} giờ.`;
    if (L >= 2 && Math.random() < 0.35) {
      // chọn đồng hồ đúng
      const opts = [[h, m], [nx, m], [h, m === 30 ? 0 : 30], [h === 12 ? 6 : 12 - h, m]].map(([x, y]) => [((x - 1 + 12) % 12) + 1, y]);
      const uniq = []; opts.forEach((o) => { if (!uniq.some((u) => u[0] === o[0] && u[1] === o[1])) uniq.push(o); });
      while (uniq.length < 4) { const o = [R(1, 12), pick(ms)]; if (!uniq.some((u) => u[0] === o[0] && u[1] === o[1])) uniq.push(o); }
      const svgs = uniq.map(([x, y]) => H.clock(x, y, 'small'));
      return Q({ text: `Đồng hồ nào chỉ ${gioTxt(h, m)}?`, answer: svgs[0], choices: shuffle(svgs), svgChoices: true, explain: `<p>${exH} ${exM}</p>${H.clock(h, m)}` });
    }
    const pv = h === 1 ? 12 : h - 1;
    const ds = [gioTxt(nx, m), gioTxt(h, m === 30 ? 15 : 30), m === 0 ? gioTxt(pv, 0) : gioTxt(m / 5, 0)];
    if (m === 30) ds.unshift(gioTxt(nx, 30));
    return Q({ text: 'Đồng hồ chỉ mấy giờ?', visual: H.clock(h, m), answer: gioTxt(h, m), distractors: ds.filter((d) => d !== gioTxt(h, m) && !/^0 giờ/.test(d)), explain: `<p>${exH} ${exM} Đồng hồ chỉ <b>${gioTxt(h, m)}</b>.</p>`, meta: { h, m } });
  });
  def('gio_chieu', 'Giờ buổi chiều, buổi tối', (L) => {
    const t = L === 1 ? 0 : pick([0, 1, 2]);
    const hh = R(13, 21), h12 = hh - 12, buoi = hh <= 18 ? 'chiều' : 'tối';
    if (t === 0) return Q({ text: `${hh} giờ còn gọi là mấy giờ ${buoi}?`, answer: `${h12} giờ ${buoi}`, distractors: [`${h12 + 1} giờ ${buoi}`, `${(hh - 10)} giờ ${buoi}`, `${h12 > 1 ? h12 - 1 : 11} giờ ${buoi}`], explain: `<p>Bớt đi 12: ${hh} ${M} 12 = ${h12}. ${hh} giờ là <b>${h12} giờ ${buoi}</b>.</p>` });
    if (t === 1) return numQ({ text: `${h12} giờ ${buoi} còn gọi là mấy giờ? (Trả lời: ... giờ)`, answer: hh, explain: `<p>Thêm 12: ${h12} + 12 = <b>${hh}</b>. ${h12} giờ ${buoi} là ${hh} giờ.</p>` }, 12, 23, [h12 + 10, hh + 1]);
    const ev = pick([['Em ăn tối', 19, 'tối'], ['Em đi ngủ', 21, 'tối'], ['Em tan học về nhà', 17, 'chiều'], ['Em ăn sáng', 6, 'sáng'], ['Em vào lớp học buổi sáng', 7, 'sáng']]);
    const right = ev[2] === 'sáng' ? `${ev[1]} giờ sáng` : `${ev[1]} giờ`;
    const wrong = ev[2] === 'sáng' ? [`${ev[1] + 12} giờ`, `${ev[1]} giờ tối`] : [`${ev[1] - 12} giờ sáng`, `${ev[1] - 10} giờ sáng`];
    return Q({ text: `${ev[0]} lúc mấy giờ là hợp lí?`, answer: right, distractors: wrong, nChoices: 3, explain: `<p>${ev[0]} vào buổi ${ev[2]}, nên là <b>${right}</b>.</p>` });
  });
  def('ngay_gio', 'Ngày – giờ, giờ – phút', (L) => {
    const t = L === 1 ? pick([0, 1]) : pick([0, 1, 2, 3]);
    if (t === 0) return numQ({ text: 'Một ngày có bao nhiêu giờ?', answer: 24, explain: '<p>Một ngày có <b>24 giờ</b>, tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.</p>' }, 10, 60, [12, 60]);
    if (t === 1) return numQ({ text: 'Một giờ có bao nhiêu phút?', answer: 60, explain: '<p>Một giờ có <b>60 phút</b>: kim dài đi hết một vòng.</p>' }, 10, 100, [24, 100, 30]);
    if (t === 2) {
      const h = R(6, 10), add = pick([15, 30]);
      return Q({ text: `${pick(['Mai', 'An', 'Nam'])} bắt đầu làm bài lúc ${h} giờ và làm trong ${add} phút. Hỏi bạn làm xong lúc mấy giờ?`, answer: gioTxt(h, add), distractors: [gioTxt(h + 1, 0), gioTxt(h, add === 15 ? 30 : 15), gioTxt(h + 1, add)], explain: `<p>Từ ${h} giờ, kim dài đi thêm ${add} phút (tới số ${add / 5}): <b>${gioTxt(h, add)}</b>.</p>` });
    }
    const a = R(6, 15), d = R(1, 4);
    return numQ({ text: `Từ ${a} giờ đến ${a + d} giờ là bao nhiêu giờ?`, answer: d, explain: `<p>${a + d} ${M} ${a} = <b>${d}</b> giờ.</p>` }, 1, 9);
  });
  def('lich', 'Xem lịch, ngày – tháng', (L) => {
    const y = pick([2026, 2027]), mo = R(1, 12), n = TV.daysIn(y, mo);
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([1, 2, 3]);
    if (t === 0) { const d = R(1, n); const th = TV.THU[TV.thuOf(y, mo, d)]; return Q({ text: `Xem tờ lịch. Ngày ${d} tháng ${mo} là thứ mấy?`, visual: H.calendar(y, mo, [d]), answer: th, choices: shuffle(TV.sample(TV.THU.filter((x) => x !== th), 3).concat(th)), explain: `<p>Tìm số ${d} trên lịch, nhìn lên cột của nó: <b>${th}</b>.</p>` }); }
    if (t === 1) return numQ({ text: `Xem tờ lịch. Tháng ${mo} năm ${y} có bao nhiêu ngày?`, visual: H.calendar(y, mo), answer: n, explain: `<p>Ngày cuối cùng của tháng là ngày ${n}: tháng ${mo} có <b>${n} ngày</b>.</p>` }, 28, 31, [28, 29, 30, 31].filter((x) => x !== n));
    if (t === 2) { const d = R(1, n - 7), th = TV.THU[TV.thuOf(y, mo, d)]; return numQ({ text: `${th} tuần này là ngày ${d} tháng ${mo}. ${th} tuần sau là ngày bao nhiêu?`, visual: H.calendar(y, mo, [d]), answer: d + 7, explain: `<p>Một tuần có 7 ngày: ${d} + 7 = <b>${d + 7}</b>.</p>` }, 1, 31, [d + 1, d + 6, d + 8]); }
    let cnt = 0; for (let d = 1; d <= n; d++) if (TV.thuOf(y, mo, d) === 6) cnt++;
    return numQ({ text: `Xem tờ lịch. Tháng ${mo} có mấy ngày Chủ nhật?`, visual: H.calendar(y, mo), answer: cnt, explain: `<p>Đếm các số ở cột CN: có <b>${cnt}</b> ngày Chủ nhật.</p>` }, 3, 6);
  });

  /* ======================= CĐ8 – NHÂN, CHIA ======================= */
  const EM = ['🍎', '🐟', '🌸', '⭐', '🍪', '🐥', '🍓'];
  def('y_nghia_nhan', 'Phép nhân', (L) => {
    const n = pick([2, 3, 4, 5]), k = R(2, 5);
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) return Q({ text: `Có ${k} nhóm, mỗi nhóm ${n} đồ vật. Phép nhân nào đúng?`, visual: H.groups(k, n, pick(EM)), answer: `${n} × ${k}`, distractors: [`${n} + ${k}`, `${n} × ${k + 1}`, `${n + 1} × ${k}`], explain: `<p>${n} được lấy ${k} lần, ta viết <b>${n} × ${k}</b> = ${n * k}.</p>` });
    if (t === 1) return Q({ text: `Viết tổng ${Array(k).fill(n).join(' + ')} thành phép nhân:`, answer: `${n} × ${k}`, distractors: [`${n} + ${k}`, `${n} × ${k + 1}`, `${k + 1} × ${n + 1}`], explain: `<p>Số ${n} được lấy ${k} lần: <b>${n} × ${k}</b>.</p>` });
    return numQ({ text: `${n} × ${k} = ${Array(k).fill(n).join(' + ')} = ?`, answer: n * k, explain: `<p>Cộng ${k} số ${n}: ${Array(k).fill(n).join(' + ')} = <b>${n * k}</b>.</p>` }, 2, 30, [n + k]);
  });
  def('thua_so_tich', 'Thừa số, tích', (L) => {
    const n = pick([2, 5]), k = R(1, 10), p = n * k;
    if (L <= 2 && Math.random() < 0.6) { const which = pick([0, 1, 2]); const val = [n, k, p][which]; const ans = which === 2 ? 'tích' : 'thừa số'; if (k === 1 || k === n || p === n || p === k) return numQ({ text: `Tích của ${n} và ${k} là:`, answer: p, explain: `<p>Tìm tích thì làm phép nhân: ${n} × ${k} = <b>${p}</b>.</p>` }, 0, 50, [n + k]); return Q({ text: `Trong phép nhân ${n} × ${k} = ${p}, số ${val} gọi là gì?`, answer: ans, choices: shuffle(['thừa số', 'tích', 'tổng', 'số hạng']), explain: `<p>${n} × ${k} = ${p}: ${n} và ${k} là <b>thừa số</b>, ${p} là <b>tích</b>.</p>` }); }
    return numQ({ text: `Hai thừa số là ${n} và ${k}. Tích là:`, answer: p, explain: `<p>${n} × ${k} = <b>${p}</b>.</p>` }, 0, 50, [n + k]);
  });
  function tableQ(op, n, L) {
    const k = R(1, 10);
    if (op === 'x') {
      const p = n * k;
      if (L === 3 && Math.random() < 0.5) return numQ({ text: `${n} × □ = ${p}`, answer: k, explain: `<p>Nhẩm bảng nhân ${n}: ${n} × ${k} = ${p}, nên số cần điền là <b>${k}</b>.</p>`, meta: { n, k, op: 'x', miss: true } }, 1, 10);
      if (L >= 2 && Math.random() < 0.4) { const cap = n === 2 ? ['Mỗi con gà có 2 chân', 'con gà', 'chân'] : ['Mỗi bàn tay có 5 ngón tay', 'bàn tay', 'ngón tay']; return numQ({ text: `${cap[0]}. Hỏi ${k} ${cap[1]} có bao nhiêu ${cap[2]}?`, answer: p, explain: `<p>${n} được lấy ${k} lần: ${n} × ${k} = <b>${p}</b> ${cap[2]}.</p>`, meta: { n, k, op: 'x' } }, 1, 50, [n + k]); }
      return numQ({ text: `${n} × ${k} = ?`, short: `${n} × ${k}`, answer: p, explain: `<p>Đếm thêm ${n}: ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(', ')}. Vậy ${n} × ${k} = <b>${p}</b>.</p>`, meta: { n, k, op: 'x' } }, 1, 50, [p + n, p - n, n + k]);
    }
    const a = n * k;
    if (L === 3 && Math.random() < 0.5) return numQ({ text: `□ : ${n} = ${k}`, answer: a, explain: `<p>Số nào chia ${n} được ${k}? Vì ${n} × ${k} = ${a} nên số đó là <b>${a}</b>.</p>`, meta: { n, k, op: ':', miss: true } }, 1, 50, [k + n]);
    if (L >= 2 && Math.random() < 0.4) return numQ({ text: `Có ${a} ${n === 2 ? 'chiếc đũa' : 'bông hoa'}, ${n === 2 ? 'xếp thành từng đôi (mỗi đôi 2 chiếc)' : 'cắm đều vào 5 lọ'}. Hỏi ${n === 2 ? 'được mấy đôi đũa' : 'mỗi lọ có mấy bông hoa'}?`, answer: k, explain: `<p>${a} : ${n} = <b>${k}</b>.</p>`, meta: { n, k, op: ':' } }, 1, 10);
    return numQ({ text: `${a} : ${n} = ?`, short: `${a} : ${n}`, answer: k, explain: `<p>Vì ${n} × ${k} = ${a} nên ${a} : ${n} = <b>${k}</b>.</p>`, meta: { n, k, op: ':' } }, 1, 10, [k + 1, k - 1]);
  }
  def('bang_nhan_2', 'Bảng nhân 2', (L) => tableQ('x', 2, L), { pair: true });
  def('bang_nhan_5', 'Bảng nhân 5', (L) => tableQ('x', 5, L), { pair: true });
  def('bang_chia_2', 'Bảng chia 2', (L) => tableQ(':', 2, L), { pair: true });
  def('bang_chia_5', 'Bảng chia 5', (L) => tableQ(':', 5, L), { pair: true });
  def('nhan_chia_25', 'Nhân, chia 2 và 5', (L) => tableQ(pick(['x', ':']), pick([2, 5]), L), { pair: true });
  def('y_nghia_chia', 'Phép chia', (L) => {
    const n = pick([2, 5]); let k; do { k = R(2, 5); } while (k === n);
    const a = n * k, e = pick(EM);
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) return numQ({ text: `Có ${a} đồ vật chia đều thành ${n} nhóm. Mỗi nhóm có mấy đồ vật?`, visual: H.groups(n, k, e), answer: k, explain: `<p>Chia đều ${a} thành ${n} phần: ${a} : ${n} = <b>${k}</b>.</p>` }, 1, 10);
    if (t === 1) return Q({ text: `Từ phép nhân ${n} × ${k} = ${a}, ta lập được phép chia nào?`, answer: `${a} : ${n} = ${k}`, distractors: [`${a} : ${k} = ${k}`, `${n} : ${k} = ${a}`, `${a} : ${n} = ${n}`].filter((x) => x !== `${a} : ${n} = ${k}`), explain: `<p>${n} × ${k} = ${a} thì <b>${a} : ${n} = ${k}</b> và ${a} : ${k} = ${n}.</p>` });
    return numQ({ text: `Có ${a} cái kẹo, chia cho các bạn, mỗi bạn ${n} cái. Hỏi có mấy bạn được chia kẹo?`, answer: k, explain: `<p>Chia theo nhóm ${n}: ${a} : ${n} = <b>${k}</b> bạn.</p>` }, 1, 10, [a - n]);
  });
  def('thanh_phan_chia', 'Số bị chia, số chia, thương', () => {
    const n = pick([2, 5]), k = R(1, 10), a = n * k;
    const which = pick([0, 1, 2]);
    if ([a, n, k].filter((v) => v === [a, n, k][which]).length > 1) return numQ({ text: `Số bị chia là ${a}, số chia là ${n}. Thương là:`, answer: k, explain: `<p>${a} : ${n} = <b>${k}</b>.</p>` }, 0, 10);
    return Q({ text: `Trong phép chia ${a} : ${n} = ${k}, số ${[a, n, k][which]} gọi là gì?`, answer: ['số bị chia', 'số chia', 'thương'][which], choices: shuffle(['số bị chia', 'số chia', 'thương', 'tích']), explain: `<p>${a} : ${n} = ${k}: ${a} là <b>số bị chia</b>, ${n} là <b>số chia</b>, ${k} là <b>thương</b>.</p>` });
  });
  def('lv_nhanchia', 'Toán lời văn nhân, chia', (L) => {
    const n = pick([2, 5]), k = R(2, 10), p = n * k;
    const t = pick(L === 1 ? [0, 1] : [0, 1, 2]);
    const T = [
      { text: `Mỗi ${n === 2 ? 'bàn có 2 bạn ngồi' : 'hộp có 5 cái bánh'}. Hỏi ${k} ${n === 2 ? 'bàn có bao nhiêu bạn' : 'hộp có bao nhiêu cái bánh'}?`, ans: p, expr: `${n} × ${k}`, op: '×', hint: 'Mỗi nhóm có số bằng nhau, hỏi <b>tất cả</b> → làm <b>phép nhân</b>.' },
      { text: `Có ${p} ${n === 2 ? 'quả cam' : 'quyển vở'}, chia đều cho ${n} bạn. Hỏi mỗi bạn được mấy ${n === 2 ? 'quả cam' : 'quyển vở'}?`, ans: k, expr: `${p} : ${n}`, op: ':', hint: 'Chia <b>đều</b> thành các phần bằng nhau → làm <b>phép chia</b>.' },
      { text: `Có ${p} học sinh xếp thành các hàng, mỗi hàng ${n} bạn. Hỏi xếp được mấy hàng?`, ans: k, expr: `${p} : ${n}`, op: ':', hint: 'Chia theo <b>nhóm</b>, mỗi nhóm ' + n + ' → làm <b>phép chia</b>.' },
    ][t];
    return numQ({ text: T.text, answer: T.ans, explain: `<p class="hint">💡 ${T.hint}</p><p>Phép tính: <b>${T.expr} = ${T.ans}</b>.</p>`, wp: { type: T.op === '×' ? 'nhan' : 'chia', op: T.op, expr: T.expr, opts: ['+', M, '×', ':'], hint: T.hint }, meta: { n, k, op: T.op } }, 1, 50, [n + k, p + n]);
  });

  /* ======================= CĐ9 – HÌNH KHỐI ======================= */
  const SOLID = { cau: 'Khối cầu', tru: 'Khối trụ', lapphuong: 'Khối lập phương', hop: 'Khối hộp chữ nhật' };
  const REAL = [['Quả bóng', 'cau'], ['Viên bi', 'cau'], ['Quả cam', 'cau'], ['Lon nước ngọt', 'tru'], ['Hộp sữa bột tròn', 'tru'], ['Khúc gỗ tròn', 'tru'], ['Viên xúc xắc', 'lapphuong'], ['Hộp bánh hình chữ nhật', 'hop']];
  def('hinh_khoi', 'Khối trụ, khối cầu', (L) => {
    const keys = L === 1 ? ['cau', 'tru'] : Object.keys(SOLID);
    if (L >= 2 && Math.random() < 0.5) {
      const it = pick(REAL.filter((r) => keys.includes(r[1])));
      return Q({ text: `${it[0]} có dạng khối gì?`, answer: SOLID[it[1]], choices: shuffle(keys.map((k) => SOLID[k])), explain: `<p>${it[0]} có dạng <b>${SOLID[it[1]].toLowerCase()}</b>.</p>` });
    }
    const t = pick(L === 1 ? keys : ['cau', 'tru', 'cau', 'tru', 'lapphuong', 'hop']);
    return Q({ text: 'Hình dưới đây là khối gì?', visual: H.solid(t), answer: SOLID[t], choices: shuffle(keys.map((k) => SOLID[k])), explain: `<p>${t === 'cau' ? 'Khối cầu tròn đều mọi phía, lăn được mọi hướng.' : t === 'tru' ? 'Khối trụ có hai mặt đáy là hình tròn, thân thẳng.' : t === 'lapphuong' ? 'Khối lập phương có 6 mặt là hình vuông bằng nhau.' : 'Khối hộp chữ nhật có 6 mặt là hình chữ nhật.'} Đây là <b>${SOLID[t].toLowerCase()}</b>.</p>` });
  });

  /* ======================= CĐ10 – SỐ ĐẾN 1000 ======================= */
  def('dv_chuc_tram', 'Đơn vị, chục, trăm, nghìn', () => {
    const F = [['10 đơn vị = ? chục', 1], ['1 chục = ? đơn vị', 10], ['10 chục = ? trăm', 1], ['1 trăm = ? chục', 10], ['10 trăm = ? nghìn', 1], ['1 nghìn = ? trăm', 10]];
    const t = R(0, F.length + 1);
    if (t < F.length) return numQ({ text: F[t][0], answer: F[t][1], explain: '<p>10 đơn vị = 1 chục; 10 chục = 1 trăm; 10 trăm = 1 nghìn.</p>' }, 1, 100, [100]);
    const k = R(2, 9);
    if (t === F.length) return numQ({ text: `${k} trăm = ?`, answer: k * 100, explain: `<p>${k} trăm viết là <b>${k * 100}</b>.</p>` }, 10, 1000, [k * 10, k * 1000 > 1000 ? k + 100 : k * 1000]);
    return numQ({ text: `${k} chục = ?`, answer: k * 10, explain: `<p>${k} chục viết là <b>${k * 10}</b>.</p>` }, 10, 1000, [k * 100]);
  });
  def('tron_tram_chuc', 'Số tròn trăm, tròn chục', (L) => {
    const t = pick(L === 1 ? [0, 1] : [0, 1, 2, 3]);
    if (t === 0) { const k = R(1, 9); return numQ({ text: `Số tròn trăm liền sau ${k * 100} là:`, answer: (k + 1) * 100, explain: `<p>Các số tròn trăm: 100, 200, …, 1000. Sau ${k * 100} là <b>${(k + 1) * 100}</b>.</p>` }, 100, 1000, [k * 100 + 10, k * 100 + 1]); }
    if (t === 1) { const k = R(1, 9); return numQ({ text: `Số "${TV.docSo(k * 100)}" viết là:`, answer: k * 100, explain: `<p>"${TV.docSo(k * 100)}" viết là <b>${k * 100}</b>.</p>` }, 10, 1000, [k * 10, k * 100 + k]); }
    if (t === 2) { const c = R(11, 99) * 10; const ds = [c + R(1, 9), c - R(1, 9), c + 5].filter((x) => x % 10); return Q({ text: 'Số nào là số tròn chục?', answer: c, distractors: ds, explain: `<p>Số tròn chục có chữ số hàng đơn vị là 0: <b>${c}</b>.</p>` }); }
    if (Math.random() < 0.5) { const a = R(1, 9) * 100, b = R(1, 9) * 100; return cmpQ(a, b); }
    const a = R(11, 98) * 10; let b = pick([a + 10, a - 10, a + 100, a - 100, a]); if (b < 100 || b > 990) b = a + 10; return cmpQ(a, b);
  });
  def('so3cs', 'Số có ba chữ số', (L) => {
    const n = R(101, 999), t3 = Math.floor(n / 100), c = Math.floor((n % 100) / 10), d = n % 10;
    const ds = [t3 * 100 + d * 10 + c, d * 100 + c * 10 + t3, t3 * 10 + c * 100 + d].filter((x) => x !== n && x >= 100 && x <= 999);
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([1, 2, 3]) : pick([2, 3, 4]);
    if (t === 0) return numQ({ text: 'Hình dưới đây biểu diễn số nào?', visual: H.blocks(t3, c, d), answer: n, explain: `<p>${t3} tấm trăm, ${c} thanh chục, ${d} khối lẻ: <b>${n}</b>.</p>` }, 100, 999, ds);
    if (t === 1) return numQ({ text: `Số gồm ${t3} trăm, ${c} chục và ${d} đơn vị là:`, answer: n, explain: `<p>Viết lần lượt trăm – chục – đơn vị: <b>${n}</b>.</p>` }, 100, 999, ds);
    if (t === 2) return numQ({ text: `Số "${TV.docSo(n)}" viết là:`, answer: n, explain: `<p>"${TV.docSo(n)}" viết là <b>${n}</b>.${c === 0 ? ' Chữ "linh" nghĩa là hàng chục là 0.' : ''}</p>` }, 100, 999, ds);
    if (t === 3) { const m = c === 0 ? n : t3 * 100 + d; return Q({ text: `Số ${m} đọc là:`, answer: TV.docSo(m), distractors: [TV.docSo(m + 10 > 999 ? m - 10 : m + 10), TV.docSo(Math.floor(m / 100) * 100 + (m % 10) * 10), TV.docSo(m === 999 ? 998 : m + 1)].filter((x) => x !== TV.docSo(m)), explain: `<p>${m} đọc là <b>${TV.docSo(m)}</b>.</p>` }); }
    return numQ({ text: `Số liền ${Math.random() < 0.5 ? 'sau' : 'trước'} của ${n} là:`.replace(/(sau|trước) của (\d+)/, (s, w) => s), answer: 0, explain: '' }, 0, 0);
  });
  // vá dạng 4 của so3cs: liền trước / liền sau
  const so3gen = SK.so3cs.gen;
  SK.so3cs.gen = (L) => {
    const q = so3gen(L);
    if (q.text.startsWith('Số liền')) {
      const n = R(101, 998), sau = Math.random() < 0.5, r = sau ? n + 1 : n - 1;
      return numQ({ text: `Số liền ${sau ? 'sau' : 'trước'} của ${n} là:`, answer: r, explain: `<p>Số liền ${sau ? 'sau thì thêm 1' : 'trước thì bớt 1'}: <b>${r}</b>.</p>` }, 100, 999, [sau ? n - 1 : n + 1, sau ? n + 10 : n - 10]);
    }
    return q;
  };
  def('tong_tcd', 'Viết số thành tổng trăm, chục, đơn vị', (L) => {
    const n = R(101, 999), t3 = Math.floor(n / 100) * 100, c = Math.floor((n % 100) / 10) * 10, d = n % 10;
    const parts = [t3, c, d].filter((x) => x > 0);
    const ans = parts.join(' + ');
    if (L >= 2 && c > 0 && d > 0) return numQ({ text: `${n} = ${t3} + □ + ${d}`, answer: c, explain: `<p>${n} gồm ${t3 / 100} trăm, ${c / 10} chục, ${d} đơn vị: ${n} = ${t3} + <b>${c}</b> + ${d}.</p>` }, 0, 900, [c / 10, c * 10 > 900 ? c + 1 : c * 10]);
    const wr = [[t3 / 10, c, d], [t3, c * 10, d], [t3 / 100, c / 10 || 0, d]].map((p) => p.filter((x) => x > 0).join(' + ')).filter((s) => s !== ans);
    return Q({ text: `Viết số ${n} thành tổng các trăm, chục, đơn vị:`, answer: ans, distractors: wr, explain: `<p>${n} gồm ${t3 / 100} trăm, ${c / 10} chục, ${d} đơn vị: <b>${n} = ${ans}</b>.</p>` });
  });
  def('sosanh1000', 'So sánh các số có ba chữ số', (L) => {
    if (L === 1) { const a = R(100, 999); let b = pick([a + R(1, 9), a - R(1, 9), a + 10 * R(1, 5), (a % 10) * 100 + Math.floor(a / 10) % 10 * 10 + Math.floor(a / 100), a]); if (b < 100 || b > 999) b = a + 1 > 999 ? a - 1 : a + 1; return cmpQ(a, b); }
    if (L === 2) return maxMinQ(distinct(4, 100, 999).map((x, i, arr) => (i === 1 ? Math.floor(arr[0] / 100) * 100 + R(0, 99) : x)).filter((x, i, a) => a.indexOf(x) === i).concat([]).slice(0, 4).length === 4 ? (() => { const s = new Set([R(100, 999)]); const base = [...s][0]; s.add(Math.floor(base / 100) * 100 + R(0, 99)); while (s.size < 4) s.add(R(100, 999)); return [...s]; })() : distinct(4, 100, 999), Math.random() < 0.5);
    const s = new Set([R(100, 999)]); const base = [...s][0]; while (s.size < 3) s.add(Math.floor(base / 100) * 100 + R(0, 99)); while (s.size < 4) s.add(R(100, 999));
    return orderQ([...s], Math.random() < 0.5);
  });
  def('tia_so_1000', 'Tia số đến 1000', (L) => {
    const step = L === 1 ? 100 : L === 2 ? 10 : pick([1, 10]);
    const cnt = 7;
    const start = step === 100 ? 0 : step === 10 ? R(10, 92) * 10 - (step === 10 ? 0 : 0) : R(100, 990);
    const st = step === 10 ? Math.min(start, 1000 - 6 * 10) : step === 1 ? Math.min(start, 993) : 0;
    const startF = step === 100 ? pick([0, 100, 200, 300, 400]) : st;
    const hide = R(1, cnt - 2);
    return numQ({ text: 'Số nào ở ô "?" trên tia số?', visual: H.numberLine(startF, step, cnt, [hide], true), answer: startF + hide * step, explain: `<p>Mỗi vạch hơn vạch trước ${step}. Ô "?" là <b>${startF + hide * step}</b>.</p>` }, 0, 1000);
  });

  /* ======================= CĐ11 – ĐỘ DÀI, TIỀN ======================= */
  def('do_dai', 'Đề-xi-mét, mét, ki-lô-mét', (L) => {
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2, 3]) : pick([2, 3, 4]);
    if (t === 0) { const F = [['1 dm = ? cm', 10], ['1 m = ? dm', 10], ['1 m = ? cm', 100], ['1 km = ? m', 1000]]; const f = pick(F); return numQ({ text: f[0], answer: f[1], explain: '<p>1 dm = 10 cm; 1 m = 10 dm; 1 m = 100 cm; 1 km = 1000 m.</p>' }, 10, 1000, [10, 100, 1000].filter((x) => x !== f[1])); }
    if (t === 1) {
      const U = pick([['Chiếc bút chì dài khoảng 15', 'cm'], ['Gang tay của em dài khoảng 1', 'dm'], ['Chiếc bảng lớp dài khoảng 3', 'm'], ['Quãng đường từ Thanh Hoá đến Sầm Sơn dài khoảng 16', 'km'], ['Chiếc bàn học cao khoảng 7', 'dm'], ['Cột cờ trường em cao khoảng 8', 'm'], ['Quyển sách Toán dài khoảng 26', 'cm']]);
      return Q({ text: `${U[0]} …`, answer: U[1], choices: shuffle(['cm', 'dm', 'm', 'km']), explain: `<p>Nghĩ xem vật dài cỡ nào: <b>${U[0]} ${U[1]}</b>.</p>` });
    }
    if (t === 2) { const k = R(2, 9); const F = pick([[`${k} dm = ? cm`, k * 10], [`${k} m = ? dm`, k * 10], [`${k} m = ? cm`, k * 100]]); return numQ({ text: F[0], answer: F[1], explain: `<p>1 dm = 10 cm; 1 m = 10 dm = 100 cm. Vậy ${F[0].replace('?', '<b>' + F[1] + '</b>')}.</p>` }, 10, 1000, [k, k * 10 === F[1] ? k * 100 : k * 10]); }
    if (t === 3) { const add = Math.random() < 0.5; const [a, b] = pair(add ? '+' : '-', add ? RANGES.r100.add : RANGES.r100.sub); const u = pick(['cm', 'dm', 'm', 'km']); const r = add ? a + b : a - b; return numQ({ text: `${a} ${u} ${add ? '+' : M} ${b} ${u} = ? ${u}`, answer: r, explain: `<p>${a} ${add ? '+' : M} ${b} = ${r}, viết thêm đơn vị: <b>${r} ${u}</b>.</p>` }, 0, 100, [add ? r - 10 : r + 10]); }
    const pairs = pick([[1, 'm', 90, 'cm', 100], [1, 'dm', 12, 'cm', 10], [1, 'm', 10, 'dm', 10], [2, 'm', 150, 'cm', 200], [5, 'dm', 50, 'cm', 50]]);
    return cmpQ(pairs[4], pairs[2], [`${pairs[0]} ${pairs[1]}`, `${pairs[2]} ${pairs[3]}`, pairs[3]]);
  });
  def('tien', 'Tiền Việt Nam', (L) => {
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([1, 2, 3]);
    if (t === 0) { const list = []; let s; do { list.length = 0; for (let i = 0; i < R(2, 4); i++) list.push(pick([100, 200, 500])); s = list.reduce((a, b) => a + b, 0); } while (s > 1000); return numQ({ text: 'Có tất cả bao nhiêu tiền? (đồng)', visual: H.money(list.sort((a, b) => b - a)), answer: s, explain: `<p>Đếm từ tờ lớn: ${list.join(' + ')} = <b>${s} đồng</b>.</p>` }, 100, 1000, [s + 100, s - 100, s + 200, s - 200, s + 300].filter((x) => x >= 100 && x <= 1000)); }
    if (t === 1) { const F = pick([[500, 100], [1000, 500], [1000, 200], [200, 100], [1000, 100]]); return numQ({ text: `Tờ ${F[0]} đồng đổi được mấy tờ ${F[1]} đồng?`, answer: F[0] / F[1], explain: `<p>${Array(F[0] / F[1]).fill(F[1]).join(' + ')} = ${F[0]}. Đổi được <b>${F[0] / F[1]} tờ</b>.</p>` }, 2, 10); }
    if (t === 2) { const p = R(1, 9) * 100; return numQ({ text: `Mua một cái bút giá ${p} đồng, em đưa cô bán hàng tờ 1000 đồng. Cô trả lại em bao nhiêu tiền? (đồng)`, answer: 1000 - p, explain: `<p>1000 ${M} ${p} = <b>${1000 - p} đồng</b>.</p>` }, 100, 1000, [p]); }
    return wordProblem({ range: 'r1000', types: LV_SET[L], meas: 'dong', round100: true });
  });
  def('lv_dodai_tien', 'Toán lời văn: độ dài, tiền', (L) => (Math.random() < 0.6 ? wordProblem({ range: 'r100', types: LV_SET[L], meas: pick(['cm', 'm']) }) : wordProblem({ range: 'r1000', types: LV_SET[L], meas: 'dong', round100: true })));

  /* ======================= CĐ12 – CỘNG TRỪ PHẠM VI 1000 ======================= */
  def('cong_kn1000', 'Cộng không nhớ trong phạm vi 1000', (L) => arith('+', { aMin: 100, aMax: 899, bMin: 10, bMax: 799, max: 999, carry: [0, 0] }, L), { pair: true });
  def('cong_nho1000', 'Cộng có nhớ trong phạm vi 1000', (L) => arith('+', { aMin: 100, aMax: 899, bMin: 6, bMax: 799, max: 1000, carry: [1, 1] }, L), { pair: true });
  def('tru_kn1000', 'Trừ không nhớ trong phạm vi 1000', (L) => arith('-', { aMin: 120, aMax: 999, bMin: 10, bMax: 899, max: 999, carry: [0, 0] }, L), { pair: true });
  def('tru_nho1000', 'Trừ có nhớ trong phạm vi 1000', (L) => arith('-', { aMin: 120, aMax: 999, bMin: 6, bMax: 899, max: 1000, carry: [1, 1] }, L), { pair: true });
  def('nham_tron', 'Tính nhẩm số tròn chục, tròn trăm', (L) => {
    const add = Math.random() < 0.5;
    let a, b;
    for (;;) {
      if (L === 1) { a = R(1, 9) * 100; b = R(1, 9) * 100; }
      else { a = R(11, 99) * 10; b = pick([R(1, 9) * 100, R(1, 9) * 10]); }
      if (!add && a < b) [a, b] = [b, a];
      if (add ? a + b > 1000 || TV.countCarry(a, b) > 1 : a - b <= 0 || TV.countBorrow(a, b) > 1) continue;
      break;
    }
    const r = add ? a + b : a - b;
    return numQ({ text: `${a} ${add ? '+' : M} ${b} = ?`, short: `${a} ${add ? '+' : M} ${b}`, answer: r, explain: `<p>Nhẩm theo trăm, chục: ${a} ${add ? '+' : M} ${b} = <b>${r}</b>.</p>`, meta: { a, b, op: add ? '+' : '-', r } }, 0, 1000);
  }, { pair: true });
  def('cong_tru_1000', 'Cộng, trừ trong phạm vi 1000', (L) => {
    const add = Math.random() < 0.5;
    return arith(add ? '+' : '-', add ? RANGES.r1000.add : RANGES.r1000.sub, L);
  }, { pair: true });
  def('lv1000', 'Toán lời văn (phạm vi 1000)', (L) => wordProblem({ range: 'r1000', types: LV_SET[L] }));
  def('lv1000n', 'Toán lời văn không nhớ (phạm vi 1000)', (L) => wordProblem({ range: 'r1000n', types: LV_SET[L] }));

  /* ======================= CĐ13 – THỐNG KÊ, KHẢ NĂNG ======================= */
  const CAT = [
    [['🍎', 'Táo'], ['🍌', 'Chuối'], ['🍊', 'Cam'], ['🍇', 'Nho']],
    [['🐔', 'Gà'], ['🦆', 'Vịt'], ['🐷', 'Lợn'], ['🐄', 'Bò']],
    [['⚽', 'Bóng đá'], ['🏸', 'Cầu lông'], ['🏊', 'Bơi'], ['🎨', 'Vẽ']],
  ];
  const CATW = [
    { one: (l) => `quả ${l.toLowerCase()}`, unit: 'quả', loai: 'Loại quả', all: 'quả' },
    { one: (l) => `con ${l.toLowerCase()}`, unit: 'con', loai: 'Con vật', all: 'con vật' },
    { one: (l) => `bạn thích ${l.toLowerCase()}`, unit: 'bạn', loai: 'Môn', all: 'bạn' },
  ];
  def('kiem_dem', 'Biểu đồ tranh, kiểm đếm', (L) => {
    const set = pick(CAT);
    let rows;
    do { rows = set.slice(0, L === 1 ? 3 : 4).map(([icon, label]) => ({ icon, label, n: R(2, 8) })); }
    while (new Set(rows.map((r) => r.n)).size !== rows.length);
    const vis = H.graph(rows, set === CAT[2] ? 'Mỗi hình là 1 bạn thích môn đó' : set === CAT[1] ? 'Mỗi hình là 1 con' : 'Mỗi hình là 1 quả');
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([2, 3]);
    const r0 = pick(rows);
    const cw = CATW[CAT.indexOf(set)];
    if (t === 0) return numQ({ text: `Có bao nhiêu ${cw.one(r0.label)}?`, visual: vis, answer: r0.n, explain: `<p>Đếm số hình ở hàng ${r0.label}: <b>${r0.n}</b>.</p>` }, 1, 10);
    if (t === 1) { const mx = Math.random() < 0.5; const s = rows.slice().sort((a, b) => (mx ? b.n - a.n : a.n - b.n))[0]; return Q({ text: cw.unit === 'bạn' ? `Môn nào có ${mx ? 'nhiều' : 'ít'} bạn thích nhất?` : `${cw.loai} nào có ${mx ? 'nhiều' : 'ít'} nhất?`, visual: vis, answer: s.label, choices: shuffle(rows.map((r) => r.label)), explain: `<p>Hàng ${s.label} có ${s.n} hình, ${mx ? 'nhiều' : 'ít'} nhất.</p>` }); }
    if (t === 2) { const [x, y] = TV.sample(rows, 2).sort((a, b) => b.n - a.n); return numQ({ text: `Số ${cw.one(x.label)} nhiều hơn số ${cw.one(y.label)} bao nhiêu ${cw.unit}?`, visual: vis, answer: x.n - y.n, explain: `<p>${x.n} ${M} ${y.n} = <b>${x.n - y.n}</b>.</p>` }, 0, 10, [x.n + y.n]); }
    const s = rows.reduce((a, r) => a + r.n, 0);
    return numQ({ text: `Biểu đồ có tất cả bao nhiêu ${cw.all}?`, visual: vis, answer: s, explain: `<p>${rows.map((r) => r.n).join(' + ')} = <b>${s}</b>.</p>` }, 5, 40);
  });
  def('kha_nang', 'Chắc chắn, có thể, không thể', () => {
    const cols = Object.keys(TV.BALL);
    const t = pick([0, 1, 2]);
    let counts = {}, target;
    if (t === 0) { const c = pick(cols); counts[c] = R(3, 7); target = c; }
    else if (t === 1) { const [c1, c2] = TV.sample(cols, 2); counts[c1] = R(2, 5); counts[c2] = R(2, 5); target = pick([c1, c2]); }
    else { const [c1, c2, c3] = TV.sample(cols, 3); counts[c1] = R(2, 5); counts[c2] = R(2, 4); target = c3; }
    const ans = ['chắc chắn', 'có thể', 'không thể'][t];
    return Q({ text: `Không nhìn vào túi, lấy ra 1 quả bóng. Việc lấy được bóng <b>${target}</b> là:`, visual: H.bag(counts), answer: ans, choices: ['chắc chắn', 'có thể', 'không thể'], explain: `<p>${t === 0 ? `Trong túi chỉ có bóng ${target}, nên <b>chắc chắn</b> lấy được bóng ${target}.` : t === 1 ? `Trong túi có bóng ${target} và bóng màu khác, nên <b>có thể</b> lấy được bóng ${target}.` : `Trong túi không có bóng ${target}, nên <b>không thể</b> lấy được bóng ${target}.`}</p>` });
  });

  /* ======================= CHỌN PHÉP TÍNH (cho các trò thường) ======================= */
  def('chon_phep', 'Chọn phép tính đúng', (L) => {
    const q = wordProblem({ range: L === 1 ? 'r20' : 'r100', types: LV_SET[L] });
    return Q({ text: q.text + ' <i>Phải làm phép tính nào?</i>', answer: q.wp.expr, choices: shuffle([q.wp.expr, q.wp.wrongExpr]), explain: q.explain, wp: q.wp, meta: q.meta, chooseOp: true });
  });
  def('lv_tong_hop', 'Lời văn tổng hợp (chọn phép tính)', (L) => {
    const r = pick(['r20', 'r100', 'r100', 'r1000']);
    const meas = pick([null, null, 'kg', 'l', 'cm']);
    return wordProblem(Object.assign({ range: meas === 'l' && r === 'r1000' ? 'r100' : r, types: LV_SET[L] }, meas ? { meas } : {}));
  });
})();
