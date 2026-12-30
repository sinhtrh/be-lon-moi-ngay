/* Xứ Sở Toán Vui – lõi: tiện ích, lưu trữ, âm thanh, đọc đề */
(function () {
  'use strict';
  const TV = (window.TV = window.TV || {});
  TV.EM = !!window.TV_EM; // đang chạy bên trong app "Bé lớn mỗi ngày"

  /* ---------- ngẫu nhiên ---------- */
  TV.R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  TV.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  TV.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  TV.sample = (arr, n) => TV.shuffle(arr).slice(0, n);

  /* ---------- phương án trắc nghiệm ---------- */
  // Số nhiễu gần đáp án, trong [min,max], không trùng
  TV.numDistractors = function (ans, min, max, n, extra) {
    const out = [];
    const add = (v) => {
      if (v === ans || !Number.isInteger(v) || v < min || v > max || out.includes(v)) return;
      out.push(v);
    };
    (extra || []).forEach(add);
    const near = TV.shuffle([1, -1, 2, -2, 10, -10, 3, -3, 5, -5, 20, -20, 100, -100]);
    for (const d of near) { if (out.length >= n) break; add(ans + d); }
    // đảo chữ số (lỗi hay gặp)
    if (out.length < n && ans >= 10) {
      const s = String(ans).split('').reverse().join('');
      add(parseInt(s, 10));
    }
    let guard = 0;
    while (out.length < n && guard++ < 200) add(TV.R(min, max));
    return out.slice(0, n);
  };
  TV.mkChoices = function (answer, distractors, n) {
    n = n || 4;
    const a = String(answer);
    const set = [a];
    for (const d of distractors) {
      const s = String(d);
      if (!set.includes(s)) set.push(s);
      if (set.length >= n) break;
    }
    return TV.shuffle(set);
  };

  /* ---------- tiện ích số ---------- */
  TV.countCarry = function (a, b) {
    let c = 0, k = 0;
    while (a > 0 || b > 0) {
      const s = (a % 10) + (b % 10) + k;
      k = s >= 10 ? 1 : 0; c += k;
      a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return c;
  };
  TV.countBorrow = function (a, b) {
    let c = 0, k = 0;
    while (a > 0 || b > 0) {
      const d = (a % 10) - (b % 10) - k;
      k = d < 0 ? 1 : 0; c += k;
      a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return c;
  };
  const DV = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  // Đọc số đến 1000 theo SGK Toán 2 (dùng "linh")
  TV.docSo = function (n) {
    if (n === 1000) return 'một nghìn';
    if (n < 10) return DV[n];
    const tram = Math.floor(n / 100), chuc = Math.floor((n % 100) / 10), dv = n % 10;
    const docHai = (c, d) => {
      let s = c === 1 ? 'mười' : DV[c] + ' mươi';
      if (d === 0) return s;
      if (d === 1) return s + (c === 1 ? ' một' : ' mốt');
      if (d === 5) return s + ' lăm';
      if (d === 4 && c > 1) return s + ' tư';
      return s + ' ' + DV[d];
    };
    if (tram === 0) return docHai(chuc, dv);
    let s = DV[tram] + ' trăm';
    if (chuc === 0 && dv === 0) return s;
    if (chuc === 0) return s + ' linh ' + DV[dv];
    return s + ' ' + docHai(chuc, dv);
  };
  TV.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  TV.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- lưu trữ ---------- */
  const KEY = TV.EM ? 'be-toan-vui' : 'xstv_lop2_v1';
  const blankPlayer = (name, avatar) => ({
    id: 'p' + Date.now().toString(36) + TV.R(10, 99),
    name, avatar,
    stars: {},        // baiId -> sao tốt nhất
    skill: {},        // skillId -> {n, c, lvl, last:[0/1...]}
    op: {},           // dạng lời văn -> {n, c} (chọn đúng phép tính)
    wrong: [],        // câu sai gần đây
    days: {},         // 'YYYY-MM-DD' -> {q, c, ms}
    stickers: [],
    coins: 0,
    games: 0,
  });
  TV.blankPlayer = blankPlayer;
  TV.DB = null;
  TV.load = function () {
    try { TV.DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) { TV.DB = null; }
    if (!TV.DB || !Array.isArray(TV.DB.players)) {
      TV.DB = { players: [], cur: null, settings: { sound: true, music: false, voice: true, limitMin: 0, weekOffset: 0, weekFixed: 0 } };
    }
    // tệp cũ / nhập từ máy khác: bổ sung trường còn thiếu cho từng người chơi
    TV.DB.players = TV.DB.players.filter((p) => p && typeof p === 'object' && p.id).map((p) => {
      const b = blankPlayer(p.name || 'Bé', p.avatar || '🦖');
      const o = Object.assign(b, p, { id: p.id });
      ['stars', 'skill', 'op', 'days'].forEach((k) => { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; });
      ['wrong', 'stickers', 'onthi'].forEach((k) => { if (!Array.isArray(o[k])) o[k] = []; });
      Object.values(o.skill).forEach((s) => { if (!Array.isArray(s.last)) s.last = []; });
      o.coins = +o.coins || 0; o.games = +o.games || 0;
      return o;
    });
    TV.DB.settings = Object.assign({ sound: true, music: false, voice: true, limitMin: 0, weekOffset: 0, weekFixed: 0 }, TV.DB.settings || {});
    return TV.DB;
  };
  TV.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(TV.DB)); } catch (e) { /* bộ nhớ đầy */ }
  };
  TV.player = () => TV.DB.players.find((p) => p.id === TV.DB.cur) || null;
  TV.today = function () {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  TV.dayRec = function (p) {
    const k = TV.today();
    if (!p.days[k]) p.days[k] = { q: 0, c: 0, ms: 0 };
    return p.days[k];
  };
  // Tuần học: năm học 2026-2027 bắt đầu thứ Hai 7/9/2026 (nghỉ Tết ~2 tuần)
  TV.schoolWeek = function () {
    const s = TV.DB.settings;
    if (s.weekFixed) return s.weekFixed;
    const start = new Date(2026, 8, 7);
    const now = new Date();
    let w = Math.floor((now - start) / (7 * 864e5)) + 1;
    if (now > new Date(2027, 1, 14)) w -= 2; // nghỉ Tết Đinh Mùi
    return Math.max(1, Math.min(35, w));
  };

  // Ghi kết quả một câu
  TV.record = function (skillId, ok, q) {
    const p = TV.player(); if (!p) return;
    const s = p.skill[skillId] || (p.skill[skillId] = { n: 0, c: 0, lvl: 1, last: [] });
    s.n++; if (ok) s.c++;
    s.last.push(ok ? 1 : 0); if (s.last.length > 20) s.last.shift();
    const d = TV.dayRec(p); d.q++; if (ok) { d.c++; p.coins++; }
    // làm đúng lại câu đã sai thì bỏ khỏi danh sách ôn
    if (ok && q) p.wrong = p.wrong.filter((w) => !(w.text === q.text && w.ans === q.answer));
    if (!ok && q) {
      p.wrong.unshift({ skill: skillId, text: q.text, ans: q.answer, t: Date.now() });
      if (p.wrong.length > 60) p.wrong.length = 60;
    }
  };
  TV.recordOp = function (type, ok) {
    const p = TV.player(); if (!p) return;
    const o = p.op[type] || (p.op[type] = { n: 0, c: 0 });
    o.n++; if (ok) o.c++;
  };
  TV.levelOf = function (skillId) {
    const p = TV.player();
    return (p && p.skill[skillId] && p.skill[skillId].lvl) || 1;
  };
  // Sau một lượt: điều chỉnh mức
  TV.adjustLevel = function (skillIds, acc) {
    const p = TV.player(); if (!p) return;
    for (const id of skillIds) {
      const s = p.skill[id] || (p.skill[id] = { n: 0, c: 0, lvl: 1, last: [] });
      if (acc >= 0.9 && s.lvl < 3) s.lvl++;
      else if (acc < 0.6 && s.lvl > 1) s.lvl--;
    }
  };

  /* ---------- âm thanh tổng hợp ---------- */
  let AC = null;
  const ac = () => {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  };
  function tone(freq, t0, dur, type, vol, slideTo) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, c.currentTime + t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  TV.sfx = function (name) {
    if (!TV.DB || !TV.DB.settings.sound) return;
    switch (name) {
      case 'ok': tone(660, 0, 0.12, 'triangle', 0.25); tone(990, 0.1, 0.22, 'triangle', 0.25); break;
      case 'bad': tone(300, 0, 0.25, 'sawtooth', 0.08, 180); break;
      case 'pop': tone(900, 0, 0.08, 'square', 0.08, 300); break;
      case 'tap': tone(520, 0, 0.05, 'sine', 0.12); break;
      case 'coin': tone(1200, 0, 0.07, 'square', 0.06); tone(1600, 0.07, 0.12, 'square', 0.06); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.22)); tone(1319, 0.5, 0.5, 'triangle', 0.2); break;
      case 'lose': [440, 392, 349].forEach((f, i) => tone(f, i * 0.18, 0.3, 'triangle', 0.15)); break;
      case 'hit': tone(150, 0, 0.18, 'square', 0.15, 60); break;
      case 'splash': tone(400, 0, 0.2, 'sine', 0.12, 120); break;
      case 'vroom': tone(90, 0, 0.35, 'sawtooth', 0.07, 240); break;
    }
  };
  // Nhạc nền nhẹ (tuỳ chọn)
  let musicTimer = null;
  TV.music = function (on) {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (!on) return;
    const notes = [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 523];
    let i = 0;
    musicTimer = setInterval(() => {
      if (!TV.DB.settings.music || document.hidden) return;
      tone(notes[i % notes.length], 0, 0.28, 'sine', 0.05);
      if (i % 4 === 0) tone(notes[i % notes.length] / 2, 0, 0.5, 'triangle', 0.04);
      i++;
    }, 330);
  };

  /* ---------- đọc đề (giọng tiếng Việt nếu máy có) ---------- */
  let viVoice = null;
  function findVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    viVoice = vs.find((v) => /vi[-_]VN/i.test(v.lang) && /Natural|Online/i.test(v.name)) ||
      vs.find((v) => /^vi/i.test(v.lang)) || null;
    return viVoice;
  }
  if ('speechSynthesis' in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
  TV.canSpeak = () => !!(viVoice || findVoice());
  TV.speak = function (text, rate) {
    if (!TV.DB.settings.voice || !TV.canSpeak()) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(TV.toSpeech(text));
    u.voice = viVoice; u.lang = 'vi-VN'; u.rate = rate || 0.9;
    speechSynthesis.speak(u);
  };
  // Đổi kí hiệu sang lời
  TV.toSpeech = function (t) {
    return String(t)
      .replace(/<[^>]+>/g, ' ')
      .replace(/×/g, ' nhân ').replace(/(\d)\s*:\s*(?=\d)/g, '$1 chia ').replace(/\+/g, ' cộng ')
      .replace(/−|-(?=\s*\d)/g, ' trừ ').replace(/=/g, ' bằng ')
      .replace(/=\s*\?/g, ' bằng mấy? ').replace(/(^|\s)\?(?=\s|$)/g, ' mấy ').replace(/□/g, ' mấy ')
      .replace(/\bkg\b/g, ' ki-lô-gam').replace(/\bdm\b/g, ' đề-xi-mét').replace(/\bcm\b/g, ' xăng-ti-mét')
      .replace(/\bkm\b/g, ' ki-lô-mét').replace(/(\d)\s*l(?![\p{L}\p{M}])/gu, '$1 lít').replace(/(\d)\s*m(?![\p{L}\p{M}])/gu, '$1 mét')
      .replace(/(^|\s)l(?=\s|$|[.,?])/g, '$1lít').replace(/(^|\s)m(?=\s|$|[.,?])/g, '$1mét')
      .replace(/>/g, ' lớn hơn ').replace(/</g, ' bé hơn ');
  };

  /* ---------- DOM ---------- */
  TV.$ = (sel, root) => (root || document).querySelector(sel);
  TV.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  TV.h = function (html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  TV.confetti = function (x, y, n) {
    const colors = ['#FF5E7E', '#FFC93C', '#3DB9F5', '#5DCB61', '#B37CFF'];
    for (let i = 0; i < (n || 18); i++) {
      const p = document.createElement('i');
      p.className = 'confetti';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = colors[i % colors.length];
      const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', Math.sin(ang) * dist - 40 + 'px');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  };
})();
