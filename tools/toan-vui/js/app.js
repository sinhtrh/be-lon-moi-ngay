/* Xứ Sở Toán Vui – khung ứng dụng */
(function () {
  'use strict';
  const TV = window.TV, H = TV.H;
  const { $, $$, h, R, pick, shuffle } = TV;

  /* ---------- điều hướng ---------- */
  const stack = [];
  TV.go = function (fn, args, replace) {
    TV.stopGame();
    if (replace) stack.pop();
    stack.push([fn, args]);
    fn.apply(null, args || []);
    window.scrollTo(0, 0);
  };
  TV.back = function () {
    TV.stopGame();
    stack.pop();
    const top = stack[stack.length - 1];
    if (top) top[0].apply(null, top[1] || []); else TV.go(home);
  };
  const screen = TV.screen = (cls, html) => { const app = $('#app'); app.innerHTML = ''; const el = h(`<div class="screen ${cls}">${html}</div>`); app.appendChild(el); return el; };

  /* ---------- hộp thoại ---------- */
  TV.modal = function (html, btnText, cb, mood) {
    const m = h(`<div class="overlay"><div class="modal" role="dialog"><div class="mbi">${H.bi(mood || 'happy')}</div><div class="mbody">${html}</div><button class="btn go mok">${btnText || 'Tiếp tục'}</button></div></div>`);
    document.body.appendChild(m);
    const ok = $('.mok', m);
    ok.onclick = () => { TV.sfx('tap'); m.remove(); if (cb) cb(); };
    setTimeout(() => ok.focus(), 50);
    return m;
  };
  TV.confirmBox = function (text, yes, no) {
    const m = h(`<div class="overlay"><div class="modal small"><div class="mbody"><h3>${text}</h3></div><div class="row"><button class="btn ghost no">Không</button><button class="btn go yes">Có</button></div></div></div>`);
    document.body.appendChild(m);
    $('.no', m).onclick = () => { m.remove(); if (no) no(); };
    $('.yes', m).onclick = () => { m.remove(); yes(); };
  };
  TV.explainBox = function (q, cb) {
    const ans = q.svgChoices ? `<div class="ansvis">${q.answer}</div>` : `<div class="ansbig">${TV.esc(q.answer)}${q.unit && q.numeric ? ' ' + q.unit : ''}</div>`;
    TV.modal(`<h3>Chưa đúng rồi! Đáp án đúng là:</h3>${ans}<div class="explain">${q.explain || ''}</div>`, 'Em hiểu rồi', cb, 'sad');
  };

  /* ---------- Bi góc màn hình ---------- */
  const PRAISE = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!', 'Siêu ghê!', 'Chính xác!', 'Xuất sắc!'];
  const CHEER = ['Không sao, mình xem lại nhé!', 'Sai một chút thôi!', 'Cố lên nào!'];
  TV.bi = function (mood) {
    let b = $('#bi-float');
    if (!b) { b = h('<div id="bi-float"><div class="bubble"></div><div class="bbody"></div></div>'); document.body.appendChild(b); }
    $('.bbody', b).innerHTML = H.bi(mood === 'sad' ? 'sad' : 'wow');
    $('.bubble', b).textContent = mood === 'sad' ? pick(CHEER) : pick(PRAISE);
    b.className = 'show ' + mood;
    clearTimeout(TV.bi.t);
    TV.bi.t = setTimeout(() => { b.className = ''; }, 1300);
  };

  /* ---------- sticker ---------- */
  const STK = [['🐶', 'Cún con'], ['🐱', 'Mèo mướp'], ['🐰', 'Thỏ trắng'], ['🦊', 'Cáo cam'], ['🐼', 'Gấu trúc'], ['🐨', 'Gấu túi'], ['🐯', 'Hổ con'], ['🦁', 'Sư tử'], ['🐸', 'Ếch xanh'], ['🐵', 'Khỉ nhỏ'], ['🐧', 'Chim cánh cụt'], ['🦉', 'Cú mèo'],
    ['🦄', 'Kì lân'], ['🐢', 'Rùa con'], ['🐬', 'Cá heo'], ['🦋', 'Bướm'], ['🐞', 'Bọ rùa'], ['🦒', 'Hươu cao cổ'], ['🐘', 'Voi con'], ['🦜', 'Vẹt'], ['🐙', 'Bạch tuộc'], ['🦀', 'Cua'], ['🐳', 'Cá voi'], ['🦕', 'Khủng long cổ dài'],
    ['🚀', 'Tên lửa'], ['🛸', 'Đĩa bay'], ['🌈', 'Cầu vồng'], ['⭐', 'Ngôi sao'], ['🌙', 'Mặt trăng'], ['☀️', 'Mặt trời'], ['🎠', 'Ngựa gỗ'], ['🏰', 'Lâu đài'], ['🎂', 'Bánh kem'], ['🍦', 'Kem ốc quế'], ['🏆', 'Cúp vàng'], ['👑', 'Vương miện']];
  TV.STK = STK;
  const totalStars = (p) => Object.values(p.stars).reduce((a, b) => a + b, 0);
  function grantStickers(p, extra) {
    const target = Math.min(STK.length, Math.floor(totalStars(p) / 5) + (p.bonusStk || 0) + (extra || 0));
    const fresh = [];
    while (p.stickers.length < target) {
      const left = STK.map((_, i) => i).filter((i) => !p.stickers.includes(i));
      if (!left.length) break;
      const k = left[0]; p.stickers.push(k); fresh.push(k);
    }
    return fresh;
  }

  /* ---------- tiện ích người chơi ---------- */
  const starsFor = (acc) => (acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.5 ? 1 : 0);
  const streak = (p) => { let n = 0; const d = new Date(); for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (p.days[k] && p.days[k].c > 0) { n++; d.setDate(d.getDate() - 1); } else if (n === 0 && k === TV.today()) { d.setDate(d.getDate() - 1); } else break; } return n; };
  const GOAL = 20;
  const AVATARS = ['🦖', '🐱', '🐰', '🦊', '🐼', '🐯', '🦄', '🐸', '🐧', '🐵'];

  /* =============== CHỌN NGƯỜI CHƠI =============== */
  function players() {
    const el = screen('players', `<div class="hero-top"><div class="logo">${H.bi('happy')}<div><h1>Xứ Sở Toán Vui</h1><p>Toán lớp 2 · cùng khủng long Bi</p></div></div></div>
      <h2>Ai đang chơi?</h2><div class="plist"></div>
      <button class="btn add">＋ Thêm bạn chơi</button>`);
    const list = $('.plist', el);
    TV.DB.players.forEach((p) => {
      const b = h(`<button class="pcard"><span class="pav">${p.avatar}</span><b>${TV.esc(p.name)}</b><small>⭐ ${totalStars(p)}</small></button>`);
      b.onclick = () => { TV.sfx('tap'); TV.DB.cur = p.id; TV.save(); stack.length = 0; TV.go(home); };
      list.appendChild(b);
    });
    $('.add', el).onclick = newPlayer;
    if (!TV.DB.players.length) newPlayer();
  }
  function newPlayer() {
    let av = AVATARS[0];
    const m = h(`<div class="overlay"><div class="modal"><h3>Chào bạn mới! Em tên là gì?</h3>
      <input class="nm" maxlength="14" placeholder="Tên của em" autocomplete="off">
      <div class="avs">${AVATARS.map((a, i) => `<button class="av ${i ? '' : 'on'}" data-a="${a}">${a}</button>`).join('')}</div>
      <button class="btn go mk">Bắt đầu chơi</button></div></div>`);
    document.body.appendChild(m);
    $$('.av', m).forEach((b) => (b.onclick = () => { $$('.av', m).forEach((x) => x.classList.remove('on')); b.classList.add('on'); av = b.dataset.a; }));
    const inp = $('.nm', m); setTimeout(() => inp.focus(), 50);
    $('.mk', m).onclick = () => {
      const name = inp.value.trim() || 'Bé';
      const p = TV.blankPlayer(name, av);
      TV.DB.players.push(p); TV.DB.cur = p.id; TV.save();
      m.remove(); stack.length = 0; TV.go(home);
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('.mk', m).click(); });
  }

  /* =============== TRANG CHỦ – BẢN ĐỒ =============== */
  function home() {
    const p = TV.player(); if (!p) return TV.go(players, [], true);
    const week = TV.schoolWeek(), curBai = TV.baiOfWeek(week);
    const day = TV.dayRec(p), pct = Math.min(1, day.c / GOAL);
    const el = screen('home', `
      <header class="top">
        <button class="who">${p.avatar} <b>${TV.esc(p.name)}</b></button>
        <div class="chips"><span class="chip" title="Sao">⭐ ${totalStars(p)}</span><span class="chip" title="Xu">🪙 ${p.coins}</span><span class="chip" title="Số ngày liên tiếp">🔥 ${streak(p)}</span></div>
        <button class="ibtn par" aria-label="Phụ huynh">👪</button>
      </header>
      <section class="today">
        <div class="ring" style="--p:${pct}"><div><b>${day.c}</b>/${GOAL}</div></div>
        <div class="tt"><h2>${pct >= 1 ? 'Xong mục tiêu hôm nay! 🎉' : 'Hôm nay làm đúng ' + GOAL + ' câu nhé!'}</h2><p>Tuần ${week} · Bài ${curBai.so}: ${curBai.ten}</p></div>
        <button class="btn go big mission">▶ Nhiệm vụ hôm nay</button>
      </section>
      <nav class="quick">
        <button class="qbtn det"><span>🕵️</span>Thám tử lời văn<small>chọn đúng cộng hay trừ</small></button>
        <button class="qbtn ex"><span>📚</span>Ôn thi học kì<small>đề như đề của trường</small></button>
        <button class="qbtn rv"><span>🔁</span>Ôn câu sai<small>${p.wrong.length} câu</small></button>
        <button class="qbtn al"><span>🎁</span>Album sticker<small>${p.stickers.length}/${STK.length}</small></button>
      </nav>
      <h2 class="maph">Bản đồ Xứ Sở Toán</h2>
      <div class="map"></div>`);
    const map = $('.map', el);
    TV.CT.forEach((cd, i) => {
      const got = cd.bai.reduce((a, b) => a + (p.stars[b.so] || 0), 0), max = cd.bai.length * 3;
      const here = cd.bai.some((b) => b.so === curBai.so);
      const isl = h(`<button class="island ${i % 2 ? 'r' : 'l'} ${here ? 'here' : ''}" style="--c:${cd.mau}">
        <span class="inum">${cd.id}</span><span class="iicon">${cd.icon}</span>
        <span class="itxt"><b>${cd.ten}</b><small>${cd.hk === 1 ? 'Học kì 1' : 'Học kì 2'} · ⭐ ${got}/${max}</small></span>
        ${here ? `<span class="ibi">${H.bi('happy')}</span>` : ''}</button>`);
      isl.onclick = () => { TV.sfx('tap'); TV.go(topic, [cd.id]); };
      map.appendChild(isl);
    });
    if (TV.EM) { $('.who', el).disabled = true; $('.chip[title="Xu"]', el).remove(); } else $('.who', el).onclick = () => TV.go(players);
    $('.par', el).onclick = () => gate(() => TV.go(parents));
    $('.mission', el).onclick = () => mission();
    $('.det', el).onclick = () => TV.go(detHub);
    $('.ex', el).onclick = () => TV.go(TV.onThiHub);
    $('.rv', el).onclick = () => review();
    $('.al', el).onclick = () => TV.go(album);
    setTimeout(() => { const hr = $('.island.here', el); if (hr && stack.length <= 1) hr.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300);
  }

  /* =============== CHỦ ĐỀ =============== */
  function topic(id) {
    const p = TV.player(), cd = TV.CT.find((c) => c.id === id);
    const week = TV.schoolWeek();
    const el = screen('topic', `<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1 style="--c:${cd.mau}">${cd.icon} Chủ đề ${cd.id}: ${cd.ten}</h1></header><div class="blist"></div>`);
    $('.bk', el).onclick = TV.back;
    cd.bai.forEach((b) => {
      const st = p.stars[b.so] || 0;
      const cur = TV.baiOfWeek(week).so === b.so;
      const e = h(`<button class="bai ${cur ? 'cur' : ''}"><span class="bso">${b.so}</span><span class="bten">${b.ten}${cur ? '<em>Tuần này</em>' : ''}${b.wp ? '<em class="wp">Lời văn</em>' : ''}</span><span class="bst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span></button>`);
      e.onclick = () => { TV.sfx('tap'); lessonSheet(b, cd); };
      $('.blist', el).appendChild(e);
    });
  }
  function gamesFor(b) {
    const sks = b.sk.map((s) => TV.SK[s]);
    const list = [];
    if (b.game) list.push(b.game);
    const wordy = b.wp || b.sk.some((s) => /^lv|chon_phep/.test(s));
    if (wordy) list.push('detective');
    // đua xe tính giờ: không hợp với đề lời văn dài
    list.push('balloon', ...(wordy ? [] : ['race']), 'fish', 'boss');
    if (sks.every((s) => s.pair)) list.push('memory');
    return list;
  }
  function lessonSheet(b, cd) {
    const p = TV.player();
    const games = gamesFor(b);
    const rec = games[(p.games + b.so) % games.length];
    const first = b.game && !p.stars[b.so] ? b.game : (b.wp ? 'detective' : rec);
    const m = h(`<div class="overlay"><div class="modal sheet"><button class="ibtn x" aria-label="Đóng">✕</button>
      <h3>Bài ${b.so}: ${b.ten}</h3><p class="sub">Chọn trò chơi. Mỗi lượt ${b.game && first === b.game ? 8 : 10} câu.</p>
      <div class="glist">${games.map((g) => `<button class="gbtn ${g === first ? 'rec' : ''}" data-g="${g}"><span>${TV.GAMES[g].icon}</span><b>${TV.GAMES[g].ten}</b><small>${TV.GAMES[g].mo}</small>${g === first ? '<em>Gợi ý</em>' : ''}</button>`).join('')}</div></div></div>`);
    document.body.appendChild(m);
    $('.x', m).onclick = () => m.remove();
    $$('.gbtn', m).forEach((x) => (x.onclick = () => { m.remove(); startRound({ bai: b, cd, game: x.dataset.g }); }));
  }

  /* =============== CHƠI MỘT LƯỢT =============== */
  // Lời văn hợp với tiến độ: không ra phép tính bé chưa học
  function wpSkillsFor(skills, so) {
    const w = skills.filter((s) => /^(lv|bay_)/.test(s));
    if (w.length) return w;
    if (skills.includes('chon_phep')) return ['lv100'];
    if (so <= 8) return ['lv100n'];
    if (so <= 12) return ['lv20a'];
    if (so <= 18) return ['lv20', 'lv20_ss'];
    if (so <= 23) return ['lv100a'];
    if (so <= 36) return ['lv100'];
    if (so <= 45) return ['lv_nhanchia', 'lv100'];
    if (so <= 55) return ['lv100'];
    if (so <= 58) return ['lv_dodai_tien', 'lv100'];
    if (so <= 62) return ['lv1000n', 'lv100'];
    return ['lv1000', 'lv100'];
  }
  const curSo = () => TV.baiOfWeek(TV.schoolWeek()).so;
  function limitReached() {
    const s = TV.DB.settings; if (!s.limitMin) return false;
    const p = TV.player(); return TV.dayRec(p).ms >= s.limitMin * 60000 && TV.limitOverride !== TV.today();
  }
  function startRound(o) {
    if (limitReached()) {
      TV.modal(`<h3>Nghỉ mắt thôi nào!</h3><p>Hôm nay em đã chơi đủ ${TV.DB.settings.limitMin} phút rồi. Đi uống nước, vận động một chút nhé. Hẹn em ngày mai!</p>`, 'Về trang chủ', () => { TV.go(home, [], true); });
      return;
    }
    const p = TV.player();
    let skills = o.skills || o.bai.sk;
    if (o.game === 'detective') skills = wpSkillsFor(skills, o.bai ? o.bai.so : o.cd ? o.cd.bai[o.cd.bai.length - 1].so : curSo());
    if (o.game === 'memory') skills = skills.filter((s) => TV.SK[s].pair);
    const lvl = Math.round(skills.reduce((a, s) => a + TV.levelOf(s), 0) / skills.length);
    let k = R(0, skills.length - 1);
    const recent = [];
    const next = () => {
      for (let t = 0; t < 30; t++) {
        const s = skills[k++ % skills.length];
        const q = TV.SK[s].gen(o.level || TV.levelOf(s));
        q.skill = s;
        if (o.game === 'detective' && !q.wp) continue;
        const key = q.text + q.answer;
        if (recent.includes(key) && t < 25) continue;
        recent.push(key); if (recent.length > 12) recent.shift();
        return q;
      }
      const q = TV.SK.lv100.gen(1); q.skill = 'lv100'; return q;
    };
    const so = o.bai ? o.bai.so : 0;
    const special = { clock: 'doc_gio', shop: 'tien', blocks: so >= 51 ? 'so3cs' : so >= 48 ? 'dv_chuc_tram' : 'so100_cautao' };
    const cfg = { title: o.title || (o.bai ? `Bài ${o.bai.so}` : TV.GAMES[o.game].ten), next, n: o.n || (['clock', 'shop', 'blocks'].includes(o.game) ? 8 : 10), level: o.level || lvl, skill: special[o.game], big: so >= 48, round: so >= 48 && so < 51 };
    if (o.game === 'exam') Object.assign(cfg, { n: 20, skills: o.skills });
    stack.push([() => {}, []]); // chỗ cho màn chơi để "Thoát" quay về đúng màn trước
    TV.play(o.game, cfg, (res) => {
      if (o.after) stack.pop(); // nhiệm vụ: các bước thay nhau, không chồng lên
      p.games++;
      TV.dayRec(p).ms += Math.min(res.ms, 20 * 60000);
      const used = [...new Set((res.log || []).map((x) => x.skill))];
      if (!res.exam && used.length) TV.adjustLevel(used, res.acc);
      let st = 0, prev = 0;
      if (o.bai) { st = starsFor(res.acc); prev = p.stars[o.bai.so] || 0; if (st > prev) p.stars[o.bai.so] = st; }
      if (res.exam) { (p.exams = p.exams || []).unshift({ de: o.deId, score: res.score10, t: Date.now() }); p.exams.length = Math.min(p.exams.length, 30); }
      const day = TV.dayRec(p);
      let goalGift = 0;
      if (day.c >= GOAL && !day.goal) { day.goal = 1; p.bonusStk = (p.bonusStk || 0) + 1; goalGift = 1; }
      const fresh = grantStickers(p);
      TV.save();
      if (TV.onRound) TV.onRound(res, st);
      TV.go(result, [res, o, st, prev, fresh, goalGift], true);
    });
  }
  TV.startRound = startRound;
  TV.gate = (cb) => gate(cb);

  /* =============== KẾT QUẢ =============== */
  function result(res, o, st, prev, fresh, goalGift) {
    if (o.after) return o.after(res);
    const head = res.exam ? `<div class="score10">${String(res.score10).replace('.', ',')}<small>điểm</small></div>` : `<div class="bigstars">${[1, 2, 3].map((i) => `<span class="${i <= st ? 'on' : ''}" style="--d:${i * 0.25}s">★</span>`).join('')}</div>`;
    const msg = res.exam ? (res.score10 >= 9 ? 'Xuất sắc!' : res.score10 >= 7 ? 'Khá lắm!' : res.score10 >= 5 ? 'Đạt rồi, cố thêm nhé!' : 'Mình ôn thêm rồi làm lại nhé!')
      : res.raceWon === true ? 'Về đích đầu tiên! 🏁' : res.raceWon === false ? 'Xe xanh về trước mất rồi!' : res.bossWon === true ? 'Đánh bại Quái Mây! 💥' : res.bossWon === false ? 'Quái Mây còn sống, thử lại nhé!' : ['Cố thêm chút nữa nhé!', 'Khá lắm!', 'Giỏi quá!', 'Xuất sắc!'][st];
    const el = screen('result', `<div class="rcard">${H.bi(st >= 2 || (res.exam && res.score10 >= 7) ? 'happy' : 'wow')}${head}
      <h1>${msg}</h1><p class="rstat">Đúng <b>${res.ok}</b>/${res.total} câu${res.opAcc !== undefined ? ` · Chọn đúng phép tính <b>${Math.round(res.opAcc * 100)}%</b>` : ''}${res.memMiss !== undefined ? ` · Lật nhầm ${res.memMiss} lần` : ''}</p>
      ${st > prev && o.bai ? `<p class="new">Bài ${o.bai.so}: kỉ lục mới ${'★'.repeat(st)}</p>` : ''}
      ${goalGift ? '<p class="new">🎯 Hoàn thành mục tiêu hôm nay! Được thêm 1 sticker.</p>' : ''}
      ${fresh.length ? `<div class="newstk">${fresh.map((i) => `<div><span>${STK[i][0]}</span>${STK[i][1]}</div>`).join('')}<p>Sticker mới vào album!</p></div>` : ''}
      <div class="row"><button class="btn ghost home">Bản đồ</button>${res.wrongs.length ? '<button class="btn ghost redo">Xem lại câu sai</button>' : ''}<button class="btn go again">Chơi lại</button></div>
      <div class="wlist"></div></div>`);
    TV.sfx(st >= 2 || (res.exam && res.score10 >= 7) ? 'win' : 'ok');
    if (st >= 2 || fresh.length) setTimeout(() => TV.confetti(innerWidth / 2, 160, 40), 300);
    $('.home', el).onclick = () => { stack.length = 0; TV.go(home); };
    $('.again', el).onclick = () => { stack.pop(); startRound(o); };
    const redo = $('.redo', el);
    if (redo) redo.onclick = () => {
      $('.wlist', el).innerHTML = res.wrongs.map((q) => `<div class="witem"><div class="qtext">${q.text}</div>${q.visual ? `<div class="qvis">${q.visual}</div>` : ''}
        ${q.given !== undefined ? `<p>Em chọn: <s>${TV.choiceHtml(String(q.given))}</s></p>` : ''}<p>Đáp án: <b>${TV.choiceHtml(q.answer)}</b></p><div class="explain">${q.explain}</div></div>`).join('');
      redo.remove();
    };
  }

  /* =============== NHIỆM VỤ HÔM NAY =============== */
  function mission() {
    const p = TV.player();
    const cur = TV.baiOfWeek(TV.schoolWeek());
    const cd = TV.CT.find((c) => c.bai.some((b) => b.so === cur.so));
    // kĩ năng yếu: đã luyện ≥ 5 câu, tỉ lệ 20 câu gần nhất thấp nhất
    const learned = TV.allBai().filter((b) => b.so <= cur.so).flatMap((b) => b.sk);
    const weak = Object.entries(p.skill).filter(([id, s]) => s.last.length >= 5 && learned.includes(id))
      .map(([id, s]) => [id, s.last.reduce((a, b) => a + b, 0) / s.last.length]).sort((a, b) => a[1] - b[1]);
    const weakSk = weak.length && weak[0][1] < 0.85 ? [weak[0][0]] : shuffle(learned).slice(0, 3);
    const games1 = gamesFor(cur);
    const steps = [
      { ten: `Bài tuần này (Bài ${cur.so})`, run: (after) => startRound({ bai: cur, cd, game: games1[p.games % games1.length], after }) },
      { ten: 'Thám tử lời văn', run: (after) => startRound({ skills: wpSkillsFor(cur.sk, cur.so), game: 'detective', title: 'Thám tử lời văn', after, n: 6 }) },
      { ten: weak.length ? 'Luyện phần còn yếu' : 'Ôn bài cũ', run: (after) => startRound({ skills: weakSk, game: pick(['balloon', 'fish', 'boss']), title: 'Ôn luyện', after, n: 8 }) },
    ];
    let i = 0, sumOk = 0, sumT = 0;
    const nextStep = () => {
      if (i >= steps.length) return chest();
      const s = steps[i];
      TV.go(() => {
        const el = screen('mstep', `<div class="rcard">${H.bi('happy')}<h1>Nhiệm vụ ${i + 1}/3</h1><p class="rstat">${s.ten}</p>
          <div class="msteps">${steps.map((x, j) => `<span class="${j < i ? 'done' : j === i ? 'now' : ''}">${j < i ? '✓' : j + 1}</span>`).join('')}</div>
          <div class="row"><button class="btn ghost home">Để sau</button><button class="btn go big start">Bắt đầu</button></div></div>`);
        $('.home', el).onclick = () => { stack.length = 0; TV.go(home); };
        $('.start', el).onclick = () => s.run((res) => { sumOk += res.ok; sumT += res.total; i++; nextStep(); });
      }, [], true);
    };
    const chest = () => {
      const day = TV.dayRec(p);
      let fresh = [];
      if (!day.chest) { day.chest = 1; p.bonusStk = (p.bonusStk || 0) + 1; fresh = grantStickers(p); }
      TV.save();
      TV.go(() => {
        const el = screen('result', `<div class="rcard"><div class="chest">🎁</div><h1>Hoàn thành nhiệm vụ hôm nay!</h1><p class="rstat">Đúng ${sumOk}/${sumT} câu</p>
          ${fresh.length ? `<div class="newstk">${fresh.map((k) => `<div><span>${STK[k][0]}</span>${STK[k][1]}</div>`).join('')}<p>Quà: sticker mới!</p></div>` : '<p>Hôm nay em đã nhận quà rồi. Mai quay lại nhé!</p>'}
          <div class="row"><button class="btn go home">Về bản đồ</button></div></div>`);
        TV.sfx('win'); TV.confetti(innerWidth / 2, 160, 50);
        $('.home', el).onclick = () => { stack.length = 0; TV.go(home); };
      }, [], true);
    };
    nextStep();
  }

  /* =============== ÔN CÂU SAI =============== */
  function review() {
    const p = TV.player();
    const sks = [...new Set(p.wrong.slice(0, 30).map((w) => w.skill))].filter((s) => TV.SK[s]);
    if (!sks.length) { TV.modal('<h3>Chưa có câu sai nào!</h3><p>Em làm tốt lắm. Chơi thêm bài mới nhé.</p>', 'Đồng ý'); return; }
    startRound({ skills: sks, game: pick(['balloon', 'fish', 'race']), title: 'Ôn câu sai', level: 1 });
  }

  /* =============== THÁM TỬ LỜI VĂN =============== */
  function detHub() {
    const p = TV.player();
    const types = Object.keys(TV.WP_TYPES);
    const el = screen('dethub', `<header class="top"><button class="ibtn bk">←</button><h1>🕵️ Thám tử lời văn</h1></header>
      <p class="lead">Đọc kĩ đề, tìm xem <b>đề hỏi cái gì</b>. Hỏi cái <b>lớn hơn</b> (cả hai, lúc sau khi thêm, bạn có nhiều hơn) → cộng. Hỏi cái <b>bé hơn</b> (còn lại, một phần, bạn có ít hơn) hoặc <b>hơn kém bao nhiêu</b> → trừ. Đừng chỉ nhìn chữ "nhiều hơn", "ít hơn": có bẫy đấy!</p>
      <div class="dlist">
        <button class="dbtn" data-s="lv20,lv20_ss" data-l="0"><span>🌱</span><b>Phạm vi 20</b><small>thêm, bớt, nhiều hơn, ít hơn</small></button>
        <button class="dbtn" data-s="lv100" data-l="0"><span>🌳</span><b>Phạm vi 100</b><small>đủ các dạng</small></button>
        <button class="dbtn" data-s="lv_kgl,lv_dodai_tien" data-l="0"><span>⚖️</span><b>Có đơn vị đo</b><small>kg, lít, cm, m, đồng</small></button>
        <button class="dbtn" data-s="lv1000" data-l="0"><span>🏰</span><b>Phạm vi 1000</b><small>số có ba chữ số</small></button>
        <button class="dbtn" data-s="lv_nhanchia" data-l="0"><span>🍭</span><b>Nhân, chia</b><small>bảng 2 và 5 (học kì 2)</small></button>
        <button class="dbtn trap" data-s="lv100" data-l="3"><span>🪤</span><b>Bẫy chữ (thử thách)</b><small>đủ ${TV.BAY_ALL.length} loại bẫy: "nhiều hơn" mà trừ, "kém" mà cộng, "được cho", "còn lại", "thêm để bằng", số thừa…</small></button>
        <button class="dbtn trap one"><span>🎯</span><b>Luyện từng loại bẫy</b><small>chọn đúng loại con hay nhầm</small></button>
      </div>
      <h2>Em chọn đúng phép tính đến đâu?</h2><div class="opstat">${types.map((t) => { const o = p.op[t]; const pc = o && o.n ? Math.round((o.c / o.n) * 100) : null; return `<div class="ost"><span>${TV.WP_TYPES[t].ten}</span><div class="obar"><i style="width:${pc || 0}%;background:${pc === null ? '#ddd' : pc >= 80 ? '#5DCB61' : pc >= 60 ? '#FFC93C' : '#FF5E7E'}"></i></div><b>${pc === null ? '–' : pc + '%'}</b></div>`; }).join('')}</div>`);
    $('.bk', el).onclick = TV.back;
    $('.dbtn.one', el).onclick = () => TV.go(bayHub);
    $$('.dbtn:not(.one)', el).forEach((b) => (b.onclick = () => {
      const sk = b.dataset.s.split(','), L = +b.dataset.l;
      if (L === 3) startRound({ skills: ['lv_bay'], game: 'detective', title: 'Bẫy chữ', level: 3 });
      else startRound({ skills: sk, game: 'detective', title: 'Thám tử lời văn' });
    }));
  }
  // Luyện từng loại bẫy chữ
  function bayHub() {
    const p = TV.player();
    const pc = (t) => { const o = p.op[t]; return o && o.n ? Math.round((o.c / o.n) * 100) : null; };
    const el = screen('bayhub', `<header class="top"><button class="ibtn bk">←</button><h1>🪤 Luyện từng loại bẫy chữ</h1></header>
      <p class="lead">Mỗi loại bẫy có một chữ dễ làm em chọn nhầm phép tính. Trong mỗi lượt có xen vài bài <b>trông giống mà làm ngược lại</b>, để em tập đọc kĩ câu hỏi.</p>
      <div class="bay-grid">${TV.BAY_ALL.map((t) => { const v = pc(t); const W = TV.WP_TYPES[t]; return `<button class="bay-card" data-t="${t}"><b>${W.ten}</b><small>${W.hint}</small><span class="bay-pc ${v === null ? '' : v >= 80 ? 'ok' : v >= 60 ? 'mid' : 'low'}">${v === null ? 'chưa làm' : 'đúng ' + v + '%'}</span></button>`; }).join('')}</div>`);
    $('.bk', el).onclick = TV.back;
    $$('.bay-card', el).forEach((b) => (b.onclick = () => startRound({ skills: ['bay_' + b.dataset.t], game: 'detective', title: 'Bẫy chữ: ' + TV.WP_TYPES[b.dataset.t].ten, level: 3 })));
  }

  /* =============== KIỂM TRA =============== */
  TV.examHub = examHub;
  function examHub() {
    const p = TV.player();
    const el = screen('exhub', `<header class="top"><button class="ibtn bk">←</button><h1>📝 Kiểm tra</h1></header>
      <p class="lead">Đề 20 câu, làm hết rồi mới chấm. Điểm tính theo thang 10.</p>
      <div class="dlist">${Object.entries(TV.DE).map(([id, d]) => `<button class="dbtn" data-d="${id}"><span>${id === 'hk1' ? '🍂' : id === 'hk2' ? '🌸' : '👑'}</span><b>${d.ten}</b><small>${(p.exams || []).filter((e) => e.de === id).slice(0, 3).map((e) => String(e.score).replace('.', ',') + 'đ').join(' · ') || 'chưa làm'}</small></button>`).join('')}</div>`);
    $('.bk', el).onclick = TV.back;
    $$('.dbtn', el).forEach((b) => (b.onclick = () => { const d = TV.DE[b.dataset.d]; startRound({ skills: d.sk, game: 'exam', title: d.ten, deId: b.dataset.d }); }));
  }

  /* =============== ALBUM =============== */
  function album() {
    const p = TV.player();
    const el = screen('album', `<header class="top"><button class="ibtn bk">←</button><h1>🎁 Album sticker</h1></header>
      <p class="lead">Cứ 5 sao được 1 sticker. Xong mục tiêu ngày và nhiệm vụ ngày được thêm quà. Em có <b>${p.stickers.length}</b>/${STK.length}.</p>
      <div class="agrid">${STK.map((s, i) => p.stickers.includes(i) ? `<div class="stk on"><span>${s[0]}</span><small>${s[1]}</small></div>` : '<div class="stk"><span>?</span></div>').join('')}</div>`);
    $('.bk', el).onclick = TV.back;
  }

  /* =============== PHỤ HUYNH =============== */
  function gate(ok) {
    const a = R(13, 39), b = R(3, 9);
    const m = h(`<div class="overlay"><div class="modal small"><h3>Dành cho bố mẹ</h3><p>Nhập kết quả: <b>${a} × ${b}</b></p><div class="gpad"></div><button class="btn ghost no">Huỷ</button></div></div>`);
    document.body.appendChild(m);
    $('.no', m).onclick = () => m.remove();
    TV.numpad($('.gpad', m), (v) => { if (+v === a * b) { m.remove(); ok(); } else { TV.sfx('bad'); m.querySelector('p').innerHTML = `Chưa đúng. Nhập kết quả: <b>${a} × ${b}</b>`; } }, 4);
  }
  function parents() {
    const p = TV.player(), s = TV.DB.settings;
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); days.push([d, p.days[k] || { q: 0, c: 0, ms: 0 }]); }
    const maxQ = Math.max(10, ...days.map((d) => d[1].q));
    const wp = Object.keys(TV.WP_TYPES).map((t) => [t, p.op[t]]).filter((x) => x[1] && x[1].n);
    wp.sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
    const sk = Object.entries(p.skill).filter(([id, v]) => v.n >= 5 && TV.SK[id]).map(([id, v]) => [id, v, v.last.reduce((a, b) => a + b, 0) / v.last.length]).sort((a, b) => a[2] - b[2]);
    const today = TV.dayRec(p);
    const el = screen('parents', `<header class="top"><button class="ibtn bk">←</button><h1>👪 Góc phụ huynh · ${TV.esc(p.name)}</h1></header>
      <section class="pcard2"><h2>Hôm nay</h2><p><b>${today.q}</b> câu · đúng <b>${today.c}</b> · <b>${Math.round(today.ms / 60000)}</b> phút · chuỗi ${streak(p)} ngày</p>
        <div class="chart">${days.map(([d, r]) => `<div class="cb" title="${d.getDate()}/${d.getMonth() + 1}: ${r.c}/${r.q} câu"><i style="height:${(r.q / maxQ) * 100}%"></i><i class="c" style="height:${(r.c / maxQ) * 100}%"></i><small>${d.getDate()}</small></div>`).join('')}</div>
        <p class="note">Cột nhạt: số câu đã làm; cột đậm: số câu đúng (14 ngày).</p></section>
      <section class="pcard2"><h2>Toán lời văn: chọn đúng phép tính</h2>
        ${wp.length ? `<table class="tb"><tr><th>Dạng</th><th>Số bài</th><th>Chọn đúng</th></tr>${wp.map(([t, o]) => `<tr class="${o.c / o.n < 0.7 ? 'warn' : ''}"><td>${TV.WP_TYPES[t].ten}</td><td>${o.n}</td><td>${Math.round((o.c / o.n) * 100)}%</td></tr>`).join('')}</table>
        <p class="note">Dòng tô đỏ là dạng con hay nhầm (dưới 70%). Trò "Thám tử lời văn" tự cho làm nhiều hơn ở các dạng này.</p>` : '<p class="note">Chưa có dữ liệu. Cho con chơi "Thám tử lời văn" vài lượt.</p>'}</section>
      <section class="pcard2"><h2>Kĩ năng cần luyện thêm</h2>
        ${sk.length ? `<table class="tb"><tr><th>Kĩ năng</th><th>Đã làm</th><th>20 câu gần nhất</th><th>Mức</th></tr>${sk.slice(0, 10).map(([id, v, a]) => `<tr class="${a < 0.7 ? 'warn' : ''}"><td>${TV.SK[id].name}</td><td>${v.n}</td><td>${Math.round(a * 100)}%</td><td>${v.lvl}</td></tr>`).join('')}</table>` : '<p class="note">Cần ít nhất 5 câu mỗi kĩ năng để đánh giá.</p>'}</section>
      <section class="pcard2"><h2>Kiểm tra</h2>${(p.exams || []).length ? `<p>${p.exams.slice(0, 8).map((e) => `${TV.DE[e.de] ? TV.DE[e.de].ten : e.de}: <b>${String(e.score).replace('.', ',')}</b> (${new Date(e.t).toLocaleDateString('vi-VN')})`).join('<br>')}</p>` : '<p class="note">Chưa làm bài kiểm tra nào.</p>'}</section>
      <section class="pcard2"><h2>Câu sai gần đây</h2>${p.wrong.length ? `<ol class="wr">${p.wrong.slice(0, 10).map((w) => `<li>${w.text.replace(/<svg[\s\S]*?<\/svg>/g, '[hình]')} → <b>${w.ans.startsWith('<svg') ? '[hình]' : TV.esc(w.ans)}</b></li>`).join('')}</ol>` : '<p class="note">Chưa có.</p>'}</section>
      <section class="pcard2"><h2>Cài đặt</h2>
        <label class="set">Tuần học hiện tại <select class="wk"><option value="0">Tự tính theo ngày (tuần ${TV.schoolWeek()})</option>${Array.from({ length: 35 }, (_, i) => `<option value="${i + 1}" ${s.weekFixed === i + 1 ? 'selected' : ''}>Tuần ${i + 1}: Bài ${TV.baiOfWeek(i + 1).so}</option>`).join('')}</select></label>
        <label class="set">Giới hạn thời gian mỗi ngày <select class="lim">${[0, 15, 20, 30, 45, 60].map((m) => `<option value="${m}" ${s.limitMin === m ? 'selected' : ''}>${m ? m + ' phút' : 'Không giới hạn'}</option>`).join('')}</select></label>
        <label class="set"><input type="checkbox" class="snd" ${s.sound ? 'checked' : ''}> Âm thanh</label>
        <label class="set"><input type="checkbox" class="mus" ${s.music ? 'checked' : ''}> Nhạc nền</label>
        <label class="set"><input type="checkbox" class="voi" ${s.voice ? 'checked' : ''}> Nút đọc đề 🔊 ${TV.canSpeak() ? '' : '(máy này chưa có giọng tiếng Việt)'}</label>
        <label class="set"><input type="checkbox" class="aut" ${s.autoRead ? 'checked' : ''}> Tự đọc đề mỗi câu</label>
        ${TV.limitOverride === TV.today() ? '' : (s.limitMin ? '<button class="btn ghost more">Cho chơi thêm hôm nay</button>' : '')}
      </section>
      <section class="pcard2"><h2>Dữ liệu</h2><p class="note">Tiến độ lưu ngay trên máy này (không gửi đi đâu). Muốn chuyển sang máy khác: Xuất rồi Nhập.</p>
        <div class="row"><button class="btn ghost exp">Xuất tiến độ</button><label class="btn ghost imp">Nhập tiến độ<input type="file" accept=".json" hidden></label>${TV.EM ? '' : '<button class="btn ghost del">Xoá người chơi này</button>'}</div></section>`);
    $('.bk', el).onclick = TV.back;
    $('.wk', el).onchange = (e) => { s.weekFixed = +e.target.value; TV.save(); };
    $('.lim', el).onchange = (e) => { s.limitMin = +e.target.value; TV.save(); };
    $('.snd', el).onchange = (e) => { s.sound = e.target.checked; TV.save(); };
    $('.mus', el).onchange = (e) => { s.music = e.target.checked; TV.save(); TV.music(s.music); };
    $('.voi', el).onchange = (e) => { s.voice = e.target.checked; TV.save(); };
    $('.aut', el).onchange = (e) => { s.autoRead = e.target.checked; TV.save(); };
    const more = $('.more', el); if (more) more.onclick = () => { TV.limitOverride = TV.today(); more.remove(); };
    $('.exp', el).onclick = () => {
      const blob = new Blob([JSON.stringify(TV.DB, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'xu-so-toan-vui-' + TV.today() + '.json'; a.click();
    };
    $('.imp input', el).onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { try { const d = JSON.parse(t); if (!Array.isArray(d.players)) throw 0; TV.confirmBox(TV.EM ? `Thay tiến độ Toán Vui của ${TV.esc(p.name)} bằng tệp vừa chọn?` : 'Thay toàn bộ tiến độ trên máy này bằng tệp vừa chọn?', () => { if (TV.EM) TV.importInto(d); else { TV.DB = d; TV.save(); TV.load(); } stack.length = 0; TV.go(home); }); } catch (x) { TV.modal('<h3>Tệp không đúng</h3><p>Hãy chọn tệp .json được xuất từ Xứ Sở Toán Vui.</p>', 'Đóng'); } });
    };
    if (!TV.EM) $('.del', el).onclick = () => TV.confirmBox(`Xoá người chơi ${TV.esc(p.name)} và toàn bộ tiến độ? Không lấy lại được.`, () => { TV.DB.players = TV.DB.players.filter((x) => x.id !== p.id); TV.DB.cur = null; TV.save(); stack.length = 0; TV.go(players); });
  }

  /* =============== KHỞI ĐỘNG =============== */
  TV.load();
  const firstTap = () => { TV.music(TV.DB.settings.music); document.removeEventListener('pointerdown', firstTap); };
  document.addEventListener('pointerdown', firstTap);
  if (TV.EM) TV.useKid();
  TV.go(TV.player() ? home : players);
  // mở thẳng vào chỗ app "Bé lớn mỗi ngày" yêu cầu, ví dụ #bai=7, #cd=8, #nv, #tt, #ot, #sai
  const [w, v] = location.hash.slice(1).split('=');
  if (TV.EM && TV.player()) {
    if (w === 'bai' && TV.findBai(+v)) { const b = TV.findBai(+v); TV.go(topic, [b.cd.id]); lessonSheet(b, b.cd); }
    else if (w === 'cd' && TV.CT.some((c) => c.id === +v)) TV.go(topic, [+v]);
    else if (w === 'nv') mission();
    else if (w === 'tt') TV.go(detHub);
    else if (w === 'ot') TV.go(TV.onThiHub);
    else if (w === 'sai') review();
  }
  TV._screens = { home, topic, players, parents, album, detHub, examHub };
})();
