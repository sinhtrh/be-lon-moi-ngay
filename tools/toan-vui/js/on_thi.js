/* Xứ Sở Toán Vui – màn hình ÔN THI HỌC KÌ: tờ đề cuộn như đề giấy, nộp bài, chấm điểm,
   xem "Cách làm" + "Bẫy hay gặp" từng câu, phiếu luyện theo dạng, Sổ tay dạng bài, bản in. */
(function () {
  'use strict';
  const TV = window.TV;
  const { $, $$, h } = TV;
  const esc = TV.esc;
  const L4 = 'ABCDEF';
  const fmt = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const strip = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
  const tt27 = (x) => Math.max(1, Math.round(Math.round(x * 1e6) / 1e6));
  const sameAns = (f, v) => (f.kind === 'num' ? v !== '' && String(+v) === f.answer : v === f.answer);
  const press = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }; // Thông tư 27: thang 10, không cho 0, không lấy thập phân

  /* ---------- danh mục ---------- */
  const TOAN_IDS = ['hk_docso', 'hk_ketqua', 'hk_thanhphan', 'hk_lonnhat', 'hk_daytinh', 'hk_hinh', 'hk_loivan', 'hk_baychu', 'hk_donvi', 'hk_sosanh', 'hk_timso', 'hk_giochieu', 'hk_dattinh', 'hk_lich', 'hk_baigiai', 'hk_sochuso', 'hk_thaydoi', 'hk_nguoc'];
  const TV_IDS = ['tv_tim_y', 'tv_dung_sai', 'tv_tra_loi', 'tv_tu_loai', 'tv_kieu_cau', 'tv_abc', 'tv_dau_cau', 'tv_chinh_ta', 'tv_chon_tu', 'tv_doan_van'];
  const TOAN2_IDS = ['hk2_so3cs', 'hk2_sosanh', 'hk2_nhanchia', 'hk2_dodai', 'hk2_khanang', 'hk2_hinh', 'hk2_lvnhanchia', 'hk2_giotien', 'hk2_dattinh', 'hk2_bieudo', 'hk2_baigiai', 'hk_baychu', 'hk2_ghepso', 'hk2_haibuoc'];
  const TV2_IDS = ['tv_tim_y', 'tv_dung_sai', 'tv_tra_loi', 'tv2_cauhoi', 'tv2_sosanh', 'tv2_dongnghia', 'tv2_kieucau', 'tv2_sapxep', 'tv2_daucau2', 'tv_tu_loai', 'tv2_chinhta', 'tv_doan_van'];
  const defHk = () => { const m = new Date().getMonth() + 1; return m >= 1 && m <= 5 ? 2 : 1; };
  const canPractice = (gid) => !!((TV.toanMakers && TV.toanMakers[gid]) || (TV.tvMakers && TV.tvMakers[gid]));
  const rec = () => { const p = TV.player(); if (!p.onthi) p.onthi = []; return p.onthi; };
  const best = (id) => { const r = rec().filter((x) => x.id === id); return r.length ? Math.max(...r.map((x) => x.s)) : null; };

  function makeExam(id) {
    if (id === 'truong') return TV.buildDeTruong();
    if (id.startsWith('toan2_')) { const k = +id.slice(6); return Object.assign(TV.buildToanHK2(k ? 104729 * k : 0), k ? { ten: `Đề ôn tập cuối học kì II – Toán lớp 2 · Đề số ${k}` } : {}); }
    if (id.startsWith('tv2_')) return TV.DE_TV2[+id.slice(4) - 1];
    if (id.startsWith('toan')) { const k = +id.slice(4); return Object.assign(TV.buildToanHK1(k ? 7919 * k : 0), k ? { ten: `Đề ôn tập cuối học kì I – Toán lớp 2 · Đề số ${k}` } : {}); }
    if (id.startsWith('tv')) return TV.DE_TV[+id.slice(2) - 1];
    if (id.startsWith('lt:')) return TV.buildPractice(id.slice(3), 5);
    return null;
  }

  /* ---------- trung tâm ôn thi ---------- */
  function hub(hk) {
    hk = hk || defHk();
    const sc = (id) => { const b = best(id); return b === null ? 'chưa làm' : `cao nhất ${fmt(b)}đ`; };
    const two = hk === 2, tp = two ? 'toan2_' : 'toan', vp = two ? 'tv2_' : 'tv', DT = two ? TV.DE_TV2 : TV.DE_TV, nT = two ? TV.TOAN2_DE_COUNT : TV.TOAN_DE_COUNT;
    const TI = two ? TOAN2_IDS : TOAN_IDS, VI = two ? TV2_IDS : TV_IDS;
    const el = TV.screen('onthi', `<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>📚 Ôn thi học kì</h1></header>
      <div class="hk-tabs" role="tablist"><button class="hk-tab ${two ? '' : 'on'}" role="tab" aria-selected="${!two}" data-hk="1">Học kì I</button><button class="hk-tab ${two ? 'on' : ''}" role="tab" aria-selected="${two}" data-hk="2">Học kì II</button></div>
      <p class="lead">${two ? 'Đề cuối học kì II làm theo cùng khuôn đề của trường ở kì I (8 câu trắc nghiệm, 5 bài tự luận), nội dung kì II: số đến 1000, nhân chia 2 và 5, mét, ki-lô-mét, biểu đồ tranh, chắc chắn – có thể – không thể. Khi con mang đề kì II thật về, bố mẹ đối chiếu lại khuôn đề.' : 'Đề làm theo đúng khuôn đề của trường: Toán có 8 câu trắc nghiệm và 5 bài tự luận; Tiếng Việt có 10 câu đọc hiểu và phần viết.'} Làm hết rồi bấm <b>Nộp bài</b>: máy chấm điểm, câu nào sai sẽ mở sẵn <b>Cách làm</b> và <b>Bẫy hay gặp</b>.</p>
      ${two ? '' : '<section class="ot-card hot"><div><h2>⭐ Đề con mang về: Toán cuối kì I, Đề số 2</h2><p>Làm lại đúng đề của trường, có lời giải từng bước cho cả 13 câu.</p></div><button class="btn go" data-x="truong">Làm lại đề này</button></section>'}
      <section class="ot-card"><h2>🔢 Toán ${two ? 'kì II' : 'kì I'}: ${nT} đề luyện</h2><div class="ot-grid">${Array.from({ length: nT }, (_, i) => `<button class="ot-de" data-x="${tp}${i + 1}"><b>Đề ${i + 1}</b><small>${sc(tp + (i + 1))}</small></button>`).join('')}<button class="ot-de rnd" data-x="${tp}0"><b>🎲 Đề mới</b><small>mỗi lần một đề khác</small></button></div></section>
      <section class="ot-card"><h2>📖 Tiếng Việt ${two ? 'kì II' : 'kì I'}: ${DT.length} đề luyện</h2><div class="ot-grid">${DT.map((d, i) => `<button class="ot-de tvd" data-x="${vp}${i + 1}"><b>Đề ${i + 1}</b><small>${esc(d.bai.ten)}</small><small>${sc(vp + (i + 1))}</small></button>`).join('')}</div>
        <p class="note">Bài đọc do người soạn tự viết, theo chủ điểm sách Kết nối tri thức ${two ? 'tập 2' : 'tập 1'}.</p></section>
      <section class="ot-card"><h2>📒 Sổ tay dạng bài ${two ? 'kì II' : 'kì I'}</h2><p>Mỗi dạng có: cách nhận ra, các bước làm, bẫy hay gặp, ví dụ, và phiếu luyện 5 câu.</p>
        <h3>Toán</h3><div class="ot-tags">${TI.map((g) => `<button class="ot-tag" data-g="${g}">${esc(TV.GUIDES[g].ten)}</button>`).join('')}</div>
        <h3>Tiếng Việt</h3><div class="ot-tags">${VI.map((g) => `<button class="ot-tag tvt" data-g="${g}">${esc(TV.GUIDES[g].ten)}</button>`).join('')}</div>
        <p><button class="btn ghost hb-all">Xem cả sổ tay một trang</button></p></section>
      <section class="ot-card"><h2>⚡ Kiểm tra nhanh 20 câu</h2><p>Bộ đề trắc nghiệm cũ của ứng dụng (giữa kì, cuối kì).</p><button class="btn ghost quick">Mở kiểm tra nhanh</button></section>`);
    $('.bk', el).onclick = TV.back;
    $$('.hk-tab', el).forEach((b) => (b.onclick = () => { TV.sfx('tap'); TV.go(hub, [+b.dataset.hk], true); }));
    $$('[data-x]', el).forEach((b) => (b.onclick = () => { TV.sfx('tap'); TV.go(paper, [b.dataset.x, {}]); }));
    $$('.ot-tag', el).forEach((b) => (b.onclick = () => TV.go(guideScreen, [b.dataset.g])));
    $('.hb-all', el).onclick = () => TV.go(handbook, [hk]);
    $('.quick', el).onclick = () => TV.go(TV.examHub);
  }
  TV.onThiHub = hub;

  /* ---------- thẻ hướng dẫn một dạng ---------- */
  const guideCard = (g, open) => {
    const G = TV.GUIDES[g]; if (!G) return '';
    return `<details class="gcard" ${open ? 'open' : ''}><summary>📒 ${esc(G.ten)}</summary>
      <p><b>Nhận ra dạng bài:</b> ${G.nhan}</p><ol class="gsteps">${G.buoc.map((s) => `<li>${s}</li>`).join('')}</ol>
      <div class="gtrap"><b>⚠️ Bẫy hay gặp</b><ul>${G.bay.map((s) => `<li>${s}</li>`).join('')}</ul></div>
      <p class="gvd"><b>Ví dụ:</b> ${G.vd}</p></details>`;
  };
  function guideScreen(g) {
    const G = TV.GUIDES[g];
    const el = TV.screen('onthi', `<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>📒 ${esc(G.ten)}</h1></header>
      <div class="ot-card">${guideCard(g, true)}<p>${canPractice(g) ? '<button class="btn go pr">✏️ Luyện 5 câu dạng này</button> ' : ''}<button class="btn ghost spk">🔊 Đọc to</button></p></div>`);
    $('.bk', el).onclick = TV.back;
    if ($('.pr', el)) $('.pr', el).onclick = () => TV.go(paper, ['lt:' + g, {}]);
    $('.spk', el).onclick = () => TV.speak(strip(`${G.ten}. ${G.nhan}. ${G.buoc.join('. ')}. Bẫy hay gặp: ${G.bay.join('. ')}`));
  }
  function handbook(hk) {
    const two = hk === 2, TI = two ? TOAN2_IDS : TOAN_IDS, VI = two ? TV2_IDS : TV_IDS, nm = two ? 'II' : 'I';
    const el = TV.screen('onthi', `<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>📒 Sổ tay dạng bài – học kì ${nm}</h1><button class="btn ghost prt">🖨 In sổ tay</button></header>
      <div class="ot-card"><h2>Toán</h2>${TI.map((g) => guideCard(g, true)).join('')}</div>
      <div class="ot-card"><h2>Tiếng Việt</h2>${VI.map((g) => guideCard(g, true)).join('')}</div>`);
    $('.bk', el).onclick = TV.back;
    $('.prt', el).onclick = () => doPrint(`<h1>Sổ tay dạng bài – ôn thi cuối học kì ${nm} lớp 2</h1><h2>Toán</h2>${TI.map((g) => guideCard(g, true)).join('')}<h2>Tiếng Việt</h2>${VI.map((g) => guideCard(g, true)).join('')}`);
  }

  /* ---------- tờ đề ---------- */
  const fieldHtml = (f, key) => {
    const lab = f.label ? `<span class="flab">${esc(f.label)}</span>` : '';
    switch (f.kind) {
      case 'mcq': return `<div class="fld mcq" data-k="${key}">${f.choices.map((c, i) => `<button class="opt" aria-pressed="false" data-v="${esc(c)}"><b>${L4[i]}.</b> ${esc(c)}</button>`).join('')}</div>`;
      case 'choice': return `<div class="fld choice" data-k="${key}">${lab}<span class="seg">${f.choices.map((c) => `<button class="sopt" aria-pressed="false" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</span></div>`;
      case 'num': return `<div class="fld num" data-k="${key}">${lab}<input class="ninp" inputmode="numeric" pattern="[0-9]*" maxlength="4" aria-label="${esc(f.label || 'Đáp số')}"></div>`;
      case 'tap': return `<div class="fld tap" data-k="${key}">${f.words.map((w, i) => `<button class="chipw" aria-pressed="false" data-i="${i}">${esc(w)}</button>`).join('')}</div>`;
      case 'order': return `<div class="fld order" data-k="${key}"><div class="ordsrc">${f.items.map((w) => `<button class="chipw" aria-pressed="false" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div><div class="ordout">Thứ tự: <b class="ov">…</b> <button class="mini oclr">Xoá, chọn lại</button></div></div>`;
      case 'open': return `<div class="fld open" data-k="${key}"><textarea rows="3" placeholder="Con viết câu trả lời vào đây (hoặc viết ra giấy)."></textarea></div>`;
    }
    return '';
  };
  const passageHtml = (bai) => `<section class="passage"><div class="ph"><h3>Bài đọc: ${esc(bai.ten)}</h3><button class="mini rd">🔊 Nghe đọc</button></div>${bai.doan.map((d) => `<p>${esc(d)}</p>`).join('')}<p class="src">(Bài đọc do người soạn tự viết.)</p></section>`;

  function paper(id, cache) {
    cache = cache || {};
    const ex = cache.ex || (cache.ex = makeExam(id));
    const restoring = !!cache.st;
    const st = cache.st || (cache.st = { ans: {}, ord: {}, done: false, t0: Date.now(), parent: {} });
    const items = [];
    let html = `<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>${ex.practice ? '✏️' : '📝'} ${esc(ex.ten)}</h1><button class="btn ghost prt">🖨 In</button></header>
      <div class="sheet"><div class="sheet-h"><span>Họ và tên: <b>${esc(TV.player().name)}</b></span><span>Lớp 2</span>${ex.thoigian ? `<span>Thời gian: ${ex.thoigian} phút</span>` : ''}<span class="clock">⏱ 0:00</span></div>
      ${ex.truong ? '<p class="note">Số liệu giữ như đề con mang về. Phương án sai ở vài câu và hình câu 6 được vẽ lại nên có thể khác bản giấy.</p>' : ''}
      ${ex.practice ? `<div class="ot-card">${guideCard(ex.practice, false)}</div>` : ''}
      <div class="result" hidden></div>`;
    ex.parts.forEach((pt, pi) => {
      if (pt.ten) html += `<h2 class="part">${esc(pt.ten)}</h2>`;
      if (pt.hd) html += `<p class="phd">${esc(pt.hd)}</p>`;
      if (pi === 0 && ex.bai) html += passageHtml(ex.bai);
      pt.items.forEach((it, ii) => {
        const ik = `${pi}-${ii}`; items.push([ik, it]);
        html += `<article class="pq" data-i="${ik}"><div class="pqh"><b>${esc(it.no)}</b><span class="pts">(${fmt(it.pts)} điểm)</span><button class="mini spq" aria-label="Đọc câu hỏi">🔊</button><span class="mark"></span></div>
          <div class="pqt">${it.text}</div>${it.visual ? `<div class="pqv">${it.visual}</div>` : ''}
          ${it.goiy ? `<ul class="goiy">${it.goiy.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
          ${it.layout === 'dattinh' ? '<p class="note">Con đặt tính ra giấy nháp (thẳng hàng đơn vị, thẳng hàng chục), rồi điền kết quả.</p>' : ''}
          ${it.layout === 'baigiai' ? '<p class="note">Chọn câu lời giải, phép tính, điền kết quả và chọn đáp số. Viết ra giấy đủ 3 dòng.</p>' : ''}
          <div class="pfs">${it.fields.map((f, fi) => fieldHtml(f, `${ik}-${fi}`)).join('')}</div><div class="pex" hidden></div></article>`;
      });
    });
    if (ex.nghe) html += `<section class="ot-card nghe"><h3>✍️ Nghe – viết (bố mẹ đọc, con viết ra giấy)</h3><p>${esc(ex.nghe)}</p><p><button class="mini nr">🔊 Đọc chậm cho con viết</button></p><p class="note">Bố mẹ đọc từng cụm 2–3 tiếng, đọc lại lần cuối để con soát lỗi. Phần này bố mẹ tự chấm trên giấy, không tính vào điểm trên máy.</p></section>`;
    html += `<div class="submit-row"><button class="btn go big sub">📮 Nộp bài</button></div></div>`;
    const el = TV.screen('onthi', html);
    const fieldOf = (key) => { const [pi, ii, fi] = key.split('-').map(Number); return ex.parts[pi].items[ii].fields[fi]; };

    // thời gian
    const clk = $('.clock', el);
    const tick = setInterval(() => { if (!document.body.contains(clk)) return clearInterval(tick); if (st.done) return; const s = Math.floor((Date.now() - st.t0) / 1000); clk.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);

    // nhập đáp án
    $$('.fld', el).forEach((fd) => {
      const k = fd.dataset.k, f = fieldOf(k);
      if (f.kind === 'mcq' || f.kind === 'choice') $$('button', fd).forEach((b) => (b.onclick = () => { if (st.done) return; TV.sfx('tap'); $$('button', fd).forEach((x) => press(x, x === b)); st.ans[k] = b.dataset.v; }));
      if ((f.kind === 'mcq' || f.kind === 'choice') && st.ans[k] !== undefined) $$('button', fd).forEach((x) => press(x, x.dataset.v === st.ans[k]));
      if (f.kind === 'num') { const inp = $('input', fd); if (st.ans[k]) inp.value = st.ans[k]; inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ''); st.ans[k] = inp.value; }; }
      if (f.kind === 'open') { const ta = $('textarea', fd); if (st.ans[k]) ta.value = st.ans[k]; ta.oninput = () => { st.ans[k] = ta.value; }; }
      if (f.kind === 'tap') {
        $$('.chipw', fd).forEach((b) => (b.onclick = () => { if (st.done) return; TV.sfx('tap'); press(b, !b.classList.contains('on')); st.ans[k] = $$('.chipw.on', fd).map((x) => x.dataset.i).join(','); }));
        if (st.ans[k]) { const on = st.ans[k].split(','); $$('.chipw', fd).forEach((b) => press(b, on.includes(b.dataset.i))); }
      }
      if (f.kind === 'order') {
        const seq = st.ord[k] || (st.ord[k] = []), out = $('.ov', fd);
        const draw = () => { out.textContent = seq.length ? seq.join(', ') : '…'; st.ans[k] = seq.length === f.items.length ? seq.join(', ') : ''; $$('.ordsrc .chipw', fd).forEach((b) => { const n = seq.indexOf(b.dataset.v); press(b, n >= 0); b.dataset.n = n >= 0 ? n + 1 : ''; }); };
        if (seq.length) draw();
        $$('.ordsrc .chipw', fd).forEach((b) => (b.onclick = () => { if (st.done || seq.includes(b.dataset.v)) return; TV.sfx('tap'); seq.push(b.dataset.v); draw(); }));
        $('.oclr', fd).onclick = () => { if (st.done) return; seq.length = 0; draw(); };
      }
    });
    // đọc to
    if ($('.rd', el)) $('.rd', el).onclick = () => TV.speak(ex.bai.ten + '. ' + ex.bai.doan.join(' '), 0.85);
    if ($('.nr', el)) $('.nr', el).onclick = () => TV.speak(ex.nghe.replace(/,/g, ', ,').replace(/\./g, '. . '), 0.55);
    $$('.spq', el).forEach((b) => (b.onclick = () => { const it = items.find((x) => x[0] === b.closest('.pq').dataset.i)[1]; TV.speak(strip(it.text + ' ' + it.fields.map((f) => (f.label || '') + ' ' + (f.choices ? f.choices.map((c, i) => (f.kind === 'mcq' ? L4[i] + '. ' : '') + c).join('. ') : '') + (f.words ? f.words.join(', ') : '') + (f.items ? f.items.join(', ') : '')).join('. '))); }));
    $('.bk', el).onclick = () => { if (st.done || !Object.keys(st.ans).length) return TV.back(); TV.confirmBox('Con chưa nộp bài. Thoát ra sẽ mất bài làm?', () => TV.back()); };
    $('.prt', el).onclick = () => printMenu(ex);
    $('.sub', el).onclick = () => {
      if (st.done) return;
      const blank = $$('.fld', el).filter((fd) => fieldOf(fd.dataset.k).kind !== 'open' && !st.ans[fd.dataset.k]).length;
      if (blank) TV.confirmBox(`Còn ${blank} chỗ chưa làm. Con vẫn nộp bài?`, grade); else grade();
    };

    if (restoring && st.done) setTimeout(() => grade(true), 0);
    function score() {
      let got = 0, max = 0, pend = 0; const wrongG = {};
      items.forEach(([ik, it]) => it.fields.forEach((f, fi) => {
        const k = `${ik}-${fi}`; max += f.pts;
        if (f.kind === 'open') { const v = st.parent[k]; if (v === undefined) pend += f.pts; else got += f.pts * v; return; }
        if (sameAns(f, String(st.ans[k] || ''))) got += f.pts; else wrongG[it.guide] = (wrongG[it.guide] || 0) + 1;
      }));
      return { got, max, pend, wrongG };
    }
    function showResult() {
      const s = score(), box = $('.result', el), ten = s.max ? (s.got / s.max) * 10 : 0;
      const wg = Object.entries(s.wrongG);
      box.hidden = false;
      box.innerHTML = `<div class="rs-top"><div class="rs-score">${fmt(ex.practice ? s.got : ten)}<small>${ex.practice ? '/' + fmt(s.max) + ' điểm' : '/10 điểm'}</small></div>
        <div><h2>${s.pend ? 'Máy đã chấm phần trắc nghiệm ✔️' : ten >= 9 ? 'Giỏi quá! 🎉' : ten >= 7 ? 'Khá lắm! 👍' : ten >= 5 ? 'Cố thêm chút nữa nhé! 💪' : 'Mình cùng xem lại cách làm nhé! 🤗'}</h2>
        ${ex.practice ? '' : ex.mon === 'tv' ? `<p>Điểm phần làm trên máy: ${fmt(ten)}/10${s.pend ? ` (chưa tính ${fmt(s.pend)} điểm câu tự viết)` : ''}. Chưa có phần đọc thành tiếng và nghe – viết nên không so trực tiếp với điểm Đọc, Viết của trường.</p>` : s.pend ? `<p>Điểm tạm: ${fmt(ten)} (chưa tính ${fmt(s.pend)} điểm câu tự viết).</p>` : `<p>Điểm chính xác ${fmt(ten)}; ghi vào sổ theo Thông tư 27 (làm tròn, không cho điểm 0): <b>${tt27(ten)}</b>.</p>`}
        ${s.pend ? `<p class="warn">Còn ${fmt(s.pend)} điểm câu tự viết chờ bố mẹ chấm: bấm nút "Bố mẹ chấm" ở dưới mỗi câu có dấu ✍️.</p>` : ''}</div></div>
        ${wg.length ? `<p><b>Cần ôn:</b> ${wg.map(([g, n]) => `<button class="ot-tag" data-g="${g}">${esc(TV.GUIDES[g] ? TV.GUIDES[g].ten : g)} · sai ${n} chỗ</button>`).join(' ')}</p>` : '<p><b>Không sai chỗ nào ở phần máy chấm.</b></p>'}
        <p class="row"><button class="btn ghost again">🔁 Làm lại đề này</button>${/^(toan|toan2_)0$/.test(id) || id.startsWith('lt:') ? '<button class="btn ghost newde">🎲 Đề khác</button>' : ''}</p>`;
      $$('.ot-tag', box).forEach((b) => (b.onclick = () => TV.go(guideScreen, [b.dataset.g])));
      $('.again', box).onclick = () => TV.go(paper, [id, { ex }], true);
      if ($('.newde', box)) $('.newde', box).onclick = () => TV.go(paper, [id, {}], true);
      return { s, ten };
    }
    function grade(quiet) {
      st.done = true; clearInterval(tick); el.classList.add('graded');
      items.forEach(([ik, it]) => {
        const art = $(`.pq[data-i="${ik}"]`, el); let all = true;
        it.fields.forEach((f, fi) => {
          const k = `${ik}-${fi}`, fd = $(`.fld[data-k="${k}"]`, art), v = String(st.ans[k] || ''), ok = sameAns(f, v);
          if (f.kind === 'open') {
            fd.insertAdjacentHTML('beforeend', `<div class="pgrade"><p><b>Bài mẫu:</b> ${esc(f.sample)}</p><p><b>Bố mẹ xem:</b></p><ul>${f.check.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
              <p>Bố mẹ chấm: <button class="mini pg" data-v="0">Chưa đạt</button><button class="mini pg" data-v="0.5">Đạt một nửa</button><button class="mini pg" data-v="1">Đạt đủ (${fmt(f.pts)}đ)</button></p></div>`);
            $$('.pg', fd).forEach((b) => (b.onclick = () => { const set = () => { st.unlocked = true; st.parent[k] = +b.dataset.v; $$('.pg', fd).forEach((x) => x.classList.toggle('on', x === b)); const r = showResult(); saveRec(r.ten); }; if (st.unlocked) set(); else TV.gate(set); }));
            if (st.parent[k] !== undefined) $$('.pg', fd).forEach((x) => x.classList.toggle('on', +x.dataset.v === st.parent[k]));
            return;
          }
          if (!ok) all = false;
          fd.classList.add(ok ? 'ok' : 'bad');
          if (f.kind === 'mcq' || f.kind === 'choice') $$('button', fd).forEach((b) => { if (b.dataset.v === f.answer) b.classList.add('right'); });
          if (f.kind === 'num') { const inp = $('input', fd); inp.disabled = true; if (!ok) inp.insertAdjacentHTML('afterend', `<span class="fix">→ <b>${esc(f.answer)}</b></span>`); }
          if (f.kind === 'tap') { const want = f.answer.split(','); $$('.chipw', fd).forEach((b) => { if (want.includes(b.dataset.i)) b.classList.add('right'); }); }
          if (f.kind === 'order' && !ok) fd.insertAdjacentHTML('beforeend', `<p class="fix">Đúng là: <b>${esc(f.answer)}</b></p>`);
        });
        const hasOpen = it.fields.some((f) => f.kind === 'open');
        $('.mark', art).innerHTML = hasOpen ? '✍️' : all ? '✅' : '❌';
        art.classList.add(hasOpen ? 'opn' : all ? 'good' : 'wrong');
        const pex = $('.pex', art); pex.hidden = false;
        pex.innerHTML = `<details ${all && !hasOpen ? '' : 'open'}><summary>💡 Cách làm</summary>${it.explain}</details>${guideCard(it.guide, false)}${it.guide2 ? guideCard(it.guide2, false) : ''}${!all && canPractice(it.guide) ? `<button class="mini more" data-g="${it.guide}">✏️ Luyện thêm 5 câu dạng này</button>` : ''}`;
        const mb = $('.more', pex); if (mb) mb.onclick = () => TV.go(paper, ['lt:' + mb.dataset.g, {}]);
      });
      $('.sub', el).closest('.submit-row').remove();
      const r = showResult();
      if (quiet) return;
      TV.sfx(r.ten >= 7 ? 'win' : 'tap');
      saveRec(r.ten);
      $('.result', el).scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function saveRec(ten) {
      const list = rec();
      if (cache.saved) { cache.saved.s = Math.round(ten * 100) / 100; } else { const saved = cache.saved = { id, d: new Date().toISOString().slice(0, 10), s: Math.round(ten * 100) / 100, sai: Object.keys(score().wrongG) }; list.unshift(saved); if (list.length > 60) list.length = 60; }
      TV.save();
      if (TV.onPaper) TV.onPaper(id, ex, ten);
    }
  }
  TV.onThiPaper = paper;
  TV.onThiPrintHtml = (ex, key) => printHtml(ex, key);

  /* ---------- bản in ---------- */
  function printMenu(ex) {
    const m = h(`<div class="overlay"><div class="modal small"><h3>In ra giấy</h3><p>Bản đề để con làm trên giấy; bản đáp án có lời giải để bố mẹ chấm.</p>
      <div class="row"><button class="btn go p1">In đề</button><button class="btn ghost p2">In đáp án</button></div><p><button class="btn ghost no">Đóng</button></p></div></div>`);
    document.body.appendChild(m);
    $('.no', m).onclick = () => m.remove();
    $('.p1', m).onclick = () => { m.remove(); doPrint(printHtml(ex, false)); };
    $('.p2', m).onclick = () => { m.remove(); doPrint(printHtml(ex, true)); };
  }
  function printHtml(ex, key) {
    let s = `<h1>${esc(ex.ten)}${key ? ' – ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM' : ''}</h1><p>Họ và tên: ……………………………… Lớp: 2…… ${ex.thoigian ? `Thời gian: ${ex.thoigian} phút` : ''}</p>`;
    ex.parts.forEach((pt, pi) => {
      if (pt.ten) s += `<h2>${esc(pt.ten)}</h2>`;
      if (pt.hd) s += `<p><i>${esc(pt.hd)}</i></p>`;
      if (pi === 0 && ex.bai && !key) s += `<div class="pr-passage"><h3>${esc(ex.bai.ten)}</h3>${ex.bai.doan.map((d) => `<p>${esc(d)}</p>`).join('')}</div>`;
      pt.items.forEach((it) => {
        s += `<div class="pr-q"><p><b>${esc(it.no)}</b> (${fmt(it.pts)} điểm) ${it.text}</p>`;
        if (!key && it.visual) s += `<div class="pr-v">${it.visual}</div>`;
        if (!key && it.goiy) s += `<p><i>Gợi ý: ${it.goiy.map(esc).join(' · ')}</i></p>`;
        it.fields.forEach((f) => {
          if (key) {
            const a = f.kind === 'tap' ? f.answer.split(',').map((i) => f.words[+i]).join(', ') : f.kind === 'open' ? f.sample : f.kind === 'mcq' ? `${L4[f.choices.indexOf(f.answer)]}. ${f.answer}` : f.answer;
            s += `<p>${f.label ? esc(f.label) + ' ' : ''}<b>${esc(a)}</b></p>`;
            return;
          }
          if (f.kind === 'mcq') s += `<p class="pr-opts">${f.choices.map((c, i) => `<span>${L4[i]}. ${esc(c)}</span>`).join('&emsp;&emsp;')}</p>`;
          else if (f.kind === 'choice') s += `<p>${esc(f.label || '')} ${f.choices.length <= 3 && f.choices.every((c) => c.length <= 3) ? `(${f.choices.map(esc).join(' / ')}) ………` : '<br>' + f.choices.map((c) => `□ ${esc(c)}`).join('<br>')}</p>`;
          else if (f.kind === 'num') s += `<p>${esc(f.label || '')} ……………</p>`;
          else if (f.kind === 'tap') s += `<p>${f.words.map(esc).join(' &nbsp;·&nbsp; ')}</p><p>Viết các từ tìm được: ……………………………………………</p>`;
          else if (f.kind === 'order') s += `<p>${f.items.map(esc).join(', ')} → ……………………………………</p>`;
          else s += '<p class="lines">……………………………………………………………………………<br>……………………………………………………………………………<br>……………………………………………………………………………</p>';
        });
        if (!key && it.layout === 'dattinh') s += '<div class="pr-grid"></div>';
        if (!key && it.layout === 'baigiai') s += '<p class="lines"><b>Bài giải</b><br>……………………………………………………………<br>……………………………………………………………<br>……………………………………………………………</p>';
        if (key) s += `<div class="pr-ex">${it.explain}</div>`;
        s += '</div>';
      });
    });
    if (ex.nghe) s += `<h2>Nghe – viết${key ? ' (bố mẹ đọc)' : ''}</h2>${key ? `<p>${esc(ex.nghe)}</p>` : '<p class="lines">……………………………………………………………………………<br>……………………………………………………………………………<br>……………………………………………………………………………</p>'}`;
    if (key) s += '<p><i>Câu tự viết: bố mẹ chấm theo bài mẫu và các ý cần có. Điểm toàn bài làm tròn thành số nguyên, không cho điểm 0 (Thông tư 27/2020/TT-BGDĐT).</i></p>';
    return s;
  }
  function doPrint(inner) {
    let pa = $('#printArea'); if (!pa) { pa = document.createElement('div'); pa.id = 'printArea'; document.body.appendChild(pa); }
    pa.innerHTML = inner;
    $$('details', pa).forEach((d) => (d.open = true));
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); pa.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    let ok = true;
    try { window.print(); } catch (e) { ok = false; }
    setTimeout(() => { if (document.body.classList.contains('printing')) { done(); if (!ok) TV.modal('<p>Máy này không mở được hộp thoại in ở đây. Hãy mở app này bằng trình duyệt trên máy tính rồi bấm In.</p>', 'Đã hiểu'); } }, ok ? 1500 : 50);
  }
})();
