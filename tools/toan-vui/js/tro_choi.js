/* Xứ Sở Toán Vui – các trò chơi
   TV.play(gameId, cfg, done)  cfg: { title, next():q (q.skill gắn sẵn), n }  done(result) */
(function () {
  'use strict';
  const TV = window.TV, H = TV.H;
  const { $, h, R, pick, shuffle } = TV;

  TV.GAMES = {
    balloon: { ten: 'Bắn bóng bay', icon: '🎈', mo: 'Chạm vào quả bóng có đáp án đúng' },
    fish: { ten: 'Câu cá', icon: '🎣', mo: 'Câu con cá mang đáp án đúng' },
    race: { ten: 'Đua xe', icon: '🏎️', mo: 'Trả lời đúng để xe tăng tốc, về đích trước xe xanh' },
    boss: { ten: 'Đánh Quái Mây', icon: '👾', mo: 'Mỗi câu đúng là một cú đánh. Em có 3 trái tim' },
    memory: { ten: 'Lật thẻ', icon: '🃏', mo: 'Lật hai thẻ: phép tính và kết quả của nó' },
    detective: { ten: 'Thám tử lời văn', icon: '🕵️', mo: 'Bước 1 chọn phép tính, bước 2 mới tính' },
    clock: { ten: 'Quay kim đồng hồ', icon: '🕰️', mo: 'Kéo kim để đồng hồ chỉ đúng giờ' },
    shop: { ten: 'Cửa hàng', icon: '🛒', mo: 'Chọn tờ tiền trả vừa đúng giá' },
    blocks: { ten: 'Xếp khối số', icon: '🧱', mo: 'Thêm tấm trăm, thanh chục, khối lẻ để được số' },
  };

  /* ---------- khung chung ---------- */
  let cleanup = [];
  const onClean = (fn) => cleanup.push(fn);
  // hẹn giờ tự huỷ khi thoát trò chơi
  const later = (fn, ms) => { const t = setTimeout(fn, ms); onClean(() => clearTimeout(t)); return t; };
  TV.stopGame = () => { cleanup.forEach((f) => { try { f(); } catch (e) { /* bỏ qua */ } }); cleanup = []; };

  function shell(title, total) {
    TV.stopGame();
    const root = $('#app');
    root.innerHTML = '';
    const el = h(`<div class="game">
      <div class="gbar">
        <button class="ibtn quit" aria-label="Thoát">✕</button>
        <div class="gtitle">${title}</div>
        <div class="dots">${Array.from({ length: total }, () => '<i></i>').join('')}</div>
        <div class="gscore">⭐ <b>0</b></div>
      </div>
      <div class="qcard"></div>
      <div class="area"></div>
    </div>`);
    root.appendChild(el);
    const g = { el, card: $('.qcard', el), area: $('.area', el), i: 0, ok: 0, opOk: 0, total, wrongs: [], log: [], t0: Date.now(), paused: false, busy: false };
    $('.quit', el).onclick = () => {
      TV.sfx('tap');
      const was = g.paused; g.paused = true;
      TV.confirmBox('Dừng chơi và quay lại?', () => { TV.stopGame(); TV.back(); }, () => { g.paused = was; });
    };
    g.dot = (ok) => { const d = TV.$$('.dots i', el)[g.i]; if (d) d.className = ok ? 'ok' : 'bad'; };
    g.score = () => { $('.gscore b', el).textContent = g.ok; };
    return g;
  }
  function showQ(g, q, extraHtml) {
    g.card.innerHTML = `<div class="qtext">${q.text}</div>${q.visual ? `<div class="qvis">${q.visual}</div>` : ''}${extraHtml || ''}
      ${TV.canSpeak() ? '<button class="ibtn speak" aria-label="Đọc đề">🔊</button>' : ''}`;
    const sp = $('.speak', g.card);
    if (sp) sp.onclick = () => TV.speak(q.text);
    if (TV.DB.settings.voice && TV.DB.settings.autoRead && TV.canSpeak()) TV.speak(q.text);
  }
  const choiceHtml = (c) => (c.startsWith('<svg') ? c : TV.esc(c));
  TV.choiceHtml = choiceHtml;

  // Ghi nhận một câu trả lời; sai thì hiện lời giải rồi gọi cont()
  function answer(g, q, ok, cont, opts) {
    opts = opts || {};
    TV.record(q.skill, ok, q);
    g.log.push({ skill: q.skill, ok });
    g.dot(ok);
    g.busy = true;
    const go = () => { g.busy = false; cont(); };
    if (ok) { g.ok++; g.score(); TV.sfx('ok'); TV.bi('happy'); later(go, opts.delay || 500); }
    else { g.wrongs.push(q); TV.sfx('bad'); TV.bi('sad'); g.paused = true; TV.explainBox(q, () => { g.paused = false; go(); }); }
  }

  function finish(g, done, extra) {
    TV.stopGame();
    const acc = g.total ? g.ok / g.total : 0;
    done(Object.assign({ total: g.total, ok: g.ok, acc, wrongs: g.wrongs, log: g.log, ms: Date.now() - g.t0 }, extra || {}));
  }

  /* ---------- bảng số ---------- */
  function numpad(container, onSubmit, maxLen) {
    const box = h(`<div class="numpad"><div class="npv" aria-live="polite"> </div><div class="npk">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}
      <button data-k="del" class="np-del" aria-label="Xoá">⌫</button><button data-k="0">0</button><button data-k="ok" class="np-ok">✓</button></div></div>`);
    let v = '', locked = false;
    const show = () => { $('.npv', box).textContent = v || ' '; };
    const submit = () => { if (!v || locked) return; locked = true; box.classList.add('locked'); const val = v; v = ''; show(); onSubmit(val); };
    box.addEventListener('click', (e) => {
      const k = e.target.closest('button'); if (!k || locked) return;
      TV.sfx('tap');
      const key = k.dataset.k;
      if (key === 'del') v = v.slice(0, -1);
      else if (key === 'ok') { submit(); return; }
      else if (v.length < (maxLen || 4)) v = (v === '0' ? '' : v) + key;
      show();
    });
    const kb = (e) => {
      if (!document.body.contains(box) || locked || document.querySelector('.overlay')) return;
      if (/^\d$/.test(e.key)) { if (v.length < (maxLen || 4)) v = (v === '0' ? '' : v) + e.key; show(); }
      else if (e.key === 'Backspace') { v = v.slice(0, -1); show(); }
      else if (e.key === 'Enter') submit();
    };
    document.addEventListener('keydown', kb); onClean(() => document.removeEventListener('keydown', kb));
    container.appendChild(box);
    return box;
  }
  TV.numpad = numpad;

  function choiceButtons(container, q, onPick, noFeedback) {
    const wrap = h(`<div class="choices ${q.svgChoices ? 'svgc' : ''} n${q.choices.length}"></div>`);
    q.choices.forEach((c, i) => {
      const b = h(`<button class="cbtn c${i}">${choiceHtml(c)}</button>`);
      if (c.startsWith('<svg')) b.setAttribute('aria-label', 'Phương án ' + (i + 1));
      b.onclick = () => {
        if (wrap.dataset.lock) return; wrap.dataset.lock = 1;
        if (noFeedback) b.classList.add('picked');
        else { b.classList.add(c === q.answer ? 'right' : 'wrong'); if (c !== q.answer) { const rb = [...wrap.children][q.choices.indexOf(q.answer)]; if (rb) rb.classList.add('right'); } }
        onPick(c);
      };
      wrap.appendChild(b);
    });
    container.appendChild(wrap);
    return wrap;
  }

  /* =============== 1. BÓNG BAY =============== */
  function balloon(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add('sky-area');
    let q, balls = [], raf, last;
    const cols = ['#FF5E7E', '#FFC93C', '#3DB9F5', '#5DCB61', '#B37CFF'];
    function round() {
      if (g.i >= g.total) return finish(g, done);
      q = cfg.next(); showQ(g, q);
      g.area.querySelectorAll('.balloon').forEach((b) => b.remove());
      const W = g.area.clientWidth, Hh = g.area.clientHeight;
      const n = q.choices.length, slot = W / n;
      balls = shuffle(q.choices).map((c, i) => {
        const el = h(`<button class="balloon" style="--c:${cols[(i + g.i) % cols.length]}"><span>${choiceHtml(c)}</span></button>`);
        g.area.appendChild(el);
        const z = Math.min(1, (slot - 6) / 104);
        const b = { el, c, z, x: Math.max(0, Math.min(W - 106 * z, slot * i + slot / 2 - 52 * z + R(-6, 6) * z)), y: Hh * 0.45 + R(0, Math.max(10, Hh * 0.4 - 60)), v: 26 + R(0, 16) + g.i * 1.5, ph: Math.random() * 6 };
        el.onclick = () => pop(b);
        return b;
      });
    }
    function pop(b) {
      if (g.paused || b.done) return;
      const ok = b.c === q.answer;
      const r = b.el.getBoundingClientRect();
      if (ok) { balls.forEach((x) => (x.done = true)); b.el.classList.add('popped'); TV.sfx('pop'); TV.confetti(r.left + r.width / 2, r.top + r.height / 3); }
      else { b.done = true; b.el.classList.add('flop'); }
      answer(g, q, ok, () => { g.i++; round(); }, { delay: 600 });
      if (!ok) balls.forEach((x) => (x.done = true));
    }
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if (!g.paused) {
        const Hh = g.area.clientHeight;
        balls.forEach((b) => {
          if (!b.done) { b.y -= b.v * dt; if (b.y < -150) b.y = Hh + 20; }
          b.ph += dt * 2;
          b.el.style.transform = `translate(${b.x + Math.sin(b.ph) * 8 * b.z}px, ${b.y}px) scale(${b.z})`;
        });
      }
      raf = requestAnimationFrame(tick);
    }
    onClean(() => cancelAnimationFrame(raf));
    round(); raf = requestAnimationFrame(tick);
  }

  /* =============== 2. CÂU CÁ =============== */
  function fish(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add('pond');
    g.area.innerHTML = '<div class="boat">🛶<div class="line"></div></div>';
    let q, fishes = [], raf, last;
    const cols = ['#FF8A5B', '#FFC93C', '#B37CFF', '#FF7EB6', '#4FC3D9'];
    function round() {
      if (g.i >= g.total) return finish(g, done);
      q = cfg.next(); showQ(g, q);
      g.area.querySelectorAll('.fish').forEach((f) => f.remove());
      const W = g.area.clientWidth, Hh = g.area.clientHeight;
      const n = q.choices.length;
      fishes = shuffle(q.choices).map((c, i) => {
        const dir = i % 2 ? -1 : 1;
        const el = h(`<button class="fish ${dir < 0 ? 'left' : ''}" style="--c:${cols[(i + g.i) % cols.length]}">
          <svg viewBox="0 0 120 60" class="fbody"><path d="M10 30 q40 -34 86 0 q-46 34 -86 0z" fill="var(--c)" stroke="#23305C" stroke-width="4"/><path d="M96 30 l20 -16 v32z" fill="var(--c)" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/><circle cx="28" cy="26" r="5" fill="#23305C"/></svg>
          <span>${choiceHtml(c)}</span></button>`);
        g.area.appendChild(el);
        const f = { el, c, dir, x: R(0, Math.max(10, W - 140)), y: 70 + (i * (Hh - 130)) / Math.max(1, n - 1) * 0.9, v: (30 + R(0, 25) + g.i * 2) * dir };
        el.onclick = () => catchF(f);
        return f;
      });
    }
    function catchF(f) {
      if (g.paused || f.done) return;
      fishes.forEach((x) => (x.done = true));
      const ok = f.c === q.answer;
      const line = $('.line', g.area);
      line.style.height = (f.y + 20) + 'px';
      const boat = $('.boat', g.area); boat.style.left = (f.x + 40) + 'px';
      TV.sfx('splash');
      later(() => {
        if (ok) { f.el.classList.add('caught'); const r = f.el.getBoundingClientRect(); TV.confetti(r.left + 60, r.top); }
        else f.el.classList.add('escape');
        line.style.height = '0px';
        answer(g, q, ok, () => { g.i++; round(); }, { delay: 700 });
      }, 380);
    }
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if (!g.paused) {
        const W = g.area.clientWidth;
        fishes.forEach((f) => {
          if (!f.done) { f.x += f.v * dt; if (f.x > W) f.x = -140; if (f.x < -140) f.x = W; }
          f.el.style.transform = `translate(${f.x}px, ${f.y}px)`;
        });
      }
      raf = requestAnimationFrame(tick);
    }
    onClean(() => cancelAnimationFrame(raf));
    round(); raf = requestAnimationFrame(tick);
  }

  /* =============== 3. ĐUA XE =============== */
  const car = (col) => `<svg viewBox="0 0 90 44" class="car"><path d="M6 30 q2 -14 20 -16 l12 -10 h22 l14 12 q12 2 12 14 v6 h-80z" fill="${col}" stroke="#23305C" stroke-width="3.5" stroke-linejoin="round"/><path d="M40 8 h18 l10 9 h-28z" fill="#CFF1FF" stroke="#23305C" stroke-width="2.5"/><circle cx="24" cy="36" r="7" fill="#23305C"/><circle cx="68" cy="36" r="7" fill="#23305C"/><circle cx="24" cy="36" r="2.5" fill="#fff"/><circle cx="68" cy="36" r="2.5" fill="#fff"/></svg>`;
  function race(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add('race-area');
    const track = h(`<div class="track"><div class="lane"><div class="racer me">${car('#FF5E7E')}</div></div><div class="lane"><div class="racer cpu">${car('#3DB9F5')}</div></div><div class="flag">🏁</div></div>`);
    const ansBox = h('<div class="ansbox"></div>');
    g.area.append(track, ansBox);
    const lvl = cfg.level || 1;
    const secPer = [0, 11, 8.5, 6.5][lvl];
    let me = 0, cpu = 0, raf, last, over = false, q, won = null;
    function round() {
      if (g.i >= g.total || over) return end();
      q = cfg.next(); showQ(g, q); ansBox.innerHTML = '';
      choiceButtons(ansBox, q, (c) => {
        const ok = c === q.answer;
        if (ok) { me += 1 / g.total; TV.sfx('vroom'); }
        answer(g, q, ok, () => { g.i++; round(); }, { delay: 450 });
      });
    }
    function end() {
      if (over) return; over = true;
      if (won === null) won = me >= cpu;
      TV.sfx(won ? 'win' : 'lose');
      later(() => finish(g, done, { raceWon: won }), 900);
    }
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if (!g.paused && !over) {
        cpu += dt / (secPer * g.total);
        if (cpu >= 1 && won === null) { won = false; cpu = 1; }
        if (me >= 1 - 1e-9 && won === null) won = true;
      }
      const W = track.clientWidth - 110;
      $('.me', track).style.transform = `translateX(${Math.min(1, me) * W}px)`;
      $('.cpu', track).style.transform = `translateX(${Math.min(1, cpu) * W}px)`;
      raf = requestAnimationFrame(tick);
    }
    onClean(() => cancelAnimationFrame(raf));
    round(); raf = requestAnimationFrame(tick);
  }

  /* =============== 4. ĐÁNH QUÁI MÂY =============== */
  function boss(cfg, done) {
    const hits = cfg.n;
    const g = shell(cfg.title, hits + 2);
    g.total = 0;
    g.area.classList.add('boss-area');
    const stage = h(`<div class="stage"><div class="hero">${H.bi('happy')}</div><div class="hp"><div class="hpbar"><i></i></div><div class="hearts">❤️❤️❤️</div></div><div class="mon">${H.monster()}</div></div>`);
    const ansBox = h('<div class="ansbox"></div>');
    g.area.append(stage, ansBox);
    let hp = hits, lives = 3, q;
    const upd = () => { $('.hpbar i', stage).style.width = (hp / hits) * 100 + '%'; $('.hearts', stage).textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives); };
    function round() {
      if (hp <= 0 || lives <= 0) return end();
      q = cfg.next(); showQ(g, q); ansBox.innerHTML = '';
      const typed = q.numeric && (cfg.level || 1) >= 2 && !q.svgChoices;
      const handle = (ok) => {
        g.total++;
        if (ok) { hp--; const m = $('.mon', stage); m.innerHTML = H.monster(true); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); TV.sfx('hit'); later(() => { m.innerHTML = H.monster(false); }, 450); }
        else { lives--; stage.classList.remove('flash'); void stage.offsetWidth; stage.classList.add('flash'); }
        upd();
        answer(g, q, ok, () => { g.i++; round(); }, { delay: 550 });
      };
      if (typed) numpad(ansBox, (v) => handle(v === q.answer), 4);
      else choiceButtons(ansBox, q, (c) => handle(c === q.answer));
    }
    function end() {
      const won = hp <= 0;
      TV.sfx(won ? 'win' : 'lose');
      if (won) $('.mon', stage).classList.add('gone');
      later(() => finish(g, done, { bossWon: won }), 900);
    }
    upd(); round();
  }

  /* =============== 5. LẬT THẺ =============== */
  function memory(cfg, done) {
    const PAIRS = 6;
    const qs = []; const seenA = new Set(); let guard = 0;
    while (qs.length < PAIRS && guard++ < 400) { const q = cfg.next(); if (!q.short || seenA.has(q.answer)) continue; seenA.add(q.answer); qs.push(q); }
    const g = shell(cfg.title, qs.length);
    g.card.innerHTML = `<div class="qtext">Tìm cặp: phép tính và kết quả của nó</div>`;
    const cards = shuffle(qs.flatMap((q, i) => [{ i, t: q.short }, { i, t: q.answer }]));
    const grid = h('<div class="mgrid"></div>');
    let open = [], miss = 0, matched = 0, lock = false;
    cards.forEach((c) => {
      const el = h(`<button class="mcard"><div class="mi"><div class="mf">?</div><div class="mb">${TV.esc(c.t)}</div></div></button>`);
      el.onclick = () => {
        if (lock || el.classList.contains('up')) return;
        TV.sfx('tap'); el.classList.add('up'); open.push({ el, c });
        if (open.length === 2) {
          lock = true;
          const [a, b] = open;
          if (a.c.i === b.c.i) {
            later(() => { a.el.classList.add('done'); b.el.classList.add('done'); TV.sfx('ok'); TV.record(qs[a.c.i].skill, true, qs[a.c.i]); g.ok++; g.score(); g.dot(true); g.i++; matched++; open = []; lock = false; if (matched === qs.length) later(() => finish(g, done, { memMiss: miss, acc: Math.max(0, 1 - miss / (qs.length * 2)) }), 600); }, 350);
          } else {
            miss++;
            later(() => { a.el.classList.remove('up'); b.el.classList.remove('up'); TV.sfx('bad'); open = []; lock = false; }, 900);
          }
        }
      };
      grid.appendChild(el);
    });
    g.area.appendChild(grid);
  }

  /* =============== 6. THÁM TỬ LỜI VĂN =============== */
  function detective(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add('det-area');
    let q, opOk;
    const OPN = { '+': 'Cộng', '−': 'Trừ', '×': 'Nhân', ':': 'Chia' };
    function round() {
      if (g.i >= g.total) return finish(g, done, { opAcc: g.opOk / g.total });
      q = cfg.next();
      delete g.area.dataset.lock;
      showQ(g, q);
      g.area.innerHTML = `<div class="step"><div class="stepno">Bước 1</div><div>Muốn tìm câu trả lời, em làm phép tính gì?</div></div><div class="opbtns"></div>`;
      const box = $('.opbtns', g.area);
      const opts = q.wp.opts.length > 2 ? q.wp.opts : ['+', '−'];
      opts.forEach((o) => {
        const b = h(`<button class="opbtn"><span class="big">${o}</span>${OPN[o]}</button>`);
        b.onclick = () => pickOp(o, b);
        box.appendChild(b);
      });
    }
    function pickOp(o, btn) {
      if (g.area.dataset.lock || g.paused) return;
      g.area.dataset.lock = 1;
      opOk = o === q.wp.op;
      TV.recordOp(q.wp.type, opOk);
      if (opOk) { g.opOk++; btn.classList.add('right'); TV.sfx('ok'); TV.bi('happy'); later(step2, 500); }
      else {
        btn.classList.add('wrong'); TV.sfx('bad'); TV.bi('sad');
        g.paused = true;
        TV.modal(`<h3>Chưa đúng phép tính rồi!</h3><p class="hint">💡 ${q.wp.hint}</p>${q.wp.c ? `<p>Số <b>${q.wp.c}</b> là số thừa: gạch đi, không dùng.</p>` : ''}${q.wp.bar ? H.bar(q.wp.bar) : ''}<p>Phải làm phép <b>${OPN[q.wp.op].toLowerCase()}</b>: <b>${q.wp.expr}</b>.</p>`, 'Em hiểu rồi', () => { g.paused = false; step2(); }, 'sad');
      }
    }
    function step2() {
      const typed = (cfg.level || 1) >= 2;
      g.area.innerHTML = `<div class="step"><div class="stepno">Bước 2</div><div>Tính: <b class="expr">${q.wp.expr} = ?</b></div></div><div class="s2"></div>`;
      const box = $('.s2', g.area);
      const res = (ok) => {
        // câu tính đúng là khi chọn đúng phép tính VÀ tính đúng
        const both = ok && opOk;
        if (ok && !opOk) { TV.record(q.skill, false, q); g.log.push({ skill: q.skill, ok: false }); g.dot(false); g.wrongs.push(q); TV.sfx('ok'); later(() => { g.i++; round(); }, 600); return; }
        answer(g, q, both, () => { g.i++; round(); }, { delay: 600 });
      };
      if (typed) numpad(box, (v) => res(v === q.answer), 4);
      else choiceButtons(box, q, (c) => res(c === q.answer));
    }
    round();
  }

  /* =============== 7. QUAY KIM ĐỒNG HỒ =============== */
  function clock(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    const lvl = cfg.level || 1;
    let target, mins = 0;
    g.area.innerHTML = `<div class="clockwrap"><div class="bigclock"></div><div class="clockside"><div class="readout"></div>
      <div class="cbtns"><button class="btn sm" data-d="-60">− 1 giờ</button><button class="btn sm" data-d="60">+ 1 giờ</button><button class="btn sm" data-d="-15">− 15 phút</button><button class="btn sm" data-d="15">+ 15 phút</button></div>
      <button class="btn go check">Kiểm tra ✓</button></div></div>`;
    const face = $('.bigclock', g.area);
    const draw = () => {
      const hh = Math.floor(mins / 60) % 12 || 12, mm = mins % 60;
      face.innerHTML = H.clock(hh, mm, 'big');
    };
    bindDrag();
    function bindDrag() {
      const svgEl = () => $('svg', face);
      const angleOf = (e) => { const r = svgEl().getBoundingClientRect(); const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90; return (a + 360) % 360; };
      let mode = null;
      const down = (e) => { const t = e.target.closest('.hand-m, .hand-h'); mode = t ? (t.classList.contains('hand-m') ? 'm' : 'h') : 'm'; e.preventDefault(); move(e); };
      const move = (e) => {
        if (!mode) return;
        const a = angleOf(e);
        if (mode === 'm') {
          const m = (Math.round(a / 30) * 5) % 60, cur = mins % 60;
          let hBase = Math.floor(mins / 60);
          if (cur >= 45 && m <= 15 && m < cur) hBase++;
          if (cur <= 15 && m >= 45 && m > cur) hBase--;
          mins = ((hBase * 60 + m) % 720 + 720) % 720;
        } else {
          const hh = Math.round(a / 30) % 12;
          mins = hh * 60 + (mins % 60);
        }
        const hh = Math.floor(mins / 60) % 12 || 12, s = svgEl();
        $('.hand-h', s).setAttribute('transform', `rotate(${((hh % 12) + (mins % 60) / 60) * 30} 100 100)`);
        $('.hand-m', s).setAttribute('transform', `rotate(${(mins % 60) * 6} 100 100)`);
      };
      const up = () => { if (mode) TV.sfx('tap'); mode = null; };
      face.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
      onClean(() => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); });
    }
    TV.$$('.cbtns button', g.area).forEach((b) => (b.onclick = () => { TV.sfx('tap'); mins = ((mins + +b.dataset.d) % 720 + 720) % 720; draw(); }));
    function round() {
      if (g.i >= g.total) return finish(g, done);
      const ms = lvl === 1 ? [0] : lvl === 2 ? [0, 30] : [0, 15, 30];
      target = { h: R(1, 12), m: pick(ms) };
      const asPM = lvl === 3 && Math.random() < 0.3 && target.h <= 9;
      const label = asPM ? `${target.h + 12} giờ${target.m ? ' ' + target.m + ' phút' : ''}` : TV.gioTxt(target.h, target.m);
      const q = { skill: cfg.skill || 'doc_gio', text: `Quay kim để đồng hồ chỉ <b>${label}</b>`, answer: TV.gioTxt(target.h, target.m),
        explain: `<p>Kim ngắn chỉ giờ, kim dài chỉ phút.${asPM ? ` ${target.h + 12} giờ là ${target.h} giờ chiều/tối.` : ''} ${target.m === 0 ? 'Kim dài chỉ số 12.' : target.m === 15 ? 'Kim dài chỉ số 3.' : 'Kim dài chỉ số 6, kim ngắn ở giữa hai số.'}</p>${H.clock(target.h, target.m)}` };
      g.cur = q;
      g.card.innerHTML = `<div class="qtext">${q.text}</div>`;
      do { mins = R(0, 11) * 60; } while (mins === (target.h % 12) * 60 + target.m);
      draw();
    }
    $('.check', g.area).onclick = () => {
      if (g.paused || g.busy) return;
      const hh = Math.floor(mins / 60) % 12 || 12, mm = mins % 60;
      const ok = hh === target.h && mm === target.m;
      answer(g, g.cur, ok, () => { g.i++; round(); }, { delay: 600 });
    };
    round();
  }

  /* =============== 8. CỬA HÀNG =============== */
  const ITEMS = [['✏️', 'Bút chì'], ['📏', 'Thước kẻ'], ['🧽', 'Cục tẩy'], ['🍬', 'Gói kẹo'], ['🎈', 'Bóng bay'], ['📒', 'Quyển vở'], ['🍪', 'Bánh quy'], ['🧃', 'Hộp sữa'], ['🪁', 'Con diều'], ['🖍️', 'Bút sáp']];
  function shop(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    let price, tray = [];
    g.area.innerHTML = `<div class="shop"><div class="tray"><div class="traylbl">Tiền em đưa: <b class="paid">0</b> đồng</div><div class="traynotes"></div></div>
      <div class="wallet">${[100, 200, 500, 1000].map((v) => `<button class="notebtn" data-v="${v}">${H.note(v, 120)}</button>`).join('')}</div>
      <div class="shopbtns"><button class="btn ghost clear">Lấy lại tiền</button><button class="btn go pay">Trả tiền ✓</button></div></div>`;
    const upd = () => {
      $('.paid', g.area).textContent = tray.reduce((a, b) => a + b, 0);
      const tn = $('.traynotes', g.area); tn.innerHTML = '';
      tray.forEach((v, i) => { const b = h(`<button class="notebtn small">${H.note(v, 84)}</button>`); b.onclick = () => { TV.sfx('tap'); tray.splice(i, 1); upd(); }; tn.appendChild(b); });
    };
    TV.$$('.wallet .notebtn', g.area).forEach((b) => (b.onclick = () => { if (tray.length >= 10) return; TV.sfx('coin'); tray.push(+b.dataset.v); upd(); }));
    $('.clear', g.area).onclick = () => { tray = []; upd(); };
    function round() {
      if (g.i >= g.total) return finish(g, done);
      const it = pick(ITEMS);
      price = R(1, 10) * 100;
      g.cur = { skill: cfg.skill || 'tien', text: `${it[1]} giá <b>${price} đồng</b>. Em đưa vừa đủ tiền nhé!`, answer: String(price),
        explain: `<p>Cần đưa đúng <b>${price} đồng</b>. Ví dụ: ${changeWay(price)}.</p>` };
      g.card.innerHTML = `<div class="shopitem"><span class="iemo">${it[0]}</span><div><div class="qtext">${g.cur.text}</div><div class="tag">${price} đồng</div></div></div>`;
      tray = []; upd();
    }
    function changeWay(p) { const out = []; let r = p; [1000, 500, 200, 100].forEach((v) => { while (r >= v) { out.push(v); r -= v; } }); return out.join(' + ') + ' = ' + p; }
    $('.pay', g.area).onclick = () => {
      if (g.paused || g.busy || !tray.length) return;
      const s = tray.reduce((a, b) => a + b, 0);
      const ok = s === price;
      if (!ok) g.cur.explain = `<p>Em đưa ${s} đồng, ${s > price ? 'nhiều hơn' : 'ít hơn'} giá ${price} đồng. Cần đưa đúng <b>${price} đồng</b>, ví dụ: ${changeWay(price)}.</p>`;
      answer(g, g.cur, ok, () => { g.i++; round(); }, { delay: 600 });
    };
    round();
  }

  /* =============== 9. XẾP KHỐI SỐ =============== */
  function blocks(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    const big = !!cfg.big;
    let target, v = { t: 0, c: 0, d: 0 };
    g.area.innerHTML = `<div class="blk"><div class="blkvis"></div><div class="blkctl">
      ${big ? '<div class="pl"><span>Trăm</span><button data-p="t" data-d="-1">−</button><b class="vt">0</b><button data-p="t" data-d="1">+</button></div>' : ''}
      <div class="pl"><span>Chục</span><button data-p="c" data-d="-1">−</button><b class="vc">0</b><button data-p="c" data-d="1">+</button></div>
      <div class="pl"><span>Đơn vị</span><button data-p="d" data-d="-1">−</button><b class="vd">0</b><button data-p="d" data-d="1">+</button></div>
      </div><button class="btn go check">Kiểm tra ✓</button></div>`;
    const upd = () => {
      $('.blkvis', g.area).innerHTML = H.blocks(v.t, v.c, v.d);
      ['t', 'c', 'd'].forEach((p) => { const e = $('.v' + p, g.area); if (e) e.textContent = v[p]; });
    };
    TV.$$('.pl button', g.area).forEach((b) => (b.onclick = () => { TV.sfx('tap'); const p = b.dataset.p; v[p] = Math.max(0, Math.min(9, v[p] + +b.dataset.d)); upd(); }));
    function round() {
      if (g.i >= g.total) return finish(g, done);
      target = cfg.round ? (Math.random() < 0.5 ? R(1, 9) * 100 : R(10, 99) * 10) : big ? R(101, 999) : R(11, 99);
      const words = Math.random() < 0.5;
      g.cur = { skill: cfg.skill || (big ? 'so3cs' : 'so100_cautao'), text: words ? `Xếp khối để được số: <b>${TV.docSo(target)}</b>` : `Xếp khối để được số <b class="bignum">${target}</b>`, answer: String(target),
        explain: `<p>${target} gồm ${big ? Math.floor(target / 100) + ' trăm, ' : ''}${Math.floor(target % 100 / 10)} chục và ${target % 10} đơn vị.</p>${H.blocks(Math.floor(target / 100), Math.floor(target % 100 / 10), target % 10)}` };
      g.card.innerHTML = `<div class="qtext">${g.cur.text}</div>`;
      v = { t: 0, c: 0, d: 0 }; upd();
    }
    $('.check', g.area).onclick = () => { if (g.paused || g.busy) return; const val = v.t * 100 + v.c * 10 + v.d; answer(g, g.cur, val === target, () => { g.i++; round(); }, { delay: 600 }); };
    round();
  }

  /* =============== KIỂM TRA (đề 20 câu) =============== */
  function exam(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    const qs = []; const seen = new Set(); let guard = 0;
    const sks = shuffle(cfg.skills);
    while (qs.length < cfg.n && guard++ < 500) {
      const sk = sks[qs.length % sks.length];
      const q = TV.SK[sk].gen(Math.random() < 0.6 ? 2 : 1); q.skill = sk;
      const key = q.text + q.answer; if (seen.has(key)) continue; seen.add(key); q.examPad = Math.random() < 0.5; qs.push(q);
    }
    const answers = [];
    g.area.classList.add('exam-area');
    function round() {
      if (g.i >= qs.length) return end();
      const q = qs[g.i];
      showQ(g, q, `<div class="examno">Câu ${g.i + 1}/${qs.length}</div>`);
      g.area.innerHTML = '';
      let picked = false;
      const pickA = (val) => { if (picked) return; picked = true; answers[g.i] = val; TV.$$('.dots i', g.el)[g.i].className = 'done'; TV.sfx('tap'); g.i++; later(round, 250); };
      if (q.numeric && !q.svgChoices && q.examPad) numpad(g.area, pickA, 4);
      else choiceButtons(g.area, q, pickA, true);
    }
    function end() {
      let ok = 0; const wrongs = [];
      qs.forEach((q, i) => { const r = answers[i] === q.answer; TV.record(q.skill, r, q); if (r) ok++; else wrongs.push(Object.assign({ given: answers[i] }, q)); });
      TV.stopGame();
      done({ total: qs.length, ok, acc: ok / qs.length, wrongs, exam: true, score10: Math.round((ok / qs.length) * 100) / 10, ms: Date.now() - g.t0, log: [] });
    }
    round();
  }

  const IMPL = { balloon, fish, race, boss, memory, detective, clock, shop, blocks, exam };
  TV.play = function (id, cfg, done) { IMPL[id](cfg, done); };
})();
