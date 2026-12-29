(function() {
  "use strict";
  const TV = window.TV = window.TV || {};
  TV.EM = !!window.TV_EM;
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
  TV.numDistractors = function(ans, min, max, n, extra) {
    const out = [];
    const add = (v) => {
      if (v === ans || !Number.isInteger(v) || v < min || v > max || out.includes(v)) return;
      out.push(v);
    };
    (extra || []).forEach(add);
    const near = TV.shuffle([1, -1, 2, -2, 10, -10, 3, -3, 5, -5, 20, -20, 100, -100]);
    for (const d of near) {
      if (out.length >= n) break;
      add(ans + d);
    }
    if (out.length < n && ans >= 10) {
      const s = String(ans).split("").reverse().join("");
      add(parseInt(s, 10));
    }
    let guard = 0;
    while (out.length < n && guard++ < 200) add(TV.R(min, max));
    return out.slice(0, n);
  };
  TV.mkChoices = function(answer, distractors, n) {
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
  TV.countCarry = function(a, b) {
    let c = 0, k = 0;
    while (a > 0 || b > 0) {
      const s = a % 10 + b % 10 + k;
      k = s >= 10 ? 1 : 0;
      c += k;
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
    }
    return c;
  };
  TV.countBorrow = function(a, b) {
    let c = 0, k = 0;
    while (a > 0 || b > 0) {
      const d = a % 10 - b % 10 - k;
      k = d < 0 ? 1 : 0;
      c += k;
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
    }
    return c;
  };
  const DV = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
  TV.docSo = function(n) {
    if (n === 1e3) return "một nghìn";
    if (n < 10) return DV[n];
    const tram = Math.floor(n / 100), chuc = Math.floor(n % 100 / 10), dv = n % 10;
    const docHai = (c, d) => {
      let s2 = c === 1 ? "mười" : DV[c] + " mươi";
      if (d === 0) return s2;
      if (d === 1) return s2 + (c === 1 ? " một" : " mốt");
      if (d === 5) return s2 + " lăm";
      if (d === 4 && c > 1) return s2 + " tư";
      return s2 + " " + DV[d];
    };
    if (tram === 0) return docHai(chuc, dv);
    let s = DV[tram] + " trăm";
    if (chuc === 0 && dv === 0) return s;
    if (chuc === 0) return s + " linh " + DV[dv];
    return s + " " + docHai(chuc, dv);
  };
  TV.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  TV.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const KEY = TV.EM ? "be-toan-vui" : "xstv_lop2_v1";
  const blankPlayer = (name, avatar) => ({
    id: "p" + Date.now().toString(36) + TV.R(10, 99),
    name,
    avatar,
    stars: {},
    // baiId -> sao tốt nhất
    skill: {},
    // skillId -> {n, c, lvl, last:[0/1...]}
    op: {},
    // dạng lời văn -> {n, c} (chọn đúng phép tính)
    wrong: [],
    // câu sai gần đây
    days: {},
    // 'YYYY-MM-DD' -> {q, c, ms}
    stickers: [],
    coins: 0,
    games: 0
  });
  TV.blankPlayer = blankPlayer;
  TV.DB = null;
  TV.load = function() {
    try {
      TV.DB = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      TV.DB = null;
    }
    if (!TV.DB || !Array.isArray(TV.DB.players)) {
      TV.DB = { players: [], cur: null, settings: { sound: true, music: false, voice: true, limitMin: 0, weekOffset: 0, weekFixed: 0 } };
    }
    TV.DB.players = TV.DB.players.filter((p) => p && typeof p === "object" && p.id).map((p) => {
      const b = blankPlayer(p.name || "Bé", p.avatar || "🦖");
      const o = Object.assign(b, p, { id: p.id });
      ["stars", "skill", "op", "days"].forEach((k) => {
        if (!o[k] || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
      });
      ["wrong", "stickers", "onthi"].forEach((k) => {
        if (!Array.isArray(o[k])) o[k] = [];
      });
      Object.values(o.skill).forEach((s) => {
        if (!Array.isArray(s.last)) s.last = [];
      });
      o.coins = +o.coins || 0;
      o.games = +o.games || 0;
      return o;
    });
    TV.DB.settings = Object.assign({ sound: true, music: false, voice: true, limitMin: 0, weekOffset: 0, weekFixed: 0 }, TV.DB.settings || {});
    return TV.DB;
  };
  TV.save = function() {
    try {
      localStorage.setItem(KEY, JSON.stringify(TV.DB));
    } catch (e) {
    }
  };
  TV.player = () => TV.DB.players.find((p) => p.id === TV.DB.cur) || null;
  TV.today = function() {
    const d = /* @__PURE__ */ new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  TV.dayRec = function(p) {
    const k = TV.today();
    if (!p.days[k]) p.days[k] = { q: 0, c: 0, ms: 0 };
    return p.days[k];
  };
  TV.schoolWeek = function() {
    const s = TV.DB.settings;
    if (s.weekFixed) return s.weekFixed;
    const start = new Date(2026, 8, 7);
    const now = /* @__PURE__ */ new Date();
    let w = Math.floor((now - start) / (7 * 864e5)) + 1;
    if (now > new Date(2027, 1, 14)) w -= 2;
    return Math.max(1, Math.min(35, w));
  };
  TV.record = function(skillId, ok, q) {
    const p = TV.player();
    if (!p) return;
    const s = p.skill[skillId] || (p.skill[skillId] = { n: 0, c: 0, lvl: 1, last: [] });
    s.n++;
    if (ok) s.c++;
    s.last.push(ok ? 1 : 0);
    if (s.last.length > 20) s.last.shift();
    const d = TV.dayRec(p);
    d.q++;
    if (ok) {
      d.c++;
      p.coins++;
    }
    if (ok && q) p.wrong = p.wrong.filter((w) => !(w.text === q.text && w.ans === q.answer));
    if (!ok && q) {
      p.wrong.unshift({ skill: skillId, text: q.text, ans: q.answer, t: Date.now() });
      if (p.wrong.length > 60) p.wrong.length = 60;
    }
  };
  TV.recordOp = function(type, ok) {
    const p = TV.player();
    if (!p) return;
    const o = p.op[type] || (p.op[type] = { n: 0, c: 0 });
    o.n++;
    if (ok) o.c++;
  };
  TV.levelOf = function(skillId) {
    const p = TV.player();
    return p && p.skill[skillId] && p.skill[skillId].lvl || 1;
  };
  TV.adjustLevel = function(skillIds, acc) {
    const p = TV.player();
    if (!p) return;
    for (const id of skillIds) {
      const s = p.skill[id] || (p.skill[id] = { n: 0, c: 0, lvl: 1, last: [] });
      if (acc >= 0.9 && s.lvl < 3) s.lvl++;
      else if (acc < 0.6 && s.lvl > 1) s.lvl--;
    }
  };
  let AC = null;
  const ac = () => {
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        AC = null;
      }
    }
    if (AC && AC.state === "suspended") AC.resume();
    return AC;
  };
  function tone(freq, t0, dur, type, vol, slideTo) {
    const c = ac();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, c.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(1e-4, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, c.currentTime + t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(1e-4, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + t0);
    o.stop(c.currentTime + t0 + dur + 0.05);
  }
  TV.sfx = function(name) {
    if (!TV.DB || !TV.DB.settings.sound) return;
    switch (name) {
      case "ok":
        tone(660, 0, 0.12, "triangle", 0.25);
        tone(990, 0.1, 0.22, "triangle", 0.25);
        break;
      case "bad":
        tone(300, 0, 0.25, "sawtooth", 0.08, 180);
        break;
      case "pop":
        tone(900, 0, 0.08, "square", 0.08, 300);
        break;
      case "tap":
        tone(520, 0, 0.05, "sine", 0.12);
        break;
      case "coin":
        tone(1200, 0, 0.07, "square", 0.06);
        tone(1600, 0.07, 0.12, "square", 0.06);
        break;
      case "win":
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.22));
        tone(1319, 0.5, 0.5, "triangle", 0.2);
        break;
      case "lose":
        [440, 392, 349].forEach((f, i) => tone(f, i * 0.18, 0.3, "triangle", 0.15));
        break;
      case "hit":
        tone(150, 0, 0.18, "square", 0.15, 60);
        break;
      case "splash":
        tone(400, 0, 0.2, "sine", 0.12, 120);
        break;
      case "vroom":
        tone(90, 0, 0.35, "sawtooth", 0.07, 240);
        break;
    }
  };
  let musicTimer = null;
  TV.music = function(on) {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (!on) return;
    const notes = [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 523];
    let i = 0;
    musicTimer = setInterval(() => {
      if (!TV.DB.settings.music || document.hidden) return;
      tone(notes[i % notes.length], 0, 0.28, "sine", 0.05);
      if (i % 4 === 0) tone(notes[i % notes.length] / 2, 0, 0.5, "triangle", 0.04);
      i++;
    }, 330);
  };
  let viVoice = null;
  function findVoice() {
    if (!("speechSynthesis" in window)) return null;
    const vs = speechSynthesis.getVoices();
    viVoice = vs.find((v) => /vi[-_]VN/i.test(v.lang) && /Natural|Online/i.test(v.name)) || vs.find((v) => /^vi/i.test(v.lang)) || null;
    return viVoice;
  }
  if ("speechSynthesis" in window) {
    findVoice();
    speechSynthesis.onvoiceschanged = findVoice;
  }
  TV.canSpeak = () => !!(viVoice || findVoice());
  TV.speak = function(text, rate) {
    if (!TV.DB.settings.voice || !TV.canSpeak()) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(TV.toSpeech(text));
    u.voice = viVoice;
    u.lang = "vi-VN";
    u.rate = rate || 0.9;
    speechSynthesis.speak(u);
  };
  TV.toSpeech = function(t) {
    return String(t).replace(/<[^>]+>/g, " ").replace(/×/g, " nhân ").replace(/(\d)\s*:\s*(?=\d)/g, "$1 chia ").replace(/\+/g, " cộng ").replace(/−|-(?=\s*\d)/g, " trừ ").replace(/=/g, " bằng ").replace(/=\s*\?/g, " bằng mấy? ").replace(/(^|\s)\?(?=\s|$)/g, " mấy ").replace(/□/g, " mấy ").replace(/\bkg\b/g, " ki-lô-gam").replace(/\bdm\b/g, " đề-xi-mét").replace(/\bcm\b/g, " xăng-ti-mét").replace(/\bkm\b/g, " ki-lô-mét").replace(/(\d)\s*l(?![\p{L}\p{M}])/gu, "$1 lít").replace(/(\d)\s*m(?![\p{L}\p{M}])/gu, "$1 mét").replace(/(^|\s)l(?=\s|$|[.,?])/g, "$1lít").replace(/(^|\s)m(?=\s|$|[.,?])/g, "$1mét").replace(/>/g, " lớn hơn ").replace(/</g, " bé hơn ");
  };
  TV.$ = (sel, root) => (root || document).querySelector(sel);
  TV.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  TV.h = function(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  TV.confetti = function(x, y, n) {
    const colors = ["#FF5E7E", "#FFC93C", "#3DB9F5", "#5DCB61", "#B37CFF"];
    for (let i = 0; i < (n || 18); i++) {
      const p = document.createElement("i");
      p.className = "confetti";
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.background = colors[i % colors.length];
      const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist - 40 + "px");
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  };
})();
(function() {
  "use strict";
  const TV = window.TV;
  if (!TV.EM) return;
  const kid = () => {
    try {
      const r = JSON.parse(localStorage.getItem("be-kids"));
      return r.list.find((k) => k.id === r.cur) || r.list[0];
    } catch (e) {
      return null;
    }
  };
  TV.useKid = function() {
    const k = kid() || { id: "k1" }, id = "kid-" + k.id;
    const name = k.name || "Bé", av = k.av && !/^data:/.test(k.av) ? TV.esc(k.av) : "🦖";
    let p = TV.DB.players.find((x) => x.id === id);
    if (!p) {
      p = TV.blankPlayer(name, av);
      p.id = id;
      TV.DB.players.push(p);
    }
    p.name = name;
    p.avatar = av;
    TV.DB.cur = id;
    TV.save();
  };
  TV.importInto = function(d) {
    const me = TV.player(), low = (s) => String(s || "").trim().toLowerCase();
    const src = d.players.find((p) => p && low(p.name) === low(me.name)) || d.players.find((p) => p && p.id === d.cur) || d.players[0];
    if (src) TV.DB.players = TV.DB.players.map((p) => p.id === me.id ? Object.assign({}, src, { id: me.id }) : p);
    TV.save();
    TV.load();
    TV.useKid();
  };
  const tell = (m) => {
    if (window.parent !== window) window.parent.postMessage(Object.assign({ toanVui: 1 }, m), location.origin === "null" ? "*" : location.origin);
  };
  TV.onRound = (res, st) => tell({ t: "round", ok: res.ok, st: res.exam ? res.score10 >= 9 ? 3 : res.score10 >= 7 ? 2 : res.score10 >= 5 ? 1 : 0 : st });
  TV.onPaper = (id, ex, ten) => tell({ t: "paper", id, tv: /^(lt:)?tv/.test(id), ten: Math.round(ten), small: !!ex.practice });
})();
(function() {
  "use strict";
  const TV = window.TV;
  const INK = "#23305C";
  const svg = (w, h, body, cls) => '<svg class="vis '.concat(cls || "", '" viewBox="0 0 ').concat(w, " ").concat(h, '" xmlns="http://www.w3.org/2000/svg" role="img">').concat(body, "</svg>");
  const H = TV.H = {};
  H.clock = function(h, m, size) {
    const r = 90, cx = 100, cy = 100;
    let b = '<circle cx="100" cy="100" r="96" fill="#FFC93C" stroke="'.concat(INK, '" stroke-width="5"/>\n      <circle cx="100" cy="100" r="84" fill="#FFFDF6"/>');
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 - 90) * Math.PI / 180, big = i % 5 === 0;
      const r1 = big ? 72 : 77, r2 = 82;
      b += '<line x1="'.concat(cx + r1 * Math.cos(a), '" y1="').concat(cy + r1 * Math.sin(a), '" x2="').concat(cx + r2 * Math.cos(a), '" y2="').concat(cy + r2 * Math.sin(a), '" stroke="').concat(INK, '" stroke-width="').concat(big ? 3 : 1.2, '"/>');
    }
    for (let n = 1; n <= 12; n++) {
      const a = (n * 30 - 90) * Math.PI / 180;
      b += '<text x="'.concat(cx + 58 * Math.cos(a), '" y="').concat(cy + 58 * Math.sin(a) + 7, '" font-size="20" font-weight="800" text-anchor="middle" fill="').concat(INK, '">').concat(n, "</text>");
    }
    const ha = (h % 12 + m / 60) * 30, ma = m * 6;
    b += '<g class="hand-h" transform="rotate('.concat(ha, ' 100 100)"><line x1="100" y1="108" x2="100" y2="56" stroke="#FF5E7E" stroke-width="9" stroke-linecap="round"/></g>\n      <g class="hand-m" transform="rotate(').concat(ma, ' 100 100)"><line x1="100" y1="112" x2="100" y2="28" stroke="').concat(INK, '" stroke-width="5" stroke-linecap="round"/></g>\n      <circle cx="100" cy="100" r="7" fill="').concat(INK, '"/>');
    void r;
    return svg(200, 200, b, "clock " + (size || ""));
  };
  H.blocks = function(tram, chuc, dv) {
    let x = 6, b = "";
    const S = 46, cell = S / 10;
    for (let i = 0; i < tram; i++) {
      b += '<rect x="'.concat(x, '" y="8" width="').concat(S, '" height="').concat(S, '" fill="#FF8FA3" stroke="').concat(INK, '" stroke-width="2"/>');
      for (let k = 1; k < 10; k++) {
        b += '<line x1="'.concat(x + k * cell, '" y1="8" x2="').concat(x + k * cell, '" y2="').concat(8 + S, '" stroke="').concat(INK, '" stroke-width=".5"/><line x1="').concat(x, '" y1="').concat(8 + k * cell, '" x2="').concat(x + S, '" y2="').concat(8 + k * cell, '" stroke="').concat(INK, '" stroke-width=".5"/>');
      }
      x += S + 6;
    }
    if (tram) x += 6;
    for (let i = 0; i < chuc; i++) {
      b += '<rect x="'.concat(x, '" y="8" width="').concat(cell + 1, '" height="').concat(S, '" fill="#5DCB61" stroke="').concat(INK, '" stroke-width="1.5"/>');
      for (let k = 1; k < 10; k++) b += '<line x1="'.concat(x, '" y1="').concat(8 + k * cell, '" x2="').concat(x + cell + 1, '" y2="').concat(8 + k * cell, '" stroke="').concat(INK, '" stroke-width=".5"/>');
      x += cell + 5;
    }
    if (chuc) x += 6;
    for (let i = 0; i < dv; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      b += '<rect x="'.concat(x + col * 9, '" y="').concat(10 + row * 9, '" width="7" height="7" fill="#3DB9F5" stroke="').concat(INK, '" stroke-width="1"/>');
    }
    if (dv) x += Math.ceil(dv / 5) * 9 + 4;
    return svg(Math.max(x + 4, 60), 62, b, "blocks");
  };
  const NOTE = { 100: "#9CC77E", 200: "#D9A066", 500: "#E58FA9", 1e3: "#A98BD8" };
  H.note = function(v, w) {
    w = w || 120;
    const hgt = w * 0.5;
    return svg(w, hgt, '<rect x="2" y="2" width="'.concat(w - 4, '" height="').concat(hgt - 4, '" rx="8" fill="').concat(NOTE[v] || "#ccc", '" stroke="').concat(INK, '" stroke-width="3"/>\n      <circle cx="').concat(w * 0.22, '" cy="').concat(hgt / 2, '" r="').concat(hgt * 0.26, '" fill="#FFFDF6" opacity=".7"/>\n      <text x="').concat(w * 0.62, '" y="').concat(hgt * 0.55, '" font-size="').concat(hgt * 0.34, '" font-weight="900" text-anchor="middle" fill="').concat(INK, '">').concat(v, '</text>\n      <text x="').concat(w * 0.62, '" y="').concat(hgt * 0.82, '" font-size="').concat(hgt * 0.17, '" font-weight="700" text-anchor="middle" fill="').concat(INK, '">đồng</text>'), "note");
  };
  H.money = function(list) {
    let b = "", x = 0;
    const w = 110, hgt = 55;
    list.forEach((v) => {
      b += '<g transform="translate('.concat(x, ',4)"><rect x="2" y="2" width="').concat(w - 4, '" height="').concat(hgt - 4, '" rx="8" fill="').concat(NOTE[v], '" stroke="').concat(INK, '" stroke-width="3"/>\n        <circle cx="').concat(w * 0.22, '" cy="').concat(hgt / 2, '" r="').concat(hgt * 0.26, '" fill="#FFFDF6" opacity=".7"/>\n        <text x="').concat(w * 0.62, '" y="').concat(hgt * 0.55, '" font-size="19" font-weight="900" text-anchor="middle" fill="').concat(INK, '">').concat(v, '</text>\n        <text x="').concat(w * 0.62, '" y="').concat(hgt * 0.84, '" font-size="10" font-weight="700" text-anchor="middle" fill="').concat(INK, '">đồng</text></g>');
      x += w + 8;
    });
    return svg(Math.max(x, 60), hgt + 8, b, "money");
  };
  H.scale = function(emoji, weights) {
    let b = '<rect x="140" y="40" width="10" height="110" fill="'.concat(INK, '"/><rect x="100" y="150" width="90" height="12" rx="4" fill="').concat(INK, '"/>\n      <rect x="40" y="36" width="210" height="8" rx="4" fill="').concat(INK, '"/>\n      <line x1="60" y1="44" x2="60" y2="88" stroke="').concat(INK, '" stroke-width="2"/><line x1="230" y1="44" x2="230" y2="88" stroke="').concat(INK, '" stroke-width="2"/>\n      <path d="M20 88 h80 a40 14 0 0 1 -80 0z" fill="#FFC93C" stroke="').concat(INK, '" stroke-width="3"/>\n      <path d="M190 88 h80 a40 14 0 0 1 -80 0z" fill="#FFC93C" stroke="').concat(INK, '" stroke-width="3"/>\n      <text x="60" y="84" font-size="40" text-anchor="middle">').concat(emoji, "</text>");
    let x = 230 - (weights.length - 1) * 17;
    weights.forEach((w) => {
      const s = 14 + w * 2;
      b += '<path d="M'.concat(x - s / 2, " 86 l4 ").concat(-s, " h").concat(s - 8, " l4 ").concat(s, 'z" fill="#8A93B8" stroke="').concat(INK, '" stroke-width="2"/>\n        <text x="').concat(x, '" y="').concat(86 - s / 3, '" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">').concat(w, "kg</text>");
      x += 34;
    });
    return svg(290, 168, b, "scale");
  };
  H.cups = function(k, filled) {
    let b = "";
    for (let i = 0; i < k; i++) {
      const x = 8 + i * 46;
      b += '<path d="M'.concat(x, ' 20 h34 l-4 52 h-26z" fill="#FFFDF6" stroke="').concat(INK, '" stroke-width="3"/>\n        ').concat(filled === void 0 || i < filled ? '<path d="M'.concat(x + 2, ' 32 h30 l-3 38 h-24z" fill="#5BC8F5"/>') : "", '\n        <path d="M').concat(x + 34, ' 30 q12 4 0 22" fill="none" stroke="').concat(INK, '" stroke-width="3"/>\n        <text x="').concat(x + 17, '" y="14" font-size="12" font-weight="800" text-anchor="middle" fill="').concat(INK, '">1 l</text>');
    }
    return svg(8 + k * 46 + 8, 80, b, "cups");
  };
  H.numberLine = function(start, step, count, hide, showAll) {
    const W = 60 * count + 30;
    let b = '<line x1="10" y1="40" x2="'.concat(W - 6, '" y2="40" stroke="').concat(INK, '" stroke-width="3"/><path d="M').concat(W - 6, ' 33 l10 7 -10 7z" fill="').concat(INK, '"/>');
    for (let i = 0; i < count; i++) {
      const x = 30 + i * 60, v = start + i * step;
      b += '<line x1="'.concat(x, '" y1="30" x2="').concat(x, '" y2="50" stroke="').concat(INK, '" stroke-width="3"/>');
      if (hide.includes(i)) b += '<rect x="'.concat(x - 22, '" y="56" width="44" height="28" rx="6" fill="#FFC93C" stroke="').concat(INK, '" stroke-width="2"/><text x="').concat(x, '" y="77" font-size="20" font-weight="900" text-anchor="middle" fill="').concat(INK, '">?</text>');
      else if (showAll || i === 0 || i === count - 1 || i % 2 === 0) b += '<text x="'.concat(x, '" y="78" font-size="19" font-weight="800" text-anchor="middle" fill="').concat(INK, '">').concat(v, "</text>");
    }
    return svg(W + 6, 92, b, "nline");
  };
  const THU = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"];
  TV.THU = THU;
  TV.daysIn = (y, m) => new Date(y, m, 0).getDate();
  TV.thuOf = (y, m, d) => (new Date(y, m - 1, d).getDay() + 6) % 7;
  H.calendar = function(y, m, mark) {
    const short = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    let b = '<rect x="2" y="2" width="296" height="'.concat(46 + 6 * 34, '" rx="10" fill="#FFFDF6" stroke="').concat(INK, '" stroke-width="3"/>\n      <rect x="2" y="2" width="296" height="30" rx="10" fill="#FF5E7E"/><text x="150" y="23" font-size="17" font-weight="900" text-anchor="middle" fill="#fff">Tháng ').concat(m, " năm ").concat(y, "</text>");
    short.forEach((s, i) => {
      b += '<text x="'.concat(24 + i * 42, '" y="50" font-size="13" font-weight="800" text-anchor="middle" fill="').concat(i === 6 ? "#E0344F" : INK, '">').concat(s, "</text>");
    });
    const first = TV.thuOf(y, m, 1), n = TV.daysIn(y, m);
    for (let d = 1; d <= n; d++) {
      const idx = first + d - 1, col = idx % 7, row = Math.floor(idx / 7);
      const x = 24 + col * 42, yy = 78 + row * 32;
      if (mark && mark.includes(d)) b += '<circle cx="'.concat(x, '" cy="').concat(yy - 6, '" r="14" fill="#FFC93C"/>');
      b += '<text x="'.concat(x, '" y="').concat(yy, '" font-size="16" font-weight="700" text-anchor="middle" fill="').concat(col === 6 ? "#E0344F" : INK, '">').concat(d, "</text>");
    }
    const rows = Math.ceil((first + n) / 7);
    return svg(300, 60 + rows * 32 + 6, b, "cal");
  };
  H.graph = function(rows, note) {
    const maxN = Math.max(...rows.map((r) => r.n));
    const W = 110 + maxN * 30 + 10;
    let b = "";
    rows.forEach((r, i) => {
      const y = 8 + i * 40;
      b += '<rect x="2" y="'.concat(y, '" width="').concat(W - 4, '" height="36" rx="6" fill="').concat(i % 2 ? "#EAF7FF" : "#FFF6DA", '"/>\n        <text x="10" y="').concat(y + 24, '" font-size="15" font-weight="800" fill="').concat(INK, '">').concat(r.label, "</text>");
      for (let k = 0; k < r.n; k++) b += '<text x="'.concat(110 + k * 30, '" y="').concat(y + 27, '" font-size="24">').concat(r.icon, "</text>");
    });
    const hgt = 12 + rows.length * 40;
    return svg(W, hgt + (note ? 22 : 0), b + (note ? '<text x="6" y="'.concat(hgt + 14, '" font-size="13" font-style="italic" fill="').concat(INK, '">').concat(note, "</text>") : ""), "graph");
  };
  H.lineType = function(t) {
    let b = "";
    const dot = (x, y, l) => '<circle cx="'.concat(x, '" cy="').concat(y, '" r="5" fill="').concat(INK, '"/><text x="').concat(x, '" y="').concat(y - 12, '" font-size="16" font-weight="800" text-anchor="middle" fill="').concat(INK, '">').concat(l, "</text>");
    if (t === "doan") b = '<line x1="40" y1="60" x2="200" y2="60" stroke="'.concat(INK, '" stroke-width="4"/>') + dot(40, 60, "A") + dot(200, 60, "B");
    if (t === "duong") b = '<line x1="0" y1="66" x2="240" y2="54" stroke="'.concat(INK, '" stroke-width="4"/>') + dot(70, 64.5, "A") + dot(170, 59.5, "B");
    if (t === "cong") b = '<path d="M20 80 C 70 0, 120 120, 220 40" fill="none" stroke="'.concat(INK, '" stroke-width="4"/>');
    if (t === "gapkhuc") b = '<polyline points="20,90 80,30 140,80 210,25" fill="none" stroke="'.concat(INK, '" stroke-width="4"/>') + dot(20, 90, "A") + dot(80, 30, "B") + dot(140, 80, "C") + dot(210, 25, "D");
    return svg(240, 110, b, "shape");
  };
  H.polygon = function(n, color) {
    color = color || "#3DB9F5";
    if (n === 0) return svg(100, 100, '<circle cx="50" cy="50" r="40" fill="'.concat(color, '" stroke="').concat(INK, '" stroke-width="4"/>'), "poly");
    const pts = [];
    const rot = Math.random() * 0.6 - 0.3;
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * Math.PI * 2 - Math.PI / 2;
      const r = 40 * (0.8 + Math.random() * 0.2);
      pts.push((50 + r * Math.cos(a)).toFixed(1) + "," + (52 + r * Math.sin(a)).toFixed(1));
    }
    return svg(100, 100, '<polygon points="'.concat(pts.join(" "), '" fill="').concat(color, '" stroke="').concat(INK, '" stroke-width="4" stroke-linejoin="round"/>'), "poly");
  };
  H.collinear = function(labels, lineIdx) {
    const a = Math.random() * 0.8 - 0.4;
    const ux = Math.cos(a), uy = Math.sin(a);
    const pos = [];
    const ts = [-80, TV.R(-15, 15), 80];
    let k = 0;
    const off = { x: 120 - uy * 55 * (Math.random() < 0.5 ? 1 : -1), y: 70 + ux * 55 };
    for (let i = 0; i < 4; i++) {
      if (lineIdx.includes(i)) {
        pos.push({ x: 120 + ux * ts[k], y: 70 + uy * ts[k] });
        k++;
      } else pos.push(off);
    }
    let b = "";
    pos.forEach((p, i) => {
      b += '<circle cx="'.concat(p.x.toFixed(1), '" cy="').concat(p.y.toFixed(1), '" r="6" fill="').concat(INK, '"/><text x="').concat((p.x + 12).toFixed(1), '" y="').concat((p.y - 8).toFixed(1), '" font-size="18" font-weight="800" fill="').concat(INK, '">').concat(labels[i], "</text>");
    });
    return svg(240, 140, b, "shape");
  };
  H.polyLen = function(lens, unit) {
    const n = lens.length;
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push({ x: 20 + i * (220 / n), y: i % 2 === 0 ? 95 : 30 });
    const letters = "ABCDE";
    let b = '<polyline points="'.concat(pts.map((p) => p.x + "," + p.y).join(" "), '" fill="none" stroke="').concat(INK, '" stroke-width="4" stroke-linejoin="round"/>');
    pts.forEach((p, i) => {
      b += '<circle cx="'.concat(p.x, '" cy="').concat(p.y, '" r="5" fill="').concat(INK, '"/><text x="').concat(p.x, '" y="').concat(p.y + (i % 2 === 0 ? 22 : -10), '" font-size="16" font-weight="800" text-anchor="middle" fill="').concat(INK, '">').concat(letters[i], "</text>");
    });
    for (let i = 0; i < n; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      b += '<rect x="'.concat(mx - 4, '" y="').concat(my - 13, '" width="').concat(String(lens[i]).length * 9 + unit.length * 8 + 14, '" height="22" rx="5" fill="#FFC93C"/><text x="').concat(mx + 3, '" y="').concat(my + 4, '" font-size="14" font-weight="800" fill="').concat(INK, '">').concat(lens[i], " ").concat(unit, "</text>");
    }
    return svg(270, 125, b, "shape");
  };
  H.solid = function(t, color) {
    color = color || TV.pick(["#FF8FA3", "#5DCB61", "#3DB9F5", "#FFC93C", "#B37CFF"]);
    let b = "";
    if (t === "cau") b = '<circle cx="60" cy="60" r="44" fill="'.concat(color, '" stroke="').concat(INK, '" stroke-width="4"/><ellipse cx="45" cy="42" rx="12" ry="8" fill="#fff" opacity=".6"/><path d="M18 64 q42 20 84 0" fill="none" stroke="').concat(INK, '" stroke-width="2" opacity=".5"/>');
    if (t === "tru") b = '<path d="M24 28 v64 a36 12 0 0 0 72 0 v-64" fill="'.concat(color, '" stroke="').concat(INK, '" stroke-width="4"/><ellipse cx="60" cy="28" rx="36" ry="12" fill="#fff" stroke="').concat(INK, '" stroke-width="4" opacity=".95"/>');
    if (t === "lapphuong") b = '<path d="M20 40 l30 -18 h50 l-30 18z" fill="#fff" stroke="'.concat(INK, '" stroke-width="4"/><path d="M20 40 h50 v50 h-50z" fill="').concat(color, '" stroke="').concat(INK, '" stroke-width="4"/><path d="M70 40 l30 -18 v50 l-30 18z" fill="').concat(color, '" opacity=".7" stroke="').concat(INK, '" stroke-width="4"/>');
    if (t === "hop") b = '<path d="M8 50 l24 -16 h80 l-24 16z" fill="#fff" stroke="'.concat(INK, '" stroke-width="4"/><path d="M8 50 h80 v38 h-80z" fill="').concat(color, '" stroke="').concat(INK, '" stroke-width="4"/><path d="M88 50 l24 -16 v38 l-24 16z" fill="').concat(color, '" opacity=".7" stroke="').concat(INK, '" stroke-width="4"/>');
    return svg(120, 112, b, "solid");
  };
  const BALL = { "đỏ": "#FF4D5E", "xanh": "#3DB9F5", "vàng": "#FFC93C", "tím": "#B37CFF" };
  TV.BALL = BALL;
  H.bag = function(counts) {
    const balls = [];
    Object.keys(counts).forEach((c) => {
      for (let i = 0; i < counts[c]; i++) balls.push(BALL[c]);
    });
    let b = '<path d="M40 40 q-30 100 20 110 h120 q50 -10 20 -110z" fill="#E9D5B5" stroke="'.concat(INK, '" stroke-width="4"/><path d="M40 40 q80 -30 160 0" fill="none" stroke="').concat(INK, '" stroke-width="4"/>');
    TV.shuffle(balls).forEach((col, i) => {
      const x = 62 + i % 5 * 29, y = 132 - Math.floor(i / 5) * 28;
      b += '<circle cx="'.concat(x, '" cy="').concat(y, '" r="13" fill="').concat(col, '" stroke="').concat(INK, '" stroke-width="2.5"/><circle cx="').concat(x - 4, '" cy="').concat(y - 4, '" r="3.5" fill="#fff" opacity=".7"/>');
    });
    return svg(240, 160, b, "bag");
  };
  H.groups = function(k, n, emoji) {
    const gw = Math.min(5, n) * 26 + 16;
    let b = "";
    for (let g = 0; g < k; g++) {
      const x = 4 + g * (gw + 10);
      const rows = Math.ceil(n / 5);
      b += '<rect x="'.concat(x, '" y="4" width="').concat(gw, '" height="').concat(rows * 28 + 12, '" rx="12" fill="#FFF6DA" stroke="').concat(INK, '" stroke-width="2.5"/>');
      for (let i = 0; i < n; i++) b += '<text x="'.concat(x + 8 + i % 5 * 26, '" y="').concat(30 + Math.floor(i / 5) * 28, '" font-size="22">').concat(emoji, "</text>");
    }
    return svg(4 + k * (gw + 10), Math.ceil(n / 5) * 28 + 22, b, "groups");
  };
  H.bar = function(o) {
    const u = o.unit ? " " + o.unit : "";
    const lab = (v, ask) => ask ? "?" : v + u;
    let b = "";
    if (o.type === "pw") {
      const tot = o.a + o.b, W2 = 300;
      const wa = Math.min(W2 - 60, Math.max(60, Math.round(o.a / tot * W2))), wb2 = W2 - wa;
      b += '<rect x="20" y="40" width="'.concat(wa, '" height="30" rx="6" fill="#7FD3F7" stroke="').concat(INK, '" stroke-width="2.5"/>\n        <rect x="').concat(20 + wa, '" y="40" width="').concat(wb2, '" height="30" rx="6" fill="#FFD66B" stroke="').concat(INK, '" stroke-width="2.5"/>\n        <text x="').concat(20 + wa / 2, '" y="61" font-size="15" font-weight="900" text-anchor="middle" fill="').concat(INK, '">').concat(lab(o.a, o.ask === "a"), '</text>\n        <text x="').concat(20 + wa + wb2 / 2, '" y="61" font-size="15" font-weight="900" text-anchor="middle" fill="').concat(INK, '">').concat(lab(o.b, o.ask === "b"), '</text>\n        <text x="').concat(20 + wa / 2, '" y="90" font-size="12" text-anchor="middle" fill="').concat(INK, '">').concat(o.la, '</text>\n        <text x="').concat(20 + wa + wb2 / 2, '" y="90" font-size="12" text-anchor="middle" fill="').concat(INK, '">').concat(o.lb, '</text>\n        <path d="M20 32 q0 -12 12 -12 h').concat((wa + wb2) / 2 - 18, " l6 -8 l6 8 h").concat((wa + wb2) / 2 - 18, ' q12 0 12 12" fill="none" stroke="').concat(o.ask === "whole" ? "#E0344F" : INK, '" stroke-width="2.5"/>\n        <text x="').concat(20 + (wa + wb2) / 2, '" y="8" font-size="14" font-weight="900" text-anchor="middle" fill="').concat(o.ask === "whole" ? "#E0344F" : INK, '">').concat(o.ask === "whole" ? "Tất cả: ?" : "Tất cả: " + tot + u, "</text>");
      return svg(340, 98, '<g transform="translate(0,6)">'.concat(b, "</g>"), "bar");
    }
    const X = 12, W = 340, wb = W, ws = Math.min(W - 56, Math.max(56, Math.round(o.small / o.big * W)));
    b += '<text x="'.concat(X, '" y="14" font-size="13" font-weight="800" fill="').concat(INK, '">').concat(o.lbig, '</text>\n      <rect x="').concat(X, '" y="20" width="').concat(wb, '" height="26" rx="6" fill="#7FD3F7" stroke="').concat(INK, '" stroke-width="2.5"/>\n      <text x="').concat(X + wb / 2, '" y="39" font-size="15" font-weight="900" text-anchor="middle" fill="').concat(INK, '">').concat(lab(o.big, o.ask === "big"), '</text>\n      <text x="').concat(X, '" y="66" font-size="13" font-weight="800" fill="').concat(INK, '">').concat(o.lsmall, '</text>\n      <rect x="').concat(X, '" y="72" width="').concat(ws, '" height="26" rx="6" fill="#FFD66B" stroke="').concat(INK, '" stroke-width="2.5"/>\n      <text x="').concat(X + ws / 2, '" y="91" font-size="15" font-weight="900" text-anchor="middle" fill="').concat(INK, '">').concat(lab(o.small, o.ask === "small"), '</text>\n      <rect x="').concat(X + ws, '" y="72" width="').concat(wb - ws, '" height="26" rx="6" fill="none" stroke="#E0344F" stroke-width="2.5" stroke-dasharray="6 4"/>\n      <text x="').concat(X + ws + (wb - ws) / 2, '" y="91" font-size="14" font-weight="900" text-anchor="middle" fill="#E0344F">').concat(o.ask === "diff" ? "?" : o.big - o.small + u, "</text>");
    return svg(364, 104, b, "bar");
  };
  H.datTinh = function(a, b, op, res) {
    const w = Math.max(String(a).length, String(b).length, String(res).length);
    const pad = (n) => String(n).padStart(w, " ");
    return '<div class="dattinh"><div><span class="op">'.concat(op, "</span>").concat(pad(a), "</div><div>").concat(pad(b), '</div><div class="ln">').concat(pad(res), "</div></div>");
  };
  H.bi = function(mood) {
    const mouth = mood === "sad" ? '<path d="M88 74 q10 -8 20 0" fill="none" stroke="#23305C" stroke-width="4" stroke-linecap="round"/>' : mood === "wow" ? '<ellipse cx="98" cy="74" rx="7" ry="9" fill="#23305C"/>' : '<path d="M84 68 q14 16 28 0" fill="#fff" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>';
    return '<svg class="bi '.concat(mood || "", '" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg" aria-label="Khủng long Bi">\n      <path d="M30 120 q-26 -4 -24 -30 q14 18 34 14z" fill="#4DB85A" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>\n      <path d="M58 40 l6 -16 l10 14 l8 -18 l10 16 l10 -14 l4 18" fill="#FFC93C" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>\n      <ellipse cx="78" cy="98" rx="46" ry="40" fill="#5DCB61" stroke="#23305C" stroke-width="4"/>\n      <ellipse cx="80" cy="108" rx="26" ry="22" fill="#D9F5C6"/>\n      <circle cx="96" cy="58" r="34" fill="#5DCB61" stroke="#23305C" stroke-width="4"/>\n      <circle cx="86" cy="52" r="9" fill="#fff" stroke="#23305C" stroke-width="3"/><circle cx="110" cy="52" r="9" fill="#fff" stroke="#23305C" stroke-width="3"/>\n      <circle class="pupil" cx="88" cy="53" r="4.5" fill="#23305C"/><circle class="pupil" cx="112" cy="53" r="4.5" fill="#23305C"/>\n      <circle cx="78" cy="66" r="5" fill="#FF8FA3" opacity=".7"/><circle cx="120" cy="66" r="5" fill="#FF8FA3" opacity=".7"/>\n      ').concat(mouth, '\n      <ellipse cx="54" cy="136" rx="12" ry="7" fill="#4DB85A" stroke="#23305C" stroke-width="4"/><ellipse cx="100" cy="136" rx="12" ry="7" fill="#4DB85A" stroke="#23305C" stroke-width="4"/>\n    </svg>');
  };
  H.monster = function(hurt) {
    return '<svg class="monster '.concat(hurt ? "hurt" : "", '" viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">\n      <path d="M40 120 q-34 -6 -24 -40 q-4 -36 36 -38 q10 -34 50 -26 q34 -18 56 14 q40 4 30 44 q16 34 -24 46 q-20 22 -60 8 q-40 14 -64 -8z" fill="#9B7CF2" stroke="#23305C" stroke-width="5" stroke-linejoin="round"/>\n      <path d="M62 52 l-8 -26 l20 14z M138 50 l10 -26 l-22 12z" fill="#FFC93C" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>\n      <circle cx="78" cy="82" r="16" fill="#fff" stroke="#23305C" stroke-width="4"/><circle cx="124" cy="82" r="16" fill="#fff" stroke="#23305C" stroke-width="4"/>\n      <circle cx="').concat(hurt ? 78 : 82, '" cy="86" r="7" fill="#23305C"/><circle cx="').concat(hurt ? 124 : 120, '" cy="86" r="7" fill="#23305C"/>\n      <path d="M60 64 l30 8 M142 64 l-30 8" stroke="#23305C" stroke-width="5" stroke-linecap="round"/>\n      <path d="M76 116 q26 ').concat(hurt ? -14 : 16, ' 52 0" fill="#fff" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>\n      <path d="M86 118 l4 8 l4 -7 M110 118 l4 8 l4 -8" fill="#fff" stroke="#23305C" stroke-width="2"/>\n    </svg>');
  };
})();
(function() {
  "use strict";
  const TV = window.TV, H = TV.H;
  const { R, pick, shuffle } = TV;
  const SK = TV.SK = {};
  const M = "−";
  function Q(o) {
    const q = Object.assign({ visual: null, explain: "", meta: {} }, o);
    q.answer = String(q.answer);
    if (!q.choices) q.choices = TV.mkChoices(q.answer, q.distractors || [], q.nChoices || 4);
    delete q.distractors;
    q.numeric = /^\d+$/.test(q.answer);
    return q;
  }
  const numQ = (o, min, max, extra) => Q(Object.assign(o, { distractors: TV.numDistractors(+o.answer, min, max, 3, extra) }));
  const def = (id, name, gen, opt) => {
    SK[id] = Object.assign({ id, name, gen }, opt || {});
  };
  const COL = ["đơn vị", "chục", "trăm"];
  function stepsAdd(a, b) {
    const out = [];
    let k = 0, A = a, B = b, i = 0;
    while (A > 0 || B > 0) {
      const hasA = A > 0, hasB = B > 0, x = A % 10, y = B % 10, s = x + y + k;
      const more = Math.floor(A / 10) > 0 || Math.floor(B / 10) > 0;
      let t;
      if (hasA && hasB) t = "".concat(x, " cộng ").concat(y, " bằng ").concat(x + y) + (k ? ", thêm 1 bằng ".concat(s) : "");
      else {
        const z = hasA ? x : y;
        t = k ? "".concat(z, " thêm 1 bằng ").concat(s) : "hạ ".concat(z);
      }
      if (s >= 10 && more) {
        t += ", viết ".concat(s % 10, ", nhớ 1");
        k = 1;
      } else {
        if (!t.startsWith("hạ")) t += ", viết ".concat(s);
        k = 0;
      }
      out.push("<b>Hàng ".concat(COL[i], ":</b> ").concat(t, "."));
      A = Math.floor(A / 10);
      B = Math.floor(B / 10);
      i++;
    }
    return out;
  }
  function stepsSub(a, b) {
    const out = [];
    let k = 0, A = a, B = b, i = 0;
    while (A > 0) {
      const hasB = B > 0, x = A % 10, y = B % 10, yy = y + k;
      const lead = A < 10;
      let t;
      if (!hasB && !k) t = "hạ ".concat(x);
      else {
        const pre = k ? hasB ? "".concat(y, " thêm 1 bằng ").concat(yy, "; ") : "" : "";
        if (x >= yy) {
          const r = x - yy;
          t = pre + "".concat(x, " trừ ").concat(yy, " bằng ").concat(r) + (lead && r === 0 ? "" : ", viết ".concat(r));
          k = 0;
        } else {
          t = pre + "".concat(x, " không trừ được ").concat(yy, ", lấy ").concat(x + 10, " trừ ").concat(yy, " bằng ").concat(x + 10 - yy, ", viết ").concat(x + 10 - yy, ", nhớ 1");
          k = 1;
        }
      }
      out.push("<b>Hàng ".concat(COL[i], ":</b> ").concat(t, "."));
      A = Math.floor(A / 10);
      B = Math.floor(B / 10);
      i++;
    }
    return out;
  }
  TV.stepsAdd = stepsAdd;
  TV.stepsSub = stepsSub;
  const colExplain = (a, b, op, r) => '<div class="ex-row">'.concat(H.datTinh(a, b, op === "+" ? "+" : M, r), '<ol class="steps">').concat((op === "+" ? stepsAdd(a, b) : stepsSub(a, b)).map((s) => "<li>".concat(s, "</li>")).join(""), "</ol></div><p>Vậy <b>").concat(a, " ").concat(op === "+" ? "+" : M, " ").concat(b, " = ").concat(r, "</b>.</p>");
  function pair(op, s) {
    for (let g = 0; g < 2e3; g++) {
      const a = R(s.aMin, s.aMax), b = R(s.bMin, s.bMax);
      if (op === "+") {
        const r = a + b;
        if (r > s.max || s.min && r < s.min) continue;
        const c = TV.countCarry(a, b);
        if (c < s.carry[0] || c > s.carry[1]) continue;
        return [a, b];
      } else {
        const r = a - b;
        if (r < (s.minRes === void 0 ? 1 : s.minRes)) continue;
        const c = TV.countBorrow(a, b);
        if (c < s.carry[0] || c > s.carry[1]) continue;
        return [a, b];
      }
    }
    throw new Error("pair: không sinh được " + JSON.stringify(s));
  }
  TV.pair = pair;
  TV.Q = Q;
  TV.numQ = numQ;
  TV.defSkill = def;
  TV.colExplain = colExplain;
  function arith(op, spec, L, opts) {
    opts = opts || {};
    const [a, b] = pair(op, spec);
    const r = op === "+" ? a + b : a - b;
    const sym = op === "+" ? "+" : M;
    const maxV = spec.max >= 1e3 ? 1e3 : spec.max;
    const carryErr = op === "+" ? r - 10 : r + 10;
    const meta = { a, b, op, r, carry: op === "+" ? TV.countCarry(a, b) : TV.countBorrow(a, b) };
    const ex = opts.simple ? opts.simple(a, b, r) : colExplain(a, b, op, r);
    if (L >= 3 && opts.missing !== false && Math.random() < 0.5) {
      if (op === "+") return numQ({ text: "".concat(a, " + □ = ").concat(r), answer: b, explain: "<p>Nghĩ: ".concat(a, " cộng mấy bằng ").concat(r, "? Lấy ").concat(r, " ").concat(M, " ").concat(a, " = <b>").concat(b, "</b>.</p><p>Thử lại: ").concat(a, " + ").concat(b, " = ").concat(r, ". Đúng!</p>"), meta: Object.assign(meta, { miss: true }) }, 0, maxV, [r + a > maxV ? r - 1 : r + a]);
      return numQ({ text: "".concat(a, " ").concat(M, " □ = ").concat(r), answer: b, explain: "<p>Nghĩ: ".concat(a, " trừ mấy còn ").concat(r, "? Lấy ").concat(a, " ").concat(M, " ").concat(r, " = <b>").concat(b, "</b>.</p><p>Thử lại: ").concat(a, " ").concat(M, " ").concat(b, " = ").concat(r, ". Đúng!</p>"), meta: Object.assign(meta, { miss: true }) }, 0, maxV, [a + r <= maxV ? a + r : b + 1]);
    }
    if (L >= 2 && opts.vertical !== false && spec.max > 20) {
      return numQ({ text: "Đặt tính rồi tính:", visual: '<div class="vis-dt">'.concat(H.datTinh(a, b, sym, "?"), "</div>"), answer: r, short: "".concat(a, " ").concat(sym, " ").concat(b), explain: ex, meta }, 0, maxV, [carryErr]);
    }
    return numQ({ text: "".concat(a, " ").concat(sym, " ").concat(b, " = ?"), short: "".concat(a, " ").concat(sym, " ").concat(b), answer: r, explain: ex, meta }, 0, maxV, [carryErr]);
  }
  function exAdd10(a, b) {
    let x = a, y = b, swap = "";
    if (a < b) {
      x = b;
      y = a;
      swap = "Đổi chỗ: ".concat(a, " + ").concat(b, " = ").concat(b, " + ").concat(a, ". ");
    }
    const need = 10 - x, rest = y - need;
    return "<p>".concat(swap).concat(x, " cần thêm <b>").concat(need, "</b> để được 10. Tách ").concat(y, " = ").concat(need, " + ").concat(rest, ".</p><p>").concat(x, " + ").concat(need, " = 10; 10 + ").concat(rest, " = <b>").concat(x + y, "</b>.</p>");
  }
  function exSub10(a, b) {
    const u = a - 10, rest = b - u;
    if (rest <= 0) return "<p>".concat(a, " ").concat(M, " ").concat(b, " = ").concat(a - b, ".</p>");
    return "<p>Tách ".concat(b, " = ").concat(u, " + ").concat(rest, ".</p><p>").concat(a, " ").concat(M, " ").concat(u, " = 10; 10 ").concat(M, " ").concat(rest, " = <b>").concat(a - b, "</b>.</p>");
  }
  const NAMES = ["An", "Bình", "Mai", "Lan", "Nam", "Hoa", "Minh", "Hà", "Tú", "Linh", "Khôi", "Ngọc", "Phúc", "Vy"];
  const NAMES_BIG = ["Thư viện trường", "Trường Hoa Mai", "Trường Sao Mai", "Cửa hàng sách", "Nhà sách Ánh Dương"];
  const OBJ_BIG = ["quyển sách", "quyển truyện", "quyển vở", "tờ giấy màu", "cái bút chì"];
  const OBJ = ["viên bi", "quả cam", "bông hoa", "quyển vở", "cái kẹo", "con tem", "chiếc bút chì", "quả táo", "cái nhãn vở", "chiếc lá", "ngôi sao giấy", "cái bánh"];
  const WP_TYPES = {
    gop: { op: "+", ten: "Gộp hai nhóm", hint: "Biết hai phần, đề hỏi <b>cả hai</b> (gồm cả hai phần, là số lớn) → làm <b>phép cộng</b>." },
    them: { op: "+", ten: "Thêm vào", hint: "Lúc đầu có, rồi được thêm. Đề hỏi số <b>lúc sau</b> → lúc sau nhiều hơn lúc đầu → làm <b>phép cộng</b>." },
    bot: { op: "−", ten: "Bớt đi", hint: "Lúc đầu có, rồi cho đi / lấy đi. Đề hỏi số <b>còn lại</b> → còn lại ít hơn lúc đầu → làm <b>phép trừ</b>." },
    tach: { op: "−", ten: "Biết tất cả, tìm một phần", hint: "Đã biết <b>tất cả</b> và một phần, đề hỏi <b>phần kia</b> (số bé hơn tất cả) → lấy tất cả <b>trừ</b> phần đã biết." },
    nhieu: { op: "+", ten: "Nhiều hơn", hint: "Xem <b>bạn được hỏi</b>: bạn ấy có nhiều hơn bạn kia → số của bạn ấy là <b>số lớn</b> → làm <b>phép cộng</b>." },
    it: { op: "−", ten: "Ít hơn", hint: "Xem <b>bạn được hỏi</b>: bạn ấy có ít hơn bạn kia → số của bạn ấy là <b>số bé</b> → làm <b>phép trừ</b>." },
    honkem: { op: "−", ten: "Hơn kém bao nhiêu", hint: "Đề hỏi <b>hơn / kém nhau bao nhiêu</b> → tìm phần chênh lệch → lấy số lớn <b>trừ</b> số bé." },
    nguoc_nhieu: { op: "−", ten: 'Bẫy "nhiều hơn"', hint: 'Xem <b>bạn được hỏi</b>: bạn kia nhiều hơn, nên bạn được hỏi có <b>số bé</b> → làm <b>phép trừ</b>. Thấy chữ "nhiều hơn" chưa chắc là cộng!' },
    nguoc_it: { op: "+", ten: 'Bẫy "ít hơn"', hint: 'Xem <b>bạn được hỏi</b>: bạn kia ít hơn, nên bạn được hỏi có <b>số lớn</b> → làm <b>phép cộng</b>. Thấy chữ "ít hơn" chưa chắc là trừ!' },
    nguoc_them: { op: "−", ten: "Tìm lúc đầu (đã thêm)", hint: 'Số "có tất cả" là <b>sau khi được thêm</b>. Đề hỏi lúc đầu → lúc đầu ít hơn → làm <b>phép trừ</b>.' },
    nguoc_bot: { op: "+", ten: "Tìm lúc đầu (đã bớt)", hint: 'Số "còn lại" là <b>sau khi cho đi</b>. Đề hỏi lúc đầu → lúc đầu nhiều hơn → làm <b>phép cộng</b>.' },
    // ---- bẫy chữ bổ sung ----
    tuoi_hon: { op: "+", ten: "Hơn tuổi", hint: "Người được hỏi <b>hơn</b> tuổi người kia → nhiều tuổi hơn → số lớn → làm <b>phép cộng</b>." },
    tuoi_kem: { op: "−", ten: "Kém tuổi", hint: "Người được hỏi <b>kém</b> tuổi người kia → ít tuổi hơn → số bé → làm <b>phép trừ</b>." },
    nguoc_hon_tuoi: { op: "−", ten: 'Bẫy "hơn … tuổi"', hint: 'Đề cho tuổi người <b>lớn</b>, hỏi tuổi người <b>nhỏ</b>. Thấy chữ "hơn" chưa chắc là cộng: người được hỏi ít tuổi hơn → làm <b>phép trừ</b>.' },
    nguoc_kem: { op: "+", ten: 'Bẫy "kém … tuổi"', hint: 'Đề cho tuổi người <b>nhỏ</b>, hỏi tuổi người <b>lớn</b>. Thấy chữ "kém" chưa chắc là trừ: người được hỏi nhiều tuổi hơn → làm <b>phép cộng</b>.' },
    bay_cho: { op: "+", ten: 'Bẫy "được cho"', hint: 'Chữ "cho" chưa chắc là trừ. Xem <b>ai nhận</b>: người được hỏi <b>được cho, được tặng</b> → có nhiều lên → làm <b>phép cộng</b>.' },
    bay_cho_tru: { op: "−", ten: 'Đem cho (không có chữ "còn lại")', hint: 'Người được hỏi <b>đem cho, tặng</b> người khác → có ít đi → làm <b>phép trừ</b>, dù câu hỏi không có chữ "còn lại".' },
    bay_conlai: { op: "+", ten: 'Bẫy "còn lại"', hint: 'Ở đây "số còn lại là …" đã cho biết <b>phần thứ hai</b>. Đề hỏi <b>tất cả</b> → gộp hai phần → làm <b>phép cộng</b>. Khi đề cho <b>tất cả</b> rồi hỏi phần "còn lại" thì mới trừ.' },
    bay_them_bang: { op: "−", ten: 'Bẫy "thêm … để bằng"', hint: 'Hỏi <b>cần thêm bao nhiêu để bằng</b> → tìm phần chênh lệch → lấy số lớn <b>trừ</b> số bé. Thấy chữ "thêm" chưa chắc là cộng.' },
    thua_cong: { op: "+", ten: "Bẫy số thừa (cộng)", hint: "Đề có <b>ba số</b> nhưng câu hỏi chỉ hỏi về hai nhóm. Gạch bỏ số không liên quan, chỉ <b>cộng</b> hai số được hỏi." },
    thua_tru: { op: "−", ten: "Bẫy số thừa (trừ)", hint: "Đề có <b>ba số</b>. Câu hỏi hỏi loại nào thì chỉ dùng số của loại đó. Gạch bỏ số thừa rồi mới <b>trừ</b>." }
  };
  const BAY_NEW = ["tuoi_hon", "tuoi_kem", "nguoc_hon_tuoi", "nguoc_kem", "bay_cho", "bay_cho_tru", "bay_conlai", "bay_them_bang", "thua_cong", "thua_tru"];
  const BAY_ALL = ["nguoc_nhieu", "nguoc_it", "nguoc_them", "nguoc_bot", "nguoc_hon_tuoi", "nguoc_kem", "bay_cho", "bay_cho_tru", "bay_conlai", "bay_them_bang", "thua_cong", "thua_tru"];
  TV.BAY_NEW = BAY_NEW;
  TV.BAY_ALL = BAY_ALL;
  const AGE = [["Ông", "ông", "Bố", "bố", 25, 32, 30, 45], ["Bố", "bố", "Con", "con", 24, 35, 5, 12], ["Mẹ", "mẹ", "Lan", "Lan", 22, 33, 6, 10], ["Anh Nam", "anh Nam", "Em Bình", "em Bình", 2, 8, 3, 12], ["Chị Hoa", "chị Hoa", "Em Mai", "em Mai", 2, 7, 4, 12]];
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
    r1000: { add: { aMin: 100, aMax: 800, bMin: 20, bMax: 500, max: 1e3, carry: [0, 1] }, sub: { aMin: 150, aMax: 999, bMin: 20, bMax: 600, max: 1e3, carry: [0, 1] } }
  };
  const LV_SET = {
    1: ["them", "bot", "gop", "nhieu", "it"],
    2: ["them", "bot", "gop", "nhieu", "it", "tach", "honkem"],
    3: ["them", "bot", "gop", "nhieu", "it", "tach", "honkem", "nguoc_nhieu", "nguoc_it", "nguoc_them", "nguoc_bot", "nguoc_kem", "nguoc_hon_tuoi", "bay_cho", "bay_cho_tru", "bay_them_bang", "thua_tru"]
  };
  function chooseType(types) {
    const p = TV.player && TV.player();
    const w = types.map((t) => {
      const o = p && p.op[t];
      if (!o || o.n < 3) return 2;
      return 1 + 4 * (1 - o.c / o.n);
    });
    let s = w.reduce((x, y) => x + y, 0), r = Math.random() * s;
    for (let i = 0; i < types.length; i++) {
      r -= w[i];
      if (r <= 0) return types[i];
    }
    return types[types.length - 1];
  }
  TV.chooseType = chooseType;
  const MEAS = {
    kg: { u: "kg", ten: "ki-lô-gam", it1: "Bao gạo", it2: "bao ngô", v: "nặng", more: "nặng hơn", less: "nhẹ hơn", both: "cả hai bao" },
    l: { u: "l", ten: "lít", it1: "Can thứ nhất", it2: "can thứ hai", v: "đựng", more: "đựng nhiều hơn", less: "đựng ít hơn", both: "cả hai can", suf: " nước" },
    cm: { u: "cm", ten: "xăng-ti-mét", it1: "Sợi dây đỏ", it2: "sợi dây xanh", v: "dài", more: "dài hơn", less: "ngắn hơn", both: "cả hai sợi dây" },
    m: { u: "m", ten: "mét", it1: "Tấm vải hoa", it2: "tấm vải trắng", v: "dài", more: "dài hơn", less: "ngắn hơn", both: "cả hai tấm vải" },
    dong: { u: "đồng", ten: "đồng", it1: "Hộp bút chì", it2: "quyển vở", v: "có giá", more: "đắt hơn", less: "rẻ hơn", both: "cả hai thứ" }
  };
  function wordProblem(cfg) {
    let type = chooseType(cfg.types);
    const AGE_T = ["tuoi_hon", "tuoi_kem", "nguoc_hon_tuoi", "nguoc_kem"];
    const drop = cfg.meas ? BAY_NEW : /^r1000/.test(cfg.range) ? AGE_T : [];
    if (drop.includes(type)) {
      const rest = cfg.types.filter((t) => !drop.includes(t));
      return wordProblem(Object.assign({}, cfg, { types: rest.length ? rest : ["gop", "bot"] }));
    }
    if (cfg.meas && type === "them") type = "gop";
    if (cfg.meas && type === "tach") type = "bot";
    const T = WP_TYPES[type];
    const add = T.op === "+";
    const isRev = type.startsWith("nguoc");
    const rg = RANGES[cfg.range];
    let a, b;
    if (cfg.round100) {
      do {
        a = R(2, 9) * 100;
        b = R(1, 8) * 100;
      } while (add ? a + b > 1e3 : a - b < 100);
    } else {
      [a, b] = pair(add ? "+" : "-", add ? rg.add : rg.sub);
    }
    let ag = null, c3 = 0;
    if (type.includes("tuoi") || type === "nguoc_kem") {
      const small = /^r20/.test(cfg.range), noBorrow = !add && rg.sub.carry[1] === 0;
      for (; ; ) {
        ag = pick(small ? AGE.slice(3) : AGE);
        const d = R(ag[4], ag[5]), y = R(ag[6], ag[7]);
        if (small && y + d > 20) continue;
        if (y === d) continue;
        if (add) {
          a = y;
          b = d;
          if (rg.add.carry[1] === 0 && a % 10 + b % 10 > 9) continue;
        } else {
          a = y + d;
          b = d;
          if (noBorrow && a % 10 < b % 10) continue;
        }
        break;
      }
    }
    if (type === "thua_cong" || type === "thua_tru") {
      const lo = add ? rg.add.bMin : rg.sub.bMin, hi = add ? rg.add.aMax : rg.sub.aMax, an = add ? a + b : a - b;
      do {
        c3 = R(lo, hi);
      } while (c3 === a || c3 === b || Math.abs(c3 - an) < 2);
    }
    const ans = add ? a + b : a - b;
    const big = cfg.range === "r1000" || cfg.range === "r1000n";
    const NM = big && !cfg.meas ? NAMES_BIG : NAMES;
    const A = pick(NM);
    let B = pick(NM);
    while (B === A) B = pick(NM);
    const ob = pick(big ? OBJ_BIG : OBJ);
    const ms = cfg.meas && !BAY_NEW.includes(type) ? MEAS[cfg.meas] : null;
    const U = ms ? " " + ms.u : "";
    let text = "", bar = null, unitWord = ms ? ms.ten : ob;
    if (ms) {
      const s = ms.suf || "";
      const it2C = TV.cap(ms.it2);
      switch (type) {
        case "gop":
        case "them":
          text = "".concat(ms.it1, " ").concat(ms.v, " ").concat(a).concat(U).concat(s, ", ").concat(ms.it2, " ").concat(ms.v, " ").concat(b).concat(U).concat(s, ". Hỏi ").concat(ms.both, " ").concat(ms.v, " tất cả bao nhiêu ").concat(ms.ten, "?");
          if (cfg.meas === "dong") text = "".concat(ms.it1, " có giá ").concat(a, " đồng, ").concat(ms.it2, " có giá ").concat(b, " đồng. Hỏi mua ").concat(ms.both, " hết bao nhiêu tiền?");
          bar = { type: "pw", a, b, la: ms.it1.toLowerCase(), lb: ms.it2, ask: "whole", unit: ms.u };
          break;
        case "bot":
        case "tach":
          if (cfg.meas === "kg") text = "Cửa hàng có ".concat(a, " kg gạo. Cửa hàng đã bán ").concat(b, " kg gạo. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam gạo?");
          else if (cfg.meas === "l") text = "Can có ".concat(a, " l nước. Mẹ đã dùng ").concat(b, " l nước để nấu ăn. Hỏi trong can còn lại bao nhiêu lít nước?");
          else if (cfg.meas === "dong") text = "".concat(A, " có ").concat(a, " đồng. ").concat(A, " mua một cái thước hết ").concat(b, " đồng. Hỏi ").concat(A, " còn lại bao nhiêu tiền?");
          else text = "Sợi dây dài ".concat(a).concat(U, ". Bố cắt đi ").concat(b).concat(U, ". Hỏi sợi dây còn lại dài bao nhiêu ").concat(ms.ten, "?");
          bar = { type: "pw", a: a - b, b, la: "còn lại", lb: "đã bớt", ask: "a", unit: ms.u };
          break;
        case "nhieu":
          text = "".concat(ms.it1, " ").concat(ms.v, " ").concat(a).concat(U).concat(s, ". ").concat(it2C, " ").concat(ms.more, " ").concat(ms.it1.toLowerCase(), " ").concat(b).concat(U, ". Hỏi ").concat(ms.it2, " ").concat(ms.v, " bao nhiêu ").concat(ms.ten, "?");
          bar = { type: "cmp", big: a + b, small: a, lbig: ms.it2, lsmall: ms.it1.toLowerCase(), ask: "big", unit: ms.u };
          break;
        case "it":
          text = "".concat(ms.it1, " ").concat(ms.v, " ").concat(a).concat(U).concat(s, ". ").concat(it2C, " ").concat(ms.less, " ").concat(ms.it1.toLowerCase(), " ").concat(b).concat(U, ". Hỏi ").concat(ms.it2, " ").concat(ms.v, " bao nhiêu ").concat(ms.ten, "?");
          bar = { type: "cmp", big: a, small: a - b, lbig: ms.it1.toLowerCase(), lsmall: ms.it2, ask: "small", unit: ms.u };
          break;
        case "honkem":
          text = "".concat(ms.it1, " ").concat(ms.v, " ").concat(a).concat(U).concat(s, ", ").concat(ms.it2, " ").concat(ms.v, " ").concat(b).concat(U).concat(s, ". Hỏi ").concat(ms.it1.toLowerCase(), " ").concat(ms.more, " ").concat(ms.it2, " bao nhiêu ").concat(ms.ten, "?");
          bar = { type: "cmp", big: a, small: b, lbig: ms.it1.toLowerCase(), lsmall: ms.it2, ask: "diff", unit: ms.u };
          break;
        case "nguoc_nhieu":
          text = "".concat(ms.it1, " ").concat(ms.v, " ").concat(a).concat(U).concat(s, ". ").concat(ms.it1, " ").concat(ms.more, " ").concat(ms.it2, " ").concat(b).concat(U, ". Hỏi ").concat(ms.it2, " ").concat(ms.v, " bao nhiêu ").concat(ms.ten, "?");
          bar = { type: "cmp", big: a, small: a - b, lbig: ms.it1.toLowerCase(), lsmall: ms.it2, ask: "small", unit: ms.u };
          break;
        case "nguoc_it":
          text = "".concat(ms.it1, " ").concat(ms.v, " ").concat(a).concat(U).concat(s, ". ").concat(ms.it1, " ").concat(ms.less, " ").concat(ms.it2, " ").concat(b).concat(U, ". Hỏi ").concat(ms.it2, " ").concat(ms.v, " bao nhiêu ").concat(ms.ten, "?");
          bar = { type: "cmp", big: a + b, small: a, lbig: ms.it2, lsmall: ms.it1.toLowerCase(), ask: "big", unit: ms.u };
          break;
        case "nguoc_them":
          text = "Can có một ít nước. Mẹ đổ thêm ".concat(b, " l nước thì trong can có tất cả ").concat(a, " l nước. Hỏi lúc đầu trong can có bao nhiêu lít nước?");
          if (cfg.meas !== "l") return wordProblem(Object.assign({}, cfg, { types: cfg.types.filter((t) => t !== "nguoc_them" && t !== "nguoc_bot") }));
          bar = { type: "pw", a: a - b, b, la: "lúc đầu", lb: "đổ thêm", ask: "a", unit: "l" };
          break;
        case "nguoc_bot":
          if (cfg.meas !== "l") return wordProblem(Object.assign({}, cfg, { types: cfg.types.filter((t) => t !== "nguoc_them" && t !== "nguoc_bot") }));
          text = "Mẹ dùng ".concat(b, " l nước trong can để nấu ăn thì trong can còn lại ").concat(a, " l nước. Hỏi lúc đầu trong can có bao nhiêu lít nước?");
          bar = { type: "pw", a, b, la: "còn lại", lb: "đã dùng", ask: "whole", unit: "l" };
          break;
      }
    } else {
      switch (type) {
        case "gop":
          text = pick([
            "".concat(A, " có ").concat(a, " ").concat(ob, ", ").concat(B, " có ").concat(b, " ").concat(ob, ". Hỏi cả hai ").concat(big ? "nơi" : "bạn", " có tất cả bao nhiêu ").concat(ob, "?"),
            (ob === "ngôi sao giấy" || ob === "bông hoa") && !big ? "Tổ Một gấp được ".concat(a, " ").concat(ob, ", tổ Hai gấp được ").concat(b, " ").concat(ob, ". Hỏi cả hai tổ gấp được bao nhiêu ").concat(ob, "?") : big ? "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(B, " có ").concat(b, " ").concat(ob, ". Hỏi cả hai nơi có tất cả bao nhiêu ").concat(ob, "?") : "Tổ Một có ".concat(a, " ").concat(ob, ", tổ Hai có ").concat(b, " ").concat(ob, ". Hỏi cả hai tổ có tất cả bao nhiêu ").concat(ob, "?")
          ]);
          bar = { type: "pw", a, b, la: A, lb: B, ask: "whole" };
          break;
        case "them":
          text = pick([
            "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(B, " cho ").concat(A, " thêm ").concat(b, " ").concat(ob, ". Hỏi ").concat(A, " có tất cả bao nhiêu ").concat(ob, "?"),
            big ? "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " mua thêm ").concat(b, " ").concat(ob, " nữa. Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?") : "".concat(A, " có ").concat(a, " ").concat(ob, ". Mẹ mua thêm cho ").concat(A, " ").concat(b, " ").concat(ob, " nữa. Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?")
          ]);
          if (ob === "chiếc lá" || ob === "ngôi sao giấy") text = "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " làm thêm được ").concat(b, " ").concat(ob, " nữa. Hỏi ").concat(A, " có tất cả bao nhiêu ").concat(ob, "?");
          bar = { type: "pw", a, b, la: "lúc đầu", lb: "thêm", ask: "whole" };
          break;
        case "bot":
          text = pick([
            "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " cho ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi ").concat(A, " còn lại bao nhiêu ").concat(ob, "?"),
            big ? "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " đã bán ").concat(b, " ").concat(ob, ". Hỏi ").concat(A, " còn lại bao nhiêu ").concat(ob, "?") : "Trên bàn có ".concat(a, " ").concat(ob, ". ").concat(A, " lấy đi ").concat(b, " ").concat(ob, ". Hỏi trên bàn còn lại bao nhiêu ").concat(ob, "?")
          ]);
          bar = { type: "pw", a: a - b, b, la: "còn lại", lb: "bớt đi", ask: "a" };
          break;
        case "tach": {
          const c = cfg.conlai ? 3 : pick([0, 1, 2, 3]);
          if (c === 3) {
            const K = big ? ["Trang trại", "con gà", "gà trống", "gà mái"] : pick([["Đàn gà", "con gà", "gà trống", "gà mái"], ["Hộp bút", "chiếc bút", "bút chì", "bút màu"]]);
            text = "".concat(K[0], " có ").concat(a, " ").concat(K[1], ", trong đó có ").concat(b, " ").concat(K[1].split(" ")[0], " ").concat(K[2], ", còn lại là ").concat(K[3], ". Hỏi ").concat(K[0].toLowerCase(), " có bao nhiêu ").concat(K[1].split(" ")[0], " ").concat(K[3], "?");
            unitWord = K[1].split(" ")[0] + " " + K[3];
            bar = { type: "pw", a: b, b: a - b, la: K[2], lb: K[3], ask: "b" };
          } else if (c === 0 && cfg.range !== "r20") {
            text = "Lớp 2A có ".concat(a, " học sinh, trong đó có ").concat(b, " bạn nữ. Hỏi lớp 2A có bao nhiêu bạn nam?");
            if (a > 45) text = a > 150 ? "Trường em có ".concat(a, " học sinh, trong đó có ").concat(b, " bạn nữ. Hỏi trường em có bao nhiêu bạn nam?") : "Khối lớp Hai có ".concat(a, " bạn đi tham quan, trong đó có ").concat(b, " bạn nữ. Hỏi có bao nhiêu bạn nam đi tham quan?");
            unitWord = "bạn";
            bar = { type: "pw", a: b, b: a - b, la: "bạn nữ", lb: "bạn nam", ask: "b" };
          } else if (c === 1) {
            text = "".concat(A, " và ").concat(B, " có tất cả ").concat(a, " ").concat(ob, ". Trong đó ").concat(A, " có ").concat(b, " ").concat(ob, ". Hỏi ").concat(B, " có bao nhiêu ").concat(ob, "?");
            bar = { type: "pw", a: b, b: a - b, la: A, lb: B, ask: "b" };
          } else {
            text = "Trong giỏ có ".concat(a, " quả cam và quả quýt, trong đó có ").concat(b, " quả cam. Hỏi trong giỏ có bao nhiêu quả quýt?");
            if (big) {
              text = "Vườn nhà bác Tư có ".concat(a, " cây cam và cây bưởi, trong đó có ").concat(b, " cây cam. Hỏi vườn có bao nhiêu cây bưởi?");
              unitWord = "cây bưởi";
              bar = { type: "pw", a: b, b: a - b, la: "cam", lb: "bưởi", ask: "b" };
              break;
            }
            unitWord = "quả quýt";
            bar = { type: "pw", a: b, b: a - b, la: "cam", lb: "quýt", ask: "b" };
          }
          break;
        }
        case "nhieu":
          text = "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(B, " có nhiều hơn ").concat(A, " ").concat(b, " ").concat(ob, ". Hỏi ").concat(B, " có bao nhiêu ").concat(ob, "?");
          bar = { type: "cmp", big: a + b, small: a, lbig: B, lsmall: A, ask: "big" };
          break;
        case "it":
          text = "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(B, " có ít hơn ").concat(A, " ").concat(b, " ").concat(ob, ". Hỏi ").concat(B, " có bao nhiêu ").concat(ob, "?");
          bar = { type: "cmp", big: a, small: a - b, lbig: A, lsmall: B, ask: "small" };
          break;
        case "honkem":
          text = Math.random() < 0.5 ? "".concat(A, " có ").concat(a, " ").concat(ob, ", ").concat(B, " có ").concat(b, " ").concat(ob, ". Hỏi ").concat(A, " có nhiều hơn ").concat(B, " bao nhiêu ").concat(ob, "?") : "".concat(A, " có ").concat(a, " ").concat(ob, ", ").concat(B, " có ").concat(b, " ").concat(ob, ". Hỏi ").concat(B, " có ít hơn ").concat(A, " bao nhiêu ").concat(ob, "?");
          bar = { type: "cmp", big: a, small: b, lbig: A, lsmall: B, ask: "diff" };
          break;
        case "nguoc_nhieu":
          text = "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " có nhiều hơn ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi ").concat(B, " có bao nhiêu ").concat(ob, "?");
          bar = { type: "cmp", big: a, small: a - b, lbig: A, lsmall: B, ask: "small" };
          break;
        case "nguoc_it":
          text = "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " có ít hơn ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi ").concat(B, " có bao nhiêu ").concat(ob, "?");
          bar = { type: "cmp", big: a + b, small: a, lbig: B, lsmall: A, ask: "big" };
          break;
        case "nguoc_them":
          text = "".concat(A, " có một số ").concat(ob, ". ").concat(B, " cho ").concat(A, " thêm ").concat(b, " ").concat(ob, " thì ").concat(A, " có tất cả ").concat(a, " ").concat(ob, ". Hỏi lúc đầu ").concat(A, " có bao nhiêu ").concat(ob, "?");
          bar = { type: "pw", a: a - b, b, la: "lúc đầu", lb: "được thêm", ask: "a" };
          break;
        case "nguoc_bot":
          text = "".concat(A, " cho ").concat(B, " ").concat(b, " ").concat(ob, " thì ").concat(A, " còn lại ").concat(a, " ").concat(ob, ". Hỏi lúc đầu ").concat(A, " có bao nhiêu ").concat(ob, "?");
          bar = { type: "pw", a, b, la: "còn lại", lb: "đã cho", ask: "whole" };
          break;
        case "tuoi_hon":
        case "nguoc_kem": {
          const [O, o, Y, y] = ag;
          unitWord = "tuổi";
          text = type === "tuoi_hon" ? "".concat(Y, " năm nay ").concat(a, " tuổi. ").concat(O, " hơn ").concat(y, " ").concat(b, " tuổi. Hỏi ").concat(o, " năm nay bao nhiêu tuổi?") : "".concat(Y, " năm nay ").concat(a, " tuổi. ").concat(Y, " kém ").concat(o, " ").concat(b, " tuổi. Hỏi ").concat(o, " năm nay bao nhiêu tuổi?");
          bar = { type: "cmp", big: a + b, small: a, lbig: o, lsmall: y, ask: "big", unit: "tuổi" };
          break;
        }
        case "tuoi_kem":
        case "nguoc_hon_tuoi": {
          const [O, o, Y, y] = ag;
          unitWord = "tuổi";
          text = type === "tuoi_kem" ? "".concat(O, " năm nay ").concat(a, " tuổi. ").concat(Y, " kém ").concat(o, " ").concat(b, " tuổi. Hỏi ").concat(y, " năm nay bao nhiêu tuổi?") : "".concat(O, " năm nay ").concat(a, " tuổi. ").concat(O, " hơn ").concat(y, " ").concat(b, " tuổi. Hỏi ").concat(y, " năm nay bao nhiêu tuổi?");
          bar = { type: "cmp", big: a, small: a - b, lbig: o, lsmall: y, ask: "small", unit: "tuổi" };
          break;
        }
        case "bay_cho":
          text = pick([
            "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " được ").concat(B, " cho ").concat(b, " ").concat(ob, ". Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?"),
            "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(B, " tặng ").concat(A, " ").concat(b, " ").concat(ob, ". Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?"),
            "".concat(A, " có ").concat(a, " ").concat(ob, ". Hôm nay ").concat(A, " nhận được của ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?")
          ]);
          bar = { type: "pw", a, b, la: "lúc đầu", lb: "được cho", ask: "whole" };
          break;
        case "bay_cho_tru":
          text = pick([
            "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " cho ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?"),
            "".concat(A, " có ").concat(a, " ").concat(ob, ". ").concat(A, " tặng ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?"),
            ...big ? [] : ["".concat(A, " có ").concat(a, " ").concat(ob, ". Mẹ bảo ").concat(A, " đem cho ").concat(B, " ").concat(b, " ").concat(ob, ". Hỏi bây giờ ").concat(A, " có bao nhiêu ").concat(ob, "?")]
          ]);
          bar = { type: "pw", a: a - b, b, la: "bây giờ", lb: "đem cho", ask: "a" };
          break;
        case "bay_conlai": {
          const K = big ? [
            ["Thư viện có ".concat(a, " quyển truyện, số còn lại là ").concat(b, " quyển sách giáo khoa. Hỏi thư viện có tất cả bao nhiêu quyển sách?"), "quyển sách", "truyện", "sách giáo khoa"],
            ["Trang trại có ".concat(a, " con gà trống, số còn lại là ").concat(b, " con gà mái. Hỏi trang trại có tất cả bao nhiêu con gà?"), "con gà", "gà trống", "gà mái"]
          ] : [
            ["Đàn gà có ".concat(a, " con gà trống, số còn lại là ").concat(b, " con gà mái. Hỏi đàn gà có tất cả bao nhiêu con?"), "con gà", "gà trống", "gà mái"],
            ["Hộp bút có ".concat(a, " chiếc bút chì, số còn lại là ").concat(b, " chiếc bút màu. Hỏi hộp bút có tất cả bao nhiêu chiếc bút?"), "chiếc bút", "bút chì", "bút màu"],
            ["Trong giỏ có ".concat(a, " quả cam, số còn lại là ").concat(b, " quả quýt. Hỏi trong giỏ có tất cả bao nhiêu quả?"), "quả", "cam", "quýt"]
          ];
          const k = pick(K);
          text = k[0];
          unitWord = k[1];
          bar = { type: "pw", a, b, la: k[2], lb: k[3], ask: "whole" };
          break;
        }
        case "bay_them_bang":
          text = "".concat(A, " có ").concat(b, " ").concat(ob, ", ").concat(B, " có ").concat(a, " ").concat(ob, ". Hỏi ").concat(A, " cần có thêm bao nhiêu ").concat(ob, " nữa để bằng số ").concat(ob, " của ").concat(B, "?");
          bar = { type: "cmp", big: a, small: b, lbig: B, lsmall: A, ask: "diff" };
          break;
        case "thua_cong": {
          const K = big ? ["Trường Hoa Mai quyên góp được ".concat(a, " quyển sách, Trường Sao Mai quyên góp được ").concat(b, " quyển sách và ").concat(c3, " quyển vở. Hỏi cả hai trường quyên góp được tất cả bao nhiêu quyển sách?"), "quyển sách", "Hoa Mai", "Sao Mai"] : pick([
            ["Tổ Một hái được ".concat(a, " quả cam, tổ Hai hái được ").concat(b, " quả cam, tổ Ba hái được ").concat(c3, " quả bưởi. Hỏi tổ Một và tổ Hai hái được tất cả bao nhiêu quả cam?"), "quả cam", "tổ Một", "tổ Hai"],
            ...c3 <= 9 ? [["".concat(A, " có ").concat(a, " ").concat(ob, ", ").concat(B, " có ").concat(b, " ").concat(ob, ". ").concat(A, " còn có ").concat(c3, " cái thước kẻ. Hỏi cả hai bạn có tất cả bao nhiêu ").concat(ob, "?"), ob, A, B]] : []
          ]);
          text = K[0];
          unitWord = K[1];
          bar = { type: "pw", a, b, la: K[2], lb: K[3], ask: "whole" };
          break;
        }
        case "thua_tru": {
          const K = big ? ["Trang trại có ".concat(a, " con gà và ").concat(c3, " con vịt. Bác chủ trại đã bán ").concat(b, " con gà. Hỏi trang trại còn lại bao nhiêu con gà?"), "con gà"] : pick([
            ["Trong vườn có ".concat(a, " cây cam và ").concat(c3, " cây bưởi. Bác Tư chặt đi ").concat(b, " cây cam già. Hỏi trong vườn còn lại bao nhiêu cây cam?"), "cây cam"],
            ["Trong chuồng có ".concat(a, " con gà và ").concat(c3, " con vịt. Mẹ bán đi ").concat(b, " con gà. Hỏi trong chuồng còn lại bao nhiêu con gà?"), "con gà"]
          ]);
          text = K[0];
          unitWord = K[1];
          bar = { type: "pw", a: a - b, b, la: "còn lại", lb: /chặt/.test(text) ? "chặt đi" : "đã bán", ask: "a" };
          break;
        }
      }
    }
    const sym = add ? "+" : M;
    const expr = "".concat(a, " ").concat(sym, " ").concat(b);
    const wrongOp = add ? a - b : a + b;
    const maxV = big || cfg.round100 ? 1e3 : /^r20/.test(cfg.range) ? 20 : 100;
    const extra = [];
    const wrongVal = add ? Math.abs(a - b) : wrongOp;
    if (wrongVal > 0 && wrongVal <= maxV && wrongVal !== ans) extra.push(wrongVal);
    if (c3) {
      const w3 = add ? a + b + c3 : a - b - c3;
      const w4 = add ? a + c3 : c3 - b;
      const w5 = add ? b + c3 : a + b;
      [w3, w4, w5].forEach((w) => {
        if (w > 0 && w <= maxV && w !== ans && !extra.includes(w)) extra.push(w);
      });
    }
    const unitAns = ms ? " " + ms.u : " " + unitWord;
    const thua = c3 ? "<p>Số <b>".concat(c3, "</b> là số thừa: không dùng để tính.</p>") : "";
    const explain = '<p class="hint">💡 '.concat(T.hint, "</p>").concat(thua).concat(H.bar(bar), "<p>Phép tính: <b>").concat(expr, " = ").concat(ans, "</b>. Đáp số: <b>").concat(ans).concat(unitAns, "</b>.</p>");
    void isRev;
    return Q({
      text,
      answer: ans,
      explain,
      distractors: cfg.round100 ? shuffle([ans + 100, ans - 100, ans + 200, ans - 200, ...extra].filter((x, i, arr) => x >= 100 && x <= 1e3 && x !== ans && arr.indexOf(x) === i)).slice(0, 3) : TV.numDistractors(ans, 1, maxV, 3, extra),
      unit: ms ? ms.u : "",
      wp: { type, op: sym, a, b, c: c3 || void 0, expr, unit: ms ? ms.u : unitWord, wrongExpr: add ? "".concat(Math.max(a, b), " ").concat(M, " ").concat(Math.min(a, b)) : "".concat(a, " + ").concat(b), opts: ["+", M], hint: T.hint, bar },
      meta: { a, b, op: add ? "+" : "-", r: ans, wp: type }
    });
  }
  TV.wordProblem = wordProblem;
  def("lv_bay", "Lời văn: dạng bẫy chữ", () => wordProblem({ range: pick(["r20", "r100", "r100"]), types: [...BAY_ALL, "nhieu", "it", "tuoi_hon", "tuoi_kem"] }));
  const BAY_DOI = { nguoc_nhieu: "nhieu", nguoc_it: "it", nguoc_them: "them", nguoc_bot: "bot", nguoc_hon_tuoi: "tuoi_hon", nguoc_kem: "tuoi_kem", bay_cho: "bay_cho_tru", bay_cho_tru: "bay_cho", bay_conlai: "tach", bay_them_bang: "them", thua_cong: "thua_tru", thua_tru: "thua_cong" };
  TV.BAY_DOI = BAY_DOI;
  BAY_ALL.forEach((t) => def("bay_" + t, "Bẫy chữ: " + WP_TYPES[t].ten, () => wordProblem({ range: pick(["r20", "r100", "r100"]), types: [Math.random() < 0.7 ? t : BAY_DOI[t]], conlai: t === "bay_conlai" })));
  const lvGen = (range, setFn, extra) => (L) => wordProblem(Object.assign({ range, types: setFn(L) }, extra || {}));
  def("so100_cautao", "Cấu tạo số đến 100", (L) => {
    const n = R(11, 99), c = Math.floor(n / 10), d = n % 10;
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([1, 2, 3]) : pick([3, 4, 5]);
    if (t === 0) return numQ({ text: "Có bao nhiêu khối vuông?", visual: H.blocks(0, c, d), answer: n, explain: "<p>".concat(c, " thanh chục là ").concat(c * 10, ", thêm ").concat(d, " khối lẻ: <b>").concat(n, "</b>.</p>") }, 10, 99, [d * 10 + c]);
    if (t === 1) return numQ({ text: "Số gồm ".concat(c, " chục và ").concat(d, " đơn vị là số nào?"), answer: n, explain: "<p>".concat(c, " chục là ").concat(c * 10, "; ").concat(c * 10, " + ").concat(d, " = <b>").concat(n, "</b>.</p>") }, 10, 99, [d * 10 + c]);
    if (t === 2) return numQ({ text: 'Số "'.concat(TV.docSo(n), '" viết là:'), answer: n, explain: '<p>"'.concat(TV.docSo(n), '" viết là <b>').concat(n, "</b>.</p>") }, 10, 99, [d * 10 + c]);
    if (t === 3) {
      const wrong = shuffle([R(11, 99), d * 10 + c, n + 10, n - 1].filter((x) => x !== n && x >= 10 && x <= 99)).slice(0, 3).map(TV.docSo);
      return Q({ text: "Số ".concat(n, " đọc là:"), answer: TV.docSo(n), distractors: wrong, explain: "<p>".concat(n, " đọc là <b>").concat(TV.docSo(n), "</b>.</p>") });
    }
    if (t === 4) return Q({ text: "Số ".concat(n, " gồm:"), answer: "".concat(c, " chục và ").concat(d, " đơn vị"), distractors: ["".concat(d, " chục và ").concat(c, " đơn vị"), "".concat(c, " chục và ").concat((d + 1) % 10, " đơn vị"), "".concat(c + 1 > 9 ? c - 1 : c + 1, " chục và ").concat(d, " đơn vị")], explain: "<p>".concat(n, " = ").concat(c * 10, " + ").concat(d, ": <b>").concat(c, " chục và ").concat(d, " đơn vị</b>.</p>") });
    return numQ({ text: "".concat(n, " = ").concat(c * 10, " + □"), answer: d, explain: "<p>".concat(n, " gồm ").concat(c, " chục và ").concat(d, " đơn vị: ").concat(n, " = ").concat(c * 10, " + <b>").concat(d, "</b>.</p>") }, 0, 9, [c]);
  });
  function cmpQ(a, b, show) {
    const s = a > b ? ">" : a < b ? "<" : "=";
    return Q({ text: "".concat(show ? show[0] : a, " □ ").concat(show ? show[1] : b), answer: s, choices: [">", "<", "="], explain: "<p>".concat(show ? "Đổi về cùng đơn vị: ".concat(show[0], " = ").concat(a, " ").concat(show[2] || "", "; ").concat(show[1], " = ").concat(b, " ").concat(show[2] || "", ". ") : "").concat(a, " ").concat(s, " ").concat(b, ", nên điền dấu <b>").concat(s, "</b>.</p>") });
  }
  TV.cmpQ = cmpQ;
  function orderQ(nums, asc) {
    const sorted = nums.slice().sort((x, y) => asc ? x - y : y - x);
    const ans = sorted.join("; ");
    const d = /* @__PURE__ */ new Set();
    while (d.size < 3) {
      const s = shuffle(nums).join("; ");
      if (s !== ans) d.add(s);
      if (d.size < 3 && nums.length < 4 && d.size >= 2) break;
    }
    return Q({ text: "Sắp xếp các số ".concat(shuffle(nums).join("; "), " theo thứ tự từ ").concat(asc ? "bé đến lớn" : "lớn đến bé", ":"), answer: ans, distractors: [...d], explain: "<p>So sánh từng hàng, từ hàng cao nhất. Thứ tự đúng: <b>".concat(ans, "</b>.</p>") });
  }
  function maxMinQ(nums, max) {
    const ans = max ? Math.max(...nums) : Math.min(...nums);
    return Q({ text: "Số ".concat(max ? "lớn nhất" : "bé nhất", " trong các số ").concat(nums.join("; "), " là:"), answer: ans, choices: shuffle(nums.map(String)), explain: "<p>So sánh hàng cao nhất trước, rồi đến các hàng tiếp theo. Số ".concat(max ? "lớn nhất" : "bé nhất", " là <b>").concat(ans, "</b>.</p>") });
  }
  const distinct = (k, lo, hi) => {
    const s = /* @__PURE__ */ new Set();
    while (s.size < k) s.add(R(lo, hi));
    return [...s];
  };
  def("so100_sosanh", "So sánh số đến 100", (L) => {
    if (L === 1) {
      const a = R(10, 99);
      let b = Math.random() < 0.15 ? a : R(10, 99);
      if (Math.random() < 0.4) b = a % 10 * 10 + Math.floor(a / 10);
      if (b < 10) b = a;
      return cmpQ(a, b);
    }
    if (L === 2) {
      const ns = distinct(4, 10, 99);
      return maxMinQ(ns, Math.random() < 0.5);
    }
    return orderQ(distinct(4, 10, 99), Math.random() < 0.5);
  });
  def("lien_truoc_sau", "Tia số, số liền trước, số liền sau", (L) => {
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([2, 3]);
    if (t === 0) {
      const n = R(10, 98);
      return numQ({ text: "Số liền sau của ".concat(n, " là:"), answer: n + 1, explain: "<p>Số liền sau thì <b>thêm 1</b>: ".concat(n, " + 1 = <b>").concat(n + 1, "</b>.</p>") }, 0, 100, [n - 1]);
    }
    if (t === 1) {
      const n = R(11, 99);
      return numQ({ text: "Số liền trước của ".concat(n, " là:"), answer: n - 1, explain: "<p>Số liền trước thì <b>bớt 1</b>: ".concat(n, " ").concat(M, " 1 = <b>").concat(n - 1, "</b>.</p>") }, 0, 100, [n + 1]);
    }
    const step = t === 2 ? 1 : 10, cnt = 7;
    const start = step === 1 ? R(10, 92) : 0, hide = R(1, cnt - 2);
    return numQ({ text: 'Số nào ở ô "?" trên tia số?', visual: H.numberLine(start, step, cnt, [hide], true), answer: start + hide * step, explain: "<p>Mỗi vạch hơn vạch trước ".concat(step, '. Ô "?" là <b>').concat(start + hide * step, "</b>.</p>") }, 0, 100);
  });
  def("thanh_phan", "Số hạng, tổng, số bị trừ, số trừ, hiệu", (L) => {
    const add = Math.random() < 0.5;
    let a, b;
    do {
      [a, b] = pair(add ? "+" : "-", add ? RANGES.r100n.add : RANGES.r100n.sub);
    } while (a === b || a - b === b);
    const r = add ? a + b : a - b;
    const names = ["số hạng", "tổng", "số bị trừ", "số trừ", "hiệu"];
    if (L <= 2 && Math.random() < 0.6) {
      const which = pick([0, 1, 2]);
      const val = [a, b, r][which];
      const ans = add ? ["số hạng", "số hạng", "tổng"][which] : ["số bị trừ", "số trừ", "hiệu"][which];
      return Q({ text: "Trong phép tính ".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = ").concat(r, ", số ").concat(val, " gọi là gì?"), answer: ans, choices: shuffle(add ? ["số hạng", "tổng", "hiệu", "số trừ"] : ["số bị trừ", "số trừ", "hiệu", "tổng"]), explain: add ? "<p>".concat(a, " + ").concat(b, " = ").concat(r, ": ").concat(a, " và ").concat(b, " là <b>số hạng</b>, ").concat(r, " là <b>tổng</b>.</p>") : "<p>".concat(a, " ").concat(M, " ").concat(b, " = ").concat(r, ": ").concat(a, " là <b>số bị trừ</b>, ").concat(b, " là <b>số trừ</b>, ").concat(r, " là <b>hiệu</b>.</p>") });
    }
    void names;
    if (add) return numQ({ text: "Tổng của ".concat(a, " và ").concat(b, " là:"), answer: r, explain: "<p>Tìm tổng thì làm phép cộng: ".concat(a, " + ").concat(b, " = <b>").concat(r, "</b>.</p>") }, 0, 99, [a - b > 0 ? a - b : r + 2]);
    return numQ({ text: L === 3 ? "Số bị trừ là ".concat(a, ", số trừ là ").concat(b, ". Hiệu là:") : "Hiệu của ".concat(a, " và ").concat(b, " là:"), answer: r, explain: "<p>Tìm hiệu thì làm phép trừ: ".concat(a, " ").concat(M, " ").concat(b, " = <b>").concat(r, "</b>.</p>") }, 0, 99, [a + b <= 99 ? a + b : r + 2]);
  });
  def("hon_kem", "Hơn, kém nhau bao nhiêu", (L) => {
    const [a, b] = pair("-", L === 1 ? { aMin: 5, aMax: 20, bMin: 1, bMax: 15, max: 20, carry: [0, 0] } : RANGES.r100n.sub);
    const r = a - b;
    if (L <= 2) return numQ({ text: Math.random() < 0.5 ? "Số ".concat(a, " hơn số ").concat(b, " bao nhiêu đơn vị?") : "Số ".concat(b, " kém số ").concat(a, " bao nhiêu đơn vị?"), answer: r, explain: "<p>Hơn (kém) nhau bao nhiêu thì lấy số lớn trừ số bé: ".concat(a, " ").concat(M, " ").concat(b, " = <b>").concat(r, "</b>.</p>") }, 0, 99, [a + b <= 99 ? a + b : r + 1]);
    return wordProblem({ range: "r100n", types: ["honkem"] });
  });
  def("cong_tru_kn100", "Cộng, trừ không nhớ trong phạm vi 100", (L) => {
    const add = Math.random() < 0.5;
    return arith(add ? "+" : "-", add ? RANGES.r100n.add : RANGES.r100n.sub, L);
  }, { pair: true });
  def("cong_qua10", "Phép cộng (qua 10) trong phạm vi 20", (L) => {
    let a, b;
    do {
      a = L === 1 ? pick([9, 8]) : R(2, 9);
      b = R(2, 9);
    } while (a + b < 11);
    if (L === 3 && Math.random() < 0.5) return numQ({ text: "".concat(a, " + □ = ").concat(a + b), answer: b, explain: "<p>".concat(a, " thêm mấy để được ").concat(a + b, "? ").concat(a + b, " ").concat(M, " ").concat(a, " = <b>").concat(b, "</b>.</p>").concat(exAdd10(a, b)), meta: { a, b, op: "+", r: a + b, miss: true } }, 1, 9);
    return numQ({ text: "".concat(a, " + ").concat(b, " = ?"), short: "".concat(a, " + ").concat(b), answer: a + b, explain: exAdd10(a, b), meta: { a, b, op: "+", r: a + b } }, 10, 20, [a + b - 10, a + b + 1]);
  }, { pair: true });
  def("tru_qua10", "Phép trừ (qua 10) trong phạm vi 20", (L) => {
    let a, b;
    do {
      a = R(11, 18);
      b = R(2, 9);
    } while (a - b >= 10 || L === 1 && a > 15);
    if (L === 3 && Math.random() < 0.5) return numQ({ text: "".concat(a, " ").concat(M, " □ = ").concat(a - b), answer: b, explain: "<p>".concat(a, " bớt mấy thì còn ").concat(a - b, "? ").concat(a, " ").concat(M, " ").concat(a - b, " = <b>").concat(b, "</b>.</p>"), meta: { a, b, op: "-", r: a - b, miss: true } }, 1, 9);
    return numQ({ text: "".concat(a, " ").concat(M, " ").concat(b, " = ?"), short: "".concat(a, " ").concat(M, " ").concat(b), answer: a - b, explain: exSub10(a, b), meta: { a, b, op: "-", r: a - b } }, 1, 12, [a - b + 10 <= 20 ? a - b + 10 : a - b + 2, a + b <= 20 ? a + b : a - b - 1]);
  }, { pair: true });
  def("bang_cong_tru", "Bảng cộng, bảng trừ (qua 10)", (L) => Math.random() < 0.5 ? SK.cong_qua10.gen(L) : SK.tru_qua10.gen(L), { pair: true });
  def("tinh_2dau", "Tính có hai dấu phép tính", (L) => {
    for (; ; ) {
      const a = R(2, 9), b = R(2, 9), c = R(2, 9);
      const o1 = pick(["+", "-"]), o2 = pick(["+", "-"]);
      const s1 = o1 === "+" ? a + b : a - b;
      if (s1 < 0 || s1 > 20) continue;
      const s2 = o2 === "+" ? s1 + c : s1 - c;
      if (s2 < 0 || s2 > 20) continue;
      if (L === 1 && (s1 > 10 || s2 > 10)) continue;
      const S = (o) => o === "+" ? "+" : M;
      return numQ({ text: "".concat(a, " ").concat(S(o1), " ").concat(b, " ").concat(S(o2), " ").concat(c, " = ?"), answer: s2, explain: "<p>Tính lần lượt <b>từ trái sang phải</b>: ".concat(a, " ").concat(S(o1), " ").concat(b, " = ").concat(s1, "; ").concat(s1, " ").concat(S(o2), " ").concat(c, " = <b>").concat(s2, "</b>.</p>"), meta: { chain: [a, o1, b, o2, c], r: s2 } }, 0, 20);
    }
  });
  def("so_sanh_tong", "So sánh phép tính với số", (L) => {
    let a, b;
    do {
      a = R(2, 9);
      b = R(2, 9);
    } while (a + b < 11);
    const add = L === 1 || Math.random() < 0.5;
    const v = add ? a + b : a + b - b;
    const n = v + pick([-1, 0, 1]);
    const left = add ? "".concat(a, " + ").concat(b) : "".concat(a + b, " ").concat(M, " ").concat(b);
    return cmpQ(v, n, [left, n]);
  });
  def("lv20a", "Bài toán thêm, bớt (phạm vi 20, chưa trừ qua 10)", lvGen("r20a", (L) => L === 1 ? ["them", "bot"] : L === 2 ? ["them", "bot", "gop", "tach"] : ["them", "bot", "gop", "tach", "nguoc_them", "nguoc_bot"]));
  def("lv20", "Bài toán thêm, bớt (phạm vi 20)", lvGen("r20", (L) => L === 1 ? ["them", "bot"] : L === 2 ? ["them", "bot", "gop", "tach"] : ["them", "bot", "gop", "tach", "nguoc_them", "nguoc_bot"]));
  def("lv20_ss", "Bài toán nhiều hơn, ít hơn (phạm vi 20)", lvGen("r20", (L) => L === 1 ? ["nhieu", "it"] : L === 2 ? ["nhieu", "it", "honkem"] : ["nhieu", "it", "honkem", "nguoc_nhieu", "nguoc_it"]));
  const FRUIT = ["🍉", "🎃", "🍍", "🥥", "🍈"];
  def("kg", "Ki-lô-gam", (L) => {
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) {
      const ws = shuffle([1, 2, 5, 1, 2]).slice(0, R(1, 3));
      const s = ws.reduce((x, y) => x + y, 0);
      return numQ({ text: "Cân thăng bằng. Quả bên trái nặng mấy ki-lô-gam?", visual: H.scale(pick(FRUIT), ws), answer: s, explain: "<p>Cân thăng bằng nên quả nặng bằng các quả cân: ".concat(ws.join(" kg + "), " kg = <b>").concat(s, " kg</b>.</p>") }, 1, 15);
    }
    if (t === 1) {
      const add = Math.random() < 0.5;
      const [a, b] = pair(add ? "+" : "-", add ? RANGES.r100n.add : RANGES.r100n.sub);
      const r = add ? a + b : a - b;
      return numQ({ text: "".concat(a, " kg ").concat(add ? "+" : M, " ").concat(b, " kg = ? kg"), answer: r, explain: "<p>Tính như với số rồi viết thêm <b>kg</b>: ".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = ").concat(r, ", vậy là <b>").concat(r, " kg</b>.</p>") }, 0, 100, [add ? r - 10 : r + 10]);
    }
    return wordProblem({ range: pick(["r20", "r100n"]), types: LV_SET[2], meas: "kg" });
  });
  def("lit", "Lít", (L) => {
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) {
      const k = R(2, 8);
      return numQ({ text: "Rót hết nước trong can vào đầy các ca 1 l như hình. Can có bao nhiêu lít nước?", visual: H.cups(k), answer: k, explain: "<p>Mỗi ca 1 l, có ".concat(k, " ca: can có <b>").concat(k, " l</b>.</p>") }, 1, 12);
    }
    if (t === 1) {
      const add = Math.random() < 0.5;
      const [a, b] = pair(add ? "+" : "-", add ? RANGES.r20.add : RANGES.r20.sub);
      const r = add ? a + b : a - b;
      return numQ({ text: "".concat(a, " l ").concat(add ? "+" : M, " ").concat(b, " l = ? l"), answer: r, explain: "<p>".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = ").concat(r, ", vậy là <b>").concat(r, " l</b>.</p>") }, 0, 20);
    }
    return wordProblem({ range: "r20", types: LV_SET[3], meas: "l" });
  });
  def("lv_kgl", "Bài toán về ki-lô-gam, lít", (L) => wordProblem({ range: L === 1 ? "r20" : pick(["r20", "r100n"]), types: LV_SET[L], meas: pick(["kg", "l"]) }));
  def("cong_nho_21", "Cộng có nhớ: số có hai chữ số với số có một chữ số", (L) => arith("+", { aMin: 11, aMax: 94, bMin: 2, bMax: 9, max: 100, carry: [1, 1] }, L), { pair: true });
  def("cong_nho_22", "Cộng có nhớ: số có hai chữ số với số có hai chữ số", (L) => arith("+", { aMin: 11, aMax: 89, bMin: 11, bMax: 89, max: 100, carry: [1, 1] }, L), { pair: true });
  def("tru_nho_21", "Trừ có nhớ: số có hai chữ số trừ số có một chữ số", (L) => arith("-", { aMin: 20, aMax: 98, bMin: 2, bMax: 9, max: 100, carry: [1, 1] }, L), { pair: true });
  def("tru_nho_22", "Trừ có nhớ: số có hai chữ số trừ số có hai chữ số", (L) => arith("-", { aMin: 30, aMax: 100, bMin: 11, bMax: 89, max: 100, carry: [1, 1] }, L), { pair: true });
  def("cong_tru_100", "Cộng, trừ trong phạm vi 100", (L) => {
    const add = Math.random() < 0.5;
    return arith(add ? "+" : "-", add ? RANGES.r100.add : RANGES.r100.sub, L);
  }, { pair: true });
  def("lv100", "Toán lời văn (phạm vi 100)", (L) => wordProblem({ range: "r100", types: LV_SET[L] }));
  def("lv100n", "Toán lời văn không nhớ (phạm vi 100)", (L) => wordProblem({ range: "r100n", types: LV_SET[Math.min(L, 2)] }));
  def("lv100a", "Toán lời văn (phạm vi 100, chưa trừ có nhớ)", (L) => wordProblem({ range: "r100a", types: LV_SET[L] }));
  const LT = { doan: "Đoạn thẳng", duong: "Đường thẳng", cong: "Đường cong", gapkhuc: "Đường gấp khúc" };
  def("loai_duong", "Đoạn thẳng, đường thẳng, đường cong, đường gấp khúc", () => {
    const t = pick(Object.keys(LT));
    const ex = { doan: "Đoạn thẳng có <b>hai đầu</b> là hai điểm A, B.", duong: "Đường thẳng <b>kéo dài mãi về hai phía</b>, không có điểm đầu, điểm cuối.", cong: "Đường <b>cong</b> không thẳng chỗ nào.", gapkhuc: "Đường gấp khúc gồm <b>nhiều đoạn thẳng nối tiếp nhau</b>." };
    return Q({ text: "Hình vẽ dưới đây là gì?", visual: H.lineType(t), answer: LT[t], choices: shuffle(Object.values(LT)), explain: "<p>".concat(ex[t], "</p>") });
  });
  def("thang_hang", "Ba điểm thẳng hàng", () => {
    const labels = shuffle(["A", "B", "C", "D"]);
    const idx = shuffle([0, 1, 2, 3]).slice(0, 3).sort();
    const ans = idx.map((i) => labels[i]).sort().join(", ");
    const all = [["A", "B", "C"], ["A", "B", "D"], ["A", "C", "D"], ["B", "C", "D"]].map((x) => x.join(", "));
    return Q({ text: "Ba điểm nào thẳng hàng?", visual: H.collinear(labels, idx), answer: ans, choices: shuffle(all), explain: "<p>Đặt thước thẳng: ba điểm <b>".concat(ans, "</b> cùng nằm trên một đường thẳng.</p>") });
  });
  def("tu_giac", "Hình tứ giác", (L) => {
    if (L >= 2 && Math.random() < 0.5) {
      const n = pick([3, 4, 5, 4]);
      const nm = { 3: "hình tam giác", 4: "hình tứ giác", 5: "hình có 5 cạnh" }[n];
      return numQ({ text: "Hình dưới đây có mấy cạnh?", visual: H.polygon(n, "#FFC93C"), answer: n, explain: "<p>Đếm các cạnh: có <b>".concat(n, "</b> cạnh, đó là ").concat(nm, ". Hình tứ giác có 4 cạnh.</p>") }, 3, 6);
    }
    const opts = shuffle([3, 4, 5, 0]);
    const cols = ["#3DB9F5", "#FF8FA3", "#5DCB61", "#B37CFF"];
    const svgs = opts.map((n, i) => H.polygon(n, cols[i]));
    const ans = svgs[opts.indexOf(4)];
    return Q({ text: "Hình nào là hình tứ giác?", answer: ans, choices: svgs, explain: "<p>Hình tứ giác có <b>4 cạnh</b> và 4 đỉnh.</p>", svgChoices: true });
  });
  def("gap_khuc", "Độ dài đường gấp khúc", (L) => {
    const n = L === 1 ? 2 : pick([3, 4]);
    const unit = L === 3 ? pick(["cm", "dm"]) : "cm";
    const lens = Array.from({ length: n }, () => R(2, L === 1 ? 9 : 15));
    const s = lens.reduce((x, y) => x + y, 0);
    return numQ({ text: "Độ dài đường gấp khúc là bao nhiêu ".concat(unit === "cm" ? "xăng-ti-mét" : "đề-xi-mét", "?"), visual: H.polyLen(lens, unit), answer: s, explain: "<p>Cộng độ dài các đoạn thẳng: ".concat(lens.join(" + "), " = <b>").concat(s, " ").concat(unit, "</b>.</p>"), unit }, 2, 80);
  });
  const gioTxt = (h, m) => m === 0 ? "".concat(h, " giờ") : "".concat(h, " giờ ").concat(m, " phút");
  TV.gioTxt = gioTxt;
  def("doc_gio", "Xem đồng hồ", (L) => {
    const ms = L === 1 ? [0] : L === 2 ? [0, 30] : [0, 15, 30];
    const h = R(1, 12), m = pick(ms);
    const nx = h === 12 ? 1 : h + 1;
    const exM = m === 0 ? "Kim dài chỉ số 12: giờ đúng." : m === 15 ? "Kim dài chỉ số 3: 15 phút." : "Kim dài chỉ số 6: 30 phút (rưỡi).";
    const exH = m === 0 ? "Kim ngắn chỉ số ".concat(h, ".") : "Kim ngắn đã qua số ".concat(h, ", chưa tới số ").concat(nx, ": vẫn là ").concat(h, " giờ.");
    if (L >= 2 && Math.random() < 0.35) {
      const opts = [[h, m], [nx, m], [h, m === 30 ? 0 : 30], [h === 12 ? 6 : 12 - h, m]].map(([x, y]) => [(x - 1 + 12) % 12 + 1, y]);
      const uniq = [];
      opts.forEach((o) => {
        if (!uniq.some((u) => u[0] === o[0] && u[1] === o[1])) uniq.push(o);
      });
      while (uniq.length < 4) {
        const o = [R(1, 12), pick(ms)];
        if (!uniq.some((u) => u[0] === o[0] && u[1] === o[1])) uniq.push(o);
      }
      const svgs = uniq.map(([x, y]) => H.clock(x, y, "small"));
      return Q({ text: "Đồng hồ nào chỉ ".concat(gioTxt(h, m), "?"), answer: svgs[0], choices: shuffle(svgs), svgChoices: true, explain: "<p>".concat(exH, " ").concat(exM, "</p>").concat(H.clock(h, m)) });
    }
    const pv = h === 1 ? 12 : h - 1;
    const ds = [gioTxt(nx, m), gioTxt(h, m === 30 ? 15 : 30), m === 0 ? gioTxt(pv, 0) : gioTxt(m / 5, 0)];
    if (m === 30) ds.unshift(gioTxt(nx, 30));
    return Q({ text: "Đồng hồ chỉ mấy giờ?", visual: H.clock(h, m), answer: gioTxt(h, m), distractors: ds.filter((d) => d !== gioTxt(h, m) && !/^0 giờ/.test(d)), explain: "<p>".concat(exH, " ").concat(exM, " Đồng hồ chỉ <b>").concat(gioTxt(h, m), "</b>.</p>"), meta: { h, m } });
  });
  def("gio_chieu", "Giờ buổi chiều, buổi tối", (L) => {
    const t = L === 1 ? 0 : pick([0, 1, 2]);
    const hh = R(13, 21), h12 = hh - 12, buoi = hh <= 18 ? "chiều" : "tối";
    if (t === 0) return Q({ text: "".concat(hh, " giờ còn gọi là mấy giờ ").concat(buoi, "?"), answer: "".concat(h12, " giờ ").concat(buoi), distractors: ["".concat(h12 + 1, " giờ ").concat(buoi), "".concat(hh - 10, " giờ ").concat(buoi), "".concat(h12 > 1 ? h12 - 1 : 11, " giờ ").concat(buoi)], explain: "<p>Bớt đi 12: ".concat(hh, " ").concat(M, " 12 = ").concat(h12, ". ").concat(hh, " giờ là <b>").concat(h12, " giờ ").concat(buoi, "</b>.</p>") });
    if (t === 1) return numQ({ text: "".concat(h12, " giờ ").concat(buoi, " còn gọi là mấy giờ? (Trả lời: ... giờ)"), answer: hh, explain: "<p>Thêm 12: ".concat(h12, " + 12 = <b>").concat(hh, "</b>. ").concat(h12, " giờ ").concat(buoi, " là ").concat(hh, " giờ.</p>") }, 12, 23, [h12 + 10, hh + 1]);
    const ev = pick([["Em ăn tối", 19, "tối"], ["Em đi ngủ", 21, "tối"], ["Em tan học về nhà", 17, "chiều"], ["Em ăn sáng", 6, "sáng"], ["Em vào lớp học buổi sáng", 7, "sáng"]]);
    const right = ev[2] === "sáng" ? "".concat(ev[1], " giờ sáng") : "".concat(ev[1], " giờ");
    const wrong = ev[2] === "sáng" ? ["".concat(ev[1] + 12, " giờ"), "".concat(ev[1], " giờ tối")] : ["".concat(ev[1] - 12, " giờ sáng"), "".concat(ev[1] - 10, " giờ sáng")];
    return Q({ text: "".concat(ev[0], " lúc mấy giờ là hợp lí?"), answer: right, distractors: wrong, nChoices: 3, explain: "<p>".concat(ev[0], " vào buổi ").concat(ev[2], ", nên là <b>").concat(right, "</b>.</p>") });
  });
  def("ngay_gio", "Ngày – giờ, giờ – phút", (L) => {
    const t = L === 1 ? pick([0, 1]) : pick([0, 1, 2, 3]);
    if (t === 0) return numQ({ text: "Một ngày có bao nhiêu giờ?", answer: 24, explain: "<p>Một ngày có <b>24 giờ</b>, tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.</p>" }, 10, 60, [12, 60]);
    if (t === 1) return numQ({ text: "Một giờ có bao nhiêu phút?", answer: 60, explain: "<p>Một giờ có <b>60 phút</b>: kim dài đi hết một vòng.</p>" }, 10, 100, [24, 100, 30]);
    if (t === 2) {
      const h = R(6, 10), add = pick([15, 30]);
      return Q({ text: "".concat(pick(["Mai", "An", "Nam"]), " bắt đầu làm bài lúc ").concat(h, " giờ và làm trong ").concat(add, " phút. Hỏi bạn làm xong lúc mấy giờ?"), answer: gioTxt(h, add), distractors: [gioTxt(h + 1, 0), gioTxt(h, add === 15 ? 30 : 15), gioTxt(h + 1, add)], explain: "<p>Từ ".concat(h, " giờ, kim dài đi thêm ").concat(add, " phút (tới số ").concat(add / 5, "): <b>").concat(gioTxt(h, add), "</b>.</p>") });
    }
    const a = R(6, 15), d = R(1, 4);
    return numQ({ text: "Từ ".concat(a, " giờ đến ").concat(a + d, " giờ là bao nhiêu giờ?"), answer: d, explain: "<p>".concat(a + d, " ").concat(M, " ").concat(a, " = <b>").concat(d, "</b> giờ.</p>") }, 1, 9);
  });
  def("lich", "Xem lịch, ngày – tháng", (L) => {
    const y = pick([2026, 2027]), mo = R(1, 12), n = TV.daysIn(y, mo);
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([1, 2, 3]);
    if (t === 0) {
      const d = R(1, n);
      const th = TV.THU[TV.thuOf(y, mo, d)];
      return Q({ text: "Xem tờ lịch. Ngày ".concat(d, " tháng ").concat(mo, " là thứ mấy?"), visual: H.calendar(y, mo, [d]), answer: th, choices: shuffle(TV.sample(TV.THU.filter((x) => x !== th), 3).concat(th)), explain: "<p>Tìm số ".concat(d, " trên lịch, nhìn lên cột của nó: <b>").concat(th, "</b>.</p>") });
    }
    if (t === 1) return numQ({ text: "Xem tờ lịch. Tháng ".concat(mo, " năm ").concat(y, " có bao nhiêu ngày?"), visual: H.calendar(y, mo), answer: n, explain: "<p>Ngày cuối cùng của tháng là ngày ".concat(n, ": tháng ").concat(mo, " có <b>").concat(n, " ngày</b>.</p>") }, 28, 31, [28, 29, 30, 31].filter((x) => x !== n));
    if (t === 2) {
      const d = R(1, n - 7), th = TV.THU[TV.thuOf(y, mo, d)];
      return numQ({ text: "".concat(th, " tuần này là ngày ").concat(d, " tháng ").concat(mo, ". ").concat(th, " tuần sau là ngày bao nhiêu?"), visual: H.calendar(y, mo, [d]), answer: d + 7, explain: "<p>Một tuần có 7 ngày: ".concat(d, " + 7 = <b>").concat(d + 7, "</b>.</p>") }, 1, 31, [d + 1, d + 6, d + 8]);
    }
    let cnt = 0;
    for (let d = 1; d <= n; d++) if (TV.thuOf(y, mo, d) === 6) cnt++;
    return numQ({ text: "Xem tờ lịch. Tháng ".concat(mo, " có mấy ngày Chủ nhật?"), visual: H.calendar(y, mo), answer: cnt, explain: "<p>Đếm các số ở cột CN: có <b>".concat(cnt, "</b> ngày Chủ nhật.</p>") }, 3, 6);
  });
  const EM = ["🍎", "🐟", "🌸", "⭐", "🍪", "🐥", "🍓"];
  def("y_nghia_nhan", "Phép nhân", (L) => {
    const n = pick([2, 3, 4, 5]), k = R(2, 5);
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) return Q({ text: "Có ".concat(k, " nhóm, mỗi nhóm ").concat(n, " đồ vật. Phép nhân nào đúng?"), visual: H.groups(k, n, pick(EM)), answer: "".concat(n, " × ").concat(k), distractors: ["".concat(n, " + ").concat(k), "".concat(n, " × ").concat(k + 1), "".concat(n + 1, " × ").concat(k)], explain: "<p>".concat(n, " được lấy ").concat(k, " lần, ta viết <b>").concat(n, " × ").concat(k, "</b> = ").concat(n * k, ".</p>") });
    if (t === 1) return Q({ text: "Viết tổng ".concat(Array(k).fill(n).join(" + "), " thành phép nhân:"), answer: "".concat(n, " × ").concat(k), distractors: ["".concat(n, " + ").concat(k), "".concat(n, " × ").concat(k + 1), "".concat(k + 1, " × ").concat(n + 1)], explain: "<p>Số ".concat(n, " được lấy ").concat(k, " lần: <b>").concat(n, " × ").concat(k, "</b>.</p>") });
    return numQ({ text: "".concat(n, " × ").concat(k, " = ").concat(Array(k).fill(n).join(" + "), " = ?"), answer: n * k, explain: "<p>Cộng ".concat(k, " số ").concat(n, ": ").concat(Array(k).fill(n).join(" + "), " = <b>").concat(n * k, "</b>.</p>") }, 2, 30, [n + k]);
  });
  def("thua_so_tich", "Thừa số, tích", (L) => {
    const n = pick([2, 5]), k = R(1, 10), p = n * k;
    if (L <= 2 && Math.random() < 0.6) {
      const which = pick([0, 1, 2]);
      const val = [n, k, p][which];
      const ans = which === 2 ? "tích" : "thừa số";
      if (k === 1 || k === n || p === n || p === k) return numQ({ text: "Tích của ".concat(n, " và ").concat(k, " là:"), answer: p, explain: "<p>Tìm tích thì làm phép nhân: ".concat(n, " × ").concat(k, " = <b>").concat(p, "</b>.</p>") }, 0, 50, [n + k]);
      return Q({ text: "Trong phép nhân ".concat(n, " × ").concat(k, " = ").concat(p, ", số ").concat(val, " gọi là gì?"), answer: ans, choices: shuffle(["thừa số", "tích", "tổng", "số hạng"]), explain: "<p>".concat(n, " × ").concat(k, " = ").concat(p, ": ").concat(n, " và ").concat(k, " là <b>thừa số</b>, ").concat(p, " là <b>tích</b>.</p>") });
    }
    return numQ({ text: "Hai thừa số là ".concat(n, " và ").concat(k, ". Tích là:"), answer: p, explain: "<p>".concat(n, " × ").concat(k, " = <b>").concat(p, "</b>.</p>") }, 0, 50, [n + k]);
  });
  function tableQ(op, n, L) {
    const k = R(1, 10);
    if (op === "x") {
      const p = n * k;
      if (L === 3 && Math.random() < 0.5) return numQ({ text: "".concat(n, " × □ = ").concat(p), answer: k, explain: "<p>Nhẩm bảng nhân ".concat(n, ": ").concat(n, " × ").concat(k, " = ").concat(p, ", nên số cần điền là <b>").concat(k, "</b>.</p>"), meta: { n, k, op: "x", miss: true } }, 1, 10);
      if (L >= 2 && Math.random() < 0.4) {
        const cap = n === 2 ? ["Mỗi con gà có 2 chân", "con gà", "chân"] : ["Mỗi bàn tay có 5 ngón tay", "bàn tay", "ngón tay"];
        return numQ({ text: "".concat(cap[0], ". Hỏi ").concat(k, " ").concat(cap[1], " có bao nhiêu ").concat(cap[2], "?"), answer: p, explain: "<p>".concat(n, " được lấy ").concat(k, " lần: ").concat(n, " × ").concat(k, " = <b>").concat(p, "</b> ").concat(cap[2], ".</p>"), meta: { n, k, op: "x" } }, 1, 50, [n + k]);
      }
      return numQ({ text: "".concat(n, " × ").concat(k, " = ?"), short: "".concat(n, " × ").concat(k), answer: p, explain: "<p>Đếm thêm ".concat(n, ": ").concat(Array.from({ length: k }, (_, i) => n * (i + 1)).join(", "), ". Vậy ").concat(n, " × ").concat(k, " = <b>").concat(p, "</b>.</p>"), meta: { n, k, op: "x" } }, 1, 50, [p + n, p - n, n + k]);
    }
    const a = n * k;
    if (L === 3 && Math.random() < 0.5) return numQ({ text: "□ : ".concat(n, " = ").concat(k), answer: a, explain: "<p>Số nào chia ".concat(n, " được ").concat(k, "? Vì ").concat(n, " × ").concat(k, " = ").concat(a, " nên số đó là <b>").concat(a, "</b>.</p>"), meta: { n, k, op: ":", miss: true } }, 1, 50, [k + n]);
    if (L >= 2 && Math.random() < 0.4) return numQ({ text: "Có ".concat(a, " ").concat(n === 2 ? "chiếc đũa" : "bông hoa", ", ").concat(n === 2 ? "xếp thành từng đôi (mỗi đôi 2 chiếc)" : "cắm đều vào 5 lọ", ". Hỏi ").concat(n === 2 ? "được mấy đôi đũa" : "mỗi lọ có mấy bông hoa", "?"), answer: k, explain: "<p>".concat(a, " : ").concat(n, " = <b>").concat(k, "</b>.</p>"), meta: { n, k, op: ":" } }, 1, 10);
    return numQ({ text: "".concat(a, " : ").concat(n, " = ?"), short: "".concat(a, " : ").concat(n), answer: k, explain: "<p>Vì ".concat(n, " × ").concat(k, " = ").concat(a, " nên ").concat(a, " : ").concat(n, " = <b>").concat(k, "</b>.</p>"), meta: { n, k, op: ":" } }, 1, 10, [k + 1, k - 1]);
  }
  def("bang_nhan_2", "Bảng nhân 2", (L) => tableQ("x", 2, L), { pair: true });
  def("bang_nhan_5", "Bảng nhân 5", (L) => tableQ("x", 5, L), { pair: true });
  def("bang_chia_2", "Bảng chia 2", (L) => tableQ(":", 2, L), { pair: true });
  def("bang_chia_5", "Bảng chia 5", (L) => tableQ(":", 5, L), { pair: true });
  def("nhan_chia_25", "Nhân, chia 2 và 5", (L) => tableQ(pick(["x", ":"]), pick([2, 5]), L), { pair: true });
  def("y_nghia_chia", "Phép chia", (L) => {
    const n = pick([2, 5]);
    let k;
    do {
      k = R(2, 5);
    } while (k === n);
    const a = n * k, e = pick(EM);
    const t = L === 1 ? 0 : L === 2 ? pick([0, 1]) : pick([1, 2]);
    if (t === 0) return numQ({ text: "Có ".concat(a, " đồ vật chia đều thành ").concat(n, " nhóm. Mỗi nhóm có mấy đồ vật?"), visual: H.groups(n, k, e), answer: k, explain: "<p>Chia đều ".concat(a, " thành ").concat(n, " phần: ").concat(a, " : ").concat(n, " = <b>").concat(k, "</b>.</p>") }, 1, 10);
    if (t === 1) return Q({ text: "Từ phép nhân ".concat(n, " × ").concat(k, " = ").concat(a, ", ta lập được phép chia nào?"), answer: "".concat(a, " : ").concat(n, " = ").concat(k), distractors: ["".concat(a, " : ").concat(k, " = ").concat(k), "".concat(n, " : ").concat(k, " = ").concat(a), "".concat(a, " : ").concat(n, " = ").concat(n)].filter((x) => x !== "".concat(a, " : ").concat(n, " = ").concat(k)), explain: "<p>".concat(n, " × ").concat(k, " = ").concat(a, " thì <b>").concat(a, " : ").concat(n, " = ").concat(k, "</b> và ").concat(a, " : ").concat(k, " = ").concat(n, ".</p>") });
    return numQ({ text: "Có ".concat(a, " cái kẹo, chia cho các bạn, mỗi bạn ").concat(n, " cái. Hỏi có mấy bạn được chia kẹo?"), answer: k, explain: "<p>Chia theo nhóm ".concat(n, ": ").concat(a, " : ").concat(n, " = <b>").concat(k, "</b> bạn.</p>") }, 1, 10, [a - n]);
  });
  def("thanh_phan_chia", "Số bị chia, số chia, thương", () => {
    const n = pick([2, 5]), k = R(1, 10), a = n * k;
    const which = pick([0, 1, 2]);
    if ([a, n, k].filter((v) => v === [a, n, k][which]).length > 1) return numQ({ text: "Số bị chia là ".concat(a, ", số chia là ").concat(n, ". Thương là:"), answer: k, explain: "<p>".concat(a, " : ").concat(n, " = <b>").concat(k, "</b>.</p>") }, 0, 10);
    return Q({ text: "Trong phép chia ".concat(a, " : ").concat(n, " = ").concat(k, ", số ").concat([a, n, k][which], " gọi là gì?"), answer: ["số bị chia", "số chia", "thương"][which], choices: shuffle(["số bị chia", "số chia", "thương", "tích"]), explain: "<p>".concat(a, " : ").concat(n, " = ").concat(k, ": ").concat(a, " là <b>số bị chia</b>, ").concat(n, " là <b>số chia</b>, ").concat(k, " là <b>thương</b>.</p>") });
  });
  def("lv_nhanchia", "Toán lời văn nhân, chia", (L) => {
    const n = pick([2, 5]), k = R(2, 10), p = n * k;
    const t = pick(L === 1 ? [0, 1] : [0, 1, 2]);
    const T = [
      { text: "Mỗi ".concat(n === 2 ? "bàn có 2 bạn ngồi" : "hộp có 5 cái bánh", ". Hỏi ").concat(k, " ").concat(n === 2 ? "bàn có bao nhiêu bạn" : "hộp có bao nhiêu cái bánh", "?"), ans: p, expr: "".concat(n, " × ").concat(k), op: "×", hint: "Mỗi nhóm có số bằng nhau, hỏi <b>tất cả</b> → làm <b>phép nhân</b>." },
      { text: "Có ".concat(p, " ").concat(n === 2 ? "quả cam" : "quyển vở", ", chia đều cho ").concat(n, " bạn. Hỏi mỗi bạn được mấy ").concat(n === 2 ? "quả cam" : "quyển vở", "?"), ans: k, expr: "".concat(p, " : ").concat(n), op: ":", hint: "Chia <b>đều</b> thành các phần bằng nhau → làm <b>phép chia</b>." },
      { text: "Có ".concat(p, " học sinh xếp thành các hàng, mỗi hàng ").concat(n, " bạn. Hỏi xếp được mấy hàng?"), ans: k, expr: "".concat(p, " : ").concat(n), op: ":", hint: "Chia theo <b>nhóm</b>, mỗi nhóm " + n + " → làm <b>phép chia</b>." }
    ][t];
    return numQ({ text: T.text, answer: T.ans, explain: '<p class="hint">💡 '.concat(T.hint, "</p><p>Phép tính: <b>").concat(T.expr, " = ").concat(T.ans, "</b>.</p>"), wp: { type: T.op === "×" ? "nhan" : "chia", op: T.op, expr: T.expr, opts: ["+", M, "×", ":"], hint: T.hint }, meta: { n, k, op: T.op } }, 1, 50, [n + k, p + n]);
  });
  const SOLID = { cau: "Khối cầu", tru: "Khối trụ", lapphuong: "Khối lập phương", hop: "Khối hộp chữ nhật" };
  const REAL = [["Quả bóng", "cau"], ["Viên bi", "cau"], ["Quả cam", "cau"], ["Lon nước ngọt", "tru"], ["Hộp sữa bột tròn", "tru"], ["Khúc gỗ tròn", "tru"], ["Viên xúc xắc", "lapphuong"], ["Hộp bánh hình chữ nhật", "hop"]];
  def("hinh_khoi", "Khối trụ, khối cầu", (L) => {
    const keys = L === 1 ? ["cau", "tru"] : Object.keys(SOLID);
    if (L >= 2 && Math.random() < 0.5) {
      const it = pick(REAL.filter((r) => keys.includes(r[1])));
      return Q({ text: "".concat(it[0], " có dạng khối gì?"), answer: SOLID[it[1]], choices: shuffle(keys.map((k) => SOLID[k])), explain: "<p>".concat(it[0], " có dạng <b>").concat(SOLID[it[1]].toLowerCase(), "</b>.</p>") });
    }
    const t = pick(L === 1 ? keys : ["cau", "tru", "cau", "tru", "lapphuong", "hop"]);
    return Q({ text: "Hình dưới đây là khối gì?", visual: H.solid(t), answer: SOLID[t], choices: shuffle(keys.map((k) => SOLID[k])), explain: "<p>".concat(t === "cau" ? "Khối cầu tròn đều mọi phía, lăn được mọi hướng." : t === "tru" ? "Khối trụ có hai mặt đáy là hình tròn, thân thẳng." : t === "lapphuong" ? "Khối lập phương có 6 mặt là hình vuông bằng nhau." : "Khối hộp chữ nhật có 6 mặt là hình chữ nhật.", " Đây là <b>").concat(SOLID[t].toLowerCase(), "</b>.</p>") });
  });
  def("dv_chuc_tram", "Đơn vị, chục, trăm, nghìn", () => {
    const F = [["10 đơn vị = ? chục", 1], ["1 chục = ? đơn vị", 10], ["10 chục = ? trăm", 1], ["1 trăm = ? chục", 10], ["10 trăm = ? nghìn", 1], ["1 nghìn = ? trăm", 10]];
    const t = R(0, F.length + 1);
    if (t < F.length) return numQ({ text: F[t][0], answer: F[t][1], explain: "<p>10 đơn vị = 1 chục; 10 chục = 1 trăm; 10 trăm = 1 nghìn.</p>" }, 1, 100, [100]);
    const k = R(2, 9);
    if (t === F.length) return numQ({ text: "".concat(k, " trăm = ?"), answer: k * 100, explain: "<p>".concat(k, " trăm viết là <b>").concat(k * 100, "</b>.</p>") }, 10, 1e3, [k * 10, k * 1e3 > 1e3 ? k + 100 : k * 1e3]);
    return numQ({ text: "".concat(k, " chục = ?"), answer: k * 10, explain: "<p>".concat(k, " chục viết là <b>").concat(k * 10, "</b>.</p>") }, 10, 1e3, [k * 100]);
  });
  def("tron_tram_chuc", "Số tròn trăm, tròn chục", (L) => {
    const t = pick(L === 1 ? [0, 1] : [0, 1, 2, 3]);
    if (t === 0) {
      const k = R(1, 9);
      return numQ({ text: "Số tròn trăm liền sau ".concat(k * 100, " là:"), answer: (k + 1) * 100, explain: "<p>Các số tròn trăm: 100, 200, …, 1000. Sau ".concat(k * 100, " là <b>").concat((k + 1) * 100, "</b>.</p>") }, 100, 1e3, [k * 100 + 10, k * 100 + 1]);
    }
    if (t === 1) {
      const k = R(1, 9);
      return numQ({ text: 'Số "'.concat(TV.docSo(k * 100), '" viết là:'), answer: k * 100, explain: '<p>"'.concat(TV.docSo(k * 100), '" viết là <b>').concat(k * 100, "</b>.</p>") }, 10, 1e3, [k * 10, k * 100 + k]);
    }
    if (t === 2) {
      const c = R(11, 99) * 10;
      const ds = [c + R(1, 9), c - R(1, 9), c + 5].filter((x) => x % 10);
      return Q({ text: "Số nào là số tròn chục?", answer: c, distractors: ds, explain: "<p>Số tròn chục có chữ số hàng đơn vị là 0: <b>".concat(c, "</b>.</p>") });
    }
    if (Math.random() < 0.5) {
      const a2 = R(1, 9) * 100, b2 = R(1, 9) * 100;
      return cmpQ(a2, b2);
    }
    const a = R(11, 98) * 10;
    let b = pick([a + 10, a - 10, a + 100, a - 100, a]);
    if (b < 100 || b > 990) b = a + 10;
    return cmpQ(a, b);
  });
  def("so3cs", "Số có ba chữ số", (L) => {
    const n = R(101, 999), t3 = Math.floor(n / 100), c = Math.floor(n % 100 / 10), d = n % 10;
    const ds = [t3 * 100 + d * 10 + c, d * 100 + c * 10 + t3, t3 * 10 + c * 100 + d].filter((x) => x !== n && x >= 100 && x <= 999);
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([1, 2, 3]) : pick([2, 3, 4]);
    if (t === 0) return numQ({ text: "Hình dưới đây biểu diễn số nào?", visual: H.blocks(t3, c, d), answer: n, explain: "<p>".concat(t3, " tấm trăm, ").concat(c, " thanh chục, ").concat(d, " khối lẻ: <b>").concat(n, "</b>.</p>") }, 100, 999, ds);
    if (t === 1) return numQ({ text: "Số gồm ".concat(t3, " trăm, ").concat(c, " chục và ").concat(d, " đơn vị là:"), answer: n, explain: "<p>Viết lần lượt trăm – chục – đơn vị: <b>".concat(n, "</b>.</p>") }, 100, 999, ds);
    if (t === 2) return numQ({ text: 'Số "'.concat(TV.docSo(n), '" viết là:'), answer: n, explain: '<p>"'.concat(TV.docSo(n), '" viết là <b>').concat(n, "</b>.").concat(c === 0 ? ' Chữ "linh" nghĩa là hàng chục là 0.' : "", "</p>") }, 100, 999, ds);
    if (t === 3) {
      const m = c === 0 ? n : t3 * 100 + d;
      return Q({ text: "Số ".concat(m, " đọc là:"), answer: TV.docSo(m), distractors: [TV.docSo(m + 10 > 999 ? m - 10 : m + 10), TV.docSo(Math.floor(m / 100) * 100 + m % 10 * 10), TV.docSo(m === 999 ? 998 : m + 1)].filter((x) => x !== TV.docSo(m)), explain: "<p>".concat(m, " đọc là <b>").concat(TV.docSo(m), "</b>.</p>") });
    }
    return numQ({ text: "Số liền ".concat(Math.random() < 0.5 ? "sau" : "trước", " của ").concat(n, " là:").replace(/(sau|trước) của (\d+)/, (s, w) => s), answer: 0, explain: "" }, 0, 0);
  });
  const so3gen = SK.so3cs.gen;
  SK.so3cs.gen = (L) => {
    const q = so3gen(L);
    if (q.text.startsWith("Số liền")) {
      const n = R(101, 998), sau = Math.random() < 0.5, r = sau ? n + 1 : n - 1;
      return numQ({ text: "Số liền ".concat(sau ? "sau" : "trước", " của ").concat(n, " là:"), answer: r, explain: "<p>Số liền ".concat(sau ? "sau thì thêm 1" : "trước thì bớt 1", ": <b>").concat(r, "</b>.</p>") }, 100, 999, [sau ? n - 1 : n + 1, sau ? n + 10 : n - 10]);
    }
    return q;
  };
  def("tong_tcd", "Viết số thành tổng trăm, chục, đơn vị", (L) => {
    const n = R(101, 999), t3 = Math.floor(n / 100) * 100, c = Math.floor(n % 100 / 10) * 10, d = n % 10;
    const parts = [t3, c, d].filter((x) => x > 0);
    const ans = parts.join(" + ");
    if (L >= 2 && c > 0 && d > 0) return numQ({ text: "".concat(n, " = ").concat(t3, " + □ + ").concat(d), answer: c, explain: "<p>".concat(n, " gồm ").concat(t3 / 100, " trăm, ").concat(c / 10, " chục, ").concat(d, " đơn vị: ").concat(n, " = ").concat(t3, " + <b>").concat(c, "</b> + ").concat(d, ".</p>") }, 0, 900, [c / 10, c * 10 > 900 ? c + 1 : c * 10]);
    const wr = [[t3 / 10, c, d], [t3, c * 10, d], [t3 / 100, c / 10 || 0, d]].map((p) => p.filter((x) => x > 0).join(" + ")).filter((s) => s !== ans);
    return Q({ text: "Viết số ".concat(n, " thành tổng các trăm, chục, đơn vị:"), answer: ans, distractors: wr, explain: "<p>".concat(n, " gồm ").concat(t3 / 100, " trăm, ").concat(c / 10, " chục, ").concat(d, " đơn vị: <b>").concat(n, " = ").concat(ans, "</b>.</p>") });
  });
  def("sosanh1000", "So sánh các số có ba chữ số", (L) => {
    if (L === 1) {
      const a = R(100, 999);
      let b = pick([a + R(1, 9), a - R(1, 9), a + 10 * R(1, 5), a % 10 * 100 + Math.floor(a / 10) % 10 * 10 + Math.floor(a / 100), a]);
      if (b < 100 || b > 999) b = a + 1 > 999 ? a - 1 : a + 1;
      return cmpQ(a, b);
    }
    if (L === 2) return maxMinQ(distinct(4, 100, 999).map((x, i, arr) => i === 1 ? Math.floor(arr[0] / 100) * 100 + R(0, 99) : x).filter((x, i, a) => a.indexOf(x) === i).concat([]).slice(0, 4).length === 4 ? (() => {
      const s2 = /* @__PURE__ */ new Set([R(100, 999)]);
      const base2 = [...s2][0];
      s2.add(Math.floor(base2 / 100) * 100 + R(0, 99));
      while (s2.size < 4) s2.add(R(100, 999));
      return [...s2];
    })() : distinct(4, 100, 999), Math.random() < 0.5);
    const s = /* @__PURE__ */ new Set([R(100, 999)]);
    const base = [...s][0];
    while (s.size < 3) s.add(Math.floor(base / 100) * 100 + R(0, 99));
    while (s.size < 4) s.add(R(100, 999));
    return orderQ([...s], Math.random() < 0.5);
  });
  def("tia_so_1000", "Tia số đến 1000", (L) => {
    const step = L === 1 ? 100 : L === 2 ? 10 : pick([1, 10]);
    const cnt = 7;
    const start = step === 100 ? 0 : step === 10 ? R(10, 92) * 10 - (step === 10 ? 0 : 0) : R(100, 990);
    const st = step === 10 ? Math.min(start, 1e3 - 6 * 10) : step === 1 ? Math.min(start, 993) : 0;
    const startF = step === 100 ? pick([0, 100, 200, 300, 400]) : st;
    const hide = R(1, cnt - 2);
    return numQ({ text: 'Số nào ở ô "?" trên tia số?', visual: H.numberLine(startF, step, cnt, [hide], true), answer: startF + hide * step, explain: "<p>Mỗi vạch hơn vạch trước ".concat(step, '. Ô "?" là <b>').concat(startF + hide * step, "</b>.</p>") }, 0, 1e3);
  });
  def("do_dai", "Đề-xi-mét, mét, ki-lô-mét", (L) => {
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2, 3]) : pick([2, 3, 4]);
    if (t === 0) {
      const F = [["1 dm = ? cm", 10], ["1 m = ? dm", 10], ["1 m = ? cm", 100], ["1 km = ? m", 1e3]];
      const f = pick(F);
      return numQ({ text: f[0], answer: f[1], explain: "<p>1 dm = 10 cm; 1 m = 10 dm; 1 m = 100 cm; 1 km = 1000 m.</p>" }, 10, 1e3, [10, 100, 1e3].filter((x) => x !== f[1]));
    }
    if (t === 1) {
      const U = pick([["Chiếc bút chì dài khoảng 15", "cm"], ["Gang tay của em dài khoảng 1", "dm"], ["Chiếc bảng lớp dài khoảng 3", "m"], ["Quãng đường từ Thanh Hoá đến Sầm Sơn dài khoảng 16", "km"], ["Chiếc bàn học cao khoảng 7", "dm"], ["Cột cờ trường em cao khoảng 8", "m"], ["Quyển sách Toán dài khoảng 26", "cm"]]);
      return Q({ text: "".concat(U[0], " …"), answer: U[1], choices: shuffle(["cm", "dm", "m", "km"]), explain: "<p>Nghĩ xem vật dài cỡ nào: <b>".concat(U[0], " ").concat(U[1], "</b>.</p>") });
    }
    if (t === 2) {
      const k = R(2, 9);
      const F = pick([["".concat(k, " dm = ? cm"), k * 10], ["".concat(k, " m = ? dm"), k * 10], ["".concat(k, " m = ? cm"), k * 100]]);
      return numQ({ text: F[0], answer: F[1], explain: "<p>1 dm = 10 cm; 1 m = 10 dm = 100 cm. Vậy ".concat(F[0].replace("?", "<b>" + F[1] + "</b>"), ".</p>") }, 10, 1e3, [k, k * 10 === F[1] ? k * 100 : k * 10]);
    }
    if (t === 3) {
      const add = Math.random() < 0.5;
      const [a, b] = pair(add ? "+" : "-", add ? RANGES.r100.add : RANGES.r100.sub);
      const u = pick(["cm", "dm", "m", "km"]);
      const r = add ? a + b : a - b;
      return numQ({ text: "".concat(a, " ").concat(u, " ").concat(add ? "+" : M, " ").concat(b, " ").concat(u, " = ? ").concat(u), answer: r, explain: "<p>".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = ").concat(r, ", viết thêm đơn vị: <b>").concat(r, " ").concat(u, "</b>.</p>") }, 0, 100, [add ? r - 10 : r + 10]);
    }
    const pairs = pick([[1, "m", 90, "cm", 100], [1, "dm", 12, "cm", 10], [1, "m", 10, "dm", 10], [2, "m", 150, "cm", 200], [5, "dm", 50, "cm", 50]]);
    return cmpQ(pairs[4], pairs[2], ["".concat(pairs[0], " ").concat(pairs[1]), "".concat(pairs[2], " ").concat(pairs[3]), pairs[3]]);
  });
  def("tien", "Tiền Việt Nam", (L) => {
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([1, 2, 3]);
    if (t === 0) {
      const list = [];
      let s;
      do {
        list.length = 0;
        for (let i = 0; i < R(2, 4); i++) list.push(pick([100, 200, 500]));
        s = list.reduce((a, b) => a + b, 0);
      } while (s > 1e3);
      return numQ({ text: "Có tất cả bao nhiêu tiền? (đồng)", visual: H.money(list.sort((a, b) => b - a)), answer: s, explain: "<p>Đếm từ tờ lớn: ".concat(list.join(" + "), " = <b>").concat(s, " đồng</b>.</p>") }, 100, 1e3, [s + 100, s - 100, s + 200, s - 200, s + 300].filter((x) => x >= 100 && x <= 1e3));
    }
    if (t === 1) {
      const F = pick([[500, 100], [1e3, 500], [1e3, 200], [200, 100], [1e3, 100]]);
      return numQ({ text: "Tờ ".concat(F[0], " đồng đổi được mấy tờ ").concat(F[1], " đồng?"), answer: F[0] / F[1], explain: "<p>".concat(Array(F[0] / F[1]).fill(F[1]).join(" + "), " = ").concat(F[0], ". Đổi được <b>").concat(F[0] / F[1], " tờ</b>.</p>") }, 2, 10);
    }
    if (t === 2) {
      const p = R(1, 9) * 100;
      return numQ({ text: "Mua một cái bút giá ".concat(p, " đồng, em đưa cô bán hàng tờ 1000 đồng. Cô trả lại em bao nhiêu tiền? (đồng)"), answer: 1e3 - p, explain: "<p>1000 ".concat(M, " ").concat(p, " = <b>").concat(1e3 - p, " đồng</b>.</p>") }, 100, 1e3, [p]);
    }
    return wordProblem({ range: "r1000", types: LV_SET[L], meas: "dong", round100: true });
  });
  def("lv_dodai_tien", "Toán lời văn: độ dài, tiền", (L) => Math.random() < 0.6 ? wordProblem({ range: "r100", types: LV_SET[L], meas: pick(["cm", "m"]) }) : wordProblem({ range: "r1000", types: LV_SET[L], meas: "dong", round100: true }));
  def("cong_kn1000", "Cộng không nhớ trong phạm vi 1000", (L) => arith("+", { aMin: 100, aMax: 899, bMin: 10, bMax: 799, max: 999, carry: [0, 0] }, L), { pair: true });
  def("cong_nho1000", "Cộng có nhớ trong phạm vi 1000", (L) => arith("+", { aMin: 100, aMax: 899, bMin: 6, bMax: 799, max: 1e3, carry: [1, 1] }, L), { pair: true });
  def("tru_kn1000", "Trừ không nhớ trong phạm vi 1000", (L) => arith("-", { aMin: 120, aMax: 999, bMin: 10, bMax: 899, max: 999, carry: [0, 0] }, L), { pair: true });
  def("tru_nho1000", "Trừ có nhớ trong phạm vi 1000", (L) => arith("-", { aMin: 120, aMax: 999, bMin: 6, bMax: 899, max: 1e3, carry: [1, 1] }, L), { pair: true });
  def("nham_tron", "Tính nhẩm số tròn chục, tròn trăm", (L) => {
    const add = Math.random() < 0.5;
    let a, b;
    for (; ; ) {
      if (L === 1) {
        a = R(1, 9) * 100;
        b = R(1, 9) * 100;
      } else {
        a = R(11, 99) * 10;
        b = pick([R(1, 9) * 100, R(1, 9) * 10]);
      }
      if (!add && a < b) [a, b] = [b, a];
      if (add ? a + b > 1e3 || TV.countCarry(a, b) > 1 : a - b <= 0 || TV.countBorrow(a, b) > 1) continue;
      break;
    }
    const r = add ? a + b : a - b;
    return numQ({ text: "".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = ?"), short: "".concat(a, " ").concat(add ? "+" : M, " ").concat(b), answer: r, explain: "<p>Nhẩm theo trăm, chục: ".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = <b>").concat(r, "</b>.</p>"), meta: { a, b, op: add ? "+" : "-", r } }, 0, 1e3);
  }, { pair: true });
  def("cong_tru_1000", "Cộng, trừ trong phạm vi 1000", (L) => {
    const add = Math.random() < 0.5;
    return arith(add ? "+" : "-", add ? RANGES.r1000.add : RANGES.r1000.sub, L);
  }, { pair: true });
  def("lv1000", "Toán lời văn (phạm vi 1000)", (L) => wordProblem({ range: "r1000", types: LV_SET[L] }));
  def("lv1000n", "Toán lời văn không nhớ (phạm vi 1000)", (L) => wordProblem({ range: "r1000n", types: LV_SET[L] }));
  const CAT = [
    [["🍎", "Táo"], ["🍌", "Chuối"], ["🍊", "Cam"], ["🍇", "Nho"]],
    [["🐔", "Gà"], ["🦆", "Vịt"], ["🐷", "Lợn"], ["🐄", "Bò"]],
    [["⚽", "Bóng đá"], ["🏸", "Cầu lông"], ["🏊", "Bơi"], ["🎨", "Vẽ"]]
  ];
  const CATW = [
    { one: (l) => "quả ".concat(l.toLowerCase()), unit: "quả", loai: "Loại quả", all: "quả" },
    { one: (l) => "con ".concat(l.toLowerCase()), unit: "con", loai: "Con vật", all: "con vật" },
    { one: (l) => "bạn thích ".concat(l.toLowerCase()), unit: "bạn", loai: "Môn", all: "bạn" }
  ];
  def("kiem_dem", "Biểu đồ tranh, kiểm đếm", (L) => {
    const set = pick(CAT);
    let rows;
    do {
      rows = set.slice(0, L === 1 ? 3 : 4).map(([icon, label]) => ({ icon, label, n: R(2, 8) }));
    } while (new Set(rows.map((r) => r.n)).size !== rows.length);
    const vis = H.graph(rows, set === CAT[2] ? "Mỗi hình là 1 bạn thích môn đó" : set === CAT[1] ? "Mỗi hình là 1 con" : "Mỗi hình là 1 quả");
    const t = L === 1 ? pick([0, 1]) : L === 2 ? pick([0, 1, 2]) : pick([2, 3]);
    const r0 = pick(rows);
    const cw = CATW[CAT.indexOf(set)];
    if (t === 0) return numQ({ text: "Có bao nhiêu ".concat(cw.one(r0.label), "?"), visual: vis, answer: r0.n, explain: "<p>Đếm số hình ở hàng ".concat(r0.label, ": <b>").concat(r0.n, "</b>.</p>") }, 1, 10);
    if (t === 1) {
      const mx = Math.random() < 0.5;
      const s2 = rows.slice().sort((a, b) => mx ? b.n - a.n : a.n - b.n)[0];
      return Q({ text: cw.unit === "bạn" ? "Môn nào có ".concat(mx ? "nhiều" : "ít", " bạn thích nhất?") : "".concat(cw.loai, " nào có ").concat(mx ? "nhiều" : "ít", " nhất?"), visual: vis, answer: s2.label, choices: shuffle(rows.map((r) => r.label)), explain: "<p>Hàng ".concat(s2.label, " có ").concat(s2.n, " hình, ").concat(mx ? "nhiều" : "ít", " nhất.</p>") });
    }
    if (t === 2) {
      const [x, y] = TV.sample(rows, 2).sort((a, b) => b.n - a.n);
      return numQ({ text: "Số ".concat(cw.one(x.label), " nhiều hơn số ").concat(cw.one(y.label), " bao nhiêu ").concat(cw.unit, "?"), visual: vis, answer: x.n - y.n, explain: "<p>".concat(x.n, " ").concat(M, " ").concat(y.n, " = <b>").concat(x.n - y.n, "</b>.</p>") }, 0, 10, [x.n + y.n]);
    }
    const s = rows.reduce((a, r) => a + r.n, 0);
    return numQ({ text: "Biểu đồ có tất cả bao nhiêu ".concat(cw.all, "?"), visual: vis, answer: s, explain: "<p>".concat(rows.map((r) => r.n).join(" + "), " = <b>").concat(s, "</b>.</p>") }, 5, 40);
  });
  def("kha_nang", "Chắc chắn, có thể, không thể", () => {
    const cols = Object.keys(TV.BALL);
    const t = pick([0, 1, 2]);
    let counts = {}, target;
    if (t === 0) {
      const c = pick(cols);
      counts[c] = R(3, 7);
      target = c;
    } else if (t === 1) {
      const [c1, c2] = TV.sample(cols, 2);
      counts[c1] = R(2, 5);
      counts[c2] = R(2, 5);
      target = pick([c1, c2]);
    } else {
      const [c1, c2, c3] = TV.sample(cols, 3);
      counts[c1] = R(2, 5);
      counts[c2] = R(2, 4);
      target = c3;
    }
    const ans = ["chắc chắn", "có thể", "không thể"][t];
    return Q({ text: "Không nhìn vào túi, lấy ra 1 quả bóng. Việc lấy được bóng <b>".concat(target, "</b> là:"), visual: H.bag(counts), answer: ans, choices: ["chắc chắn", "có thể", "không thể"], explain: "<p>".concat(t === 0 ? "Trong túi chỉ có bóng ".concat(target, ", nên <b>chắc chắn</b> lấy được bóng ").concat(target, ".") : t === 1 ? "Trong túi có bóng ".concat(target, " và bóng màu khác, nên <b>có thể</b> lấy được bóng ").concat(target, ".") : "Trong túi không có bóng ".concat(target, ", nên <b>không thể</b> lấy được bóng ").concat(target, "."), "</p>") });
  });
  def("chon_phep", "Chọn phép tính đúng", (L) => {
    const q = wordProblem({ range: L === 1 ? "r20" : "r100", types: LV_SET[L] });
    return Q({ text: q.text + " <i>Phải làm phép tính nào?</i>", answer: q.wp.expr, choices: shuffle([q.wp.expr, q.wp.wrongExpr]), explain: q.explain, wp: q.wp, meta: q.meta, chooseOp: true });
  });
  def("lv_tong_hop", "Lời văn tổng hợp (chọn phép tính)", (L) => {
    const r = pick(["r20", "r100", "r100", "r1000"]);
    const meas = pick([null, null, "kg", "l", "cm"]);
    return wordProblem(Object.assign({ range: meas === "l" && r === "r1000" ? "r100" : r, types: LV_SET[L] }, meas ? { meas } : {}));
  });
})();
(function() {
  "use strict";
  const TV = window.TV;
  const B = (so, ten, tuan, sk, extra) => Object.assign({ so, ten, tuan, sk }, extra || {});
  TV.CT = [
    { id: 1, ten: "Ôn tập và bổ sung", icon: "🏝️", mau: "#5DCB61", hk: 1, bai: [
      B(1, "Ôn tập các số đến 100", 1, ["so100_cautao", "so100_sosanh"], { game: "blocks" }),
      B(2, "Tia số. Số liền trước, số liền sau", 1, ["lien_truoc_sau"]),
      B(3, "Các thành phần của phép cộng, phép trừ", 2, ["thanh_phan"]),
      B(4, "Hơn, kém nhau bao nhiêu", 2, ["hon_kem"]),
      B(5, "Ôn tập phép cộng, phép trừ (không nhớ) trong phạm vi 100", 3, ["cong_tru_kn100", "lv100n"], { wp: true }),
      B(6, "Luyện tập chung", 3, ["so100_cautao", "so100_sosanh", "lien_truoc_sau", "thanh_phan", "hon_kem", "cong_tru_kn100", "lv100n"])
    ] },
    { id: 2, ten: "Phép cộng, phép trừ (qua 10) trong phạm vi 20", icon: "🌋", mau: "#FF8A5B", hk: 1, bai: [
      B(7, "Phép cộng (qua 10) trong phạm vi 20", 4, ["cong_qua10"]),
      B(8, "Bảng cộng (qua 10)", 5, ["cong_qua10", "so_sanh_tong"]),
      B(9, "Bài toán về thêm, bớt một số đơn vị", 5, ["lv20a"], { wp: true }),
      B(10, "Luyện tập chung", 6, ["cong_qua10", "so_sanh_tong", "lv20a"]),
      B(11, "Phép trừ (qua 10) trong phạm vi 20", 6, ["tru_qua10"]),
      B(12, "Bảng trừ (qua 10)", 7, ["tru_qua10", "bang_cong_tru"]),
      B(13, "Bài toán về nhiều hơn, ít hơn một số đơn vị", 7, ["lv20_ss"], { wp: true }),
      B(14, "Luyện tập chung", 8, ["bang_cong_tru", "tinh_2dau", "lv20", "lv20_ss"])
    ] },
    { id: 3, ten: "Làm quen với khối lượng, dung tích", icon: "⚖️", mau: "#B37CFF", hk: 1, bai: [
      B(15, "Ki-lô-gam", 9, ["kg"]),
      B(16, "Lít", 9, ["lit"]),
      B(17, "Thực hành và trải nghiệm với các đơn vị ki-lô-gam, lít", 9, ["kg", "lit"]),
      B(18, "Luyện tập chung", 10, ["kg", "lit", "lv_kgl"], { wp: true })
    ] },
    { id: 4, ten: "Phép cộng, phép trừ (có nhớ) trong phạm vi 100", icon: "🚀", mau: "#3DB9F5", hk: 1, bai: [
      B(19, "Phép cộng (có nhớ) số có hai chữ số với số có một chữ số", 10, ["cong_nho_21"]),
      B(20, "Phép cộng (có nhớ) số có hai chữ số với số có hai chữ số", 11, ["cong_nho_22"]),
      B(21, "Luyện tập chung", 11, ["cong_nho_21", "cong_nho_22", "lv100a"], { wp: true }),
      B(22, "Phép trừ (có nhớ) số có hai chữ số cho số có một chữ số", 12, ["tru_nho_21"]),
      B(23, "Phép trừ (có nhớ) số có hai chữ số cho số có hai chữ số", 13, ["tru_nho_22"]),
      B(24, "Luyện tập chung", 14, ["cong_tru_100", "lv100", "chon_phep"], { wp: true })
    ] },
    { id: 5, ten: "Làm quen với hình phẳng", icon: "📐", mau: "#FFB627", hk: 1, bai: [
      B(25, "Điểm, đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng", 14, ["loai_duong", "thang_hang"]),
      B(26, "Đường gấp khúc. Hình tứ giác", 15, ["gap_khuc", "tu_giac"]),
      B(27, "Thực hành gấp, cắt, ghép, xếp hình. Vẽ đoạn thẳng", 15, ["tu_giac", "loai_duong"]),
      B(28, "Luyện tập chung", 15, ["loai_duong", "thang_hang", "gap_khuc", "tu_giac"])
    ] },
    { id: 6, ten: "Ngày – giờ, giờ – phút, ngày – tháng", icon: "⏰", mau: "#FF5E7E", hk: 1, bai: [
      B(29, "Ngày – giờ, giờ – phút", 16, ["doc_gio", "ngay_gio", "gio_chieu"], { game: "clock" }),
      B(30, "Ngày – tháng", 16, ["lich"]),
      B(31, "Thực hành và trải nghiệm xem đồng hồ, xem lịch", 16, ["doc_gio", "lich"], { game: "clock" }),
      B(32, "Luyện tập chung", 17, ["doc_gio", "ngay_gio", "gio_chieu", "lich"])
    ] },
    { id: 7, ten: "Ôn tập học kì 1", icon: "🏆", mau: "#23A6A0", hk: 1, on: true, bai: [
      B(33, "Ôn tập phép cộng, phép trừ trong phạm vi 20, 100", 17, ["bang_cong_tru", "cong_tru_100", "tinh_2dau", "lv100", "chon_phep"], { wp: true }),
      B(34, "Ôn tập hình phẳng", 18, ["loai_duong", "thang_hang", "gap_khuc", "tu_giac"]),
      B(35, "Ôn tập đo lường", 18, ["kg", "lit", "doc_gio", "lich", "lv_kgl"]),
      B(36, "Ôn tập chung", 18, ["so100_sosanh", "bang_cong_tru", "cong_tru_100", "gap_khuc", "doc_gio", "lv100"])
    ] },
    { id: 8, ten: "Phép nhân, phép chia", icon: "🍭", mau: "#FF7EB6", hk: 2, bai: [
      B(37, "Phép nhân", 19, ["y_nghia_nhan"]),
      B(38, "Thừa số, tích", 19, ["thua_so_tich"]),
      B(39, "Bảng nhân 2", 20, ["bang_nhan_2"]),
      B(40, "Bảng nhân 5", 20, ["bang_nhan_5"]),
      B(41, "Phép chia", 21, ["y_nghia_chia"]),
      B(42, "Số bị chia, số chia, thương", 21, ["thanh_phan_chia"]),
      B(43, "Bảng chia 2", 21, ["bang_chia_2"]),
      B(44, "Bảng chia 5", 22, ["bang_chia_5"]),
      B(45, "Luyện tập chung", 22, ["nhan_chia_25", "lv_nhanchia", "thua_so_tich", "thanh_phan_chia"])
    ] },
    { id: 9, ten: "Làm quen với hình khối", icon: "🧊", mau: "#4FC3D9", hk: 2, bai: [
      B(46, "Khối trụ, khối cầu", 23, ["hinh_khoi"]),
      B(47, "Luyện tập chung", 23, ["hinh_khoi", "tu_giac"])
    ] },
    { id: 10, ten: "Các số trong phạm vi 1000", icon: "🏰", mau: "#8C6CF0", hk: 2, bai: [
      B(48, "Đơn vị, chục, trăm, nghìn", 24, ["dv_chuc_tram"], { game: "blocks" }),
      B(49, "Các số tròn trăm, tròn chục", 24, ["tron_tram_chuc"]),
      B(50, "So sánh các số tròn trăm, tròn chục", 25, ["tron_tram_chuc"]),
      B(51, "Số có ba chữ số", 25, ["so3cs"], { game: "blocks" }),
      B(52, "Viết số thành tổng các trăm, chục, đơn vị", 26, ["tong_tcd"]),
      B(53, "So sánh các số có ba chữ số", 26, ["sosanh1000", "tia_so_1000"]),
      B(54, "Luyện tập chung", 27, ["so3cs", "tong_tcd", "sosanh1000", "tia_so_1000"])
    ] },
    { id: 11, ten: "Độ dài và đơn vị đo độ dài. Tiền Việt Nam", icon: "📏", mau: "#F2994A", hk: 2, bai: [
      B(55, "Đề-xi-mét. Mét. Ki-lô-mét", 27, ["do_dai"]),
      B(56, "Giới thiệu tiền Việt Nam", 27, ["tien"], { game: "shop" }),
      B(57, "Thực hành và trải nghiệm đo độ dài", 28, ["do_dai", "gap_khuc"]),
      B(58, "Luyện tập chung", 28, ["do_dai", "tien", "lv_dodai_tien"], { wp: true })
    ] },
    { id: 12, ten: "Phép cộng, phép trừ trong phạm vi 1000", icon: "🎡", mau: "#2DB57A", hk: 2, bai: [
      B(59, "Phép cộng (không nhớ) trong phạm vi 1000", 28, ["cong_kn1000"]),
      B(60, "Phép cộng (có nhớ) trong phạm vi 1000", 29, ["cong_nho1000"]),
      B(61, "Phép trừ (không nhớ) trong phạm vi 1000", 29, ["tru_kn1000", "lv1000n"]),
      B(62, "Phép trừ (có nhớ) trong phạm vi 1000", 30, ["tru_nho1000"]),
      B(63, "Luyện tập chung", 31, ["cong_tru_1000", "lv1000"], { wp: true })
    ] },
    { id: 13, ten: "Làm quen với yếu tố thống kê, xác suất", icon: "🎲", mau: "#E65A9A", hk: 2, bai: [
      B(64, "Thu thập, phân loại, kiểm đếm số liệu", 31, ["kiem_dem"]),
      B(65, "Biểu đồ tranh", 31, ["kiem_dem"]),
      B(66, "Chắc chắn, có thể, không thể", 32, ["kha_nang"]),
      B(67, "Thực hành và trải nghiệm thu thập, phân loại, kiểm đếm số liệu", 32, ["kiem_dem", "kha_nang"])
    ] },
    { id: 14, ten: "Ôn tập cuối năm", icon: "👑", mau: "#F2C230", hk: 2, on: true, bai: [
      B(68, "Ôn tập các số trong phạm vi 1000", 32, ["so3cs", "tong_tcd", "sosanh1000"]),
      B(69, "Ôn tập phép cộng, phép trừ trong phạm vi 100", 33, ["bang_cong_tru", "cong_tru_100", "lv100"]),
      B(70, "Ôn tập phép cộng, phép trừ trong phạm vi 1000", 33, ["cong_tru_1000", "nham_tron", "lv1000"], { wp: true }),
      B(71, "Ôn tập phép nhân, phép chia", 34, ["nhan_chia_25", "lv_nhanchia"]),
      B(72, "Ôn tập hình học", 34, ["loai_duong", "thang_hang", "gap_khuc", "tu_giac", "hinh_khoi"]),
      B(73, "Ôn tập đo lường", 35, ["kg", "lit", "do_dai", "tien", "doc_gio", "lich"]),
      B(74, "Ôn tập kiểm đếm số liệu và lựa chọn khả năng", 35, ["kiem_dem", "kha_nang"]),
      B(75, "Ôn tập chung", 35, ["so3cs", "cong_tru_1000", "nhan_chia_25", "do_dai", "lv_tong_hop"])
    ] }
  ];
  TV.allBai = () => TV.CT.flatMap((c) => c.bai.map((b) => Object.assign({ cd: c }, b)));
  TV.findBai = (so) => TV.allBai().find((b) => b.so === so);
  TV.baiOfWeek = (w) => {
    const all = TV.allBai();
    return all.filter((b) => b.tuan <= w).pop() || all[0];
  };
  TV.DE = {
    hk1: { ten: "Kiểm tra cuối học kì 1", sk: ["so100_sosanh", "lien_truoc_sau", "thanh_phan", "bang_cong_tru", "cong_tru_100", "tinh_2dau", "lv100", "lv20_ss", "kg", "lit", "gap_khuc", "loai_duong", "tu_giac", "doc_gio", "lich", "lv_kgl"] },
    hk2: { ten: "Kiểm tra giữa học kì 2", sk: ["y_nghia_nhan", "bang_nhan_2", "bang_nhan_5", "bang_chia_2", "bang_chia_5", "lv_nhanchia", "hinh_khoi", "so3cs", "tong_tcd", "sosanh1000", "tron_tram_chuc", "thanh_phan_chia"] },
    nam: { ten: "Kiểm tra cuối năm", sk: ["so3cs", "sosanh1000", "tong_tcd", "cong_tru_100", "cong_tru_1000", "nham_tron", "nhan_chia_25", "lv_nhanchia", "lv1000", "lv100", "do_dai", "tien", "doc_gio", "lich", "gap_khuc", "hinh_khoi", "kiem_dem", "kha_nang"] }
  };
})();
(function() {
  "use strict";
  const TV = window.TV, H = TV.H;
  const { $, h, R, pick, shuffle } = TV;
  TV.GAMES = {
    balloon: { ten: "Bắn bóng bay", icon: "🎈", mo: "Chạm vào quả bóng có đáp án đúng" },
    fish: { ten: "Câu cá", icon: "🎣", mo: "Câu con cá mang đáp án đúng" },
    race: { ten: "Đua xe", icon: "🏎️", mo: "Trả lời đúng để xe tăng tốc, về đích trước xe xanh" },
    boss: { ten: "Đánh Quái Mây", icon: "👾", mo: "Mỗi câu đúng là một cú đánh. Em có 3 trái tim" },
    memory: { ten: "Lật thẻ", icon: "🃏", mo: "Lật hai thẻ: phép tính và kết quả của nó" },
    detective: { ten: "Thám tử lời văn", icon: "🕵️", mo: "Bước 1 chọn phép tính, bước 2 mới tính" },
    clock: { ten: "Quay kim đồng hồ", icon: "🕰️", mo: "Kéo kim để đồng hồ chỉ đúng giờ" },
    shop: { ten: "Cửa hàng", icon: "🛒", mo: "Chọn tờ tiền trả vừa đúng giá" },
    blocks: { ten: "Xếp khối số", icon: "🧱", mo: "Thêm tấm trăm, thanh chục, khối lẻ để được số" }
  };
  let cleanup = [];
  const onClean = (fn) => cleanup.push(fn);
  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    onClean(() => clearTimeout(t));
    return t;
  };
  TV.stopGame = () => {
    cleanup.forEach((f) => {
      try {
        f();
      } catch (e) {
      }
    });
    cleanup = [];
  };
  function shell(title, total) {
    TV.stopGame();
    const root = $("#app");
    root.innerHTML = "";
    const el = h('<div class="game">\n      <div class="gbar">\n        <button class="ibtn quit" aria-label="Thoát">✕</button>\n        <div class="gtitle">'.concat(title, '</div>\n        <div class="dots">').concat(Array.from({ length: total }, () => "<i></i>").join(""), '</div>\n        <div class="gscore">⭐ <b>0</b></div>\n      </div>\n      <div class="qcard"></div>\n      <div class="area"></div>\n    </div>'));
    root.appendChild(el);
    const g = { el, card: $(".qcard", el), area: $(".area", el), i: 0, ok: 0, opOk: 0, total, wrongs: [], log: [], t0: Date.now(), paused: false, busy: false };
    $(".quit", el).onclick = () => {
      TV.sfx("tap");
      const was = g.paused;
      g.paused = true;
      TV.confirmBox("Dừng chơi và quay lại?", () => {
        TV.stopGame();
        TV.back();
      }, () => {
        g.paused = was;
      });
    };
    g.dot = (ok) => {
      const d = TV.$$(".dots i", el)[g.i];
      if (d) d.className = ok ? "ok" : "bad";
    };
    g.score = () => {
      $(".gscore b", el).textContent = g.ok;
    };
    return g;
  }
  function showQ(g, q, extraHtml) {
    g.card.innerHTML = '<div class="qtext">'.concat(q.text, "</div>").concat(q.visual ? '<div class="qvis">'.concat(q.visual, "</div>") : "").concat(extraHtml || "", "\n      ").concat(TV.canSpeak() ? '<button class="ibtn speak" aria-label="Đọc đề">🔊</button>' : "");
    const sp = $(".speak", g.card);
    if (sp) sp.onclick = () => TV.speak(q.text);
    if (TV.DB.settings.voice && TV.DB.settings.autoRead && TV.canSpeak()) TV.speak(q.text);
  }
  const choiceHtml = (c) => c.startsWith("<svg") ? c : TV.esc(c);
  TV.choiceHtml = choiceHtml;
  function answer(g, q, ok, cont, opts) {
    opts = opts || {};
    TV.record(q.skill, ok, q);
    g.log.push({ skill: q.skill, ok });
    g.dot(ok);
    g.busy = true;
    const go = () => {
      g.busy = false;
      cont();
    };
    if (ok) {
      g.ok++;
      g.score();
      TV.sfx("ok");
      TV.bi("happy");
      later(go, opts.delay || 500);
    } else {
      g.wrongs.push(q);
      TV.sfx("bad");
      TV.bi("sad");
      g.paused = true;
      TV.explainBox(q, () => {
        g.paused = false;
        go();
      });
    }
  }
  function finish(g, done, extra) {
    TV.stopGame();
    const acc = g.total ? g.ok / g.total : 0;
    done(Object.assign({ total: g.total, ok: g.ok, acc, wrongs: g.wrongs, log: g.log, ms: Date.now() - g.t0 }, extra || {}));
  }
  function numpad(container, onSubmit, maxLen) {
    const box = h('<div class="numpad"><div class="npv" aria-live="polite"> </div><div class="npk">\n      '.concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button data-k="'.concat(n, '">').concat(n, "</button>")).join(""), '\n      <button data-k="del" class="np-del" aria-label="Xoá">⌫</button><button data-k="0">0</button><button data-k="ok" class="np-ok">✓</button></div></div>'));
    let v = "", locked = false;
    const show = () => {
      $(".npv", box).textContent = v || " ";
    };
    const submit = () => {
      if (!v || locked) return;
      locked = true;
      box.classList.add("locked");
      const val = v;
      v = "";
      show();
      onSubmit(val);
    };
    box.addEventListener("click", (e) => {
      const k = e.target.closest("button");
      if (!k || locked) return;
      TV.sfx("tap");
      const key = k.dataset.k;
      if (key === "del") v = v.slice(0, -1);
      else if (key === "ok") {
        submit();
        return;
      } else if (v.length < (maxLen || 4)) v = (v === "0" ? "" : v) + key;
      show();
    });
    const kb = (e) => {
      if (!document.body.contains(box) || locked || document.querySelector(".overlay")) return;
      if (/^\d$/.test(e.key)) {
        if (v.length < (maxLen || 4)) v = (v === "0" ? "" : v) + e.key;
        show();
      } else if (e.key === "Backspace") {
        v = v.slice(0, -1);
        show();
      } else if (e.key === "Enter") submit();
    };
    document.addEventListener("keydown", kb);
    onClean(() => document.removeEventListener("keydown", kb));
    container.appendChild(box);
    return box;
  }
  TV.numpad = numpad;
  function choiceButtons(container, q, onPick, noFeedback) {
    const wrap = h('<div class="choices '.concat(q.svgChoices ? "svgc" : "", " n").concat(q.choices.length, '"></div>'));
    q.choices.forEach((c, i) => {
      const b = h('<button class="cbtn c'.concat(i, '">').concat(choiceHtml(c), "</button>"));
      if (c.startsWith("<svg")) b.setAttribute("aria-label", "Phương án " + (i + 1));
      b.onclick = () => {
        if (wrap.dataset.lock) return;
        wrap.dataset.lock = 1;
        if (noFeedback) b.classList.add("picked");
        else {
          b.classList.add(c === q.answer ? "right" : "wrong");
          if (c !== q.answer) {
            const rb = [...wrap.children][q.choices.indexOf(q.answer)];
            if (rb) rb.classList.add("right");
          }
        }
        onPick(c);
      };
      wrap.appendChild(b);
    });
    container.appendChild(wrap);
    return wrap;
  }
  function balloon(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add("sky-area");
    let q, balls = [], raf, last;
    const cols = ["#FF5E7E", "#FFC93C", "#3DB9F5", "#5DCB61", "#B37CFF"];
    function round() {
      if (g.i >= g.total) return finish(g, done);
      q = cfg.next();
      showQ(g, q);
      g.area.querySelectorAll(".balloon").forEach((b) => b.remove());
      const W = g.area.clientWidth, Hh = g.area.clientHeight;
      const n = q.choices.length, slot = W / n;
      balls = shuffle(q.choices).map((c, i) => {
        const el = h('<button class="balloon" style="--c:'.concat(cols[(i + g.i) % cols.length], '"><span>').concat(choiceHtml(c), "</span></button>"));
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
      if (ok) {
        balls.forEach((x) => x.done = true);
        b.el.classList.add("popped");
        TV.sfx("pop");
        TV.confetti(r.left + r.width / 2, r.top + r.height / 3);
      } else {
        b.done = true;
        b.el.classList.add("flop");
      }
      answer(g, q, ok, () => {
        g.i++;
        round();
      }, { delay: 600 });
      if (!ok) balls.forEach((x) => x.done = true);
    }
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1e3) : 0;
      last = t;
      if (!g.paused) {
        const Hh = g.area.clientHeight;
        balls.forEach((b) => {
          if (!b.done) {
            b.y -= b.v * dt;
            if (b.y < -150) b.y = Hh + 20;
          }
          b.ph += dt * 2;
          b.el.style.transform = "translate(".concat(b.x + Math.sin(b.ph) * 8 * b.z, "px, ").concat(b.y, "px) scale(").concat(b.z, ")");
        });
      }
      raf = requestAnimationFrame(tick);
    }
    onClean(() => cancelAnimationFrame(raf));
    round();
    raf = requestAnimationFrame(tick);
  }
  function fish(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add("pond");
    g.area.innerHTML = '<div class="boat">🛶<div class="line"></div></div>';
    let q, fishes = [], raf, last;
    const cols = ["#FF8A5B", "#FFC93C", "#B37CFF", "#FF7EB6", "#4FC3D9"];
    function round() {
      if (g.i >= g.total) return finish(g, done);
      q = cfg.next();
      showQ(g, q);
      g.area.querySelectorAll(".fish").forEach((f) => f.remove());
      const W = g.area.clientWidth, Hh = g.area.clientHeight;
      const n = q.choices.length;
      fishes = shuffle(q.choices).map((c, i) => {
        const dir = i % 2 ? -1 : 1;
        const el = h('<button class="fish '.concat(dir < 0 ? "left" : "", '" style="--c:').concat(cols[(i + g.i) % cols.length], '">\n          <svg viewBox="0 0 120 60" class="fbody"><path d="M10 30 q40 -34 86 0 q-46 34 -86 0z" fill="var(--c)" stroke="#23305C" stroke-width="4"/><path d="M96 30 l20 -16 v32z" fill="var(--c)" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/><circle cx="28" cy="26" r="5" fill="#23305C"/></svg>\n          <span>').concat(choiceHtml(c), "</span></button>"));
        g.area.appendChild(el);
        const f = { el, c, dir, x: R(0, Math.max(10, W - 140)), y: 70 + i * (Hh - 130) / Math.max(1, n - 1) * 0.9, v: (30 + R(0, 25) + g.i * 2) * dir };
        el.onclick = () => catchF(f);
        return f;
      });
    }
    function catchF(f) {
      if (g.paused || f.done) return;
      fishes.forEach((x) => x.done = true);
      const ok = f.c === q.answer;
      const line = $(".line", g.area);
      line.style.height = f.y + 20 + "px";
      const boat = $(".boat", g.area);
      boat.style.left = f.x + 40 + "px";
      TV.sfx("splash");
      later(() => {
        if (ok) {
          f.el.classList.add("caught");
          const r = f.el.getBoundingClientRect();
          TV.confetti(r.left + 60, r.top);
        } else f.el.classList.add("escape");
        line.style.height = "0px";
        answer(g, q, ok, () => {
          g.i++;
          round();
        }, { delay: 700 });
      }, 380);
    }
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1e3) : 0;
      last = t;
      if (!g.paused) {
        const W = g.area.clientWidth;
        fishes.forEach((f) => {
          if (!f.done) {
            f.x += f.v * dt;
            if (f.x > W) f.x = -140;
            if (f.x < -140) f.x = W;
          }
          f.el.style.transform = "translate(".concat(f.x, "px, ").concat(f.y, "px)");
        });
      }
      raf = requestAnimationFrame(tick);
    }
    onClean(() => cancelAnimationFrame(raf));
    round();
    raf = requestAnimationFrame(tick);
  }
  const car = (col) => '<svg viewBox="0 0 90 44" class="car"><path d="M6 30 q2 -14 20 -16 l12 -10 h22 l14 12 q12 2 12 14 v6 h-80z" fill="'.concat(col, '" stroke="#23305C" stroke-width="3.5" stroke-linejoin="round"/><path d="M40 8 h18 l10 9 h-28z" fill="#CFF1FF" stroke="#23305C" stroke-width="2.5"/><circle cx="24" cy="36" r="7" fill="#23305C"/><circle cx="68" cy="36" r="7" fill="#23305C"/><circle cx="24" cy="36" r="2.5" fill="#fff"/><circle cx="68" cy="36" r="2.5" fill="#fff"/></svg>');
  function race(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add("race-area");
    const track = h('<div class="track"><div class="lane"><div class="racer me">'.concat(car("#FF5E7E"), '</div></div><div class="lane"><div class="racer cpu">').concat(car("#3DB9F5"), '</div></div><div class="flag">🏁</div></div>'));
    const ansBox = h('<div class="ansbox"></div>');
    g.area.append(track, ansBox);
    const lvl = cfg.level || 1;
    const secPer = [0, 11, 8.5, 6.5][lvl];
    let me = 0, cpu = 0, raf, last, over = false, q, won = null;
    function round() {
      if (g.i >= g.total || over) return end();
      q = cfg.next();
      showQ(g, q);
      ansBox.innerHTML = "";
      choiceButtons(ansBox, q, (c) => {
        const ok = c === q.answer;
        if (ok) {
          me += 1 / g.total;
          TV.sfx("vroom");
        }
        answer(g, q, ok, () => {
          g.i++;
          round();
        }, { delay: 450 });
      });
    }
    function end() {
      if (over) return;
      over = true;
      if (won === null) won = me >= cpu;
      TV.sfx(won ? "win" : "lose");
      later(() => finish(g, done, { raceWon: won }), 900);
    }
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1e3) : 0;
      last = t;
      if (!g.paused && !over) {
        cpu += dt / (secPer * g.total);
        if (cpu >= 1 && won === null) {
          won = false;
          cpu = 1;
        }
        if (me >= 1 - 1e-9 && won === null) won = true;
      }
      const W = track.clientWidth - 110;
      $(".me", track).style.transform = "translateX(".concat(Math.min(1, me) * W, "px)");
      $(".cpu", track).style.transform = "translateX(".concat(Math.min(1, cpu) * W, "px)");
      raf = requestAnimationFrame(tick);
    }
    onClean(() => cancelAnimationFrame(raf));
    round();
    raf = requestAnimationFrame(tick);
  }
  function boss(cfg, done) {
    const hits = cfg.n;
    const g = shell(cfg.title, hits + 2);
    g.total = 0;
    g.area.classList.add("boss-area");
    const stage = h('<div class="stage"><div class="hero">'.concat(H.bi("happy"), '</div><div class="hp"><div class="hpbar"><i></i></div><div class="hearts">❤️❤️❤️</div></div><div class="mon">').concat(H.monster(), "</div></div>"));
    const ansBox = h('<div class="ansbox"></div>');
    g.area.append(stage, ansBox);
    let hp = hits, lives = 3, q;
    const upd = () => {
      $(".hpbar i", stage).style.width = hp / hits * 100 + "%";
      $(".hearts", stage).textContent = "❤️".repeat(lives) + "🤍".repeat(3 - lives);
    };
    function round() {
      if (hp <= 0 || lives <= 0) return end();
      q = cfg.next();
      showQ(g, q);
      ansBox.innerHTML = "";
      const typed = q.numeric && (cfg.level || 1) >= 2 && !q.svgChoices;
      const handle = (ok) => {
        g.total++;
        if (ok) {
          hp--;
          const m = $(".mon", stage);
          m.innerHTML = H.monster(true);
          m.classList.remove("shake");
          void m.offsetWidth;
          m.classList.add("shake");
          TV.sfx("hit");
          later(() => {
            m.innerHTML = H.monster(false);
          }, 450);
        } else {
          lives--;
          stage.classList.remove("flash");
          void stage.offsetWidth;
          stage.classList.add("flash");
        }
        upd();
        answer(g, q, ok, () => {
          g.i++;
          round();
        }, { delay: 550 });
      };
      if (typed) numpad(ansBox, (v) => handle(v === q.answer), 4);
      else choiceButtons(ansBox, q, (c) => handle(c === q.answer));
    }
    function end() {
      const won = hp <= 0;
      TV.sfx(won ? "win" : "lose");
      if (won) $(".mon", stage).classList.add("gone");
      later(() => finish(g, done, { bossWon: won }), 900);
    }
    upd();
    round();
  }
  function memory(cfg, done) {
    const PAIRS = 6;
    const qs = [];
    const seenA = /* @__PURE__ */ new Set();
    let guard = 0;
    while (qs.length < PAIRS && guard++ < 400) {
      const q = cfg.next();
      if (!q.short || seenA.has(q.answer)) continue;
      seenA.add(q.answer);
      qs.push(q);
    }
    const g = shell(cfg.title, qs.length);
    g.card.innerHTML = '<div class="qtext">Tìm cặp: phép tính và kết quả của nó</div>';
    const cards = shuffle(qs.flatMap((q, i) => [{ i, t: q.short }, { i, t: q.answer }]));
    const grid = h('<div class="mgrid"></div>');
    let open = [], miss = 0, matched = 0, lock = false;
    cards.forEach((c) => {
      const el = h('<button class="mcard"><div class="mi"><div class="mf">?</div><div class="mb">'.concat(TV.esc(c.t), "</div></div></button>"));
      el.onclick = () => {
        if (lock || el.classList.contains("up")) return;
        TV.sfx("tap");
        el.classList.add("up");
        open.push({ el, c });
        if (open.length === 2) {
          lock = true;
          const [a, b] = open;
          if (a.c.i === b.c.i) {
            later(() => {
              a.el.classList.add("done");
              b.el.classList.add("done");
              TV.sfx("ok");
              TV.record(qs[a.c.i].skill, true, qs[a.c.i]);
              g.ok++;
              g.score();
              g.dot(true);
              g.i++;
              matched++;
              open = [];
              lock = false;
              if (matched === qs.length) later(() => finish(g, done, { memMiss: miss, acc: Math.max(0, 1 - miss / (qs.length * 2)) }), 600);
            }, 350);
          } else {
            miss++;
            later(() => {
              a.el.classList.remove("up");
              b.el.classList.remove("up");
              TV.sfx("bad");
              open = [];
              lock = false;
            }, 900);
          }
        }
      };
      grid.appendChild(el);
    });
    g.area.appendChild(grid);
  }
  function detective(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    g.area.classList.add("det-area");
    let q, opOk;
    const OPN = { "+": "Cộng", "−": "Trừ", "×": "Nhân", ":": "Chia" };
    function round() {
      if (g.i >= g.total) return finish(g, done, { opAcc: g.opOk / g.total });
      q = cfg.next();
      delete g.area.dataset.lock;
      showQ(g, q);
      g.area.innerHTML = '<div class="step"><div class="stepno">Bước 1</div><div>Muốn tìm câu trả lời, em làm phép tính gì?</div></div><div class="opbtns"></div>';
      const box = $(".opbtns", g.area);
      const opts = q.wp.opts.length > 2 ? q.wp.opts : ["+", "−"];
      opts.forEach((o) => {
        const b = h('<button class="opbtn"><span class="big">'.concat(o, "</span>").concat(OPN[o], "</button>"));
        b.onclick = () => pickOp(o, b);
        box.appendChild(b);
      });
    }
    function pickOp(o, btn) {
      if (g.area.dataset.lock || g.paused) return;
      g.area.dataset.lock = 1;
      opOk = o === q.wp.op;
      TV.recordOp(q.wp.type, opOk);
      if (opOk) {
        g.opOk++;
        btn.classList.add("right");
        TV.sfx("ok");
        TV.bi("happy");
        later(step2, 500);
      } else {
        btn.classList.add("wrong");
        TV.sfx("bad");
        TV.bi("sad");
        g.paused = true;
        TV.modal('<h3>Chưa đúng phép tính rồi!</h3><p class="hint">💡 '.concat(q.wp.hint, "</p>").concat(q.wp.c ? "<p>Số <b>".concat(q.wp.c, "</b> là số thừa: gạch đi, không dùng.</p>") : "").concat(q.wp.bar ? H.bar(q.wp.bar) : "", "<p>Phải làm phép <b>").concat(OPN[q.wp.op].toLowerCase(), "</b>: <b>").concat(q.wp.expr, "</b>.</p>"), "Em hiểu rồi", () => {
          g.paused = false;
          step2();
        }, "sad");
      }
    }
    function step2() {
      const typed = (cfg.level || 1) >= 2;
      g.area.innerHTML = '<div class="step"><div class="stepno">Bước 2</div><div>Tính: <b class="expr">'.concat(q.wp.expr, ' = ?</b></div></div><div class="s2"></div>');
      const box = $(".s2", g.area);
      const res = (ok) => {
        const both = ok && opOk;
        if (ok && !opOk) {
          TV.record(q.skill, false, q);
          g.log.push({ skill: q.skill, ok: false });
          g.dot(false);
          g.wrongs.push(q);
          TV.sfx("ok");
          later(() => {
            g.i++;
            round();
          }, 600);
          return;
        }
        answer(g, q, both, () => {
          g.i++;
          round();
        }, { delay: 600 });
      };
      if (typed) numpad(box, (v) => res(v === q.answer), 4);
      else choiceButtons(box, q, (c) => res(c === q.answer));
    }
    round();
  }
  function clock(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    const lvl = cfg.level || 1;
    let target, mins = 0;
    g.area.innerHTML = '<div class="clockwrap"><div class="bigclock"></div><div class="clockside"><div class="readout"></div>\n      <div class="cbtns"><button class="btn sm" data-d="-60">− 1 giờ</button><button class="btn sm" data-d="60">+ 1 giờ</button><button class="btn sm" data-d="-15">− 15 phút</button><button class="btn sm" data-d="15">+ 15 phút</button></div>\n      <button class="btn go check">Kiểm tra ✓</button></div></div>';
    const face = $(".bigclock", g.area);
    const draw = () => {
      const hh = Math.floor(mins / 60) % 12 || 12, mm = mins % 60;
      face.innerHTML = H.clock(hh, mm, "big");
    };
    bindDrag();
    function bindDrag() {
      const svgEl = () => $("svg", face);
      const angleOf = (e) => {
        const r = svgEl().getBoundingClientRect();
        const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
        return (a + 360) % 360;
      };
      let mode = null;
      const down = (e) => {
        const t = e.target.closest(".hand-m, .hand-h");
        mode = t ? t.classList.contains("hand-m") ? "m" : "h" : "m";
        e.preventDefault();
        move(e);
      };
      const move = (e) => {
        if (!mode) return;
        const a = angleOf(e);
        if (mode === "m") {
          const m = Math.round(a / 30) * 5 % 60, cur = mins % 60;
          let hBase = Math.floor(mins / 60);
          if (cur >= 45 && m <= 15 && m < cur) hBase++;
          if (cur <= 15 && m >= 45 && m > cur) hBase--;
          mins = ((hBase * 60 + m) % 720 + 720) % 720;
        } else {
          const hh2 = Math.round(a / 30) % 12;
          mins = hh2 * 60 + mins % 60;
        }
        const hh = Math.floor(mins / 60) % 12 || 12, s = svgEl();
        $(".hand-h", s).setAttribute("transform", "rotate(".concat((hh % 12 + mins % 60 / 60) * 30, " 100 100)"));
        $(".hand-m", s).setAttribute("transform", "rotate(".concat(mins % 60 * 6, " 100 100)"));
      };
      const up = () => {
        if (mode) TV.sfx("tap");
        mode = null;
      };
      face.addEventListener("pointerdown", down);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      onClean(() => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      });
    }
    TV.$$(".cbtns button", g.area).forEach((b) => b.onclick = () => {
      TV.sfx("tap");
      mins = ((mins + +b.dataset.d) % 720 + 720) % 720;
      draw();
    });
    function round() {
      if (g.i >= g.total) return finish(g, done);
      const ms = lvl === 1 ? [0] : lvl === 2 ? [0, 30] : [0, 15, 30];
      target = { h: R(1, 12), m: pick(ms) };
      const asPM = lvl === 3 && Math.random() < 0.3 && target.h <= 9;
      const label = asPM ? "".concat(target.h + 12, " giờ").concat(target.m ? " " + target.m + " phút" : "") : TV.gioTxt(target.h, target.m);
      const q = {
        skill: cfg.skill || "doc_gio",
        text: "Quay kim để đồng hồ chỉ <b>".concat(label, "</b>"),
        answer: TV.gioTxt(target.h, target.m),
        explain: "<p>Kim ngắn chỉ giờ, kim dài chỉ phút.".concat(asPM ? " ".concat(target.h + 12, " giờ là ").concat(target.h, " giờ chiều/tối.") : "", " ").concat(target.m === 0 ? "Kim dài chỉ số 12." : target.m === 15 ? "Kim dài chỉ số 3." : "Kim dài chỉ số 6, kim ngắn ở giữa hai số.", "</p>").concat(H.clock(target.h, target.m))
      };
      g.cur = q;
      g.card.innerHTML = '<div class="qtext">'.concat(q.text, "</div>");
      do {
        mins = R(0, 11) * 60;
      } while (mins === target.h % 12 * 60 + target.m);
      draw();
    }
    $(".check", g.area).onclick = () => {
      if (g.paused || g.busy) return;
      const hh = Math.floor(mins / 60) % 12 || 12, mm = mins % 60;
      const ok = hh === target.h && mm === target.m;
      answer(g, g.cur, ok, () => {
        g.i++;
        round();
      }, { delay: 600 });
    };
    round();
  }
  const ITEMS = [["✏️", "Bút chì"], ["📏", "Thước kẻ"], ["🧽", "Cục tẩy"], ["🍬", "Gói kẹo"], ["🎈", "Bóng bay"], ["📒", "Quyển vở"], ["🍪", "Bánh quy"], ["🧃", "Hộp sữa"], ["🪁", "Con diều"], ["🖍️", "Bút sáp"]];
  function shop(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    let price, tray = [];
    g.area.innerHTML = '<div class="shop"><div class="tray"><div class="traylbl">Tiền em đưa: <b class="paid">0</b> đồng</div><div class="traynotes"></div></div>\n      <div class="wallet">'.concat([100, 200, 500, 1e3].map((v) => '<button class="notebtn" data-v="'.concat(v, '">').concat(H.note(v, 120), "</button>")).join(""), '</div>\n      <div class="shopbtns"><button class="btn ghost clear">Lấy lại tiền</button><button class="btn go pay">Trả tiền ✓</button></div></div>');
    const upd = () => {
      $(".paid", g.area).textContent = tray.reduce((a, b) => a + b, 0);
      const tn = $(".traynotes", g.area);
      tn.innerHTML = "";
      tray.forEach((v, i) => {
        const b = h('<button class="notebtn small">'.concat(H.note(v, 84), "</button>"));
        b.onclick = () => {
          TV.sfx("tap");
          tray.splice(i, 1);
          upd();
        };
        tn.appendChild(b);
      });
    };
    TV.$$(".wallet .notebtn", g.area).forEach((b) => b.onclick = () => {
      if (tray.length >= 10) return;
      TV.sfx("coin");
      tray.push(+b.dataset.v);
      upd();
    });
    $(".clear", g.area).onclick = () => {
      tray = [];
      upd();
    };
    function round() {
      if (g.i >= g.total) return finish(g, done);
      const it = pick(ITEMS);
      price = R(1, 10) * 100;
      g.cur = {
        skill: cfg.skill || "tien",
        text: "".concat(it[1], " giá <b>").concat(price, " đồng</b>. Em đưa vừa đủ tiền nhé!"),
        answer: String(price),
        explain: "<p>Cần đưa đúng <b>".concat(price, " đồng</b>. Ví dụ: ").concat(changeWay(price), ".</p>")
      };
      g.card.innerHTML = '<div class="shopitem"><span class="iemo">'.concat(it[0], '</span><div><div class="qtext">').concat(g.cur.text, '</div><div class="tag">').concat(price, " đồng</div></div></div>");
      tray = [];
      upd();
    }
    function changeWay(p) {
      const out = [];
      let r = p;
      [1e3, 500, 200, 100].forEach((v) => {
        while (r >= v) {
          out.push(v);
          r -= v;
        }
      });
      return out.join(" + ") + " = " + p;
    }
    $(".pay", g.area).onclick = () => {
      if (g.paused || g.busy || !tray.length) return;
      const s = tray.reduce((a, b) => a + b, 0);
      const ok = s === price;
      if (!ok) g.cur.explain = "<p>Em đưa ".concat(s, " đồng, ").concat(s > price ? "nhiều hơn" : "ít hơn", " giá ").concat(price, " đồng. Cần đưa đúng <b>").concat(price, " đồng</b>, ví dụ: ").concat(changeWay(price), ".</p>");
      answer(g, g.cur, ok, () => {
        g.i++;
        round();
      }, { delay: 600 });
    };
    round();
  }
  function blocks(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    const big = !!cfg.big;
    let target, v = { t: 0, c: 0, d: 0 };
    g.area.innerHTML = '<div class="blk"><div class="blkvis"></div><div class="blkctl">\n      '.concat(big ? '<div class="pl"><span>Trăm</span><button data-p="t" data-d="-1">−</button><b class="vt">0</b><button data-p="t" data-d="1">+</button></div>' : "", '\n      <div class="pl"><span>Chục</span><button data-p="c" data-d="-1">−</button><b class="vc">0</b><button data-p="c" data-d="1">+</button></div>\n      <div class="pl"><span>Đơn vị</span><button data-p="d" data-d="-1">−</button><b class="vd">0</b><button data-p="d" data-d="1">+</button></div>\n      </div><button class="btn go check">Kiểm tra ✓</button></div>');
    const upd = () => {
      $(".blkvis", g.area).innerHTML = H.blocks(v.t, v.c, v.d);
      ["t", "c", "d"].forEach((p) => {
        const e = $(".v" + p, g.area);
        if (e) e.textContent = v[p];
      });
    };
    TV.$$(".pl button", g.area).forEach((b) => b.onclick = () => {
      TV.sfx("tap");
      const p = b.dataset.p;
      v[p] = Math.max(0, Math.min(9, v[p] + +b.dataset.d));
      upd();
    });
    function round() {
      if (g.i >= g.total) return finish(g, done);
      target = cfg.round ? Math.random() < 0.5 ? R(1, 9) * 100 : R(10, 99) * 10 : big ? R(101, 999) : R(11, 99);
      const words = Math.random() < 0.5;
      g.cur = {
        skill: cfg.skill || (big ? "so3cs" : "so100_cautao"),
        text: words ? "Xếp khối để được số: <b>".concat(TV.docSo(target), "</b>") : 'Xếp khối để được số <b class="bignum">'.concat(target, "</b>"),
        answer: String(target),
        explain: "<p>".concat(target, " gồm ").concat(big ? Math.floor(target / 100) + " trăm, " : "").concat(Math.floor(target % 100 / 10), " chục và ").concat(target % 10, " đơn vị.</p>").concat(H.blocks(Math.floor(target / 100), Math.floor(target % 100 / 10), target % 10))
      };
      g.card.innerHTML = '<div class="qtext">'.concat(g.cur.text, "</div>");
      v = { t: 0, c: 0, d: 0 };
      upd();
    }
    $(".check", g.area).onclick = () => {
      if (g.paused || g.busy) return;
      const val = v.t * 100 + v.c * 10 + v.d;
      answer(g, g.cur, val === target, () => {
        g.i++;
        round();
      }, { delay: 600 });
    };
    round();
  }
  function exam(cfg, done) {
    const g = shell(cfg.title, cfg.n);
    const qs = [];
    const seen = /* @__PURE__ */ new Set();
    let guard = 0;
    const sks = shuffle(cfg.skills);
    while (qs.length < cfg.n && guard++ < 500) {
      const sk = sks[qs.length % sks.length];
      const q = TV.SK[sk].gen(Math.random() < 0.6 ? 2 : 1);
      q.skill = sk;
      const key = q.text + q.answer;
      if (seen.has(key)) continue;
      seen.add(key);
      q.examPad = Math.random() < 0.5;
      qs.push(q);
    }
    const answers = [];
    g.area.classList.add("exam-area");
    function round() {
      if (g.i >= qs.length) return end();
      const q = qs[g.i];
      showQ(g, q, '<div class="examno">Câu '.concat(g.i + 1, "/").concat(qs.length, "</div>"));
      g.area.innerHTML = "";
      let picked = false;
      const pickA = (val) => {
        if (picked) return;
        picked = true;
        answers[g.i] = val;
        TV.$$(".dots i", g.el)[g.i].className = "done";
        TV.sfx("tap");
        g.i++;
        later(round, 250);
      };
      if (q.numeric && !q.svgChoices && q.examPad) numpad(g.area, pickA, 4);
      else choiceButtons(g.area, q, pickA, true);
    }
    function end() {
      let ok = 0;
      const wrongs = [];
      qs.forEach((q, i) => {
        const r = answers[i] === q.answer;
        TV.record(q.skill, r, q);
        if (r) ok++;
        else wrongs.push(Object.assign({ given: answers[i] }, q));
      });
      TV.stopGame();
      done({ total: qs.length, ok, acc: ok / qs.length, wrongs, exam: true, score10: Math.round(ok / qs.length * 100) / 10, ms: Date.now() - g.t0, log: [] });
    }
    round();
  }
  const IMPL = { balloon, fish, race, boss, memory, detective, clock, shop, blocks, exam };
  TV.play = function(id, cfg, done) {
    IMPL[id](cfg, done);
  };
})();
(function() {
  "use strict";
  const TV = window.TV, H = TV.H;
  const { R, pick, shuffle } = TV;
  const M = "−";
  const S = (o) => o === "+" ? "+" : M;
  const calc = (a, o, b) => o === "+" ? a + b : a - b;
  const G = TV.GUIDES = TV.GUIDES || {};
  const guide = (id, o) => {
    G[id] = Object.assign({ id, mon: "toan" }, o);
  };
  guide("hk_docso", {
    ten: "Đọc, viết số có hai chữ số",
    nhan: "Đề cho số bằng chữ (tám mươi lăm) và hỏi viết thế nào, hoặc ngược lại.",
    buoc: ['Tách lời đọc làm hai phần: phần "… mươi" là <b>hàng chục</b>, phần sau là <b>hàng đơn vị</b>.', "Viết chữ số hàng chục trước, hàng đơn vị sau: tám mươi | lăm → 8 | 5 → <b>85</b>.", '"mốt" là 1, "tư" là 4, "lăm" là 5; "mười" đứng đầu là 1 chục (mười lăm = 15).'],
    bay: ["Viết thêm số 0 ở giữa: 805 là số có <b>ba</b> chữ số, sai.", "Đảo ngược thành 58.", 'Viết 850 vì nghe "mươi" tưởng có số 0.'],
    vd: "Số tám mươi lăm viết là: <b>85</b> (8 chục, 5 đơn vị)."
  });
  guide("hk_ketqua", {
    ten: "Phép tính nào có kết quả lớn nhất / bé nhất",
    nhan: "Đề cho 4 phép tính, hỏi phép nào có kết quả bé nhất (hoặc lớn nhất).",
    buoc: ["<b>Tính hết</b> cả 4 phép, ghi kết quả bên cạnh từng phép.", "So sánh 4 kết quả.", "Khoanh phép có kết quả bé nhất (lớn nhất) – khoanh <b>phép tính</b>, không khoanh số."],
    bay: ["Nhìn số to nhất trong phép rồi đoán, không tính.", "Tính đúng nhưng khoanh kết quả lớn nhất khi đề hỏi bé nhất (hoặc ngược lại)."],
    vd: "15 − 8 = 7; 14 − 6 = 8; 13 − 4 = 9; 12 − 3 = 9. Kết quả bé nhất là 7 → chọn <b>15 − 8</b>."
  });
  guide("hk_thanhphan", {
    ten: "Biết thành phần, tính tổng / hiệu",
    nhan: 'Đề nói "số bị trừ là…, số trừ là…, hiệu là?" hoặc "số hạng là…, tổng là?".',
    buoc: ["Nhớ: <b>tổng</b> là kết quả phép <b>cộng</b>; <b>hiệu</b> là kết quả phép <b>trừ</b>.", "Hỏi hiệu → lấy số bị trừ trừ số trừ. Hỏi tổng → cộng hai số hạng.", "Tính rồi chọn đáp án."],
    bay: ["Thấy hai số là cộng ngay: 75 + 32 = 107 là sai vì đề hỏi <b>hiệu</b>.", "Lấy số bé trừ số lớn."],
    vd: "Số bị trừ 75, số trừ 32 → hiệu = 75 − 32 = <b>43</b>."
  });
  guide("hk_lonnhat", {
    ten: "Số lớn nhất / bé nhất trong các số",
    nhan: "Đề cho một dãy số, hỏi số lớn nhất hoặc bé nhất.",
    buoc: ["So sánh <b>hàng chục</b> trước: số nào có chữ số hàng chục bé hơn thì bé hơn.", "Nếu hàng chục bằng nhau thì so sánh <b>hàng đơn vị</b>.", "Đọc lại đề: hỏi lớn nhất hay bé nhất?"],
    bay: ["Thấy chữ số 6 to rồi chọn 56 – phải xem hàng chục trước (5 chục < 6 chục).", 'Đọc nhầm "bé nhất" thành "lớn nhất".'],
    vd: "56, 65, 50, 60: hàng chục 5 bé hơn 6 → còn 56 và 50; so hàng đơn vị: 0 < 6 → bé nhất là <b>50</b>."
  });
  guide("hk_daytinh", {
    ten: "Dãy tính có hai dấu phép tính",
    nhan: "Có 3 số và 2 dấu (+, −), ví dụ 35 − 12 + 8.",
    buoc: ["Tính lần lượt <b>từ trái sang phải</b>: làm phép thứ nhất trước.", "Lấy kết quả vừa có làm tiếp phép thứ hai.", "Câu chọn đáp án: tính hết từng dãy, so với số đề cho."],
    bay: ["Làm phép bên phải trước: 35 − 12 + 8 tính 12 + 8 = 20 rồi 35 − 20 = 15 là <b>sai</b>."],
    vd: "35 − 12 + 8: 35 − 12 = 23; 23 + 8 = <b>31</b>."
  });
  guide("hk_hinh", {
    ten: "Ba điểm thẳng hàng",
    nhan: "Hình có các điểm và đường thẳng, hỏi ba điểm nào thẳng hàng.",
    buoc: ["Đặt cạnh thước (hoặc dóng mắt) qua hai điểm.", "Nếu điểm thứ ba nằm <b>đúng trên mép thước</b> thì ba điểm thẳng hàng.", "Thử từng bộ ba điểm trong các đáp án."],
    bay: ['Chọn ba điểm "gần nhau" mà không nằm trên cùng một đường thẳng.', "Không đặt thước mà nhìn ước chừng: điểm hơi lệch vẫn tưởng thẳng hàng."],
    vd: "Đường đi qua A và B kéo dài tới C → <b>A, B, C</b> thẳng hàng; D nằm trên đường khác."
  });
  guide("hk_donvi", {
    ten: "Chọn đơn vị đo",
    nhan: "Hỏi đơn vị nào dùng để đo cân nặng, lượng nước, độ dài, thời gian.",
    buoc: ["<b>kg</b> (ki-lô-gam): đo cân nặng – nặng, nhẹ.", "<b>l</b> (lít): đo lượng nước, sữa, dầu – đựng, chứa.", "<b>cm</b> (xăng-ti-mét): đo độ dài – dài, ngắn, cao.", "<b>giờ, phút</b>: đo thời gian."],
    bay: ["Không đọc kĩ đề hỏi đo gì: chọn cm cho cân nặng, kg cho độ dài.", "Chọn cm cho can nước – nước phải đo bằng lít (l)."],
    vd: "Đơn vị dùng để đo cân nặng là <b>kg</b>."
  });
  guide("hk_loivan", {
    ten: "Bài toán có lời văn (nhiều hơn, ít hơn, thêm, bớt)",
    nhan: 'Đề kể chuyện có hai số, câu cuối hỏi "Hỏi … bao nhiêu …?".',
    buoc: ["Đọc câu hỏi trước: đề hỏi <b>cái gì</b>, của <b>ai</b>?", "Cái được hỏi là phần <b>lớn hơn</b> (cả hai, lúc sau khi thêm, bạn có nhiều hơn) → <b>cộng</b>. Là phần <b>bé hơn</b> (còn lại, một phần, bạn có ít hơn) hoặc <b>hơn kém bao nhiêu</b> → <b>trừ</b>.", "Trình bày: câu lời giải – phép tính có đơn vị trong ngoặc – đáp số có đơn vị."],
    bay: ['Thấy chữ "nhiều hơn" là cộng ngay: phải xem <b>ai</b> nhiều hơn.', 'Chép lại câu hỏi "Hỏi…?" làm câu lời giải.', "Quên đơn vị ở đáp số (27 thay vì 27 quả)."],
    vd: "Lan có 18 nhãn vở, Hà nhiều hơn Lan 7 nhãn vở. Hà có nhiều hơn → số lớn → cộng: 18 + 7 = <b>25 nhãn vở</b>."
  });
  guide("hk_baychu", {
    ten: "Bẫy chữ trong bài toán có lời văn",
    nhan: 'Đề có chữ quen như "nhiều hơn", "kém", "cho", "còn lại", "thêm" nhưng phép tính lại ngược với chữ đó.',
    buoc: ["Đọc <b>câu hỏi</b> trước, gạch chân <b>ai</b> hoặc <b>cái gì</b> được hỏi.", "Tự hỏi: cái được hỏi là phần <b>lớn hơn</b> hay <b>bé hơn</b> số đã biết? Lớn hơn → cộng; bé hơn hoặc hỏi phần chênh lệch → trừ.", "Đếm số trong đề: có <b>ba số</b> thì tìm số thừa, gạch đi.", "Thử lại: đáp số có hợp lí không (con không thể nhiều tuổi hơn bố, phần còn lại không thể nhiều hơn lúc đầu)."],
    bay: ['<b>"hơn" mà trừ</b>: Anh 12 tuổi, anh hơn em 4 tuổi. Hỏi em? → em ít tuổi hơn → 12 − 4 = 8.', '<b>"kém" mà cộng</b>: Em 8 tuổi, em kém anh 4 tuổi. Hỏi anh? → anh nhiều tuổi hơn → 8 + 4 = 12.', '<b>"nhiều hơn" mà trừ</b>: Lan có 20 bi, Lan nhiều hơn Hà 5 bi. Hỏi Hà? → 20 − 5 = 15.', '<b>"ít hơn" mà cộng</b>: Hà có 15 bi, Hà ít hơn Lan 5 bi. Hỏi Lan? → 15 + 5 = 20.', '<b>"được cho" là cộng</b>: An có 9 kẹo, An được Bình cho 4 kẹo. Hỏi bây giờ An? → 9 + 4 = 13.', '<b>"cho" là trừ, dù không có chữ "còn lại"</b>: An có 9 kẹo, An cho Bình 4 kẹo. Hỏi bây giờ An? → 9 − 4 = 5.', '<b>"còn lại" mà cộng</b>: Đàn gà có 12 con trống, còn lại là 8 con mái. Hỏi cả đàn? → 12 + 8 = 20.', '<b>"thêm" mà trừ</b>: Mai có 7 bông hoa, Hoa có 10. Mai cần thêm mấy bông để bằng Hoa? → 10 − 7 = 3.', "<b>Số thừa</b>: Vườn có 30 cây cam và 12 cây bưởi, chặt 5 cây cam. Còn mấy cây cam? → 30 − 5 = 25 (số 12 không dùng)."],
    vd: 'Câu hỏi "Hỏi <u>em</u> bao nhiêu tuổi?", đề nói anh <b>hơn</b> em → em là người <b>ít tuổi hơn</b> → trừ.'
  });
  guide("hk_dattinh", {
    ten: "Đặt tính rồi tính (có nhớ)",
    nhan: 'Đề ghi "Đặt tính rồi tính" với phép cộng, trừ có hai chữ số.',
    buoc: ["Viết số thứ nhất, số thứ hai ở dưới sao cho <b>đơn vị thẳng đơn vị, chục thẳng chục</b>. Số có một chữ số (7, 9) viết thẳng cột đơn vị.", "Viết dấu ở bên trái, kẻ gạch ngang.", "Tính từ <b>phải sang trái</b>: hàng đơn vị trước, hàng chục sau.", "Cộng: được từ 10 trở lên thì viết chữ số đơn vị, <b>nhớ 1</b> sang hàng chục. Trừ: không trừ được thì <b>mượn 10</b> (lấy 1 + chữ số đó), rồi <b>nhớ 1</b> cộng vào số trừ ở hàng chục."],
    bay: ["39 + 7: viết 7 thẳng dưới số 3 – sai cột.", 'Quên cộng "nhớ 1": 28 + 45 ra 63.', "Phép trừ lấy số dưới trừ số trên: 61 − 24, hàng đơn vị lấy 4 − 1 = 3 là sai."],
    vd: "61 − 24: 1 không trừ được 4, lấy 11 trừ 4 bằng 7, viết 7, nhớ 1; 2 thêm 1 bằng 3, 6 trừ 3 bằng 3, viết 3 → <b>37</b>."
  });
  guide("hk_lich", {
    ten: "Xem lịch tháng",
    nhan: "Có tờ lịch một tháng, hỏi thứ của một ngày, có mấy ngày thứ…, ngày cuối tháng.",
    buoc: ["Tìm ngày trên lịch, <b>dóng thẳng lên đầu cột</b> để biết thứ (T2 = thứ Hai, CN = Chủ nhật).", "Cùng thứ đó của <b>tuần sau</b>: cộng thêm 7. Tuần trước: trừ đi 7.", "Đếm số ngày thứ… : đếm hết các số trong cột đó (từ trên xuống dưới).", "Ngày cuối tháng là số <b>lớn nhất</b> trên tờ lịch (30 hoặc 31; tháng 2 có 28 hoặc 29)."],
    bay: ["Dóng nhầm sang cột bên cạnh.", "Quên ô số 1 nằm lẻ ở hàng đầu (ví dụ ngày 1 là Chủ nhật).", "Tuần sau lại cộng 1 thay vì cộng 7."],
    vd: "Lịch tháng 11/2026: ngày 20 nằm cột T6 → <b>thứ Sáu</b>; thứ Sáu tuần sau là 20 + 7 = <b>27</b>."
  });
  guide("hk_baigiai", {
    ten: "Trình bày bài giải",
    nhan: 'Có chữ "Bài giải" và chỗ trống để viết.',
    buoc: ['Dòng 1 – <b>câu lời giải</b>: dựa vào câu hỏi, bỏ chữ "Hỏi", thay "bao nhiêu" bằng "số", thêm "là:". Ví dụ "Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?" → "Cửa hàng còn lại số quả dưa hấu là:".', "Dòng 2 – <b>phép tính</b>, đơn vị trong ngoặc: 45 − 18 = 27 (quả).", "Dòng 3 – <b>Đáp số</b>: 27 quả dưa hấu."],
    bay: ['Chép nguyên câu hỏi "Hỏi …?" làm lời giải.', "Viết phép tính không có đơn vị trong ngoặc, đáp số không có đơn vị.", 'Chọn sai phép tính (xem thẻ "Bài toán có lời văn").'],
    vd: "Cửa hàng còn lại số quả dưa hấu là:<br>45 − 18 = 27 (quả)<br>Đáp số: 27 quả dưa hấu."
  });
  guide("hk_sochuso", {
    ten: "Số lớn nhất / bé nhất có hai chữ số theo điều kiện",
    nhan: '"Số lớn nhất (bé nhất) có hai chữ số mà tổng (hiệu) hai chữ số bằng …".',
    buoc: ["Số có hai chữ số: chữ số <b>hàng chục</b> quyết định to hay nhỏ nhất.", "<b>Lớn nhất</b>: cho hàng chục to nhất có thể (thử 9 trước), rồi tìm hàng đơn vị cho đúng điều kiện.", "<b>Bé nhất</b>: cho hàng chục nhỏ nhất có thể (thử 1 trước; chữ số hàng đơn vị không quá 9).", "<b>Thử lại</b>: cộng (trừ) hai chữ số xem có đúng điều kiện không."],
    bay: ["Bé nhất với tổng 12: thử hàng chục 1 thì hàng đơn vị phải là 11 – không được (chữ số chỉ từ 0 đến 9), nên tăng dần: 2 → 10 (không được), 3 → 9 được → <b>39</b>.", "Quên thử lại."],
    vd: "Tổng hai chữ số bằng 12: lớn nhất là <b>93</b> (9 + 3 = 12), bé nhất là <b>39</b> (3 + 9 = 12)."
  });
  guide("hk_thaydoi", {
    ten: "Tổng, hiệu thay đổi khi đổi một số",
    nhan: '"Hai số có tổng (hiệu) bằng … Nếu tăng / giảm … thì tổng (hiệu) mới là?".',
    buoc: ["Tổng: số hạng <b>thêm</b> bao nhiêu thì tổng <b>thêm</b> bấy nhiêu; số hạng <b>bớt</b> bao nhiêu thì tổng <b>bớt</b> bấy nhiêu.", "Hiệu: số bị trừ thêm (bớt) bao nhiêu thì hiệu thêm (bớt) bấy nhiêu. Nhưng <b>số trừ thêm thì hiệu bớt</b>, số trừ bớt thì hiệu thêm.", "Viết phép tính từ tổng (hiệu) cũ, rồi tính lần lượt từ trái sang phải.", "Không biết hai số cũng làm được! Muốn chắc, tự chọn hai số thử."],
    bay: ["Đi tìm hai số ban đầu (không cần và không tìm được).", "Giảm số trừ mà lại trừ hiệu."],
    vd: "Tổng 56, số hạng thứ nhất thêm 9, số hạng thứ hai bớt 23: 56 + 9 − 23 = <b>42</b>."
  });
  guide("hk_nguoc", {
    ten: "Tìm một số (nghĩ ngược)",
    nhan: '"Tìm một số, biết rằng lấy số đó cộng … rồi trừ … thì được …".',
    buoc: ["Đi ngược từ kết quả: phép <b>trừ</b> cuối thì làm ngược bằng <b>cộng</b>; phép <b>cộng</b> thì làm ngược bằng <b>trừ</b>.", "Làm ngược từng bước, từ bước cuối lên bước đầu.", "Thử lại theo đúng đề."],
    bay: ["Làm xuôi theo đề với kết quả.", "Quên thử lại."],
    vd: "Số đó + 25 − 18 = 40. Ngược: 40 + 18 = 58; 58 − 25 = <b>33</b>. Thử lại: 33 + 25 = 58; 58 − 18 = 40 ✓."
  });
  guide("hk_timso", {
    ten: "Tìm số trong ô trống",
    nhan: "Phép tính có ô trống: □ + 17 = 35, 62 − □ = 27…",
    buoc: ['Đọc thành câu hỏi: "mấy cộng 17 bằng 35?".', "Tìm bằng phép ngược: 35 − 17 = 18.", "Thử lại: 18 + 17 = 35 ✓."],
    bay: ["Cộng hai số đề cho: 35 + 17.", "Không thử lại."],
    vd: "□ + 17 = 35 → 35 − 17 = <b>18</b>."
  });
  guide("hk_giochieu", {
    ten: "Giờ buổi chiều, buổi tối",
    nhan: '"17 giờ còn gọi là mấy giờ chiều?" hoặc ngược lại.',
    buoc: ["Giờ từ 13 đến 18 là buổi chiều, 19 đến 21 là buổi tối.", "Đổi sang cách gọi chiều/tối: <b>bớt 12</b> (17 − 12 = 5 → 5 giờ chiều).", "Ngược lại: <b>thêm 12</b> (8 giờ tối = 8 + 12 = 20 giờ)."],
    bay: ["Bớt 10 thay vì bớt 12."],
    vd: "17 giờ = 5 giờ chiều."
  });
  guide("hk_sosanh", {
    ten: "Điền dấu >, <, =",
    nhan: "So sánh một phép tính với một số.",
    buoc: ["Tính phép tính trước.", "So sánh kết quả với số kia.", "Đầu nhọn của dấu chỉ vào số bé."],
    bay: ["Không tính mà so sánh luôn số đầu."],
    vd: "45 + 8 = 53; 53 > 52 → 45 + 8 <b>&gt;</b> 52."
  });
  const mcq = (text, choices, answer, explain, guideId, extra) => Object.assign({ text, fields: [{ kind: "mcq", choices: choices.map(String), answer: String(answer) }], explain, guide: guideId }, extra || {});
  const uniq = (arr) => arr.filter((x, i) => arr.indexOf(x) === i);
  function numChoices(ans, extra, min, max) {
    const c = uniq([ans, ...extra.filter((x) => Number.isInteger(x) && x >= min && x <= max && x !== ans)]);
    for (const d of shuffle([1, -1, 10, -10, 2, -2, 9, 11])) {
      if (c.length >= 4) break;
      const v = ans + d;
      if (v >= min && v <= max && !c.includes(v)) c.push(v);
    }
    return shuffle(c.slice(0, 4));
  }
  const T = {};
  T.docso = () => {
    let n, c, d;
    do {
      n = R(21, 99);
      c = Math.floor(n / 10);
      d = n % 10;
    } while (d === 0 || c === d);
    const w = TV.docSo(n), wc = TV.docSo(c * 10), wd = w.replace(wc, "").trim();
    const ex = '<p>"'.concat(w, '": phần <b>').concat(wc, "</b> là ").concat(c, " chục, phần <b>").concat(wd, "</b> là ").concat(d, " đơn vị.</p><p>Viết ").concat(c, " (hàng chục) rồi ").concat(d, " (hàng đơn vị): <b>").concat(n, "</b>. Không viết số 0 ở giữa (").concat(c, "0").concat(d, " là số có ba chữ số).</p>");
    if (Math.random() < 0.6) return mcq("Số ".concat(w, " viết là:"), shuffle([n, d * 10 + c, c * 100 + d, n * 10]), n, ex, "hk_docso");
    return mcq("Số ".concat(n, " đọc là:"), shuffle([.../* @__PURE__ */ new Set([w, TV.docSo(d * 10 + c), TV.docSo(c * 10 + (d === 9 ? 8 : d + 1)), TV.docSo((c === 9 ? 8 : c + 1) * 10 + d)])]), w, ex, "hk_docso");
  };
  T.ketqua = () => {
    const add = Math.random() < 0.4, small = Math.random() < 0.6;
    for (; ; ) {
      const ps = [];
      while (ps.length < 4) {
        let a, b;
        if (add) {
          a = R(3, 9);
          b = R(3, 9);
          if (a + b < 11) continue;
        } else {
          a = R(11, 18);
          b = R(3, 9);
          if (a - b >= 10) continue;
        }
        const key = a + "," + b;
        if (ps.some((p) => p.k === key)) continue;
        ps.push({ k: key, t: "".concat(a, " ").concat(add ? "+" : M, " ").concat(b), v: add ? a + b : a - b });
      }
      const best = small ? Math.min(...ps.map((p) => p.v)) : Math.max(...ps.map((p) => p.v));
      if (ps.filter((p) => p.v === best).length !== 1) continue;
      const ans = ps.find((p) => p.v === best).t;
      return mcq(
        "Phép tính nào dưới đây có kết quả ".concat(small ? "bé" : "lớn", " nhất?"),
        ps.map((p) => p.t),
        ans,
        "<p>Tính hết: ".concat(ps.map((p) => "".concat(p.t, " = ").concat(p.v)).join("; "), ".</p><p>Kết quả ").concat(small ? "bé" : "lớn", " nhất là ").concat(best, ", nên chọn <b>").concat(ans, "</b>.</p>"),
        "hk_ketqua"
      );
    }
  };
  T.thanhphan = () => {
    if (Math.random() < 0.6) {
      const [a2, b2] = TV.pair("-", { aMin: 40, aMax: 99, bMin: 11, bMax: 60, max: 99, carry: [0, 1] });
      return mcq(
        "Số bị trừ là ".concat(a2, ", số trừ là ").concat(b2, ". Hiệu của hai số đó là:"),
        numChoices(a2 - b2, [a2 + b2, a2 - b2 + 10, a2 - b2 - 10], 1, 200),
        a2 - b2,
        "<p><b>Hiệu</b> là kết quả của phép <b>trừ</b>: số bị trừ − số trừ.</p><p>".concat(a2, " ").concat(M, " ").concat(b2, " = <b>").concat(a2 - b2, "</b>.</p>"),
        "hk_thanhphan"
      );
    }
    const [a, b] = TV.pair("+", { aMin: 11, aMax: 70, bMin: 11, bMax: 50, max: 99, carry: [0, 1] });
    return mcq(
      "Hai số hạng là ".concat(a, " và ").concat(b, ". Tổng của hai số đó là:"),
      numChoices(a + b, [a - b > 0 ? a - b : b - a, a + b - 10, a + b + 10], 1, 120),
      a + b,
      "<p><b>Tổng</b> là kết quả của phép <b>cộng</b>.</p><p>".concat(a, " + ").concat(b, " = <b>").concat(a + b, "</b>.</p>"),
      "hk_thanhphan"
    );
  };
  T.lonnhat = () => {
    let a, b;
    do {
      a = R(2, 9);
      b = R(1, 9);
    } while (a === b);
    const nums = shuffle([a * 10 + b, b * 10 + a, a * 10, b * 10].filter((x) => x >= 10));
    if (nums.length < 4) nums.push(Math.max(...nums) + 1);
    const mx = Math.random() < 0.5, ans = mx ? Math.max(...nums) : Math.min(...nums);
    return mcq(
      "Số ".concat(mx ? "lớn" : "bé", " nhất trong các số ").concat(nums.join(", "), " là:"),
      nums,
      ans,
      "<p>So sánh hàng chục trước, hàng chục bằng nhau thì so hàng đơn vị.</p><p>".concat(nums.slice().sort((x, y) => x - y).join(" < "), ". Số ").concat(mx ? "lớn" : "bé", " nhất là <b>").concat(ans, "</b>.</p>"),
      "hk_lonnhat"
    );
  };
  T.daytinh = () => {
    for (; ; ) {
      const a = R(20, 60), b = R(5, 19), c = R(2, 9);
      if (b === c) continue;
      const ex = [[a, "-", b, "+", c], [a, "+", b, "-", c], [a, "-", b, "-", c], [b, "+", c, "+", a]];
      const val = (e) => calc(calc(e[0], e[1], e[2]), e[3], e[4]);
      const vs = ex.map(val);
      if (new Set(vs).size < 4 || vs.some((v) => v < 0 || v > 100)) continue;
      const k = R(0, 3), txt = (e) => "".concat(e[0], " ").concat(S(e[1]), " ").concat(e[2], " ").concat(S(e[3]), " ").concat(e[4]);
      const order = shuffle([0, 1, 2, 3]);
      return mcq(
        "Dãy tính nào dưới đây có kết quả bằng ".concat(vs[k], "?"),
        order.map((i) => txt(ex[i])),
        txt(ex[k]),
        "<p>Tính <b>từ trái sang phải</b> từng dãy:</p><ul>".concat(order.map((i) => {
          const e = ex[i], s1 = calc(e[0], e[1], e[2]);
          return "<li>".concat(txt(e), ": ").concat(e[0], " ").concat(S(e[1]), " ").concat(e[2], " = ").concat(s1, "; ").concat(s1, " ").concat(S(e[3]), " ").concat(e[4], " = <b>").concat(vs[i], "</b></li>");
        }).join(""), "</ul><p>Dãy có kết quả ").concat(vs[k], " là <b>").concat(txt(ex[k]), "</b>.</p>"),
        "hk_daytinh"
      );
    }
  };
  T.hinh = () => {
    const q = TV.SK.thang_hang.gen(1);
    return mcq("Quan sát hình vẽ. Ba điểm nào dưới đây thẳng hàng?", q.choices, q.answer, q.explain, "hk_hinh", { visual: q.visual });
  };
  T.baychu = () => {
    const type = pick(TV.BAY_ALL);
    const q = TV.wordProblem({ range: "r100", types: [type] });
    const m = q.text.match(/bao nhiêu ([^?]+?)(?: nữa để bằng [^?]+)?\?/);
    const u = q.wp.unit === "tuổi" ? "tuổi" : m ? m[1].replace(/ năm nay$/, "") : q.wp.unit;
    const wp = q.wp, ans = +q.answer, wrong = wp.op === "+" ? Math.abs(wp.a - wp.b) : wp.a + wp.b;
    const vals = numChoices(ans, [wrong, wp.c ? wp.op === "+" ? wp.a + wp.b + wp.c : wp.a - wp.b - wp.c : ans + 10, ans + 1], 1, 100);
    return mcq(q.text, vals.map((v) => "".concat(v, " ").concat(u)), "".concat(ans, " ").concat(u), q.explain, "hk_baychu");
  };
  T.loivan = () => {
    if (Math.random() < 0.3) {
      const it = T.baychu();
      it.guide2 = "hk_baychu";
      it.guide = "hk_loivan";
      return it;
    }
    const type = pick(["nhieu", "it", "them", "bot", "gop", "nhieu", "it"]);
    const q = TV.wordProblem({ range: "r100", types: [type] });
    const m = q.text.match(/bao nhiêu ([^?]+)\?/);
    const u = m ? m[1] : "";
    const wp = q.wp, wrong = wp.op === "+" ? Math.abs(wp.a - wp.b) : wp.a + wp.b, ans = +q.answer;
    const vals = numChoices(ans, [wrong, ans + 1, ans - 10], 1, 100);
    return mcq(q.text, vals.map((v) => "".concat(v, " ").concat(u)), "".concat(ans, " ").concat(u), q.explain, "hk_loivan");
  };
  T.donvi = () => {
    const F = [
      ["Đơn vị nào dưới đây dùng để đo cân nặng?", "kg"],
      ["Đơn vị nào dưới đây dùng để đo lượng nước?", "l"],
      ["Đơn vị nào dưới đây dùng để đo độ dài?", "cm"],
      ["Đơn vị nào dưới đây dùng để đo thời gian?", "giờ"],
      ["Quả dưa hấu nặng khoảng 3 …", "kg"],
      ["Can nước đựng được 5 …", "l"],
      ["Chiếc bút chì dài khoảng 15 …", "cm"],
      ["Một ngày có 24 …", "giờ"],
      ["Bao gạo cân nặng 10 …", "kg"],
      ["Cái xô đựng được 8 …", "l"]
    ];
    const f = pick(F);
    const nm = { kg: "ki-lô-gam (đo cân nặng)", l: "lít (đo lượng nước, sữa…)", cm: "xăng-ti-mét (đo độ dài)", "giờ": "giờ (đo thời gian)" };
    return mcq(f[0], shuffle(["cm", "l", "kg", "giờ"]), f[1], "<p>kg – cân nặng; l – lượng nước; cm – độ dài; giờ – thời gian.</p><p>Chọn <b>".concat(f[1], "</b>: ").concat(nm[f[1]], ".</p>"), "hk_donvi");
  };
  T.giochieu = () => {
    const q = TV.SK.gio_chieu.gen(1);
    return mcq(q.text, q.choices, q.answer, q.explain, "hk_giochieu");
  };
  T.timso = () => {
    const v = R(0, 2);
    if (v === 0) {
      const [a2, b2] = TV.pair("+", { aMin: 11, aMax: 60, bMin: 8, bMax: 39, max: 99, carry: [0, 1] });
      return mcq("Số thích hợp điền vào ô trống: □ + ".concat(b2, " = ").concat(a2 + b2), numChoices(a2, [a2 + b2 + b2, a2 + 10], 1, 100), a2, "<p>Nghĩ: mấy cộng ".concat(b2, " bằng ").concat(a2 + b2, "? Lấy ").concat(a2 + b2, " ").concat(M, " ").concat(b2, " = <b>").concat(a2, "</b>.</p><p>Thử lại: ").concat(a2, " + ").concat(b2, " = ").concat(a2 + b2, " ✓</p>"), "hk_timso");
    }
    if (v === 1) {
      const [a2, b2] = TV.pair("-", { aMin: 30, aMax: 99, bMin: 8, bMax: 40, max: 99, carry: [0, 1] });
      return mcq("Số thích hợp điền vào ô trống: □ ".concat(M, " ").concat(b2, " = ").concat(a2 - b2), numChoices(a2, [a2 - b2 - b2 > 0 ? a2 - b2 - b2 : a2 + 1, a2 - 10], 1, 100), a2, "<p>Nghĩ: số nào trừ ".concat(b2, " còn ").concat(a2 - b2, "? Lấy ").concat(a2 - b2, " + ").concat(b2, " = <b>").concat(a2, "</b>.</p><p>Thử lại: ").concat(a2, " ").concat(M, " ").concat(b2, " = ").concat(a2 - b2, " ✓</p>"), "hk_timso");
    }
    const [a, b] = TV.pair("-", { aMin: 30, aMax: 99, bMin: 8, bMax: 40, max: 99, carry: [0, 1] });
    return mcq("Số thích hợp điền vào ô trống: ".concat(a, " ").concat(M, " □ = ").concat(a - b), numChoices(b, [a + a - b > 99 ? b + 2 : a + a - b, b + 10], 1, 100), b, "<p>Nghĩ: ".concat(a, " trừ mấy còn ").concat(a - b, "? Lấy ").concat(a, " ").concat(M, " ").concat(a - b, " = <b>").concat(b, "</b>.</p><p>Thử lại: ").concat(a, " ").concat(M, " ").concat(b, " = ").concat(a - b, " ✓</p>"), "hk_timso");
  };
  T.sosanh = () => {
    for (; ; ) {
      const add = Math.random() < 0.5;
      const [a, b] = TV.pair(add ? "+" : "-", add ? { aMin: 20, aMax: 80, bMin: 3, bMax: 19, max: 99, carry: [0, 1] } : { aMin: 30, aMax: 99, bMin: 3, bMax: 19, max: 99, carry: [0, 1] });
      const r = calc(a, add ? "+" : "-", b), n = r + pick([-1, 0, 1, 10, -10]);
      if (n < 1 || n > 99) continue;
      const s = r > n ? ">" : r < n ? "<" : "=";
      return mcq("Dấu thích hợp điền vào chỗ chấm: ".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " … ").concat(n), [">", "<", "="], s, "<p>Tính trước: ".concat(a, " ").concat(add ? "+" : M, " ").concat(b, " = ").concat(r, ".</p><p>").concat(r, " ").concat(s, " ").concat(n, " → điền <b>").concat(s, "</b>.</p>"), "hk_sosanh");
    }
  };
  function datTinh(fixed) {
    const specs = [
      ["+", { aMin: 11, aMax: 79, bMin: 11, bMax: 79, max: 99, carry: [1, 1] }],
      ["+", { aMin: 11, aMax: 89, bMin: 2, bMax: 9, max: 99, carry: [1, 1] }],
      ["-", { aMin: 30, aMax: 99, bMin: 11, bMax: 79, max: 99, carry: [1, 1] }],
      ["-", { aMin: 20, aMax: 99, bMin: 2, bMax: 9, max: 99, carry: [1, 1] }]
    ];
    const ps = fixed ? fixed.map(([a, o, b]) => ({ a, b, o, r: calc(a, o, b) })) : specs.map(([o, s]) => {
      const [a, b] = TV.pair(o, s);
      return { a, b, o, r: calc(a, o, b) };
    });
    const L = "abcd";
    return {
      text: "Đặt tính rồi tính:",
      guide: "hk_dattinh",
      layout: "dattinh",
      visual: '<div class="dt4">'.concat(ps.map((p, i) => "<div><b>".concat(L[i], ")</b> ").concat(p.a, " ").concat(S(p.o), " ").concat(p.b, "</div>")).join(""), "</div>"),
      fields: ps.map((p, i) => ({ kind: "num", label: "".concat(L[i], ") ").concat(p.a, " ").concat(S(p.o), " ").concat(p.b, " ="), answer: String(p.r), dt: [p.a, p.b, S(p.o)] })),
      explain: ps.map((p, i) => "<h4>".concat(L[i], ") ").concat(p.a, " ").concat(S(p.o), " ").concat(p.b, "</h4>").concat(TV.colExplain(p.a, p.b, p.o, p.r))).join("")
    };
  }
  const LE = { 9: [2, "Ngày Quốc khánh 2 tháng 9"], 10: [20, "Ngày Phụ nữ Việt Nam 20 tháng 10"], 11: [20, "Ngày Nhà giáo Việt Nam 20 tháng 11"], 12: [22, "Ngày Quân đội nhân dân Việt Nam 22 tháng 12"] };
  function lich(fixMonth, fixX) {
    const y = 2026, m = fixMonth || pick([9, 10, 11, 12]), n = TV.daysIn(y, m), THU = TV.THU;
    const [dl, ten] = LE[m];
    const thuDl = THU[TV.thuOf(y, m, dl)];
    const x = fixX === void 0 ? R(0, 6) : fixX, ds = [];
    for (let d = 1; d <= n; d++) if (TV.thuOf(y, m, d) === x) ds.push(d);
    const lists = uniq([ds.join(", "), ds.map((d) => d + 1).filter((d) => d <= n).join(", "), ds.slice(0, -1).join(", "), ds.map((d) => d - 1).filter((d) => d >= 1).join(", ")]).filter((s) => s);
    while (lists.length < 3) lists.push(ds.map((d) => d + 2).filter((d) => d <= n).join(", "));
    const fwd = dl + 7 <= n;
    const cAns = fwd ? dl + 7 : dl - 7;
    const last = THU[TV.thuOf(y, m, n)];
    const thuCh = THU.slice();
    return {
      text: "Xem tờ lịch tháng ".concat(m, " năm ").concat(y, " rồi trả lời:"),
      guide: "hk_lich",
      visual: H.calendar(y, m),
      fields: [
        { kind: "choice", label: "a) ".concat(ten, " là:"), choices: thuCh, answer: thuDl, pts: 0.5 },
        { kind: "num", label: "b) Tháng ".concat(m, " có mấy ngày ").concat(THU[x].replace("Thứ", "thứ"), "?"), answer: String(ds.length), pts: 0.25 },
        { kind: "choice", label: "   Đó là các ngày:", choices: shuffle(lists.slice(0, 4)), answer: ds.join(", "), pts: 0.25 },
        { kind: "num", label: "c) ".concat(thuDl, " của tuần ").concat(fwd ? "tiếp theo sau" : "liền trước", " ngày ").concat(dl, " tháng ").concat(m, " là ngày:"), answer: String(cAns), pts: 0.5 },
        { kind: "num", label: "d) Ngày cuối cùng của tháng ".concat(m, " là ngày:"), answer: String(n), pts: 0.25 },
        { kind: "choice", label: "   Hôm đó là:", choices: thuCh, answer: last, pts: 0.25 }
      ],
      explain: "<p>a) Tìm số ".concat(dl, " trên lịch, dóng lên đầu cột: <b>").concat(thuDl, "</b>.</p>\n        <p>b) Đếm cột ").concat(["T2", "T3", "T4", "T5", "T6", "T7", "CN"][x], " từ trên xuống: ").concat(ds.join(", "), " → có <b>").concat(ds.length, "</b> ngày ").concat(THU[x].replace("Thứ", "thứ"), ".</p>\n        <p>c) Một tuần có 7 ngày. ").concat(fwd ? "Tuần sau: ".concat(dl, " + 7 = <b>").concat(cAns, "</b>") : "Tuần trước: ".concat(dl, " ").concat(M, " 7 = <b>").concat(cAns, "</b>"), ".</p>\n        <p>d) Số lớn nhất trên tờ lịch là <b>").concat(n, "</b>, nằm ở cột <b>").concat(last, "</b>.</p>")
    };
  }
  function loiGiai(text) {
    const m = text.match(/Hỏi ([^?]+)\?/);
    if (!m) return null;
    let s = m[1].replace(/^(.+) năm nay bao nhiêu tuổi$/, "Tuổi của $1 năm nay là").replace(/^(.+) cần có thêm bao nhiêu (.+) nữa để bằng .+$/, "Số $2 $1 cần có thêm là").replace(/ dài bao nhiêu (xăng-ti-mét|mét)$/, " dài là").replace(/bao nhiêu tiền/, "số tiền là").replace(/bao nhiêu /, "số ");
    if (!/ là$/.test(s)) s += " là";
    return TV.cap(s.trim()) + ":";
  }
  function baiGiai() {
    const type = pick(["bot", "them", "gop", "tach", "nhieu", "it", "honkem", "bot", "nhieu", "it"]);
    const meas = Math.random() < 0.25 ? pick(["kg", "l"]) : null;
    const q = TV.wordProblem(Object.assign({ range: "r100", types: [type] }, meas ? { meas } : {}));
    const wp = q.wp, ans = +q.answer;
    const unitFull = wp.unit;
    const unitShort = meas ? unitFull : unitFull.split(" ")[0];
    const lg = loiGiai(q.text);
    const hoi = (q.text.match(/Hỏi [^?]+\?/) || [""])[0];
    const lgWrong = lg.replace(/ là:$/, ".");
    const e1 = "".concat(wp.a, " + ").concat(wp.b), e2 = "".concat(Math.max(wp.a, wp.b), " ").concat(M, " ").concat(Math.min(wp.a, wp.b));
    const wrongVal = wp.op === "+" ? Math.abs(wp.a - wp.b) : wp.a + wp.b;
    return {
      text: "".concat(q.text),
      guide: "hk_baigiai",
      layout: "baigiai",
      fields: [
        { kind: "choice", label: "Câu lời giải:", choices: shuffle(uniq([lg, lgWrong, hoi])), answer: lg, pts: 0.25 },
        { kind: "choice", label: "Phép tính:", choices: shuffle([e1, e2]), answer: wp.expr, pts: 0.25 },
        { kind: "num", label: "Kết quả (".concat(unitShort, "):"), answer: String(ans), pts: 0.25 },
        { kind: "choice", label: "Đáp số:", choices: shuffle(["".concat(ans, " ").concat(unitFull), "".concat(ans), "".concat(wrongVal, " ").concat(unitFull)]), answer: "".concat(ans, " ").concat(unitFull), pts: 0.25 }
      ],
      explain: "".concat(q.explain, '<div class="baigiai-mau"><b>Bài giải</b><br>').concat(lg, "<br>").concat(wp.expr, " = ").concat(ans, " (").concat(unitShort, ")<br>Đáp số: ").concat(ans, " ").concat(unitFull, ".</div>"),
      guide2: "hk_loivan"
    };
  }
  function soChuSo(fixK) {
    const v = fixK ? "tong" : pick(["tong", "tong", "hieu", "khac"]);
    let a, b, cond, exA, exB;
    if (v === "tong") {
      const k = fixK || R(5, 17);
      if (k >= 10) {
        a = 90 + (k - 9);
        b = (k - 9) * 10 + 9;
        exA = "Hàng chục lớn nhất là 9, hàng đơn vị là ".concat(k, " ").concat(M, " 9 = ").concat(k - 9, " → <b>").concat(a, "</b>.");
        exB = "Hàng đơn vị lớn nhất là 9, nên hàng chục bé nhất là ".concat(k, " ").concat(M, " 9 = ").concat(k - 9, " → <b>").concat(b, "</b> (thử hàng chục bé hơn thì hàng đơn vị phải lớn hơn 9, không được).");
      } else {
        a = k * 10;
        b = 10 + (k - 1);
        exA = "Hàng chục lớn nhất có thể là ".concat(k, " (vì ").concat(k, " + 0 = ").concat(k, "), hàng đơn vị là 0 → <b>").concat(a, "</b>.");
        exB = "Hàng chục bé nhất là 1, hàng đơn vị là ".concat(k, " ").concat(M, " 1 = ").concat(k - 1, " → <b>").concat(b, "</b>.");
      }
      cond = "tổng hai chữ số bằng ".concat(k);
    } else if (v === "hieu") {
      const k = R(2, 7);
      a = 90 + (9 - k);
      b = 10 + (1 + k);
      cond = "hai chữ số hơn kém nhau ".concat(k, " đơn vị");
      exA = "Hàng chục lớn nhất là 9; chữ số còn lại là 9 ".concat(M, " ").concat(k, " = ").concat(9 - k, " → <b>").concat(a, "</b>.");
      exB = "Hàng chục bé nhất là 1; chữ số còn lại là 1 + ".concat(k, " = ").concat(1 + k, " (không lấy 1 ").concat(M, " ").concat(k, " được) → <b>").concat(b, "</b>.");
    } else {
      a = 98;
      b = 10;
      cond = "hai chữ số khác nhau";
      exA = "Hàng chục lớn nhất là 9, hàng đơn vị lớn nhất mà khác 9 là 8 → <b>98</b>.";
      exB = "Hàng chục bé nhất là 1, hàng đơn vị bé nhất mà khác 1 là 0 → <b>10</b>.";
    }
    const ck = (n) => "".concat(Math.floor(n / 10), " và ").concat(n % 10);
    return {
      text: "Viết số thích hợp vào chỗ chấm:",
      guide: "hk_sochuso",
      fields: [{ kind: "num", label: "a) Số lớn nhất có hai chữ số mà ".concat(cond, " là:"), answer: String(a) }, { kind: "num", label: "b) Số bé nhất có hai chữ số mà ".concat(cond, " là:"), answer: String(b) }],
      explain: "<p>a) ".concat(exA, "</p><p>b) ").concat(exB, "</p><p>Thử lại: ").concat(a, " có hai chữ số ").concat(ck(a), "; ").concat(b, " có hai chữ số ").concat(ck(b), ' – đều đúng điều kiện "').concat(cond, '".</p>')
    };
  }
  function thayDoi() {
    const v = pick(["tong", "tong", "hieu", "nguoc"]);
    if (v === "tong") {
      for (; ; ) {
        const S0 = R(30, 90), a = R(3, 25), b = R(3, 30), up1 = Math.random() < 0.6, dn2 = Math.random() < 0.7;
        const r = S0 + (up1 ? a : -a) + (dn2 ? -b : b);
        if (r < 1 || r > 100 || a === b || S0 + (up1 ? a : 0) > 100 || S0 + (dn2 ? 0 : b) > 100) continue;
        const x = R(5, S0 - 5), y = S0 - x;
        if (!up1 && x - a < 0) continue;
        if (up1 && x + a > 100) continue;
        if (!dn2 && y + b > 100) continue;
        if (dn2 && y - b < 0) continue;
        const e = "".concat(S0, " ").concat(up1 ? "+" : M, " ").concat(a, " ").concat(dn2 ? M : "+", " ").concat(b);
        return {
          text: "Hai số có tổng bằng ".concat(S0, ". Nếu ").concat(up1 ? "tăng" : "giảm", " số hạng thứ nhất ").concat(up1 ? "thêm" : "đi", " ").concat(a, " đơn vị và ").concat(dn2 ? "giảm" : "tăng", " số hạng thứ hai ").concat(dn2 ? "đi" : "thêm", " ").concat(b, " đơn vị thì tổng mới là:"),
          guide: "hk_thaydoi",
          fields: [{ kind: "num", label: "Tổng mới là:", answer: String(r) }],
          explain: "<p>Số hạng thứ nhất ".concat(up1 ? "thêm" : "bớt", " ").concat(a, " → tổng ").concat(up1 ? "thêm" : "bớt", " ").concat(a, ". Số hạng thứ hai ").concat(dn2 ? "bớt" : "thêm", " ").concat(b, " → tổng ").concat(dn2 ? "bớt" : "thêm", " ").concat(b, ".</p><p>Tổng mới: ").concat(e, " = <b>").concat(r, "</b>.</p><p>Thử với hai số thật: ").concat(x, " + ").concat(y, " = ").concat(S0, ". Đổi đi: ").concat(up1 ? x + a : x - a, " + ").concat(dn2 ? y - b : y + b, " = ").concat(r, " ✓</p>")
        };
      }
    }
    if (v === "hieu") {
      for (; ; ) {
        const H0 = R(15, 60), k = R(3, 15), w = pick(["bitru+", "tru-", "tru+"]);
        const r = w === "tru+" ? H0 - k : H0 + k;
        if (r < 1) continue;
        const sbt = H0 + R(10, 30), st = sbt - H0;
        if (w === "tru-" && st - k < 0) continue;
        if (sbt + k > 100 || r > 100) continue;
        const txt = { "bitru+": "tăng số bị trừ thêm ".concat(k, " đơn vị và giữ nguyên số trừ"), "tru-": "giảm số trừ đi ".concat(k, " đơn vị và giữ nguyên số bị trừ"), "tru+": "tăng số trừ thêm ".concat(k, " đơn vị và giữ nguyên số bị trừ") }[w];
        const why = { "bitru+": "Số bị trừ thêm ".concat(k, " thì hiệu cũng thêm ").concat(k), "tru-": "Số trừ <b>bớt</b> ".concat(k, " thì bị trừ đi ít hơn, nên hiệu <b>thêm</b> ").concat(k), "tru+": "Số trừ <b>thêm</b> ".concat(k, " thì bị trừ đi nhiều hơn, nên hiệu <b>bớt</b> ").concat(k) }[w];
        const s2 = w === "bitru+" ? sbt + k : sbt, t2 = w === "tru-" ? st - k : w === "tru+" ? st + k : st;
        return {
          text: "Hiệu của hai số là ".concat(H0, ". Nếu ").concat(txt, " thì hiệu mới là:"),
          guide: "hk_thaydoi",
          fields: [{ kind: "num", label: "Hiệu mới là:", answer: String(r) }],
          explain: "<p>".concat(why, ": ").concat(H0, " ").concat(w === "tru+" ? M : "+", " ").concat(k, " = <b>").concat(r, "</b>.</p><p>Thử với hai số thật: ").concat(sbt, " ").concat(M, " ").concat(st, " = ").concat(H0, ". Đổi đi: ").concat(s2, " ").concat(M, " ").concat(t2, " = ").concat(r, " ✓</p>")
        };
      }
    }
    for (; ; ) {
      const x = R(10, 60), a = R(5, 30), b = R(5, 30), c = x + a - b;
      if (c < 1 || x + a > 99) continue;
      return {
        text: "Tìm một số, biết rằng lấy số đó cộng với ".concat(a, " rồi trừ đi ").concat(b, " thì được ").concat(c, "."),
        guide: "hk_nguoc",
        fields: [{ kind: "num", label: "Số đó là:", answer: String(x) }],
        explain: "<p>Đi ngược từ kết quả ".concat(c, ":</p><p>Trước khi trừ ").concat(b, ": ").concat(c, " + ").concat(b, " = ").concat(c + b, ".</p><p>Trước khi cộng ").concat(a, ": ").concat(c + b, " ").concat(M, " ").concat(a, " = <b>").concat(x, "</b>.</p><p>Thử lại: ").concat(x, " + ").concat(a, " = ").concat(x + a, "; ").concat(x + a, " ").concat(M, " ").concat(b, " = ").concat(c, " ✓</p>")
      };
    }
  }
  function seeded(seed, fn) {
    const old = Math.random;
    let s = seed >>> 0;
    Math.random = () => {
      s = s + 1831565813 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    try {
      return fn();
    } finally {
      Math.random = old;
    }
  }
  TV.seeded = seeded;
  const fin = (it, no, pts) => {
    it.no = no;
    it.pts = pts;
    const free = it.fields.filter((f) => f.pts === void 0);
    const used = it.fields.reduce((a, f) => a + (f.pts || 0), 0);
    free.forEach((f) => {
      f.pts = (pts - used) / free.length;
    });
    return it;
  };
  TV.finItem = fin;
  const SLOT = [["docso", "docso", "sosanh"], ["ketqua"], ["thanhphan", "thanhphan", "timso"], ["lonnhat"], ["daytinh"], ["hinh"], ["loivan"], ["donvi", "donvi", "giochieu"]];
  TV.buildToanHK1 = function(seed) {
    return seeded(seed || Date.now() % 1e9, () => ({
      mon: "toan",
      ten: "Đề ôn tập cuối học kì I – Toán lớp 2",
      thoigian: 40,
      parts: [
        { ten: "PHẦN I. TRẮC NGHIỆM (4 điểm)", hd: "Chọn chữ cái đặt trước câu trả lời đúng (mỗi câu 0,5 điểm).", items: SLOT.map((s, i) => fin(T[pick(s)](), "Câu ".concat(i + 1), 0.5)) },
        { ten: "PHẦN II. TỰ LUẬN (6 điểm)", hd: "", items: [fin(datTinh(), "Bài 1 (2 điểm)", 2), fin(lich(), "Bài 2 (2 điểm)", 2), fin(baiGiai(), "Bài 3 (1 điểm)", 1), fin(soChuSo(), "Bài 4 (0,5 điểm)", 0.5), fin(thayDoi(), "Bài 5 (0,5 điểm)", 0.5)] }
      ]
    }));
  };
  const MAKERS = {
    hk_docso: T.docso,
    hk_ketqua: T.ketqua,
    hk_thanhphan: T.thanhphan,
    hk_lonnhat: T.lonnhat,
    hk_daytinh: T.daytinh,
    hk_hinh: T.hinh,
    hk_loivan: T.loivan,
    hk_baychu: T.baychu,
    hk_donvi: T.donvi,
    hk_giochieu: T.giochieu,
    hk_timso: T.timso,
    hk_sosanh: T.sosanh,
    hk_dattinh: datTinh,
    hk_lich: lich,
    hk_baigiai: baiGiai,
    hk_sochuso: soChuSo,
    hk_thaydoi: thayDoi,
    hk_nguoc: thayDoi
  };
  TV.OT = { mcq, numChoices, fin, seeded, uniq, guide, loiGiai, S, calc };
  TV.toanMakers = MAKERS;
  TV.toanT = T;
  TV.toanII = { datTinh, lich, baiGiai, soChuSo, thayDoi };
  TV.buildPractice = function(gid, n) {
    const mk = MAKERS[gid] || TV.tvMakers && TV.tvMakers[gid];
    const items = [];
    let guard = 0;
    while (items.length < n && guard++ < 80) {
      let it = mk();
      if (gid === "hk_nguoc" && it.guide !== "hk_nguoc") continue;
      if (gid === "hk_thaydoi" && it.guide !== "hk_thaydoi") continue;
      if (guard < 40 && items.some((x) => x.text === it.text && JSON.stringify(x.fields.map((f) => f.answer)) === JSON.stringify(it.fields.map((f) => f.answer)))) continue;
      const fixed = it.fields.every((f) => f.pts !== void 0) ? it.fields.reduce((a, f) => a + f.pts, 0) : 1;
      items.push(fin(it, "Câu ".concat(items.length + 1), fixed));
    }
    return { mon: G[gid].mon, ten: "Phiếu luyện: " + G[gid].ten, practice: gid, parts: [{ ten: "", hd: "", items }] };
  };
  TV.buildDeTruong = function() {
    return seeded(20262, () => {
      const c = (no, text, ch, ans, ex, g, extra) => fin(mcq(text, ch, ans, ex, g, extra), no, 0.5);
      const hinh6 = H.collinear(["A", "B", "C", "D"], [0, 1, 2]);
      const truong = {
        text: "Cửa hàng có 45 quả dưa hấu. Cửa hàng đã bán 18 quả dưa hấu. Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?",
        guide: "hk_baigiai",
        layout: "baigiai",
        fields: [
          { kind: "choice", label: "Câu lời giải:", choices: ["Cửa hàng còn lại số quả dưa hấu là:", "Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?", "Cửa hàng còn lại số quả dưa hấu."], answer: "Cửa hàng còn lại số quả dưa hấu là:", pts: 0.25 },
          { kind: "choice", label: "Phép tính:", choices: ["45 + 18", "45 ".concat(M, " 18")], answer: "45 ".concat(M, " 18"), pts: 0.25 },
          { kind: "num", label: "Kết quả (quả):", answer: "27", pts: 0.25 },
          { kind: "choice", label: "Đáp số:", choices: ["27 quả dưa hấu", "27", "63 quả dưa hấu"], answer: "27 quả dưa hấu", pts: 0.25 }
        ],
        explain: '<p class="hint">💡 Đề hỏi số dưa hấu <b>còn lại</b> sau khi bán – phần bé hơn → làm phép <b>trừ</b>.</p>'.concat(H.bar({ type: "pw", a: 27, b: 18, la: "còn lại", lb: "đã bán", ask: "a" }), '<div class="baigiai-mau"><b>Bài giải</b><br>Cửa hàng còn lại số quả dưa hấu là:<br>45 ').concat(M, " 18 = 27 (quả)<br>Đáp số: 27 quả dưa hấu.</div>")
      };
      const tongDoi = {
        text: "Hai số có tổng bằng 56. Nếu tăng số hạng thứ nhất thêm 9 đơn vị và giảm số hạng thứ hai đi 23 đơn vị thì tổng mới là:",
        guide: "hk_thaydoi",
        fields: [{ kind: "num", label: "Tổng mới là:", answer: "42" }],
        explain: "<p>Số hạng thứ nhất thêm 9 → tổng thêm 9. Số hạng thứ hai bớt 23 → tổng bớt 23.</p><p>Tổng mới: 56 + 9 ".concat(M, " 23 = 65 ").concat(M, " 23 = <b>42</b>.</p><p>Thử với hai số thật: 30 + 26 = 56. Đổi đi: 39 + 3 = 42 ✓</p>")
      };
      return {
        mon: "toan",
        ten: "Đề kiểm tra cuối học kì I – Đề số 2 (đề của trường, làm lại)",
        thoigian: 40,
        truong: true,
        parts: [
          { ten: "PHẦN I. TRẮC NGHIỆM (4 điểm)", hd: "Khoanh vào chữ cái đặt trước câu trả lời đúng.", items: [
            c("Câu 1", "Số tám mươi lăm viết là:", ["805", "58", "85", "850"], "85", '<p>"tám mươi" là 8 chục, "lăm" là 5 đơn vị → <b>85</b>. 805 và 850 là số có ba chữ số; 58 là đảo ngược.</p>', "hk_docso"),
            c("Câu 2", "Phép tính nào dưới đây có kết quả bé nhất?", ["15 ".concat(M, " 8"), "14 ".concat(M, " 6"), "13 ".concat(M, " 4"), "12 ".concat(M, " 3")], "15 ".concat(M, " 8"), "<p>Tính hết: 15 ".concat(M, " 8 = 7; 14 ").concat(M, " 6 = 8; 13 ").concat(M, " 4 = 9; 12 ").concat(M, " 3 = 9.</p><p>Bé nhất là 7 → chọn <b>15 ").concat(M, " 8</b>. Đừng chọn theo số to hay nhỏ trong phép tính.</p>"), "hk_ketqua"),
            c("Câu 3", "Số bị trừ là 75, số trừ là 32. Hiệu là:", ["107", "43", "53", "33"], "43", "<p>Hiệu = số bị trừ ".concat(M, " số trừ: 75 ").concat(M, " 32 = <b>43</b>. Chọn 107 là đã cộng nhầm.</p>"), "hk_thanhphan"),
            c("Câu 4", "Số bé nhất trong các số 56, 65, 50, 60 là:", ["56", "65", "60", "50"], "50", "<p>Hàng chục: 5 bé hơn 6 → còn 56 và 50. So hàng đơn vị: 0 < 6 → <b>50</b>.</p>", "hk_lonnhat"),
            c("Câu 5", "Dãy tính nào dưới đây có kết quả bằng 31?", ["35 ".concat(M, " 12 + 8"), "40 ".concat(M, " 12 + 5"), "20 + 15 ".concat(M, " 6"), "45 ".concat(M, " 20 + 8")], "35 ".concat(M, " 12 + 8"), "<p>Tính từ trái sang phải: 35 ".concat(M, " 12 = 23; 23 + 8 = <b>31</b> ✓. (40 ").concat(M, " 12 + 5 = 33; 20 + 15 ").concat(M, " 6 = 29; 45 ").concat(M, " 20 + 8 = 33.)</p>"), "hk_daytinh"),
            c("Câu 6", "Quan sát hình vẽ. Ba điểm nào dưới đây thẳng hàng?", ["A, B, D", "B, C, D", "A, C, D", "A, B, C"], "A, B, C", "<p>Đặt thước qua A và B: C nằm trên mép thước, D nằm ngoài → <b>A, B, C</b> thẳng hàng.</p>", "hk_hinh", { visual: hinh6 }),
            c("Câu 7", "Lan có 18 nhãn vở, Hà có nhiều hơn Lan 7 nhãn vở. Hỏi Hà có bao nhiêu nhãn vở?", ["11 nhãn vở", "25 nhãn vở", "24 nhãn vở", "26 nhãn vở"], "25 nhãn vở", '<p class="hint">💡 Người được hỏi là <b>Hà</b>, mà Hà có <b>nhiều hơn</b> → Hà là phần lớn → cộng.</p>'.concat(H.bar({ type: "cmp", big: 25, small: 18, lbig: "Hà", lsmall: "Lan", ask: "big" }), "<p>18 + 7 = <b>25 nhãn vở</b>.</p>"), "hk_loivan"),
            c("Câu 8", "Đơn vị nào dưới đây dùng để đo cân nặng?", ["cm", "l", "kg", "giờ"], "kg", "<p>kg (ki-lô-gam) đo cân nặng; l đo lượng nước; cm đo độ dài; giờ đo thời gian → <b>kg</b>.</p>", "hk_donvi")
          ] },
          { ten: "PHẦN II. TỰ LUẬN (6 điểm)", hd: "", items: [
            fin(datTinh([[28, "+", 45], [39, "+", 7], [61, "-", 24], [83, "-", 9]]), "Bài 1 (2 điểm)", 2),
            fin(lich(11, 5), "Bài 2 (2 điểm)", 2),
            fin(truong, "Bài 3 (1 điểm)", 1),
            fin(soChuSo(12), "Bài 4 (0,5 điểm)", 0.5),
            fin(tongDoi, "Bài 5 (0,5 điểm)", 0.5)
          ] }
        ]
      };
    });
  };
  TV.TOAN_DE_COUNT = 10;
})();
(function() {
  "use strict";
  const TV = window.TV;
  const { R, pick, shuffle } = TV;
  const G = TV.GUIDES = TV.GUIDES || {};
  const guide = (id, o) => {
    G[id] = Object.assign({ id, mon: "tv" }, o);
  };
  guide("tv_tim_y", {
    ten: "Câu hỏi về nội dung bài đọc",
    nhan: '"Khoanh vào chữ cái trước ý đúng" – hỏi Ai? Cái gì? Làm gì? Vì sao?',
    buoc: ["Đọc kĩ câu hỏi, gạch chân chữ để hỏi: <b>Ai</b>, <b>cái gì</b>, <b>làm gì</b>, <b>vì sao</b>, <b>thế nào</b>.", "Quay lại bài đọc, tìm <b>đoạn có từ giống trong câu hỏi</b>.", "Đọc lại đoạn đó, so từng đáp án với bài. Chỉ chọn ý <b>có trong bài</b>, không chọn theo ý thích của mình."],
    bay: ['Chọn ý "nghe hay hay" nhưng bài không nói.', "Nhầm người làm: mẹ đi chợ nhưng lại chọn bạn nhỏ đi chợ."],
    vd: 'Hỏi "Vì sao…?" → tìm câu có chữ "vì", "nhớ", "nên" trong bài.'
  });
  guide("tv_dung_sai", {
    ten: "Đúng ghi Đ, sai ghi S",
    nhan: "Bảng có nhiều câu, mỗi câu ghi Đ hoặc S.",
    buoc: ['Mỗi câu là một "lời khai" – con làm thám tử kiểm tra trong bài.', "Tìm trong bài câu nói về cùng người, cùng việc.", "Giống hệt ý trong bài → <b>Đ</b>. Sai người, sai việc, sai số, sai màu → <b>S</b>."],
    bay: ["Câu gần giống nhưng đổi người (bạn Ngọc lau bảng, không phải quét lớp).", "Đoán theo cảm giác, không mở bài ra xem."],
    vd: '"Bạn Ngọc quét lớp" – bài viết "bạn Quân quét lớp, bạn Ngọc lau bảng" → <b>S</b>.'
  });
  guide("tv_tra_loi", {
    ten: "Trả lời câu hỏi bằng câu đủ ý",
    nhan: "Có dòng kẻ để con tự viết câu trả lời.",
    buoc: ['Dùng lại từ ngữ của câu hỏi để mở đầu: hỏi "Minh đã làm gì cho bà?" → viết "Minh đã …".', "Tìm ý trả lời trong bài, viết <b>đủ các việc</b> (thường có 2 ý).", "Viết hoa chữ đầu câu, cuối câu có dấu chấm."],
    bay: ['Chỉ viết một chữ ("gỡ cá") – thiếu ý, thiếu câu.', "Quên dấu chấm cuối câu."],
    vd: "Minh gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà."
  });
  guide("tv_tu_loai", {
    ten: "Từ chỉ sự vật, hoạt động, đặc điểm",
    nhan: "Tìm từ chỉ người, đồ vật, con vật (sự vật); từ chỉ việc làm (hoạt động); từ chỉ màu sắc, hình dáng, tính nết (đặc điểm).",
    buoc: ['<b>Sự vật</b>: người (mẹ, bạn Lan), đồ vật (cặp, bút), con vật (mèo, gà), cây cối (cây bàng, hoa). Thử hỏi: "<b>Ai? Cái gì? Con gì? Cây gì?</b>"', '<b>Hoạt động</b>: việc làm, cử động – quét, lau, đọc, chạy. Thử hỏi: "<b>Làm gì?</b>"', '<b>Đặc điểm</b>: màu sắc, hình dáng, tính nết – xanh, cao, chăm chỉ, hiền. Thử hỏi: "<b>Thế nào?</b>"'],
    bay: ['Nhầm "mua", "đi" (hoạt động) thành sự vật.', 'Bỏ sót từ lặp lại: "mua cá, mua rau" có hai từ "mua".', "Chọn tên người khi đề hỏi hoạt động."],
    vd: "Mẹ đi chợ mua cá: <b>Mẹ</b>, chợ, cá – sự vật; <b>đi</b>, <b>mua</b> – hoạt động."
  });
  guide("tv_kieu_cau", {
    ten: "Câu giới thiệu, câu nêu hoạt động, câu nêu đặc điểm",
    nhan: "Hỏi câu đã cho thuộc kiểu câu nào.",
    buoc: ['Tìm bộ phận trả lời câu hỏi "Ai (cái gì, con gì)?" ở đầu câu.', "Xem phần sau trả lời câu hỏi nào:", '"<b>là gì?</b>" (có chữ <b>là</b>) → câu <b>giới thiệu</b>. "<b>làm gì?</b>" → câu nêu <b>hoạt động</b>. "<b>thế nào?</b>" → câu nêu <b>đặc điểm</b>.'],
    bay: ['Câu có chữ "là" ở giữa cụm khác ("Lớp học là ngôi nhà thứ hai" vẫn là câu giới thiệu).', 'Câu "Quai cặp êm." ngắn quá nên nghĩ không phải câu – vẫn là câu nêu đặc điểm.'],
    vd: "Bố em là bác sĩ. → giới thiệu · Mẹ đang nấu cơm. → hoạt động · Bà em hiền hậu. → đặc điểm."
  });
  guide("tv_abc", {
    ten: "Xếp tên theo thứ tự bảng chữ cái",
    nhan: "Sắp xếp các tên người theo thứ tự trong bảng chữ cái.",
    buoc: ["Thuộc bảng chữ cái: a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y.", "Nhìn <b>chữ cái đầu</b> mỗi tên, chữ nào đứng trước trong bảng thì tên đó đứng trước.", "Hai tên cùng chữ cái đầu thì so <b>chữ thứ hai</b>.", 'Dấu thanh (sắc, huyền…) không làm đổi thứ tự: "Ánh" xếp như "Anh".'],
    bay: ["Quên ă, â đứng sau a; đ đứng sau d; ô, ơ đứng sau o; ư đứng sau u.", "Xếp theo độ dài tên hoặc theo thứ tự đề cho."],
    vd: "Minh, Bích, Hoa, Đạt → <b>Bích, Đạt, Hoa, Minh</b> (b – đ – h – m)."
  });
  guide("tv_dau_cau", {
    ten: "Dấu chấm, dấu chấm hỏi, dấu chấm than",
    nhan: "Chọn dấu đặt cuối câu.",
    buoc: ["Câu <b>hỏi</b> (có từ: gì, ai, mấy, bao giờ, không, chưa, vì sao, ở đâu…) → dấu <b>chấm hỏi ?</b>", "Câu <b>bộc lộ cảm xúc</b> – ngạc nhiên, vui mừng, khen (ôi, chà, ồ, quá!) hoặc lời đề nghị, nhờ → dấu <b>chấm than !</b>", "Câu <b>kể</b>, nói lại một việc → dấu <b>chấm .</b>"],
    bay: ['Có chữ "không" nhưng không hỏi ("Hưng không mắng em") → dấu chấm.', 'Có "quá" là câu cảm, dù không có "ôi".'],
    vd: "Bạn tên là gì? · Ôi, đẹp quá! · Em đang học bài."
  });
  guide("tv_chinh_ta", {
    ten: "Chính tả: c/k, g/gh, ng/ngh, ch/tr, s/x, l/n",
    nhan: "Điền chữ còn thiếu vào chỗ chấm.",
    buoc: ["Nhớ quy tắc: trước <b>i, e, ê</b> viết <b>k, gh, ngh</b>; trước các chữ khác (a, o, ô, ơ, u, ư…) viết <b>c, g, ng</b>.", "ch/tr, s/x, l/n không có quy tắc: đọc to từ đó, nghĩ đến <b>nghĩa</b> và những từ quen (trường học, chăm chỉ, sân trường, màu xanh, năm học, lá cây).", "Điền xong đọc lại cả từ."],
    bay: ['Viết "ghà", "kái" – sai quy tắc trước a.', 'Viết "ngỉ" thay vì "nghỉ".'],
    vd: "kể chuyện (trước ê viết k) · gà (trước a viết g) · nghỉ ngơi (trước i viết ngh)."
  });
  guide("tv_chon_tu", {
    ten: "Chọn từ trong ngoặc",
    nhan: "Chọn từ đúng chính tả hoặc đúng nghĩa trong ngoặc đơn.",
    buoc: ["Đọc cả câu với từng từ trong ngoặc.", "Nghĩ xem từ nào có nghĩa hợp và viết đúng chính tả (dấu hỏi/ngã, s/x, ch/tr…).", "Nếu bài đọc có từ đó thì dò lại trong bài."],
    bay: ["Chọn từ đọc nghe giống nhưng sai nghĩa (vẩy nước / vẫy tay)."],
    vd: "Bin ra cổng (vẫy / vẩy) tay → <b>vẫy</b> tay."
  });
  guide("tv_doan_van", {
    ten: "Viết đoạn văn 3–4 câu",
    nhan: "Giới thiệu đồ dùng học tập, tả đồ chơi, kể về người thân, kể một việc em làm…",
    buoc: ["<b>Câu 1 – giới thiệu</b>: Đó là gì / là ai? (Đồ dùng em yêu thích là chiếc bút chì.)", "<b>Câu 2–3 – tả, kể</b>: hình dáng, màu sắc; dùng để làm gì; người đó làm gì cho em.", "<b>Câu cuối – tình cảm</b>: em yêu, em quý, em giữ gìn thế nào.", "Viết hoa chữ đầu câu và tên riêng, cuối mỗi câu có dấu chấm; không lặp một từ quá nhiều."],
    bay: ["Viết một câu rất dài, không có dấu chấm.", "Chỉ liệt kê, không có câu nói tình cảm.", "Lạc đề: đề hỏi đồ dùng học tập lại viết về đồ chơi."],
    vd: "Đồ dùng học tập em yêu thích là chiếc thước kẻ. Thước dài 20 xăng-ti-mét, màu xanh lá. Em dùng thước để kẻ lề và đo độ dài. Em giữ thước cẩn thận để không bị gãy."
  });
  const TL = [
    "Mẹ/sv đi/hd chợ/sv mua/hd rau/sv",
    "Bà/sv khâu/hd áo/sv cho/o cháu/sv",
    "Chú_mèo/sv nằm/hd trên/o ghế/sv",
    "Bông_hồng/sv đỏ_thắm/dd và/o thơm_ngát/dd",
    "Bầu_trời/sv cao/dd và/o xanh/dd",
    "Minh/sv chăm_chỉ/dd quét/hd sân/sv",
    "Bố/sv đọc/hd báo/sv bên/o cửa_sổ/sv",
    "Các_bạn/sv nhảy_dây/hd trên/o sân_trường/sv",
    "Cô_giáo/sv viết/hd lên/o bảng/sv",
    "Mặt_hồ/sv phẳng_lặng/dd như/o tấm_gương/sv",
    "Ông/sv đeo/hd kính/sv đọc/hd sách/sv",
    "Chú_chó/sv nằm/hd trước/o cổng/sv",
    "Quả_cam/sv chín/dd vàng_óng/dd",
    "Lan/sv gấp/hd quần_áo/sv gọn_gàng/dd",
    "Chiếc_cặp/sv của/o Hưng/sv rất/o mới/dd",
    "Bạn_Ngọc/sv lau/hd bảng/sv sạch_sẽ/dd",
    "Chú_gà_trống/sv gáy/hd trên/o mái_nhà/sv",
    "Cây_bàng/sv cao/dd ở/o sân_trường/sv",
    "Em_bé/sv cười/hd rất/o tươi/dd",
    "Hà/sv tưới/hd hoa/sv ngoài/o vườn/sv"
  ];
  const TL_NAME = { sv: "sự vật (người, đồ vật, con vật, cây cối)", hd: "hoạt động", dd: "đặc điểm" };
  const tok = (s) => s.split(" ").map((w) => {
    const [t, k] = w.split("/");
    return { t: t.replace(/_/g, " "), k };
  });
  function mkTuLoai() {
    for (; ; ) {
      const s = tok(pick(TL)), k = pick(["sv", "hd", "dd", "hd"]);
      const ans = s.map((w, i) => w.k === k ? i : -1).filter((i) => i >= 0);
      if (!ans.length) continue;
      const q = { sv: "Ai? Cái gì? Con gì?", hd: "Làm gì?", dd: "Thế nào?" }[k];
      const sent = TV.cap(s.map((w) => w.t).join(" ")) + ".";
      return {
        text: 'Trong câu "'.concat(sent, '", chạm vào <b>tất cả</b> các từ chỉ ').concat(TL_NAME[k], "."),
        guide: "tv_tu_loai",
        fields: [{ kind: "tap", words: s.map((w, i) => i === 0 ? TV.cap(w.t) : w.t), answer: ans.join(",") }],
        explain: '<p>Hỏi "<b>'.concat(q, '</b>" để tìm. Các từ chỉ ').concat(TL_NAME[k], ": <b>").concat(ans.map((i) => s[i].t).join(", "), "</b>.</p><p>Các từ còn lại: ").concat(s.filter((w) => w.k !== k).map((w) => "".concat(w.t, " (").concat(w.k === "o" ? "từ khác, không thuộc ba nhóm" : TL_NAME[w.k].split(" (")[0], ")")).join("; "), ".</p>")
      };
    }
  }
  const KC = {
    gt: ["Bố em là bác sĩ.", "Đây là chiếc bút chì của em.", "Bạn Lan là lớp trưởng lớp 2A.", "Mèo Mướp là bạn thân của em.", "Trường em là Trường Tiểu học Hoa Sen.", "Cô Hoa là cô giáo chủ nhiệm lớp em."],
    hd: ["Mẹ đang nấu cơm.", "Các bạn chơi đá cầu ở sân trường.", "Ông tưới cây mỗi sáng.", "Bé Na đánh răng rồi rửa mặt.", "Bố sửa chiếc xe đạp cho em.", "Chị Mai giặt khăn quàng đỏ."],
    dd: ["Bầu trời mùa thu xanh và cao.", "Chiếc cặp mới của em rất đẹp.", "Bà em hiền hậu.", "Bông hoa hồng đỏ thắm.", "Con mèo nhà em lông trắng muốt.", "Sân trường rộng và sạch sẽ."]
  };
  const KC_TEN = { gt: "Câu giới thiệu", hd: "Câu nêu hoạt động", dd: "Câu nêu đặc điểm" };
  const KC_WHY = { gt: 'phần sau trả lời câu hỏi "là gì?" (có chữ "là")', hd: 'phần sau trả lời câu hỏi "làm gì?"', dd: 'phần sau trả lời câu hỏi "thế nào?"' };
  function mkKieuCau() {
    const k = pick(["gt", "hd", "dd"]), s = pick(KC[k]);
    return {
      text: 'Câu "'.concat(s, '" là kiểu câu nào?'),
      guide: "tv_kieu_cau",
      fields: [{ kind: "mcq", choices: ["Câu giới thiệu", "Câu nêu hoạt động", "Câu nêu đặc điểm"], answer: KC_TEN[k] }],
      explain: '<p>Trong câu "'.concat(s, '", ').concat(KC_WHY[k], " → <b>").concat(KC_TEN[k], "</b>.</p>")
    };
  }
  const ABC = "aăâbcdđeêghiklmnoôơpqrstuưvxy";
  const base = (s) => s.toLowerCase().normalize("NFD").replace(/[̣̀́̃̉]/g, "").normalize("NFC");
  TV.viCompare = function(x, y) {
    const a = base(x), b = base(y);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const p = ABC.indexOf(a[i]), q = ABC.indexOf(b[i]);
      if (p !== q) return p - q;
    }
    return a.length - b.length;
  };
  const NAMES = ["An", "Ân", "Ánh", "Bình", "Bích", "Cường", "Cúc", "Dũng", "Đức", "Đạt", "Giang", "Hà", "Hưng", "Khoa", "Lan", "Long", "Minh", "Mai", "Nga", "Ngọc", "Oanh", "Phúc", "Quân", "Sơn", "Thảo", "Tú", "Uyên", "Vy", "Xuân", "Yến"];
  const firstL = (n) => base(n)[0];
  function mkAbc() {
    let ns;
    do {
      ns = shuffle(NAMES).slice(0, 4);
    } while (new Set(ns.map(base)).size < 4);
    const sorted = ns.slice().sort(TV.viCompare);
    const same = sorted.some((n, i) => i && firstL(n) === firstL(sorted[i - 1]));
    return {
      text: "Sắp xếp các tên sau theo thứ tự trong bảng chữ cái: ".concat(ns.join(", "), ". Chạm lần lượt từ tên đứng đầu."),
      guide: "tv_abc",
      fields: [{ kind: "order", items: ns, answer: sorted.join(", ") }],
      explain: "<p>Chữ cái đầu: ".concat(ns.map((n) => "".concat(n, " → <b>").concat(firstL(n), "</b>")).join(", "), ".</p>").concat(same ? "<p>Có tên cùng chữ cái đầu: so sánh chữ cái thứ hai.</p>" : "", "<p>Theo bảng chữ cái: <b>").concat(sorted.join(", "), "</b>.</p>")
    };
  }
  const DC = [
    ["Bạn tên là gì", "?"],
    ["Ôi, bông hoa đẹp quá", "!"],
    ["Em đang học bài", "."],
    ["Hôm nay bạn có đi học không", "?"],
    ["Chà, chiếc cặp mới xinh quá", "!"],
    ["Mẹ em là giáo viên", "."],
    ["Mấy giờ thì lớp mình tan học", "?"],
    ["Bố mua cho em một quyển truyện", "."],
    ["Ồ, trời mưa to quá", "!"],
    ["Vì sao bạn đến muộn", "?"],
    ["Hưng không mắng em", "."],
    ["Bạn ở đâu", "?"],
    ["Ngoan quá", "!"],
    ["Cả lớp đang tập thể dục", "."]
  ];
  const DC_WHY = { "?": "đây là câu hỏi", "!": "câu bộc lộ cảm xúc (ngạc nhiên, vui, khen)", ".": "câu kể hoặc giới thiệu bình thường, không hỏi, không bộc lộ cảm xúc" };
  function mkDauCau() {
    const ss = shuffle(DC).slice(0, 3);
    return {
      text: "Chọn dấu câu thích hợp cho cuối mỗi câu:",
      guide: "tv_dau_cau",
      fields: ss.map((s, i) => ({ kind: "choice", label: "".concat(i + 1, ") ").concat(s[0], " …"), choices: [".", "?", "!"], answer: s[1] })),
      explain: ss.map((s) => "<p>".concat(s[0], "<b>").concat(s[1], "</b> – ").concat(DC_WHY[s[1]], ".</p>")).join("")
    };
  }
  const CT = {
    ck: [["…ái kéo", "c"], ["…ể chuyện", "k"], ["con …iến", "k"], ["cái …ốc", "c"], ["…ính râm", "k"], ["con …á", "c"], ["…em đánh răng", "k"], ["…ây bút", "c"]],
    ggh: [["…ế gỗ", "gh"], ["con …à", "g"], ["…i nhớ", "gh"], ["con …ấu", "g"], ["…ọn gàng", "g"], ["…ép hình", "gh"], ["…ấp chăn", "g"]],
    ngngh: [["…ỉ ngơi", "ngh"], ["…ôi nhà", "ng"], ["bắp …ô", "ng"], ["…e nhạc", "ngh"], ["con …é", "ngh"], ["…ủ trưa", "ng"], ["suy …ĩ", "ngh"]],
    chtr: [["…ăm chỉ", "ch"], ["…ường học", "tr"], ["quả …anh", "ch"], ["…ang sách", "tr"], ["cây …uối", "ch"], ["…ò chơi", "tr"], ["…ực nhật", "tr"]],
    sx: [["…ân trường", "s"], ["màu …anh", "x"], ["quyển …ách", "s"], ["…e đạp", "x"], ["hoa …en", "s"], ["…ếp hàng", "x"], ["…ạch sẽ", "s"]],
    ln: [["…ăm học", "n"], ["…á cây", "l"], ["…ước uống", "n"], ["…ớp học", "l"], ["cái …ón", "n"], ["…au bảng", "l"], ["…ắng vàng", "n"]]
  };
  const CT_OPT = { ck: ["c", "k"], ggh: ["g", "gh"], ngngh: ["ng", "ngh"], chtr: ["ch", "tr"], sx: ["s", "x"], ln: ["l", "n"] };
  const ctWhy = (g, w, a) => {
    if (g === "ck" || g === "ggh" || g === "ngngh") {
      const v = base(w.split("…")[1][0]);
      return "đứng trước ".concat(v, " viết <b>").concat(a, "</b> (k, gh, ngh chỉ đứng trước i, e, ê)");
    }
    return "không có quy tắc, nhớ theo nghĩa của từ";
  };
  TV.ctField = (g, it) => ({ kind: "choice", label: it[0], choices: CT_OPT[g], answer: it[1] });
  TV.ctExplain = (g, it) => "<p>".concat(it[0].replace("…", "<b>".concat(it[1], "</b>")), " – ").concat(ctWhy(g, it[0], it[1]), ".</p>");
  function mkChinhTa() {
    const gs = shuffle(Object.keys(CT)).slice(0, 4);
    const its = gs.map((g) => [g, pick(CT[g])]);
    return { text: "Điền chữ còn thiếu vào chỗ chấm:", guide: "tv_chinh_ta", fields: its.map(([g, it]) => TV.ctField(g, it)), explain: its.map(([g, it]) => TV.ctExplain(g, it)).join("") };
  }
  TV.CT_BANK = CT;
  TV.tvMakers = { tv_tu_loai: mkTuLoai, tv_kieu_cau: mkKieuCau, tv_abc: mkAbc, tv_dau_cau: mkDauCau, tv_chinh_ta: mkChinhTa };
  TV.TL_BANK = TL;
  TV.KC_BANK = KC;
  TV.DC_BANK = DC;
  const mcq = (no, pts, text, choices, answer, explain, guideId) => ({ no, pts, text, guide: guideId || "tv_tim_y", fields: [{ kind: "mcq", choices, answer, pts }], explain });
  const ds = (no, pts, text, rows, explain) => ({ no, pts, text, guide: "tv_dung_sai", fields: rows.map((r) => ({ kind: "choice", label: r[0], choices: ["Đ", "S"], answer: r[1], pts: pts / rows.length })), explain });
  const open = (no, pts, text, sample, check, guideId) => ({ no, pts, text, guide: guideId || "tv_tra_loi", fields: [{ kind: "open", sample, check, pts }], explain: "<p><b>Câu trả lời mẫu:</b> ".concat(sample, "</p>") });
  const tap = (no, pts, text, words, ansIdx, explain, guideId) => ({ no, pts, text, guide: guideId || "tv_tu_loai", fields: [{ kind: "tap", words, answer: ansIdx.join(","), pts }], explain });
  const brk = (no, pts, rows, explain) => ({ no, pts, text: "Chọn từ đúng trong ngoặc để hoàn thành câu:", guide: "tv_chon_tu", fields: rows.map((r) => ({ kind: "choice", label: r[0], choices: r[1], answer: r[2], pts: pts / rows.length })), explain });
  const kieu = (no, pts, s, k) => ({ no, pts, text: 'Câu "'.concat(s, '" thuộc kiểu câu nào?'), guide: "tv_kieu_cau", fields: [{ kind: "mcq", choices: ["Câu giới thiệu", "Câu nêu hoạt động", "Câu nêu đặc điểm"], answer: KC_TEN[k], pts }], explain: "<p>".concat(KC_WHY[k], " → <b>").concat(KC_TEN[k], "</b>.</p>") });
  const abc = (no, pts, ns) => {
    const s = ns.slice().sort(TV.viCompare);
    return { no, pts, text: "Viết tên các bạn ".concat(ns.join(", "), " theo thứ tự trong bảng chữ cái (chạm lần lượt từ tên đứng đầu):"), guide: "tv_abc", fields: [{ kind: "order", items: ns, answer: s.join(", "), pts }], explain: "<p>Chữ cái đầu: ".concat(ns.map((n) => "".concat(n, " → <b>").concat(firstL(n), "</b>")).join(", "), ". Theo bảng chữ cái: <b>").concat(s.join(", "), "</b>.</p>") };
  };
  const dau = (no, pts, rows) => ({ no, pts, text: "Chọn dấu câu thích hợp cho cuối mỗi câu:", guide: "tv_dau_cau", fields: rows.map((r, i) => ({ kind: "choice", label: "".concat(i + 1, ") ").concat(r[0], " …"), choices: [".", "?", "!"], answer: r[1], pts: pts / rows.length })), explain: rows.map((r) => "<p>".concat(r[0], "<b>").concat(r[1], "</b> – ").concat(DC_WHY[r[1]], ".</p>")).join("") });
  const ct = (no, pts, list) => ({ no, pts, text: "Điền chữ còn thiếu vào chỗ chấm:", guide: "tv_chinh_ta", fields: list.map(([g, i]) => Object.assign(TV.ctField(g, CT[g][i]), { pts: pts / list.length })), explain: list.map(([g, i]) => TV.ctExplain(g, CT[g][i])).join("") });
  const doan = (no, pts, de, goi, mau) => ({ no, pts, text: de, guide: "tv_doan_van", goiy: goi, fields: [{ kind: "open", sample: mau, check: ["Có câu giới thiệu đúng đề", "Có 2 câu tả hoặc kể", "Có câu nói tình cảm của em", "Viết hoa đầu câu, cuối câu có dấu chấm", "Chữ viết rõ, không sai chính tả nhiều"], pts }], explain: "<p><b>Đoạn văn mẫu:</b> ".concat(mau, "</p>") });
  TV.TVH = { mcq: (...a) => mcq(...a), ds: (...a) => ds(...a), open: (...a) => open(...a), tap: (...a) => tap(...a), brk: (...a) => brk(...a), doan: (...a) => doan(...a), KC_WHY, base };
  const exam = (o) => ({ mon: "tv", ten: "Đề ôn tập cuối học kì I – Tiếng Việt lớp 2 · Đề số ".concat(o.so), bai: o.bai, nghe: o.nghe, parts: [
    { ten: "A. ĐỌC HIỂU VÀ KIẾN THỨC TIẾNG VIỆT (6 điểm)", hd: "Đọc thầm bài đọc rồi làm bài.", items: o.doc },
    { ten: "B. VIẾT (4 điểm)", hd: "Phần nghe – viết bố mẹ đọc cho con viết ra giấy (xem cuối đề). Phần dưới đây con làm trên máy hoặc ra giấy.", items: o.viet }
  ] });
  TV.DE_TV = [
    exam({
      so: 1,
      bai: { ten: "Bữa cơm có bà", doan: [
        "Chủ nhật, bà nội từ quê lên chơi. Cả nhà Minh vui như Tết. Mẹ đi chợ mua cá, mua rau. Bố lau lại bộ bàn ghế. Minh quét nhà, sắp bát đũa lên mâm.",
        "Minh nhớ răng bà yếu, không nhai được đồ cứng. Em bảo mẹ:",
        "– Mẹ ơi, mẹ nấu cháo cá cho bà nhé!",
        "Mẹ gật đầu, cười:",
        "– Con trai mẹ chu đáo quá!",
        "Đến bữa, Minh mời bà ngồi vào chỗ đẹp nhất. Em gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà. Bà ăn ngon lành, khen cháo thơm. Bà kể chuyện ngày bố Minh còn bé cũng hay gắp thức ăn cho ông. Cả nhà cười vang.",
        "Tối hôm ấy, bà xoa đầu Minh:",
        "– Cháu bà lớn thật rồi!",
        "Minh sung sướng lắm. Em mong tuần nào bà cũng lên chơi."
      ] },
      nghe: "Đến bữa, Minh mời bà ngồi vào chỗ đẹp nhất. Em gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà. Bà ăn ngon lành, khen cháo thơm.",
      doc: [
        mcq("Câu 1", 0.5, "Ai từ quê lên chơi nhà Minh?", ["Ông nội", "Bà nội", "Bà ngoại", "Cô Út"], "Bà nội", '<p>Câu đầu bài: "Chủ nhật, <b>bà nội</b> từ quê lên chơi."</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Mẹ đi chợ mua cá, mua rau.", "Đ"], ["b) Minh quét nhà, sắp bát đũa lên mâm.", "Đ"], ["c) Mẹ nấu canh cua cho bà.", "S"], ["d) Minh mời bà ngồi vào chỗ đẹp nhất.", "Đ"]], "<p>c) sai: mẹ nấu <b>cháo cá</b>, không phải canh cua. Các câu a, b, d có trong bài.</p>"),
        mcq("Câu 3", 0.5, "Vì sao Minh muốn mẹ nấu cháo cá cho bà?", ["Vì bà thích ăn cá rán", "Vì răng bà yếu, không nhai được đồ cứng", "Vì nhà hết gạo", "Vì Minh thích ăn cháo"], "Vì răng bà yếu, không nhai được đồ cứng", '<p>Bài viết: "Minh nhớ <b>răng bà yếu, không nhai được đồ cứng</b>."</p>'),
        open("Câu 4", 1, "Trong bữa cơm, Minh đã làm những gì cho bà? Viết câu trả lời.", "Minh mời bà ngồi chỗ đẹp nhất, gỡ từng miếng cá, nhặt hết xương rồi gắp vào bát cho bà.", ["Nêu được việc mời bà ngồi chỗ đẹp nhất", "Nêu được việc gỡ cá, nhặt xương, gắp cho bà", "Viết hoa đầu câu, có dấu chấm"]),
        tap("Câu 5", 0.5, 'Trong câu "Mẹ đi chợ mua cá, mua rau.", chạm vào <b>tất cả</b> các từ chỉ hoạt động.', ["Mẹ", "đi", "chợ", "mua", "cá", "mua", "rau"], [1, 3, 5], '<p>Hỏi "làm gì?": <b>đi</b>, <b>mua</b>, <b>mua</b> (từ "mua" có hai lần, chạm cả hai). Mẹ, chợ, cá, rau là từ chỉ sự vật.</p>'),
        brk("Câu 6", 0.5, [["Minh (…) từng miếng cá.", ["gỡ", "gõ"], "gỡ"], ["Bà (…) đầu Minh.", ["xoa", "soa"], "xoa"]], '<p><b>gỡ</b> cá (lấy xương ra); "gõ" là đập nhẹ. <b>xoa</b> đầu viết bằng x.</p>'),
        kieu("Câu 7", 0.5, "Minh quét nhà, sắp bát đũa lên mâm.", "hd"),
        abc("Câu 8", 0.5, ["Minh", "Bích", "Hoa", "Đạt"]),
        dau("Câu 9", 0.5, [["Bà ơi, cháo có ngon không ạ", "?"], ["Ôi, cháo thơm quá", "!"], ["Minh gắp cá cho bà", "."]]),
        tap("Câu 10", 0.5, "Chạm vào những việc <b>Minh</b> đã làm để đón bà (không chọn việc của bố, mẹ):", ["quét nhà", "sắp bát đũa", "đi chợ", "lau bàn ghế", "xem ti vi"], [0, 1], "<p>Minh <b>quét nhà, sắp bát đũa</b>. Đi chợ là việc của mẹ, lau bàn ghế là việc của bố; bài không nói xem ti vi.</p>", "tv_tim_y")
      ],
      viet: [
        ct("Bài 1", 1, [["ck", 1], ["ggh", 0], ["ngngh", 0], ["chtr", 1]]),
        doan("Bài 2", 3, "Viết 3–4 câu kể về một việc em đã làm để giúp đỡ ông bà hoặc bố mẹ.", ["Em đã làm việc gì? Giúp ai?", "Em làm việc đó thế nào?", "Làm xong, người thân nói gì? Em cảm thấy thế nào?"], "Chủ nhật vừa rồi, em giúp mẹ nhặt rau. Em ngồi cạnh mẹ, nhặt từng cọng rau muống, bỏ lá úa đi. Mẹ khen em khéo tay và ngoan. Em thấy rất vui vì đã giúp được mẹ.")
      ]
    }),
    exam({
      so: 2,
      bai: { ten: "Cây bút màu xanh", doan: [
        "Giờ Mĩ thuật, cô giáo cho cả lớp vẽ biển. Lan mở hộp bút màu mới bố vừa mua. Hộp có mười hai cây bút, cây nào cũng thẳng tắp, thơm mùi gỗ.",
        "Ngồi bên cạnh, Mai cứ lục cặp mãi. Mai quên hộp bút màu ở nhà. Mai buồn, mắt đỏ hoe.",
        "Lan nghĩ một lát, rồi đẩy hộp bút vào giữa bàn:",
        "– Mai ơi, mình dùng chung nhé!",
        "Hai bạn chụm đầu vẽ. Lan tô bầu trời, Mai tô những con sóng. Cây bút màu xanh được dùng nhiều nhất nên mòn đi một đoạn. Bức tranh của hai bạn có biển xanh, cánh buồm đỏ và đàn hải âu trắng.",
        "Cô giáo giơ bức tranh lên cho cả lớp xem:",
        "– Hai bạn vẽ đẹp, lại biết chia sẻ với nhau. Cô khen cả hai!",
        'Sáng hôm sau, Mai tặng Lan một chiếc thẻ đánh dấu sách tự làm. Trên thẻ, Mai vẽ một cây bút màu xanh và viết: "Cảm ơn bạn!"'
      ] },
      nghe: "Hai bạn chụm đầu vẽ. Lan tô bầu trời, Mai tô những con sóng. Bức tranh của hai bạn có biển xanh, cánh buồm đỏ và đàn hải âu trắng.",
      doc: [
        mcq("Câu 1", 0.5, "Giờ Mĩ thuật, cô giáo cho cả lớp vẽ gì?", ["Vẽ biển", "Vẽ núi", "Vẽ trường học", "Vẽ vườn hoa"], "Vẽ biển", '<p>Câu đầu bài: "cô giáo cho cả lớp <b>vẽ biển</b>".</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Hộp bút của Lan có mười hai cây bút.", "Đ"], ["b) Mai quên hộp bút màu ở nhà.", "Đ"], ["c) Lan không cho Mai dùng chung bút.", "S"], ["d) Mai tô những con sóng.", "Đ"]], '<p>c) sai: Lan đẩy hộp bút vào giữa bàn và nói "mình dùng chung nhé!".</p>'),
        mcq("Câu 3", 0.5, "Vì sao cây bút màu xanh mòn đi một đoạn?", ["Vì Lan làm rơi bút", "Vì bút được dùng nhiều nhất", "Vì bút đã cũ", "Vì Mai gọt bút"], "Vì bút được dùng nhiều nhất", '<p>Bài viết: "Cây bút màu xanh <b>được dùng nhiều nhất nên</b> mòn đi một đoạn." Chữ "nên" cho biết lí do đứng ngay trước.</p>'),
        open("Câu 4", 1, "Cô giáo khen hai bạn vì những điều gì? Viết câu trả lời.", "Cô giáo khen hai bạn vẽ đẹp và biết chia sẻ với nhau.", ['Nêu được ý "vẽ đẹp"', 'Nêu được ý "biết chia sẻ với nhau"', "Viết hoa đầu câu, có dấu chấm"]),
        tap("Câu 5", 0.5, 'Trong câu "Bức tranh có biển xanh, cánh buồm đỏ và đàn hải âu trắng.", chạm vào <b>tất cả</b> các từ chỉ đặc điểm (màu sắc).', ["Bức tranh", "có", "biển", "xanh", "cánh buồm", "đỏ", "và", "đàn", "hải âu", "trắng"], [3, 5, 9], '<p>Hỏi "thế nào?": biển <b>xanh</b>, cánh buồm <b>đỏ</b>, hải âu <b>trắng</b>. Bức tranh, biển, cánh buồm, hải âu là từ chỉ sự vật; có, và, đàn là từ khác.</p>'),
        brk("Câu 6", 0.5, [["Mai cứ (…) cặp mãi.", ["lục", "lụt"], "lục"], ["Hai bạn (…) đầu vẽ.", ["chụm", "trụm"], "chụm"]], '<p><b>lục</b> cặp (tìm kiếm, bới tìm) có âm cuối c; "lụt" là nước ngập. <b>chụm</b> đầu viết bằng ch.</p>'),
        kieu("Câu 7", 0.5, "Lan là bạn ngồi cạnh Mai.", "gt"),
        abc("Câu 8", 0.5, ["Lan", "Mai", "Cúc", "Ánh"]),
        dau("Câu 9", 0.5, [["Mai ơi, bạn có muốn dùng chung không", "?"], ["Chà, bức tranh đẹp quá", "!"], ["Lan tô bầu trời", "."]]),
        tap("Câu 10", 0.5, "Chạm vào những từ chỉ <b>đồ dùng học tập</b>:", ["bút màu", "thước kẻ", "cánh buồm", "hộp bút", "hải âu", "con sóng"], [0, 1, 3], "<p>Đồ dùng học tập: <b>bút màu, thước kẻ, hộp bút</b>. Cánh buồm, hải âu, con sóng là những thứ được vẽ trong tranh.</p>")
      ],
      viet: [
        ct("Bài 1", 1, [["ck", 0], ["sx", 1], ["ln", 3], ["chtr", 5]]),
        doan("Bài 2", 3, "Viết 3–4 câu giới thiệu một đồ dùng học tập của em.", ["Đó là đồ dùng gì? Ai mua (tặng) cho em?", "Nó có hình dáng, màu sắc thế nào?", "Em dùng nó để làm gì? Em giữ gìn nó ra sao?"], "Đồ dùng học tập em yêu thích là hộp bút màu xanh. Hộp bút do mẹ mua cho em vào đầu năm học. Trong hộp có hai chiếc bút chì, một cục tẩy và một chiếc thước kẻ. Em luôn đóng nắp hộp cẩn thận để bút không bị rơi.")
      ]
    }),
    exam({
      so: 3,
      bai: { ten: "Chiếc cặp của Hưng", doan: [
        "Năm nay Hưng lên lớp Hai. Bố mua cho Hưng một chiếc cặp màu xanh lam. Cặp có hai ngăn lớn và một ngăn nhỏ phía trước. Quai cặp êm, đeo lên vai không thấy đau.",
        "Tối nào Hưng cũng tự soạn cặp. Ngăn thứ nhất để sách, ngăn thứ hai để vở. Ngăn nhỏ là chỗ của hộp bút, cục tẩy và chiếc thước kẻ. Nhờ xếp gọn gàng nên sáng ra Hưng không phải tìm đồ.",
        "Một hôm, em Bin lấy bút sáp vẽ lên cặp của anh. Hưng không mắng em. Hưng lấy khăn ẩm lau sạch vết bút rồi bảo:",
        "– Chiếc cặp này là bạn của anh đấy. Bin giữ giúp anh nhé!",
        "Bin gật đầu. Từ hôm ấy, Bin không vẽ lên cặp nữa. Sáng nào Bin cũng ra cổng vẫy tay chào anh đi học."
      ] },
      nghe: "Tối nào Hưng cũng tự soạn cặp. Ngăn thứ nhất để sách, ngăn thứ hai để vở. Ngăn nhỏ là chỗ của hộp bút, cục tẩy và chiếc thước kẻ.",
      doc: [
        mcq("Câu 1", 0.5, "Bố mua cho Hưng chiếc cặp màu gì?", ["Màu đỏ", "Màu xanh lam", "Màu vàng", "Màu nâu"], "Màu xanh lam", '<p>"Bố mua cho Hưng một chiếc cặp <b>màu xanh lam</b>."</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Cặp có hai ngăn lớn và một ngăn nhỏ.", "Đ"], ["b) Mẹ soạn cặp giúp Hưng mỗi tối.", "S"], ["c) Ngăn nhỏ đựng hộp bút, cục tẩy và thước kẻ.", "Đ"], ["d) Hưng mắng em Bin.", "S"]], '<p>b) sai: Hưng <b>tự</b> soạn cặp. d) sai: "Hưng <b>không</b> mắng em".</p>'),
        mcq("Câu 3", 0.5, "Khi Bin vẽ lên cặp, Hưng đã làm gì?", ["Mắng em", "Mách mẹ", "Lau sạch vết bút và dặn em giữ giúp cặp", "Vứt cặp đi"], "Lau sạch vết bút và dặn em giữ giúp cặp", '<p>Hưng "lấy khăn ẩm <b>lau sạch vết bút</b> rồi bảo: …Bin giữ giúp anh nhé!"</p>'),
        open("Câu 4", 1, "Em học được điều gì ở bạn Hưng? Viết 1–2 câu.", "Em học được bạn Hưng tự soạn cặp gọn gàng mỗi tối. Bạn còn nhẹ nhàng, không mắng em nhỏ.", ["Nêu được một điều tốt của Hưng (tự soạn cặp, gọn gàng, hiền với em)", 'Câu rõ ý, dùng từ "em học được…" hoặc tương tự', "Viết hoa đầu câu, có dấu chấm"]),
        tap("Câu 5", 0.5, 'Trong câu "Ngăn nhỏ là chỗ của hộp bút, cục tẩy và chiếc thước kẻ.", chạm vào các từ chỉ <b>đồ dùng học tập</b>.', ["Ngăn nhỏ", "là", "chỗ", "của", "hộp bút", "cục tẩy", "và", "chiếc", "thước kẻ"], [4, 5, 8], '<p>Đồ dùng học tập: <b>hộp bút, cục tẩy, thước kẻ</b>. "Ngăn nhỏ" là một phần của cái cặp.</p>'),
        brk("Câu 6", 0.5, [["Sáng nào Bin cũng ra cổng (…) tay chào anh.", ["vẫy", "vẩy"], "vẫy"], ["Hưng xếp chiếc (…) kẻ vào ngăn nhỏ.", ["thước", "thướt"], "thước"]], '<p><b>vẫy</b> tay (dấu ngã); "vẩy" là vẩy nước. <b>thước</b> kẻ có âm cuối c.</p>'),
        kieu("Câu 7", 0.5, "Quai cặp êm.", "dd"),
        abc("Câu 8", 0.5, ["Hưng", "Bin", "Giang", "Khoa"]),
        dau("Câu 9", 0.5, [["Bin ơi, ai vẽ lên cặp của anh thế", "?"], ["Ôi, cặp mới đẹp quá", "!"], ["Hưng tự soạn cặp", "."]]),
        tap("Câu 10", 0.5, "Chạm vào các từ chỉ <b>hoạt động</b>:", ["soạn cặp", "lau vết bút", "gọn gàng", "vẫy tay", "êm", "xanh lam"], [0, 1, 3], "<p>Hoạt động (làm gì?): <b>soạn cặp, lau vết bút, vẫy tay</b>. Gọn gàng, êm, xanh lam là từ chỉ đặc điểm.</p>")
      ],
      viet: [
        ct("Bài 1", 1, [["ggh", 2], ["ngngh", 3], ["sx", 0], ["ck", 4]]),
        doan("Bài 2", 3, "Viết 3–4 câu tả chiếc cặp sách (hoặc một đồ chơi) của em.", ["Đó là đồ vật gì? Ai mua cho em?", "Nó có hình dáng, màu sắc, các bộ phận thế nào?", "Em dùng nó làm gì? Em giữ gìn thế nào?"], "Chiếc cặp sách của em do bố mua hồi đầu năm. Cặp màu hồng, có hình chú thỏ ở mặt trước. Cặp có hai ngăn để sách vở và hai quai đeo êm. Em luôn giữ cặp sạch sẽ, không vẽ bậy lên cặp.")
      ]
    }),
    exam({
      so: 4,
      bai: { ten: "Phiên trực nhật đầu tiên", doan: [
        "Thứ Hai, cô giáo dán bảng phân công trực nhật lên tường. Tuần này đến lượt tổ của Thảo. Sáng sớm, Thảo đến lớp khi sân trường còn vắng.",
        "Thảo mở cửa sổ cho gió mát ùa vào. Bạn Quân quét lớp, bạn Ngọc lau bảng. Thảo tưới mấy chậu hoa mười giờ đặt bên cửa sổ. Những bông hoa đỏ thắm như đang cười.",
        "Khi các bạn đến, lớp học đã sạch sẽ, thơm tho. Cô giáo bước vào, nhìn quanh rồi mỉm cười:",
        "– Hôm nay lớp mình sạch quá! Cô cảm ơn tổ trực nhật.",
        'Thảo thấy vui. Em nghĩ: "Lớp học là ngôi nhà thứ hai của mình. Mình sẽ giữ cho lớp luôn sạch đẹp."'
      ] },
      nghe: "Thảo mở cửa sổ cho gió mát ùa vào. Bạn Quân quét lớp, bạn Ngọc lau bảng. Những bông hoa đỏ thắm như đang cười.",
      doc: [
        mcq("Câu 1", 0.5, "Tuần này tổ nào trực nhật?", ["Tổ của Hà", "Tổ của Thảo", "Cả lớp cùng trực nhật", "Tổ của cô giáo"], "Tổ của Thảo", '<p>"Tuần này đến lượt <b>tổ của Thảo</b>."</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Thảo đến lớp khi sân trường còn vắng.", "Đ"], ["b) Bạn Ngọc quét lớp.", "S"], ["c) Thảo tưới mấy chậu hoa mười giờ.", "Đ"], ["d) Cô giáo cảm ơn tổ trực nhật.", "Đ"]], "<p>b) sai: <b>Quân</b> quét lớp, Ngọc <b>lau bảng</b>. Đổi người là bẫy hay gặp.</p>"),
        mcq("Câu 3", 0.5, "Những bông hoa mười giờ được tả thế nào?", ["Trắng muốt", "Đỏ thắm như đang cười", "Vàng rực", "Tím biếc"], "Đỏ thắm như đang cười", '<p>"Những bông hoa <b>đỏ thắm như đang cười</b>."</p>'),
        open("Câu 4", 1, "Em đã làm gì để giữ lớp học sạch đẹp? Viết 1–2 câu.", "Em nhặt giấy rác bỏ vào thùng và xếp ghế ngay ngắn trước khi ra về.", ["Kể được một việc thật, đúng ý giữ lớp sạch đẹp", "Câu đủ ý", "Viết hoa đầu câu, có dấu chấm"]),
        tap("Câu 5", 0.5, 'Trong câu "Bạn Quân quét lớp, bạn Ngọc lau bảng.", chạm vào <b>tất cả</b> các từ chỉ hoạt động.', ["Bạn", "Quân", "quét", "lớp", "bạn", "Ngọc", "lau", "bảng"], [2, 6], '<p>Hỏi "làm gì?": <b>quét</b>, <b>lau</b>. Bạn, Quân, bạn, Ngọc, lớp, bảng là từ chỉ sự vật.</p>'),
        brk("Câu 6", 0.5, [["Thảo mở cửa sổ cho gió mát ùa (…).", ["vào", "dào"], "vào"], ["Lớp học sạch sẽ, (…).", ["thơm tho", "thơm tro"], "thơm tho"]], "<p>ùa <b>vào</b>; <b>thơm tho</b> viết bằng th.</p>"),
        kieu("Câu 7", 0.5, "Lớp học là ngôi nhà thứ hai của em.", "gt"),
        abc("Câu 8", 0.5, ["Thảo", "Quân", "Ngọc", "Ân"]),
        dau("Câu 9", 0.5, [["Hôm nay tổ nào trực nhật", "?"], ["Ôi, lớp mình sạch quá", "!"], ["Thảo mở cửa sổ", "."]]),
        tap("Câu 10", 0.5, "Chạm vào những việc tổ trực nhật đã làm:", ["quét lớp", "lau bảng", "tưới hoa", "vẽ tranh", "đá cầu"], [0, 1, 2], "<p>Bài kể: quét lớp, lau bảng, tưới hoa (và mở cửa sổ). Vẽ tranh, đá cầu không có trong bài.</p>", "tv_tim_y")
      ],
      viet: [
        ct("Bài 1", 1, [["chtr", 6], ["ln", 5], ["ggh", 5], ["ngngh", 5]]),
        doan("Bài 2", 3, "Viết 3–4 câu kể về một người thân của em.", ["Người đó là ai? Bao nhiêu tuổi, làm nghề gì?", "Hình dáng, tính tình người đó thế nào?", "Người đó thường làm gì cho em? Em yêu quý người đó ra sao?"], "Người em yêu quý nhất là bà ngoại. Năm nay bà đã bảy mươi tuổi, tóc bà bạc trắng. Tối nào bà cũng kể chuyện cổ tích cho em nghe. Em yêu bà và mong bà luôn khoẻ mạnh.")
      ]
    })
  ];
})();
(function() {
  "use strict";
  const TV = window.TV, H = TV.H;
  const { R, pick, shuffle } = TV;
  const { mcq, numChoices, fin, seeded, uniq, guide, loiGiai, S, calc } = TV.OT;
  const M = "−";
  guide("hk2_so3cs", {
    ten: "Đọc, viết, cấu tạo số có ba chữ số",
    nhan: "Đọc số, viết số, số gồm … trăm … chục … đơn vị, viết số thành tổng.",
    buoc: ["Chia số thành 3 hàng: <b>trăm – chục – đơn vị</b>. 473 = 4 trăm, 7 chục, 3 đơn vị = 400 + 70 + 3.", 'Đọc lần lượt: "bốn trăm bảy mươi ba". Hàng chục là 0 thì đọc "<b>linh</b>": 403 = bốn trăm linh ba.', "Viết từ lời đọc: viết đủ <b>3 chữ số</b>; hàng nào không có thì viết <b>0</b> (bảy trăm linh năm = 705; tám trăm = 800)."],
    bay: ['Viết "bảy trăm linh năm" thành 75 hoặc 7005.', "Viết 732 thành 700 + 300 + 2 là sai; phải là 700 + 30 + 2.", 'Quên chữ "linh" khi đọc 403.'],
    vd: "832 = 800 + 30 + 2, đọc là tám trăm ba mươi hai."
  });
  guide("hk2_sosanh", {
    ten: "So sánh, sắp xếp số có ba chữ số",
    nhan: "Điền >, <, =; tìm số lớn nhất / bé nhất; sắp xếp từ bé đến lớn.",
    buoc: ["So sánh <b>hàng trăm</b> trước.", "Hàng trăm bằng nhau → so <b>hàng chục</b>; hàng chục bằng nhau → so <b>hàng đơn vị</b>.", "Sắp xếp: tìm số bé nhất trước, gạch đi, tìm số bé nhất trong các số còn lại…", "Đọc lại đề: từ bé đến lớn hay từ lớn đến bé?"],
    bay: ["Nhìn chữ số cuối to (199) mà nghĩ số lớn hơn 760.", "Sắp xếp ngược chiều đề yêu cầu."],
    vd: "757, 753, 843, 841: hàng trăm 7 < 8; 753 < 757 (3 < 7) → bé nhất là 753."
  });
  guide("hk2_nhanchia", {
    ten: "Bảng nhân, bảng chia 2 và 5",
    nhan: "Tính 5 × 7, 18 : 2; tìm số trong ô (2 × □ = 18); gọi tên thừa số, tích, số bị chia, số chia, thương.",
    buoc: ["Thuộc bảng nhân 2, nhân 5. Bảng chia là bảng nhân <b>đọc ngược</b>: 2 × 9 = 18 nên 18 : 2 = 9.", 'Ô trống trong phép nhân: nhẩm "2 nhân mấy bằng 18?" → 9.', "Tên gọi: thừa số × thừa số = <b>tích</b>; số bị chia : số chia = <b>thương</b>."],
    bay: ["Nhầm 5 × 7 với 5 + 7.", 'Gọi kết quả phép chia là "tích" (phải là thương).'],
    vd: "15 : 5 = 3: 15 là số bị chia, 5 là số chia, 3 là thương."
  });
  guide("hk2_dodai", {
    ten: "Đơn vị đo độ dài: cm, dm, m, km",
    nhan: "Đổi đơn vị, chọn đơn vị phù hợp, tính với đơn vị.",
    buoc: ["Nhớ: <b>1 dm = 10 cm</b>; <b>1 m = 10 dm = 100 cm</b>; <b>1 km = 1000 m</b>.", "Chọn đơn vị: vật nhỏ cầm tay → cm; gang tay → dm; bảng lớp, cửa, sân → m; quãng đường đi xe → km.", "Tính với đơn vị: tính như số rồi viết đơn vị ở kết quả (20 km − 8 km = 12 km)."],
    bay: ["Viết 1 m = 10 cm.", "Chọn km cho chiếc bút, cm cho quãng đường."],
    vd: "2 m = 200 cm; 5 dm = 50 cm."
  });
  guide("hk2_khanang", {
    ten: "Chắc chắn, có thể, không thể",
    nhan: "Lấy một vật từ túi/hộp mà không nhìn, hỏi việc đó chắc chắn, có thể hay không thể.",
    buoc: ["Đếm xem trong túi có những màu nào.", "Túi <b>toàn</b> màu đó → <b>chắc chắn</b>.", "Túi có màu đó <b>và cả màu khác</b> → <b>có thể</b>.", "Túi <b>không có</b> màu đó → <b>không thể</b>."],
    bay: ['Thấy nhiều bóng đỏ thì nói "chắc chắn" lấy được đỏ (chỉ là "có thể" nếu còn màu khác).'],
    vd: "Túi có 3 bóng đỏ, 2 bóng xanh: lấy được bóng đỏ là <b>có thể</b>; lấy được bóng vàng là <b>không thể</b>."
  });
  guide("hk2_hinh", {
    ten: "Hình khối, đường gấp khúc, tứ giác",
    nhan: "Nhận dạng khối trụ, khối cầu, khối hộp; tính độ dài đường gấp khúc; đếm cạnh.",
    buoc: ["Khối <b>cầu</b>: tròn như quả bóng. Khối <b>trụ</b>: như lon nước, hai đáy tròn. Khối <b>hộp chữ nhật</b>: như hộp bánh. Khối <b>lập phương</b>: như con xúc xắc.", "Độ dài đường gấp khúc = <b>cộng độ dài tất cả các đoạn</b>, ghi đơn vị.", "Tứ giác có 4 cạnh, 4 đỉnh."],
    bay: ["Bỏ sót một đoạn khi cộng đường gấp khúc.", "Nhầm khối trụ với khối hộp."],
    vd: "Đường gấp khúc 5 cm, 7 cm, 4 cm dài 5 + 7 + 4 = 16 cm."
  });
  guide("hk2_lvnhanchia", {
    ten: "Bài toán nhân, chia",
    nhan: '"Mỗi … có …, hỏi … có bao nhiêu" hoặc "chia đều", "mỗi hàng/mỗi hộp … được mấy hàng/hộp".',
    buoc: ['"<b>Mỗi</b> hộp 5 cái, <b>4 hộp</b> có bao nhiêu?" → nhiều nhóm bằng nhau gộp lại → <b>nhân</b>: 5 × 4 (5 được lấy 4 lần).', '"Có 20 cái, <b>chia đều</b> cho 5 bạn, mỗi bạn mấy cái?" → <b>chia</b>: 20 : 5.', '"Có 20 cái, <b>mỗi hộp 5 cái</b>, được mấy hộp?" → cũng là <b>chia</b>: 20 : 5.'],
    bay: ["Thấy hai số là cộng: 5 + 4.", 'Viết 4 × 5 khi đề là "mỗi hộp 5 cái, 4 hộp" – sách viết 5 × 4.'],
    vd: "Mỗi bàn tay có 5 ngón, 7 bàn tay có 5 × 7 = 35 ngón tay."
  });
  guide("hk2_giotien", {
    ten: "Đồng hồ và tiền Việt Nam",
    nhan: "Đọc giờ có 15 phút, 30 phút; đếm tiền; trả lại tiền thừa.",
    buoc: ["Kim ngắn chỉ <b>giờ</b>, kim dài chỉ <b>phút</b>: kim dài ở số 3 → 15 phút; số 6 → 30 phút; số 12 → giờ đúng.", "Kim ngắn nằm <b>giữa</b> hai số thì đọc số mà kim ngắn <b>vừa đi qua</b> (giữa 4 và 5 → 4 giờ …; giữa 12 và 1 → 12 giờ …).", "Tiền: cộng mệnh giá các tờ. Trả lại = tiền đưa − giá tiền."],
    bay: ['Đọc kim dài ở số 3 là "3 phút".', "Kim ngắn giữa 4 và 5 lại đọc 5 giờ (phải là 4 giờ …)."],
    vd: "Kim ngắn giữa 6 và 7, kim dài chỉ 6 → 6 giờ 30 phút."
  });
  guide("hk2_dattinh", {
    ten: "Đặt tính rồi tính trong phạm vi 1000",
    nhan: "Cộng, trừ số có ba chữ số (có nhớ một lần).",
    buoc: ["Viết thẳng cột: <b>đơn vị – chục – trăm</b> thẳng nhau; số có hai chữ số lùi sang phải.", "Tính từ <b>phải sang trái</b>: đơn vị → chục → trăm.", "Cộng được 10 trở lên: viết chữ số đơn vị, <b>nhớ 1</b> sang hàng bên trái. Trừ không đủ: mượn 10, rồi <b>nhớ 1</b> cộng vào số trừ ở hàng bên trái."],
    bay: ["Số có hai chữ số (85) viết thẳng dưới hàng trăm.", "Quên nhớ ở hàng chục: 456 + 237 ra 683."],
    vd: "456 + 237: 6 + 7 = 13, viết 3 nhớ 1; 5 + 3 = 8, thêm 1 = 9; 4 + 2 = 6 → <b>693</b>."
  });
  guide("hk2_bieudo", {
    ten: "Biểu đồ tranh",
    nhan: "Bảng có hàng hình vẽ, mỗi hình chỉ 1 đơn vị.",
    buoc: ["Đọc dòng chú thích: <b>mỗi hình là mấy</b>?", "Đếm hình từng hàng, ghi số bên cạnh.", "Nhiều nhất / ít nhất: so các số. Hơn kém: lấy số lớn trừ số bé. Tất cả: cộng các hàng."],
    bay: ["Đếm sót hình cuối hàng.", 'Hỏi "nhiều hơn bao nhiêu" lại cộng.'],
    vd: "Tổ 2 có 8 cây, tổ 3 có 5 cây: tổ 2 nhiều hơn 8 − 5 = 3 cây."
  });
  guide("hk2_ghepso", {
    ten: "Lập số từ các chữ số cho trước",
    nhan: '"Từ ba thẻ số 5, 0, 8 lập số lớn nhất / bé nhất có ba chữ số (mỗi thẻ dùng một lần)".',
    buoc: ["<b>Lớn nhất</b>: xếp chữ số từ <b>lớn đến bé</b> (8, 5, 0 → 850).", "<b>Bé nhất</b>: xếp từ bé đến lớn, nhưng <b>chữ số 0 không đứng đầu</b>: đặt chữ số bé nhất khác 0 lên hàng trăm, rồi đến 0 (→ 508).", "Kiểm tra: dùng đủ các thẻ, mỗi thẻ một lần."],
    bay: ["Viết 058 – không phải số có ba chữ số.", "Dùng một thẻ hai lần (558)."],
    vd: "Thẻ 3, 9, 1: lớn nhất 931, bé nhất 139."
  });
  guide("hk2_haibuoc", {
    ten: "Bài toán hai bước (nâng cao)",
    nhan: "Đề có hai việc nối nhau: chia vào hộp rồi biếu đi, hoặc nhân rồi thêm.",
    buoc: ["Đọc câu hỏi cuối: đề hỏi gì?", "Tìm <b>cái chưa biết ở giữa</b> trước (ví dụ: có mấy hộp).", "Dùng kết quả đó làm bước hai. Viết 2 câu lời giải, 2 phép tính."],
    bay: ["Lấy luôn số ban đầu trừ số hộp biếu (20 − 2), không đổi ra số hộp trước."],
    vd: "20 cái bánh, mỗi hộp 5 cái → 20 : 5 = 4 hộp; biếu 2 hộp → còn 4 − 2 = 2 hộp."
  });
  guide("hk2_baigiai", Object.assign({}, TV.GUIDES.hk_baigiai, { ten: "Bài giải trong phạm vi 1000 (cộng, trừ, nhân, chia)", vd: "Mỗi hộp 5 cái bánh, 4 hộp có bao nhiêu? Bài giải: 4 hộp có số cái bánh là: 5 × 4 = 20 (cái). Đáp số: 20 cái bánh." }));
  const fromSK = (ids, levels, g, text) => {
    for (let k = 0; k < 40; k++) {
      const id = pick(ids), q = TV.SK[id].gen(pick(levels));
      if (q.svgChoices || q.choices.length < 2) continue;
      const choices = q.choices.map(String);
      const unit = q.unit && q.numeric ? " " + q.unit : "";
      return mcq(text ? text(q) : q.text, unit ? choices.map((c) => c + unit) : choices, q.answer + unit, q.explain, g, q.visual ? { visual: q.visual } : void 0);
    }
    throw new Error("fromSK " + ids);
  };
  const T2 = {
    so3cs: () => fromSK(["so3cs", "tong_tcd", "tron_tram_chuc"], [1, 2], "hk2_so3cs"),
    sosanh: () => fromSK(["sosanh1000"], [2, 3], "hk2_sosanh"),
    nhanchia: () => fromSK(["nhan_chia_25", "thanh_phan_chia", "nhan_chia_25"], [1, 3], "hk2_nhanchia"),
    dodai: () => fromSK(["do_dai"], [1, 3], "hk2_dodai"),
    khanang: () => fromSK(["kha_nang"], [1, 2, 3], "hk2_khanang"),
    hinh: () => fromSK(["hinh_khoi", "gap_khuc", "hinh_khoi"], [2], "hk2_hinh"),
    lvnhanchia: () => fromSK(["lv_nhanchia"], [1, 2, 3], "hk2_lvnhanchia"),
    giotien: () => Math.random() < 0.5 ? fromSK(["doc_gio"], [2, 3], "hk2_giotien") : fromSK(["tien"], [2], "hk2_giotien")
  };
  function datTinh2(fixed) {
    const specs = [
      ["+", { aMin: 101, aMax: 699, bMin: 101, bMax: 399, max: 999, carry: [1, 1] }],
      ["+", { aMin: 101, aMax: 899, bMin: 12, bMax: 98, max: 999, carry: [1, 1] }],
      ["-", { aMin: 300, aMax: 999, bMin: 101, bMax: 599, max: 999, carry: [1, 1] }],
      ["-", { aMin: 200, aMax: 999, bMin: 12, bMax: 98, max: 999, carry: [1, 1] }]
    ];
    const ps = fixed ? fixed.map(([a, o, b]) => ({ a, b, o, r: calc(a, o, b) })) : specs.map(([o, s]) => {
      const [a, b] = TV.pair(o, s);
      return { a, b, o, r: calc(a, o, b) };
    });
    const L = "abcd";
    return {
      text: "Đặt tính rồi tính:",
      guide: "hk2_dattinh",
      layout: "dattinh",
      visual: '<div class="dt4">'.concat(ps.map((p, i) => "<div><b>".concat(L[i], ")</b> ").concat(p.a, " ").concat(S(p.o), " ").concat(p.b, "</div>")).join(""), "</div>"),
      fields: ps.map((p, i) => ({ kind: "num", label: "".concat(L[i], ") ").concat(p.a, " ").concat(S(p.o), " ").concat(p.b, " ="), answer: String(p.r), dt: [p.a, p.b, S(p.o)] })),
      explain: ps.map((p, i) => "<h4>".concat(L[i], ") ").concat(p.a, " ").concat(S(p.o), " ").concat(p.b, "</h4>").concat(TV.colExplain(p.a, p.b, p.o, p.r))).join("")
    };
  }
  const BD = [
    { de: "Biểu đồ tranh dưới đây cho biết số cây mỗi tổ trồng được (mỗi 🌳 là 1 cây).", icon: "🌳", labels: ["Tổ 1", "Tổ 2", "Tổ 3", "Tổ 4"], dv: "cây", ai: "Tổ", ng: "tổ", viec: "trồng được" },
    { de: "Biểu đồ tranh dưới đây cho biết số bông hoa giấy mỗi bạn làm được (mỗi 🌸 là 1 bông).", icon: "🌸", labels: ["Lan", "Minh", "Hà", "Nam"], dv: "bông hoa", ai: "Bạn", ng: "bạn", viec: "làm được" },
    { de: "Biểu đồ tranh dưới đây cho biết số quyển truyện mỗi bạn đọc trong tháng (mỗi 📘 là 1 quyển).", icon: "📘", labels: ["An", "Bình", "Chi", "Dũng"], dv: "quyển truyện", ai: "Bạn", ng: "bạn", viec: "đọc được" }
  ];
  function bieuDo() {
    const c = pick(BD);
    let ns;
    do {
      ns = c.labels.map(() => R(2, 9));
    } while (new Set(ns).size < 4);
    const rows = c.labels.map((l, i) => ({ icon: c.icon, label: l, n: ns[i] }));
    const mx = Math.random() < 0.5, best = rows.slice().sort((a, b) => mx ? b.n - a.n : a.n - b.n)[0];
    const one = pick(rows);
    const [x, y] = shuffle(rows).slice(0, 2).sort((a, b) => b.n - a.n);
    const tot = ns.reduce((a, b) => a + b, 0);
    const name = (r) => c.ai === "Tổ" ? r.label.toLowerCase() : "bạn " + r.label;
    return {
      text: c.de,
      guide: "hk2_bieudo",
      visual: H.graph(rows),
      fields: [
        { kind: "choice", label: "a) ".concat(c.ai, " nào ").concat(c.viec, " ").concat(mx ? "nhiều" : "ít", " nhất?"), choices: c.labels.slice(), answer: best.label, pts: 0.5 },
        { kind: "num", label: "b) ".concat(TV.cap(name(one)), " ").concat(c.viec, " mấy ").concat(c.dv, "?"), answer: String(one.n), pts: 0.5 },
        { kind: "num", label: "c) ".concat(TV.cap(name(x)), " ").concat(c.viec, " nhiều hơn ").concat(name(y), " mấy ").concat(c.dv, "?"), answer: String(x.n - y.n), pts: 0.5 },
        { kind: "num", label: "d) Cả bốn ".concat(c.ng, " ").concat(c.viec, " tất cả bao nhiêu ").concat(c.dv, "?"), answer: String(tot), pts: 0.5 }
      ],
      explain: "<p>Đếm từng hàng: ".concat(rows.map((r) => "".concat(r.label, ": ").concat(r.n)).join("; "), ".</p><p>a) ").concat(mx ? "Nhiều" : "Ít", " nhất là <b>").concat(best.label, "</b> (").concat(best.n, ").</p><p>b) Hàng ").concat(one.label, " có <b>").concat(one.n, "</b> hình.</p><p>c) ").concat(x.n, " ").concat(M, " ").concat(y.n, " = <b>").concat(x.n - y.n, "</b>.</p><p>d) ").concat(ns.join(" + "), " = <b>").concat(tot, "</b>.</p>")
    };
  }
  const NC = [
    // [mỗi … có, đơn vị nhóm, đồ vật]
    ["hộp", "cái bánh"],
    ["túi", "quả cam"],
    ["bàn", "bạn"],
    ["đĩa", "quả táo"],
    ["can", "lít nước"]
  ];
  function baiGiai2() {
    if (Math.random() < 0.4) {
      const [g, ob] = pick(NC), k = pick([2, 5]), n = R(3, 9), nhan = Math.random() < 0.55;
      const unitShort2 = ob === "lít nước" ? "l" : ob.split(" ")[0];
      const unitFull2 = ob === "lít nước" ? "l nước" : ob;
      const tong = k * n;
      const text = nhan ? ob === "bạn" ? "Mỗi bàn có ".concat(k, " bạn ngồi. Hỏi ").concat(n, " bàn như thế có bao nhiêu bạn?") : "Mỗi ".concat(g, " có ").concat(k, " ").concat(ob === "lít nước" ? "l nước" : ob, ". Hỏi ").concat(n, " ").concat(g, " như thế có bao nhiêu ").concat(ob, "?") : ob === "bạn" ? "Có ".concat(tong, " bạn ngồi đều vào các bàn, mỗi bàn ").concat(k, " bạn. Hỏi có mấy bàn?") : ob === "lít nước" ? "Có ".concat(tong, " l nước rót đều vào các can, mỗi can ").concat(k, " l. Hỏi rót được mấy can?") : "Có ".concat(tong, " ").concat(ob, " xếp đều vào các ").concat(g, ", mỗi ").concat(g, " ").concat(k, " ").concat(ob.split(" ")[0], ". Hỏi xếp được mấy ").concat(g, "?");
      const expr = nhan ? "".concat(k, " × ").concat(n) : "".concat(tong, " : ").concat(k), ans2 = nhan ? tong : n;
      const ansUnit = nhan ? unitFull2 : g, ansShort = nhan ? unitShort2 : g;
      const lg2 = nhan ? ob === "bạn" ? "".concat(n, " bàn có số bạn là:") : "".concat(n, " ").concat(g, " có số ").concat(ob === "lít nước" ? "lít nước" : ob, " là:") : "Số ".concat(g, " là:");
      const wrongE = nhan ? "".concat(k, " + ").concat(n) : "".concat(tong, " ").concat(M, " ").concat(k), wrongV = nhan ? k + n : tong - k;
      return {
        text,
        guide: "hk2_baigiai",
        guide2: "hk2_lvnhanchia",
        layout: "baigiai",
        fields: [
          { kind: "choice", label: "Câu lời giải:", choices: shuffle([lg2, lg2.replace(/ là:$/, "."), (text.match(/Hỏi [^?]+\?/) || ["Hỏi?"])[0]]), answer: lg2, pts: 0.25 },
          { kind: "choice", label: "Phép tính:", choices: shuffle([expr, wrongE]), answer: expr, pts: 0.25 },
          { kind: "num", label: "Kết quả (".concat(ansShort, "):"), answer: String(ans2), pts: 0.25 },
          { kind: "choice", label: "Đáp số:", choices: shuffle(["".concat(ans2, " ").concat(ansUnit), "".concat(ans2), "".concat(wrongV, " ").concat(ansUnit)]), answer: "".concat(ans2, " ").concat(ansUnit), pts: 0.25 }
        ],
        explain: '<p class="hint">💡 '.concat(nhan ? "Có ".concat(n, " ").concat(g, ", mỗi ").concat(g, " ").concat(k, " → các nhóm bằng nhau gộp lại → <b>nhân</b>: ").concat(k, " được lấy ").concat(n, " lần.") : "Chia ".concat(tong, " thành các phần, mỗi phần ").concat(k, " → <b>chia</b>."), '</p><div class="baigiai-mau"><b>Bài giải</b><br>').concat(lg2, "<br>").concat(expr, " = ").concat(ans2, " (").concat(ansShort, ")<br>Đáp số: ").concat(ans2, " ").concat(ansUnit, ".</div>")
      };
    }
    const type = pick(["nhieu", "it", "bot", "gop", "honkem", "nhieu", "it"]);
    const q = TV.wordProblem({ range: "r1000", types: [type] });
    const wp = q.wp, ans = +q.answer, unitFull = wp.unit, unitShort = unitFull.split(" ")[0];
    const lg = loiGiai(q.text), hoi = (q.text.match(/Hỏi [^?]+\?/) || [""])[0];
    const e1 = "".concat(wp.a, " + ").concat(wp.b), e2 = "".concat(Math.max(wp.a, wp.b), " ").concat(M, " ").concat(Math.min(wp.a, wp.b));
    let wrongVal = wp.op === "+" ? Math.abs(wp.a - wp.b) : wp.a + wp.b;
    if (wrongVal < 1 || wrongVal > 1e3 || wrongVal === ans) wrongVal = ans + (ans > 500 ? -10 : 10);
    return {
      text: q.text,
      guide: "hk2_baigiai",
      guide2: "hk_loivan",
      layout: "baigiai",
      fields: [
        { kind: "choice", label: "Câu lời giải:", choices: shuffle(uniq([lg, lg.replace(/ là:$/, "."), hoi])), answer: lg, pts: 0.25 },
        { kind: "choice", label: "Phép tính:", choices: shuffle([e1, e2]), answer: wp.expr, pts: 0.25 },
        { kind: "num", label: "Kết quả (".concat(unitShort, "):"), answer: String(ans), pts: 0.25 },
        { kind: "choice", label: "Đáp số:", choices: shuffle(["".concat(ans, " ").concat(unitFull), "".concat(ans), "".concat(wrongVal, " ").concat(unitFull)]), answer: "".concat(ans, " ").concat(unitFull), pts: 0.25 }
      ],
      explain: "".concat(q.explain, '<div class="baigiai-mau"><b>Bài giải</b><br>').concat(lg, "<br>").concat(wp.expr, " = ").concat(ans, " (").concat(unitShort, ")<br>Đáp số: ").concat(ans, " ").concat(unitFull, ".</div>")
    };
  }
  function ghepSo(fixed) {
    let d;
    if (fixed) d = fixed;
    else do {
      d = [R(0, 9), R(1, 9), R(1, 9)];
      if (Math.random() < 0.5) d[0] = R(1, 9);
    } while (new Set(d).size < 3);
    const desc = d.slice().sort((a, b) => b - a), lon = +desc.join("");
    const asc = d.slice().sort((a, b) => a - b);
    if (asc[0] === 0) {
      const t = asc[1];
      asc[1] = 0;
      asc[0] = t;
    }
    const be = +asc.join(""), has0 = d.includes(0);
    const show = shuffle(d);
    return {
      text: "Cho ba thẻ số: ".concat(show.map((x) => '<span class="the">'.concat(x, "</span>")).join(" "), ". Dùng cả ba thẻ, mỗi thẻ một lần:"),
      guide: "hk2_ghepso",
      fields: [{ kind: "num", label: "a) Số lớn nhất có ba chữ số lập được là:", answer: String(lon) }, { kind: "num", label: "b) Số bé nhất có ba chữ số lập được là:", answer: String(be) }],
      explain: "<p>a) Xếp chữ số từ lớn đến bé: <b>".concat(lon, "</b>.</p><p>b) Xếp từ bé đến lớn").concat(has0 ? ", nhưng 0 không được đứng đầu: đưa chữ số bé nhất khác 0 lên hàng trăm" : "", ": <b>").concat(be, "</b>.</p>")
    };
  }
  function haiBuoc() {
    if (Math.random() < 0.5) {
      for (; ; ) {
        const k2 = pick([2, 5]), hop = R(4, 9), bieu = R(1, hop - 1), tong = k2 * hop;
        const [g2, ob2] = pick([["hộp", "cái bánh"], ["khay", "quả trứng"], ["túi", "quả cam"]]);
        if (tong > 50) continue;
        return {
          text: "Mẹ có ".concat(tong, " ").concat(ob2, ", xếp đều vào các ").concat(g2, ", mỗi ").concat(g2, " ").concat(k2, " ").concat(ob2.split(" ")[0], ". Mẹ đem biếu bà ").concat(bieu, " ").concat(g2, ". Hỏi mẹ còn lại mấy ").concat(g2, " ").concat(ob2.split(" ").slice(1).join(" "), "?"),
          guide: "hk2_haibuoc",
          fields: [{ kind: "num", label: "Số ".concat(g2, " còn lại là:"), answer: String(hop - bieu) }],
          explain: "<p>Bước 1 – tìm số ".concat(g2, ": ").concat(tong, " : ").concat(k2, " = ").concat(hop, " (").concat(g2, ").</p><p>Bước 2 – còn lại: ").concat(hop, " ").concat(M, " ").concat(bieu, " = <b>").concat(hop - bieu, "</b> (").concat(g2, ").</p><p>Không lấy ").concat(tong, " ").concat(M, " ").concat(bieu, ": phải đổi ra số ").concat(g2, " trước.</p>")
        };
      }
    }
    const k = pick([2, 5]), n = R(3, 9), them = R(3, 20);
    const [g, u, ob] = pick([["túi", "kg", "gạo"], ["bình", "l", "nước"], ["cuộn", "m", "dây"]]);
    return {
      text: "Mỗi ".concat(g, " có ").concat(k, " ").concat(u, " ").concat(ob, ". Mẹ mua ").concat(n, " ").concat(g, " như thế và mua thêm ").concat(them, " ").concat(u, " ").concat(ob, " nữa. Hỏi mẹ mua tất cả bao nhiêu ").concat(u === "kg" ? "ki-lô-gam" : u === "l" ? "lít" : "mét", " ").concat(ob, "?"),
      guide: "hk2_haibuoc",
      fields: [{ kind: "num", label: "Mẹ mua tất cả (".concat(u, "):"), answer: String(k * n + them) }],
      explain: "<p>Bước 1 – ".concat(n, " ").concat(g, ": ").concat(k, " × ").concat(n, " = ").concat(k * n, " (").concat(u, ").</p><p>Bước 2 – thêm ").concat(them, " ").concat(u, ": ").concat(k * n, " + ").concat(them, " = <b>").concat(k * n + them, "</b> (").concat(u, ").</p>")
    };
  }
  TV.buildToanHK2 = function(seed) {
    return seeded(seed || Date.now() % 1e9, () => {
      const order = ["so3cs", "sosanh", "nhanchia", "dodai", ...shuffle(["khanang", "hinh"]), "lvnhanchia", "giotien"];
      const p1 = order.map((t, i) => fin(T2[t](), "Câu ".concat(i + 1), 0.5));
      return {
        mon: "toan",
        hk: 2,
        ten: "Đề ôn tập cuối học kì II – Toán lớp 2",
        thoigian: 40,
        parts: [
          { ten: "PHẦN I. TRẮC NGHIỆM (4 điểm)", hd: "Chọn chữ cái đặt trước câu trả lời đúng (mỗi câu 0,5 điểm).", items: p1 },
          { ten: "PHẦN II. TỰ LUẬN (6 điểm)", hd: "", items: [fin(datTinh2(), "Bài 1 (2 điểm)", 2), fin(bieuDo(), "Bài 2 (2 điểm)", 2), fin(baiGiai2(), "Bài 3 (1 điểm)", 1), fin(ghepSo(), "Bài 4 (0,5 điểm)", 0.5), fin(haiBuoc(), "Bài 5 (0,5 điểm)", 0.5)] }
        ]
      };
    });
  };
  Object.assign(TV.toanMakers, {
    hk2_so3cs: T2.so3cs,
    hk2_sosanh: T2.sosanh,
    hk2_nhanchia: T2.nhanchia,
    hk2_dodai: T2.dodai,
    hk2_khanang: T2.khanang,
    hk2_hinh: T2.hinh,
    hk2_lvnhanchia: T2.lvnhanchia,
    hk2_giotien: T2.giotien,
    hk2_dattinh: datTinh2,
    hk2_bieudo: bieuDo,
    hk2_baigiai: baiGiai2,
    hk2_ghepso: ghepSo,
    hk2_haibuoc: haiBuoc
  });
  TV.toanII2 = { datTinh2, bieuDo, baiGiai2, ghepSo, haiBuoc };
  TV.TOAN2_DE_COUNT = 10;
})();
(function() {
  "use strict";
  const TV = window.TV;
  const { pick, shuffle } = TV;
  const { mcq, ds, open, tap, doan } = TV.TVH;
  const G = TV.GUIDES;
  const guide = (id, o) => {
    G[id] = Object.assign({ id, mon: "tv" }, o);
  };
  guide("tv2_cauhoi", {
    ten: "Câu hỏi Khi nào? Ở đâu? Vì sao? Để làm gì?",
    nhan: '"Bộ phận in đậm trả lời cho câu hỏi nào?" hoặc "Tìm bộ phận trả lời câu hỏi …".',
    buoc: ["Đọc bộ phận in đậm, thử ghép từng câu hỏi xem câu nào hợp.", "<b>Khi nào?</b> → chỉ thời gian: buổi sáng, mùa hè, lúc sáu giờ, hôm qua.", "<b>Ở đâu?</b> → chỉ nơi chốn: trong vườn, dưới hồ, ở sân trường.", "<b>Vì sao?</b> → lí do, thường có chữ <b>vì</b>, <b>do</b>, <b>nhờ</b>. <b>Để làm gì?</b> → mục đích, thường có chữ <b>để</b>."],
    bay: ['Thấy chữ "sáng" trong "sân trường sáng sủa" lại chọn Khi nào.', 'Nhầm "vì" (lí do) với "để" (mục đích).'],
    vd: "<b>Mùa hè</b>, hoa phượng nở → Khi nào? · Cá bơi <b>dưới hồ</b> → Ở đâu? · Cây héo <b>vì nắng to</b> → Vì sao? · Bố trồng cây <b>để lấy bóng mát</b> → Để làm gì?"
  });
  guide("tv2_kieucau", {
    ten: "Câu kể, câu hỏi, câu cảm, câu khiến",
    nhan: "Hỏi câu đã cho thuộc kiểu câu nào.",
    buoc: ["<b>Câu kể</b>: kể, tả, giới thiệu; cuối câu dấu chấm.", "<b>Câu hỏi</b>: dùng để hỏi (ai, gì, đâu, vì sao, không, chưa…); cuối câu dấu chấm hỏi.", "<b>Câu cảm</b>: bộc lộ cảm xúc (ôi, chà, quá, thật, lắm); cuối câu dấu chấm than.", "<b>Câu khiến</b>: đề nghị, yêu cầu, nhờ (hãy, đừng, chớ, nhé, giúp, mời); cuối câu dấu chấm than hoặc dấu chấm."],
    bay: ["Câu cảm và câu khiến đều có thể có dấu chấm than: xem câu đó <b>bộc lộ cảm xúc</b> hay <b>nhờ, bảo ai làm gì</b>."],
    vd: "Ôi, cầu vồng đẹp quá! → câu cảm · Con đóng cửa giúp mẹ nhé! → câu khiến."
  });
  guide("tv2_sosanh", {
    ten: "Câu có hình ảnh so sánh",
    nhan: '"… được so sánh với gì?", "Tìm hình ảnh so sánh".',
    buoc: ["Tìm từ so sánh: <b>như</b>, <b>là</b>, <b>tựa</b>, <b>giống như</b>.", "Sự vật đứng <b>trước</b> từ so sánh là sự vật được so sánh.", "Sự vật đứng <b>sau</b> từ so sánh là cái được đem ra so sánh với nó."],
    bay: ['Chọn từ chỉ đặc điểm (đỏ rực, to) thay vì sự vật đứng sau "như".'],
    vd: "Hoa phượng đỏ rực <b>như</b> lửa: hoa phượng được so sánh với <b>lửa</b>."
  });
  guide("tv2_dongnghia", {
    ten: "Từ có nghĩa giống nhau",
    nhan: '"Từ nào cùng nghĩa với …?"',
    buoc: ["Nghĩ xem từ đề cho nghĩa là gì, đặt nó vào một câu.", "Thay từng đáp án vào câu đó: câu vẫn giữ nguyên nghĩa → đó là từ cùng nghĩa.", "Loại từ trái nghĩa (chăm chỉ ↔ lười biếng)."],
    bay: ['Chọn từ trái nghĩa vì "liên quan".'],
    vd: "Bạn Lan rất <b>chăm chỉ</b> = Bạn Lan rất <b>siêng năng</b>."
  });
  guide("tv2_daucau2", {
    ten: "Dấu phẩy, dấu hai chấm, dấu ngoặc kép",
    nhan: "Chọn dấu điền vào chỗ trống, hoặc hỏi công dụng của dấu.",
    buoc: ['<b>Dấu phẩy ,</b> ngăn cách các từ cùng loại đứng liền nhau: gà<b>,</b> vịt<b>,</b> ngan (không đặt dấu phẩy trước "và").', '<b>Dấu hai chấm :</b> đặt trước lời nói của nhân vật (sau "nói", "bảo", "hỏi", "dặn") hoặc trước phần liệt kê.', '<b>Dấu ngoặc kép " "</b> đánh dấu lời nói hoặc ý nghĩ được dẫn nguyên văn.'],
    bay: ['Đặt dấu phẩy trước chữ "và".', "Quên dấu hai chấm trước lời nói."],
    vd: 'Mẹ dặn<b>:</b> "Con nhớ mang áo mưa nhé!"'
  });
  guide("tv2_sapxep", {
    ten: "Sắp xếp từ ngữ thành câu",
    nhan: "Cho các cụm từ lộn xộn, xếp thành câu đúng.",
    buoc: ["Tìm cụm chỉ <b>ai / cái gì</b> (thường đứng đầu câu).", "Tìm cụm chỉ <b>làm gì / thế nào</b> đặt ngay sau.", "Phần còn lại đặt cuối. Đọc to cả câu xem có xuôi, có nghĩa không. Viết hoa chữ đầu, thêm dấu chấm."],
    bay: ["Đảo người làm và vật bị làm (Rau tưới bà)."],
    vd: "chạy vội / Đàn gà / vào chuồng → <b>Đàn gà chạy vội vào chuồng.</b>"
  });
  guide("tv2_chinhta", {
    ten: "Chính tả: r/d/gi, s/x, iu/ưu, dấu hỏi/ngã",
    nhan: "Chọn từ viết đúng chính tả.",
    buoc: ['Đọc to từng từ, nghĩ đến <b>nghĩa</b>: "dậy sớm" (thức dậy) khác "rậy".', "Nhớ các từ quen: gió, gia đình, giọt mưa, rừng, rộng rãi, dậy; xanh, xinh, sương, sáng; con cừu, cái rìu, nghỉ hưu.", "Dấu hỏi/ngã: nghỉ (nghỉ ngơi) – nghĩ (suy nghĩ); vẫy tay – vẩy nước."],
    bay: ["Viết theo cách nói ở địa phương (d/gi/r, s/x lẫn lộn)."],
    vd: "<b>gió</b> thổi · <b>rừng</b> cây · <b>sương</b> sớm · con <b>cừu</b> · suy <b>nghĩ</b>."
  });
  const CH = [
    ["<b>Mùa hè</b>, hoa phượng nở đỏ rực.", "Khi nào?"],
    ["Em thức dậy <b>lúc sáu giờ</b>.", "Khi nào?"],
    ["<b>Sáng thứ Hai</b>, trường em chào cờ.", "Khi nào?"],
    ["<b>Tối qua</b>, bà kể chuyện cho em nghe.", "Khi nào?"],
    ["Đàn cá bơi lội <b>dưới hồ</b>.", "Ở đâu?"],
    ["<b>Trong vườn</b>, hoa hồng nở rộ.", "Ở đâu?"],
    ["Chim sẻ làm tổ <b>trên mái nhà</b>.", "Ở đâu?"],
    ["Các bạn chơi đá cầu <b>ở sân trường</b>.", "Ở đâu?"],
    ["Cây héo rũ <b>vì trời nắng to</b>.", "Vì sao?"],
    ["Nam được cô khen <b>vì chăm học</b>.", "Vì sao?"],
    ["<b>Vì trời mưa</b>, buổi cắm trại phải hoãn lại.", "Vì sao?"],
    ["Lúa tốt <b>nhờ bác nông dân chăm bón</b>.", "Vì sao?"],
    ["Bố trồng cây <b>để lấy bóng mát</b>.", "Để làm gì?"],
    ["Em tắt điện khi ra khỏi phòng <b>để tiết kiệm điện</b>.", "Để làm gì?"],
    ["Lan dậy sớm <b>để tập thể dục</b>.", "Để làm gì?"],
    ["Mẹ mua len <b>để đan áo cho em</b>.", "Để làm gì?"]
  ];
  const CH_WHY = { "Khi nào?": "chỉ thời gian", "Ở đâu?": "chỉ nơi chốn", "Vì sao?": "chỉ lí do (có chữ vì / nhờ)", "Để làm gì?": "chỉ mục đích (có chữ để)" };
  const chItem = (s, a) => ({ text: 'Bộ phận in đậm trong câu "'.concat(s, '" trả lời cho câu hỏi nào?'), guide: "tv2_cauhoi", fields: [{ kind: "mcq", choices: ["Khi nào?", "Ở đâu?", "Vì sao?", "Để làm gì?"], answer: a }], explain: "<p>Bộ phận in đậm ".concat(CH_WHY[a], " → trả lời câu hỏi <b>").concat(a, "</b></p>") });
  const KC4 = {
    "Câu kể": ["Hôm nay trời nắng đẹp.", "Bà em trồng nhiều rau.", "Đàn cò bay qua cánh đồng.", "Ông ngoại ngồi dưới gốc đa."],
    "Câu hỏi": ["Bạn đã làm bài tập chưa?", "Vì sao bầu trời có màu xanh?", "Ai đang hát ngoài sân vậy?", "Ông ơi, ngày xưa ông chèo đò ở đâu?"],
    "Câu cảm": ["Ôi, cánh đồng lúa đẹp quá!", "Chà, quả dưa hấu to thật!", "Bông hoa này thơm quá!", "Mẹ ơi, cầu vồng đẹp quá!"],
    "Câu khiến": ["Các em hãy giữ trật tự!", "Con đóng cửa sổ giúp mẹ nhé!", "Đừng bẻ cành cây!", "Mời bạn vào nhà chơi!"]
  };
  const KC4_WHY = { "Câu kể": "câu kể, tả một sự việc", "Câu hỏi": "câu dùng để hỏi", "Câu cảm": "câu bộc lộ cảm xúc (ôi, chà, quá, thật)", "Câu khiến": "câu đề nghị, yêu cầu, nhờ người khác làm (hãy, đừng, nhé, giúp, mời)" };
  const kcItem = (s, k) => ({ text: 'Câu "'.concat(s, '" là kiểu câu nào?'), guide: "tv2_kieucau", fields: [{ kind: "mcq", choices: Object.keys(KC4), answer: k }], explain: "<p>Đây là ".concat(KC4_WHY[k], " → <b>").concat(k, "</b>.</p>") });
  const SS = [
    ["Hoa phượng đỏ rực như lửa.", "Hoa phượng", "lửa", ["đỏ rực", "mặt trời", "lá cây"]],
    ["Mặt hồ phẳng lặng như tấm gương.", "Mặt hồ", "tấm gương", ["phẳng lặng", "bầu trời", "con thuyền"]],
    ["Những đám mây trắng như bông.", "Những đám mây", "bông", ["trắng", "tuyết", "cánh cò"]],
    ["Lá bàng to như chiếc quạt.", "Lá bàng", "chiếc quạt", ["to", "cái ô", "cây bàng"]],
    ["Mắt bé tròn như hạt nhãn.", "Mắt bé", "hạt nhãn", ["tròn", "viên bi", "quả cam"]],
    ["Cánh diều cong như con thuyền nhỏ.", "Cánh diều", "con thuyền nhỏ", ["cong", "con chim", "mặt trăng"]]
  ];
  const ssItem = (x) => ({ text: 'Trong câu "'.concat(x[0], '", ').concat(x[1].toLowerCase(), " được so sánh với gì?"), guide: "tv2_sosanh", fields: [{ kind: "mcq", choices: shuffle([x[2], ...x[3]]), answer: x[2] }], explain: '<p>Từ so sánh là "như". Đứng sau "như" là <b>'.concat(x[2], "</b>: ").concat(x[1].toLowerCase(), " được so sánh với ").concat(x[2], '. ("').concat(x[3][0], '" là từ chỉ đặc điểm, không phải sự vật.)</p>') });
  const DN = [
    ["chăm chỉ", "siêng năng", ["lười biếng", "vui vẻ", "cao lớn"], "Bạn Lan rất X."],
    ["xinh đẹp", "xinh xắn", ["xấu xí", "nhanh nhẹn", "thông minh"], "Em bé rất X."],
    ["vui vẻ", "vui tươi", ["buồn bã", "cao lớn", "chăm chỉ"], "Cả lớp X đón cô giáo."],
    ["nhỏ bé", "nhỏ xíu", ["to lớn", "cao vút", "đông đúc"], "Chú kiến X đang tha mồi."],
    ["dũng cảm", "gan dạ", ["nhút nhát", "chăm chỉ", "hiền lành"], "Chú bộ đội rất X."],
    ["hiền lành", "hiền hậu", ["dữ dằn", "siêng năng", "nhanh nhẹn"], "Bà em rất X."],
    ["kiên nhẫn", "nhẫn nại", ["sốt ruột", "vội vàng", "lười biếng"], "Na X chăm cây mỗi ngày."]
  ];
  const dnItem = (x) => ({ text: 'Từ nào cùng nghĩa với từ "'.concat(x[0], '"?'), guide: "tv2_dongnghia", fields: [{ kind: "mcq", choices: shuffle([x[1], ...x[2]]), answer: x[1] }], explain: '<p>Thay vào câu: "'.concat(x[3].replace("X", x[0]), '" = "').concat(x[3].replace("X", x[1]), '" – nghĩa không đổi → <b>').concat(x[1], '</b>. "').concat(x[2][0], '" có nghĩa trái ngược.</p>') });
  const SX = [["Mây đen", "kéo đến", "che kín", "bầu trời"], ["Gió nồm", "thổi", "mát rượi"], ["Đàn chim", "bay về", "phương nam"], ["Mặt trời", "sưởi ấm", "muôn loài"], ["Bác nông dân", "gặt", "lúa"], ["Cây đậu", "leo lên", "chiếc que"], ["Chú chim chích bông", "nhảy nhót", "tìm sâu"]];
  const lc = (w) => w.charAt(0).toLowerCase() + w.slice(1);
  const sxItem = (x0) => {
    const x = x0.map(lc);
    let it2;
    do {
      it2 = shuffle(x);
    } while (it2.join() === x.join());
    return { text: "Sắp xếp các cụm từ thành câu đúng (chạm lần lượt từ cụm đứng đầu câu):", guide: "tv2_sapxep", fields: [{ kind: "order", items: it2, answer: x.join(", ") }], explain: "<p>Ai/cái gì: <b>".concat(x[0], "</b> → làm gì, thế nào: <b>").concat(x.slice(1).join(" "), "</b>.</p><p>Câu đúng (viết hoa chữ đầu, thêm dấu chấm): <b>").concat(TV.cap(x.join(" ")), ".</b></p>") };
  };
  const CT2 = [
    ["gió thổi", "dó thổi"],
    ["rừng cây", "dừng cây"],
    ["gia đình", "da đình"],
    ["dậy sớm", "rậy sớm"],
    ["rộng rãi", "dộng dãi"],
    ["giọt mưa", "dọt mưa"],
    ["xanh biếc", "sanh biếc"],
    ["sương sớm", "xương sớm"],
    ["xinh xắn", "sinh sắn"],
    ["sáng sủa", "xáng xủa"],
    ["con cừu", "con cìu"],
    ["cái rìu", "cái rừu"],
    ["nghỉ hưu", "nghỉ hiu"],
    ["nhỏ xíu", "nhỏ xứu"],
    ["mưu trí", "miu trí"],
    ["suy nghĩ", "suy nghỉ"],
    ["nghỉ ngơi", "nghĩ ngơi"],
    ["vẫy tay chào", "vẩy tay chào"],
    ["sạch sẽ", "sạch sẻ"],
    ["vững chãi", "vững chải"]
  ];
  const ctF = (x, i) => ({ kind: "choice", label: "".concat("abcdefgh"[i], ")"), choices: shuffle(x.slice()), answer: x[0] });
  const ctItem = (list) => ({ text: "Chọn từ viết đúng chính tả:", guide: "tv2_chinhta", fields: list.map(ctF), explain: "<p>Viết đúng: ".concat(list.map((x) => "<b>".concat(x[0], "</b>")).join(", "), ".</p>") });
  const DC2 = [['Mẹ dặn … "Con nhớ mang áo mưa nhé!"', ":"], ["Vườn nhà bà có cam … bưởi và ổi.", ","], ['Cô giáo hỏi … "Ai đã trực nhật hôm nay?"', ":"], ["Em thích màu xanh … màu vàng và màu đỏ.", ","], ['Bố bảo … "Con tưới cây giúp bố nhé!"', ":"], ["Sân trường có cây bàng … cây phượng và cây xà cừ.", ","]];
  const dcItem = (rows) => ({ text: "Chọn dấu câu thích hợp điền vào chỗ trống:", guide: "tv2_daucau2", fields: rows.map((r, i) => ({ kind: "choice", label: "".concat(i + 1, ") ").concat(r[0]), choices: [",", ":", ".", "?"], answer: r[1] })), explain: rows.map((r) => "<p>".concat(r[0].replace("…", "<b>".concat(r[1], "</b>")), " – ").concat(r[1] === ":" ? "dấu hai chấm đặt trước lời nói của nhân vật" : "dấu phẩy ngăn cách các sự vật đứng liền nhau", ".</p>")).join("") });
  Object.assign(TV.tvMakers, {
    tv2_cauhoi: () => chItem(...pick(CH)),
    tv2_kieucau: () => {
      const k = pick(Object.keys(KC4));
      return kcItem(pick(KC4[k]), k);
    },
    tv2_sosanh: () => ssItem(pick(SS)),
    tv2_dongnghia: () => dnItem(pick(DN)),
    tv2_sapxep: () => sxItem(pick(SX)),
    tv2_chinhta: () => ctItem(shuffle(CT2).slice(0, 4)),
    tv2_daucau2: () => dcItem(shuffle(DC2).slice(0, 2))
  });
  TV.TV2_BANK = { CH, KC4, SS, DN, SX, CT2, DC2 };
  const it = (no, pts, o) => {
    o.no = no;
    o.pts = pts;
    o.fields.forEach((f) => {
      f.pts = pts / o.fields.length;
    });
    return o;
  };
  const ctFix = (no, pts, idx) => it(no, pts, ctItem(idx.map((i) => CT2[i])));
  const exam2 = (o) => ({ mon: "tv", hk: 2, ten: "Đề ôn tập cuối học kì II – Tiếng Việt lớp 2 · Đề số ".concat(o.so), bai: o.bai, nghe: o.nghe, parts: [
    { ten: "A. ĐỌC HIỂU VÀ KIẾN THỨC TIẾNG VIỆT (6 điểm)", hd: "Đọc thầm bài đọc rồi làm bài.", items: o.doc },
    { ten: "B. VIẾT (4 điểm)", hd: "Phần nghe – viết bố mẹ đọc cho con viết ra giấy (xem cuối đề). Phần dưới đây con làm trên máy hoặc ra giấy.", items: o.viet }
  ] });
  TV.DE_TV2 = [
    exam2({
      so: 1,
      bai: { ten: "Cơn mưa đầu hạ", doan: [
        "Buổi trưa, trời oi ả. Cây cối đứng im, không một chiếc lá nào lay động. Bỗng một cơn gió mát thổi tới. Mây đen kéo đến, che kín bầu trời.",
        "Rồi mưa đổ xuống. Những hạt mưa to như hạt ngô, rơi lộp độp trên mái tôn. Đàn gà chạy vội vào chuồng. Chú chó Vàng nằm dưới hiên, đôi mắt lim dim.",
        "Mưa tạnh. Bầu trời trong xanh, mặt trời lại ló ra. Hàng cây trước ngõ được tắm mát, lá xanh mướt. Mấy chú chim sẻ ríu rít trên cành như reo vui. Bé Hoa chạy ra sân, ngắm chiếc cầu vồng bảy sắc vắt ngang trời.",
        "– Mẹ ơi, cầu vồng đẹp quá!",
        "Mẹ cười:",
        "– Phải có mưa thì mới có cầu vồng con ạ."
      ] },
      nghe: "Mưa tạnh. Bầu trời trong xanh, mặt trời lại ló ra. Hàng cây trước ngõ được tắm mát, lá xanh mướt.",
      doc: [
        mcq("Câu 1", 0.5, "Trước khi mưa, trời thế nào?", ["Oi ả, cây cối đứng im", "Lạnh, có sương mù", "Lạnh buốt", "Có cầu vồng"], "Oi ả, cây cối đứng im", '<p>"Buổi trưa, trời <b>oi ả</b>. Cây cối <b>đứng im</b>…"</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Mây đen kéo đến, che kín bầu trời.", "Đ"], ["b) Đàn vịt chạy vội vào chuồng.", "S"], ["c) Chú chó Vàng nằm dưới hiên.", "Đ"], ["d) Sau mưa, lá cây xanh mướt.", "Đ"]], "<p>b) sai: bài viết <b>đàn gà</b> chạy vội vào chuồng.</p>"),
        mcq("Câu 3", 0.5, "Sau cơn mưa, bé Hoa ngắm gì trên bầu trời?", ["Cầu vồng bảy sắc", "Đàn chim bay", "Đám mây đen", "Ông trăng"], "Cầu vồng bảy sắc", '<p>"Bé Hoa chạy ra sân, ngắm chiếc <b>cầu vồng bảy sắc</b> vắt ngang trời."</p>'),
        open("Câu 4", 1, "Em thích cảnh trời trước cơn mưa hay sau cơn mưa? Vì sao? Viết 1–2 câu.", "Em thích cảnh sau cơn mưa vì bầu trời trong xanh, cây cối xanh mướt và có cầu vồng rất đẹp.", ["Nói rõ em thích cảnh nào", 'Nêu được lí do, dùng từ "vì"', "Viết hoa đầu câu, có dấu chấm"]),
        it("Câu 5", 0.5, chItem("<b>Buổi trưa</b>, trời oi ả.", "Khi nào?")),
        it("Câu 6", 0.5, ssItem(["Những hạt mưa to như hạt ngô.", "Những hạt mưa", "hạt ngô", ["to", "mái tôn", "viên bi"]])),
        it("Câu 7", 0.5, kcItem("Mẹ ơi, cầu vồng đẹp quá!", "Câu cảm")),
        it("Câu 8", 0.5, sxItem(["Mây đen", "kéo đến", "che kín", "bầu trời"])),
        it("Câu 9", 0.5, dcItem([['Mẹ cười … "Phải có mưa thì mới có cầu vồng con ạ."', ":"], ["Hàng cây … mái nhà và sân gạch đều được mưa rửa sạch.", ","]])),
        tap("Câu 10", 0.5, "Chạm vào các từ chỉ <b>hiện tượng tự nhiên</b>:", ["mưa", "gió", "cầu vồng", "mái tôn", "chuồng gà", "hiên nhà"], [0, 1, 2], "<p>Hiện tượng tự nhiên (do trời đất tạo ra): <b>mưa, gió, cầu vồng</b>. Mái tôn, chuồng gà, hiên nhà do con người làm ra.</p>", "tv_tim_y")
      ],
      viet: [
        ctFix("Bài 1", 1, [0, 6, 10, 15]),
        doan("Bài 2", 3, "Viết 4–5 câu tả một cơn mưa (hoặc một buổi sáng đẹp trời) mà em đã thấy.", ["Đó là cơn mưa (buổi sáng) lúc nào, ở đâu?", "Bầu trời, gió, cây cối lúc đó thế nào?", "Con vật, mọi người làm gì?", "Em cảm thấy thế nào?"], "Chiều hôm qua, trời đổ một cơn mưa rào. Trước khi mưa, mây đen kéo kín bầu trời, gió thổi mạnh làm cây nghiêng ngả. Mưa rơi lộp độp trên mái nhà, đàn gà vội chạy vào chuồng. Mưa tạnh, cây cối trong vườn xanh mướt, không khí mát rượi. Em rất thích ngắm cảnh sau cơn mưa.")
      ]
    }),
    exam2({
      so: 2,
      bai: { ten: "Chiếc bình tưới của Na", doan: [
        "Đầu năm học, cô giáo phát cho mỗi bạn một hạt đậu và một chậu đất nhỏ. Cô dặn:",
        "– Các con gieo hạt, chăm cây rồi kể cho cả lớp nghe nhé!",
        "Na gieo hạt đậu vào chậu, đặt ở bậu cửa sổ có nắng. Sáng nào Na cũng dùng chiếc bình tưới nhỏ màu vàng để tưới cây. Mấy hôm đầu, chậu đất vẫn im lìm. Na sốt ruột, định bới đất lên xem. Bà nhẹ nhàng bảo:",
        "– Cây cần thời gian cháu ạ. Cứ chăm đều, rồi cây sẽ lớn.",
        "Na nghe lời bà. Một buổi sáng, Na reo lên: hai chiếc lá non xanh mởn đã nhú khỏi mặt đất. Cây đậu lớn dần, leo lên chiếc que Na cắm sẵn.",
        "Cuối tháng, Na mang chậu cây đến lớp. Cô giáo khen Na kiên nhẫn. Na hiểu rằng: muốn có kết quả tốt, phải chăm chỉ từng ngày."
      ] },
      nghe: "Na nghe lời bà. Một buổi sáng, Na reo lên: hai chiếc lá non xanh mởn đã nhú khỏi mặt đất.",
      doc: [
        mcq("Câu 1", 0.5, "Đầu năm học, cô giáo phát cho mỗi bạn những gì?", ["Một hạt đậu và một chậu đất nhỏ", "Một chậu hoa", "Một chiếc bình tưới", "Một quyển sách"], "Một hạt đậu và một chậu đất nhỏ", '<p>"cô giáo phát cho mỗi bạn <b>một hạt đậu và một chậu đất nhỏ</b>".</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Na đặt chậu ở bậu cửa sổ có nắng.", "Đ"], ["b) Na tưới cây bằng chiếc bình màu xanh.", "S"], ["c) Mấy hôm đầu, hạt đậu đã nảy mầm ngay.", "S"], ["d) Cây đậu leo lên chiếc que Na cắm sẵn.", "Đ"]], "<p>b) sai: bình tưới <b>màu vàng</b>. c) sai: mấy hôm đầu chậu đất <b>vẫn im lìm</b>.</p>"),
        mcq("Câu 3", 0.5, "Khi Na sốt ruột, bà khuyên Na điều gì?", ["Bới đất lên xem", "Cây cần thời gian, cứ chăm đều", "Gieo một hạt khác", "Đem chậu ra vườn"], "Cây cần thời gian, cứ chăm đều", '<p>Bà bảo: "Cây cần thời gian cháu ạ. Cứ chăm đều, rồi cây sẽ lớn."</p>'),
        open("Câu 4", 1, "Câu chuyện khuyên em điều gì? Viết 1–2 câu.", "Câu chuyện khuyên em phải kiên nhẫn, chăm chỉ từng ngày thì mới có kết quả tốt.", ["Nêu được ý kiên nhẫn / chăm chỉ", "Câu đủ ý", "Viết hoa đầu câu, có dấu chấm"]),
        it("Câu 5", 0.5, chItem("Na đặt chậu cây <b>ở bậu cửa sổ có nắng</b>.", "Ở đâu?")),
        it("Câu 6", 0.5, dnItem(DN[6])),
        it("Câu 7", 0.5, kcItem("Các con gieo hạt, chăm cây rồi kể cho cả lớp nghe nhé!", "Câu khiến")),
        it("Câu 8", 0.5, sxItem(["Cây đậu", "leo lên", "chiếc que"])),
        it("Câu 9", 0.5, dcItem([['Bà nhẹ nhàng bảo … "Cây cần thời gian cháu ạ."', ":"], ["Na có chậu đất … hạt đậu và bình tưới.", ","]])),
        tap("Câu 10", 0.5, "Chạm vào các từ ngữ chỉ <b>hoạt động</b>:", ["gieo hạt", "tưới cây", "kiên nhẫn", "xanh mởn", "cắm que", "im lìm"], [0, 1, 4], "<p>Hoạt động (làm gì?): <b>gieo hạt, tưới cây, cắm que</b>. Kiên nhẫn, xanh mởn, im lìm là từ chỉ đặc điểm.</p>")
      ],
      viet: [
        ctFix("Bài 1", 1, [3, 7, 11, 16]),
        doan("Bài 2", 3, "Viết 4–5 câu nêu lí do em thích một nhân vật trong câu chuyện em đã đọc (có thể là bạn Na).", ["Em thích nhân vật nào, trong câu chuyện nào?", "Nhân vật đó đã làm gì?", "Vì sao em thích nhân vật đó?", "Em học được gì từ nhân vật?"], 'Em thích bạn Na trong câu chuyện "Chiếc bình tưới của Na". Sáng nào Na cũng chăm chỉ tưới cây. Khi cây chưa mọc, Na sốt ruột nhưng vẫn nghe lời bà, kiên nhẫn chăm sóc. Em thích Na vì bạn biết lắng nghe và không bỏ cuộc. Em sẽ học tập bạn Na, chăm chỉ học bài mỗi ngày.')
      ]
    }),
    exam2({
      so: 3,
      bai: { ten: "Bến sông quê ngoại", doan: [
        "Hè nào em cũng về quê ngoại. Quê ngoại em có một dòng sông nhỏ chảy qua làng. Nước sông trong xanh, soi rõ bóng hàng tre hai bên bờ.",
        "Sáng sớm, mặt sông phủ một lớp sương mỏng như tấm khăn voan. Khi mặt trời lên, sương tan dần, mặt nước lấp lánh. Những chiếc thuyền nan chở rau, chở cá xuôi về chợ.",
        "Chiều chiều, lũ trẻ trong xóm ra bến sông thả diều. Gió nồm thổi mát rượi. Những cánh diều bay cao, chao nghiêng trên nền trời xanh. Ông ngoại ngồi dưới gốc đa đầu bến, kể cho em nghe chuyện ngày xưa ông chèo đò đưa khách qua sông.",
        "Em yêu dòng sông quê ngoại. Mỗi lần xa quê, em lại nhớ tiếng gió, nhớ bóng tre và nhớ cánh diều trên bến sông."
      ] },
      nghe: "Chiều chiều, lũ trẻ trong xóm ra bến sông thả diều. Gió nồm thổi mát rượi. Những cánh diều bay cao, chao nghiêng trên nền trời xanh.",
      doc: [
        mcq("Câu 1", 0.5, "Nước sông quê ngoại thế nào?", ["Trong xanh, soi rõ bóng tre", "Đục ngầu", "Chảy xiết", "Mặn chát"], "Trong xanh, soi rõ bóng tre", '<p>"Nước sông <b>trong xanh, soi rõ bóng hàng tre</b> hai bên bờ."</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Sáng sớm, mặt sông phủ một lớp sương mỏng.", "Đ"], ["b) Thuyền nan chở gạo lên núi.", "S"], ["c) Chiều chiều, lũ trẻ ra bến sông thả diều.", "Đ"], ["d) Ngày xưa ông ngoại làm thợ mộc.", "S"]], "<p>b) sai: thuyền chở <b>rau, cá</b> xuôi về chợ. d) sai: ngày xưa ông <b>chèo đò</b>.</p>"),
        mcq("Câu 3", 0.5, "Ông ngoại thường ngồi ở đâu kể chuyện cho bạn nhỏ?", ["Dưới gốc đa đầu bến", "Trên chiếc thuyền nan", "Trong bếp", "Ở chợ"], "Dưới gốc đa đầu bến", '<p>"Ông ngoại ngồi <b>dưới gốc đa đầu bến</b>…"</p>'),
        open("Câu 4", 1, "Mỗi lần xa quê, bạn nhỏ nhớ những gì? Quê em (hoặc nơi em ở) có cảnh gì đẹp?", "Bạn nhỏ nhớ tiếng gió, bóng tre và cánh diều trên bến sông. Quê em có cánh đồng lúa xanh mướt.", ["Nêu đủ 3 điều bạn nhỏ nhớ", "Kể được một cảnh đẹp ở quê em", "Viết hoa đầu câu, có dấu chấm"]),
        it("Câu 5", 0.5, chItem("Lũ trẻ ra bến sông <b>để thả diều</b>.", "Để làm gì?")),
        it("Câu 6", 0.5, ssItem(["Mặt sông phủ một lớp sương mỏng như tấm khăn voan.", "Lớp sương", "tấm khăn voan", ["mỏng", "mặt sông", "hàng tre"]])),
        it("Câu 7", 0.5, kcItem("Ông ơi, ngày xưa ông chèo đò ở đâu?", "Câu hỏi")),
        it("Câu 8", 0.5, sxItem(["Gió nồm", "thổi", "mát rượi"])),
        it("Câu 9", 0.5, dcItem([['Ông ngoại hỏi … "Cháu có thích thả diều không?"', ":"], ["Thuyền nan chở rau … chở cá về chợ.", ","]])),
        tap("Câu 10", 0.5, "Chạm vào các từ chỉ <b>đặc điểm</b>:", ["trong xanh", "lấp lánh", "thả diều", "chèo đò", "mát rượi", "bến sông"], [0, 1, 4], "<p>Đặc điểm (thế nào?): <b>trong xanh, lấp lánh, mát rượi</b>. Thả diều, chèo đò là hoạt động; bến sông là sự vật.</p>")
      ],
      viet: [
        ctFix("Bài 1", 1, [1, 8, 12, 17]),
        doan("Bài 2", 3, "Viết 4–5 câu tả một cảnh đẹp ở quê hương em (hoặc nơi em ở).", ["Cảnh đẹp đó là gì, ở đâu?", "Cảnh đó có những gì? Màu sắc, âm thanh ra sao?", "Mọi người thường làm gì ở đó?", "Em có tình cảm gì với cảnh đó?"], "Quê nội em có cánh đồng lúa rộng mênh mông. Mùa lúa chín, cả cánh đồng vàng óng như tấm thảm. Gió thổi qua, lúa rì rào như đang hát. Buổi chiều, các bác nông dân gặt lúa, trẻ con thả diều trên bờ ruộng. Em rất yêu cánh đồng lúa quê em.")
      ]
    }),
    exam2({
      so: 4,
      bai: { ten: "Đội nhặt rác nhí", doan: [
        "Sáng Chủ nhật, Tuấn cùng các bạn trong khu phố đi nhặt rác ở công viên. Mỗi bạn đeo một đôi găng tay, cầm một chiếc túi to.",
        "Bãi cỏ trong công viên có nhiều vỏ chai nhựa, túi ni lông và giấy kẹo. Tuấn nhặt vỏ chai bỏ vào túi màu xanh. Bé Mai nhặt giấy vụn bỏ vào túi màu vàng. Anh Khoa học lớp Năm dặn các em:",
        "– Rác nào dùng lại được thì để riêng ra nhé!",
        "Chỉ một buổi sáng, bãi cỏ đã sạch bong. Mấy cụ già đang tập thể dục gật gù khen các cháu. Một chú chim chích bông sà xuống bãi cỏ, nhảy nhót tìm sâu.",
        'Trên đường về, Tuấn nghĩ: "Nếu ai cũng bỏ rác đúng chỗ, công viên sẽ luôn sạch đẹp." Từ hôm đó, Tuấn luôn mang theo một chiếc túi nhỏ mỗi khi ra ngoài.'
      ] },
      nghe: "Chỉ một buổi sáng, bãi cỏ đã sạch bong. Một chú chim chích bông sà xuống bãi cỏ, nhảy nhót tìm sâu.",
      doc: [
        mcq("Câu 1", 0.5, "Sáng Chủ nhật, Tuấn và các bạn làm gì?", ["Đi nhặt rác ở công viên", "Đi đá bóng", "Đi trồng cây", "Đi tắm biển"], "Đi nhặt rác ở công viên", '<p>"Tuấn cùng các bạn trong khu phố <b>đi nhặt rác ở công viên</b>."</p>'),
        ds("Câu 2", 1, "Đúng ghi Đ, sai ghi S:", [["a) Mỗi bạn đeo găng tay và cầm một chiếc túi to.", "Đ"], ["b) Tuấn nhặt giấy vụn bỏ vào túi màu vàng.", "S"], ["c) Anh Khoa học lớp Năm.", "Đ"], ["d) Nhặt rác xong, bãi cỏ vẫn còn rất bẩn.", "S"]], "<p>b) sai: <b>bé Mai</b> nhặt giấy vụn; Tuấn nhặt vỏ chai. d) sai: bãi cỏ <b>sạch bong</b>.</p>"),
        mcq("Câu 3", 0.5, "Vì sao mấy cụ già gật gù khen các bạn nhỏ?", ["Vì các bạn hát hay", "Vì các bạn làm sạch bãi cỏ", "Vì các bạn tập thể dục", "Vì các bạn trồng hoa"], "Vì các bạn làm sạch bãi cỏ", '<p>Bài có câu ngay trước đó: "Chỉ một buổi sáng, bãi cỏ đã <b>sạch bong</b>." Các cụ khen vì các bạn đã làm sạch bãi cỏ.</p>'),
        open("Câu 4", 1, "Em đã làm gì để giữ gìn môi trường? Viết 1–2 câu.", "Em bỏ rác vào thùng rác và tắt vòi nước sau khi rửa tay.", ["Kể được việc thật, đúng ý bảo vệ môi trường", "Câu đủ ý", "Viết hoa đầu câu, có dấu chấm"]),
        it("Câu 5", 0.5, chItem("Bãi cỏ sạch bong <b>vì các bạn nhỏ đã nhặt hết rác</b>.", "Vì sao?")),
        mcq("Câu 6", 0.5, 'Trong câu: Tuấn nghĩ: "Nếu ai cũng bỏ rác đúng chỗ, công viên sẽ luôn sạch đẹp." – dấu ngoặc kép dùng để làm gì?', ["Đánh dấu ý nghĩ của Tuấn", "Kết thúc một câu hỏi", "Ngăn cách các sự vật", "Bắt đầu một đoạn văn mới"], "Đánh dấu ý nghĩ của Tuấn", "<p>Phần trong ngoặc kép là điều Tuấn <b>nghĩ</b>, được ghi lại nguyên văn.</p>", "tv2_daucau2"),
        it("Câu 7", 0.5, kcItem("Bãi cỏ trong công viên có nhiều vỏ chai nhựa.", "Câu kể")),
        it("Câu 8", 0.5, sxItem(["Chú chim chích bông", "nhảy nhót", "tìm sâu"])),
        it("Câu 9", 0.5, dcItem([['Anh Khoa dặn … "Rác nào dùng lại được thì để riêng ra nhé!"', ":"], ["Bãi cỏ có vỏ chai … túi ni lông và giấy kẹo.", ","]])),
        tap("Câu 10", 0.5, "Chạm vào những thứ là <b>rác</b> các bạn nhặt được:", ["vỏ chai nhựa", "túi ni lông", "giấy kẹo", "găng tay", "chim chích bông", "bãi cỏ"], [0, 1, 2], "<p>Bài kể: vỏ chai nhựa, túi ni lông, giấy kẹo. Găng tay là đồ các bạn đeo; chim và bãi cỏ không phải rác.</p>", "tv_tim_y")
      ],
      viet: [
        ctFix("Bài 1", 1, [2, 9, 13, 18]),
        doan("Bài 2", 3, "Viết 4–5 câu kể về một việc em đã làm để bảo vệ môi trường.", ["Em đã làm việc gì?", "Em làm việc đó khi nào, ở đâu, với ai?", "Em làm thế nào?", "Việc đó có ích gì? Em cảm thấy thế nào?"], "Chủ nhật tuần trước, em cùng bố trồng một cây bàng nhỏ trước cổng nhà. Bố đào hố, em đặt cây xuống rồi vun đất. Sau đó, em tưới nước cho cây. Mai này cây lớn sẽ cho bóng mát và làm không khí trong lành. Em thấy rất vui vì đã làm được một việc tốt.")
      ]
    })
  ];
})();
(function() {
  "use strict";
  const TV = window.TV;
  const { $, $$, h } = TV;
  const esc = TV.esc;
  const L4 = "ABCDEF";
  const fmt = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
  const strip = (s) => String(s).replace(/<[^>]+>/g, " ").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();
  const tt27 = (x) => Math.max(1, Math.round(Math.round(x * 1e6) / 1e6));
  const sameAns = (f, v) => f.kind === "num" ? v !== "" && String(+v) === f.answer : v === f.answer;
  const press = (b, on) => {
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  };
  const TOAN_IDS = ["hk_docso", "hk_ketqua", "hk_thanhphan", "hk_lonnhat", "hk_daytinh", "hk_hinh", "hk_loivan", "hk_baychu", "hk_donvi", "hk_sosanh", "hk_timso", "hk_giochieu", "hk_dattinh", "hk_lich", "hk_baigiai", "hk_sochuso", "hk_thaydoi", "hk_nguoc"];
  const TV_IDS = ["tv_tim_y", "tv_dung_sai", "tv_tra_loi", "tv_tu_loai", "tv_kieu_cau", "tv_abc", "tv_dau_cau", "tv_chinh_ta", "tv_chon_tu", "tv_doan_van"];
  const TOAN2_IDS = ["hk2_so3cs", "hk2_sosanh", "hk2_nhanchia", "hk2_dodai", "hk2_khanang", "hk2_hinh", "hk2_lvnhanchia", "hk2_giotien", "hk2_dattinh", "hk2_bieudo", "hk2_baigiai", "hk_baychu", "hk2_ghepso", "hk2_haibuoc"];
  const TV2_IDS = ["tv_tim_y", "tv_dung_sai", "tv_tra_loi", "tv2_cauhoi", "tv2_sosanh", "tv2_dongnghia", "tv2_kieucau", "tv2_sapxep", "tv2_daucau2", "tv_tu_loai", "tv2_chinhta", "tv_doan_van"];
  const defHk = () => {
    const m = (/* @__PURE__ */ new Date()).getMonth() + 1;
    return m >= 1 && m <= 5 ? 2 : 1;
  };
  const canPractice = (gid) => !!(TV.toanMakers && TV.toanMakers[gid] || TV.tvMakers && TV.tvMakers[gid]);
  const rec = () => {
    const p = TV.player();
    if (!p.onthi) p.onthi = [];
    return p.onthi;
  };
  const best = (id) => {
    const r = rec().filter((x) => x.id === id);
    return r.length ? Math.max(...r.map((x) => x.s)) : null;
  };
  function makeExam(id) {
    if (id === "truong") return TV.buildDeTruong();
    if (id.startsWith("toan2_")) {
      const k = +id.slice(6);
      return Object.assign(TV.buildToanHK2(k ? 104729 * k : 0), k ? { ten: "Đề ôn tập cuối học kì II – Toán lớp 2 · Đề số ".concat(k) } : {});
    }
    if (id.startsWith("tv2_")) return TV.DE_TV2[+id.slice(4) - 1];
    if (id.startsWith("toan")) {
      const k = +id.slice(4);
      return Object.assign(TV.buildToanHK1(k ? 7919 * k : 0), k ? { ten: "Đề ôn tập cuối học kì I – Toán lớp 2 · Đề số ".concat(k) } : {});
    }
    if (id.startsWith("tv")) return TV.DE_TV[+id.slice(2) - 1];
    if (id.startsWith("lt:")) return TV.buildPractice(id.slice(3), 5);
    return null;
  }
  function hub(hk) {
    hk = hk || defHk();
    const sc = (id) => {
      const b = best(id);
      return b === null ? "chưa làm" : "cao nhất ".concat(fmt(b), "đ");
    };
    const two = hk === 2, tp = two ? "toan2_" : "toan", vp = two ? "tv2_" : "tv", DT = two ? TV.DE_TV2 : TV.DE_TV, nT = two ? TV.TOAN2_DE_COUNT : TV.TOAN_DE_COUNT;
    const TI = two ? TOAN2_IDS : TOAN_IDS, VI = two ? TV2_IDS : TV_IDS;
    const el = TV.screen("onthi", '<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>📚 Ôn thi học kì</h1></header>\n      <div class="hk-tabs" role="tablist"><button class="hk-tab '.concat(two ? "" : "on", '" role="tab" aria-selected="').concat(!two, '" data-hk="1">Học kì I</button><button class="hk-tab ').concat(two ? "on" : "", '" role="tab" aria-selected="').concat(two, '" data-hk="2">Học kì II</button></div>\n      <p class="lead">').concat(two ? "Đề cuối học kì II làm theo cùng khuôn đề của trường ở kì I (8 câu trắc nghiệm, 5 bài tự luận), nội dung kì II: số đến 1000, nhân chia 2 và 5, mét, ki-lô-mét, biểu đồ tranh, chắc chắn – có thể – không thể. Khi con mang đề kì II thật về, bố mẹ đối chiếu lại khuôn đề." : "Đề làm theo đúng khuôn đề của trường: Toán có 8 câu trắc nghiệm và 5 bài tự luận; Tiếng Việt có 10 câu đọc hiểu và phần viết.", " Làm hết rồi bấm <b>Nộp bài</b>: máy chấm điểm, câu nào sai sẽ mở sẵn <b>Cách làm</b> và <b>Bẫy hay gặp</b>.</p>\n      ").concat(two ? "" : '<section class="ot-card hot"><div><h2>⭐ Đề con mang về: Toán cuối kì I, Đề số 2</h2><p>Làm lại đúng đề của trường, có lời giải từng bước cho cả 13 câu.</p></div><button class="btn go" data-x="truong">Làm lại đề này</button></section>', '\n      <section class="ot-card"><h2>🔢 Toán ').concat(two ? "kì II" : "kì I", ": ").concat(nT, ' đề luyện</h2><div class="ot-grid">').concat(Array.from({ length: nT }, (_, i) => '<button class="ot-de" data-x="'.concat(tp).concat(i + 1, '"><b>Đề ').concat(i + 1, "</b><small>").concat(sc(tp + (i + 1)), "</small></button>")).join(""), '<button class="ot-de rnd" data-x="').concat(tp, '0"><b>🎲 Đề mới</b><small>mỗi lần một đề khác</small></button></div></section>\n      <section class="ot-card"><h2>📖 Tiếng Việt ').concat(two ? "kì II" : "kì I", ": ").concat(DT.length, ' đề luyện</h2><div class="ot-grid">').concat(DT.map((d, i) => '<button class="ot-de tvd" data-x="'.concat(vp).concat(i + 1, '"><b>Đề ').concat(i + 1, "</b><small>").concat(esc(d.bai.ten), "</small><small>").concat(sc(vp + (i + 1)), "</small></button>")).join(""), '</div>\n        <p class="note">Bài đọc do người soạn tự viết, theo chủ điểm sách Kết nối tri thức ').concat(two ? "tập 2" : "tập 1", '.</p></section>\n      <section class="ot-card"><h2>📒 Sổ tay dạng bài ').concat(two ? "kì II" : "kì I", '</h2><p>Mỗi dạng có: cách nhận ra, các bước làm, bẫy hay gặp, ví dụ, và phiếu luyện 5 câu.</p>\n        <h3>Toán</h3><div class="ot-tags">').concat(TI.map((g) => '<button class="ot-tag" data-g="'.concat(g, '">').concat(esc(TV.GUIDES[g].ten), "</button>")).join(""), '</div>\n        <h3>Tiếng Việt</h3><div class="ot-tags">').concat(VI.map((g) => '<button class="ot-tag tvt" data-g="'.concat(g, '">').concat(esc(TV.GUIDES[g].ten), "</button>")).join(""), '</div>\n        <p><button class="btn ghost hb-all">Xem cả sổ tay một trang</button></p></section>\n      <section class="ot-card"><h2>⚡ Kiểm tra nhanh 20 câu</h2><p>Bộ đề trắc nghiệm cũ của ứng dụng (giữa kì, cuối kì).</p><button class="btn ghost quick">Mở kiểm tra nhanh</button></section>'));
    $(".bk", el).onclick = TV.back;
    $$(".hk-tab", el).forEach((b) => b.onclick = () => {
      TV.sfx("tap");
      TV.go(hub, [+b.dataset.hk], true);
    });
    $$("[data-x]", el).forEach((b) => b.onclick = () => {
      TV.sfx("tap");
      TV.go(paper, [b.dataset.x, {}]);
    });
    $$(".ot-tag", el).forEach((b) => b.onclick = () => TV.go(guideScreen, [b.dataset.g]));
    $(".hb-all", el).onclick = () => TV.go(handbook, [hk]);
    $(".quick", el).onclick = () => TV.go(TV.examHub);
  }
  TV.onThiHub = hub;
  const guideCard = (g, open) => {
    const G = TV.GUIDES[g];
    if (!G) return "";
    return '<details class="gcard" '.concat(open ? "open" : "", "><summary>📒 ").concat(esc(G.ten), "</summary>\n      <p><b>Nhận ra dạng bài:</b> ").concat(G.nhan, '</p><ol class="gsteps">').concat(G.buoc.map((s) => "<li>".concat(s, "</li>")).join(""), '</ol>\n      <div class="gtrap"><b>⚠️ Bẫy hay gặp</b><ul>').concat(G.bay.map((s) => "<li>".concat(s, "</li>")).join(""), '</ul></div>\n      <p class="gvd"><b>Ví dụ:</b> ').concat(G.vd, "</p></details>");
  };
  function guideScreen(g) {
    const G = TV.GUIDES[g];
    const el = TV.screen("onthi", '<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>📒 '.concat(esc(G.ten), '</h1></header>\n      <div class="ot-card">').concat(guideCard(g, true), "<p>").concat(canPractice(g) ? '<button class="btn go pr">✏️ Luyện 5 câu dạng này</button> ' : "", '<button class="btn ghost spk">🔊 Đọc to</button></p></div>'));
    $(".bk", el).onclick = TV.back;
    if ($(".pr", el)) $(".pr", el).onclick = () => TV.go(paper, ["lt:" + g, {}]);
    $(".spk", el).onclick = () => TV.speak(strip("".concat(G.ten, ". ").concat(G.nhan, ". ").concat(G.buoc.join(". "), ". Bẫy hay gặp: ").concat(G.bay.join(". "))));
  }
  function handbook(hk) {
    const two = hk === 2, TI = two ? TOAN2_IDS : TOAN_IDS, VI = two ? TV2_IDS : TV_IDS, nm = two ? "II" : "I";
    const el = TV.screen("onthi", '<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>📒 Sổ tay dạng bài – học kì '.concat(nm, '</h1><button class="btn ghost prt">🖨 In sổ tay</button></header>\n      <div class="ot-card"><h2>Toán</h2>').concat(TI.map((g) => guideCard(g, true)).join(""), '</div>\n      <div class="ot-card"><h2>Tiếng Việt</h2>').concat(VI.map((g) => guideCard(g, true)).join(""), "</div>"));
    $(".bk", el).onclick = TV.back;
    $(".prt", el).onclick = () => doPrint("<h1>Sổ tay dạng bài – ôn thi cuối học kì ".concat(nm, " lớp 2</h1><h2>Toán</h2>").concat(TI.map((g) => guideCard(g, true)).join(""), "<h2>Tiếng Việt</h2>").concat(VI.map((g) => guideCard(g, true)).join("")));
  }
  const fieldHtml = (f, key) => {
    const lab = f.label ? '<span class="flab">'.concat(esc(f.label), "</span>") : "";
    switch (f.kind) {
      case "mcq":
        return '<div class="fld mcq" data-k="'.concat(key, '">').concat(f.choices.map((c, i) => '<button class="opt" aria-pressed="false" data-v="'.concat(esc(c), '"><b>').concat(L4[i], ".</b> ").concat(esc(c), "</button>")).join(""), "</div>");
      case "choice":
        return '<div class="fld choice" data-k="'.concat(key, '">').concat(lab, '<span class="seg">').concat(f.choices.map((c) => '<button class="sopt" aria-pressed="false" data-v="'.concat(esc(c), '">').concat(esc(c), "</button>")).join(""), "</span></div>");
      case "num":
        return '<div class="fld num" data-k="'.concat(key, '">').concat(lab, '<input class="ninp" inputmode="numeric" pattern="[0-9]*" maxlength="4" aria-label="').concat(esc(f.label || "Đáp số"), '"></div>');
      case "tap":
        return '<div class="fld tap" data-k="'.concat(key, '">').concat(f.words.map((w, i) => '<button class="chipw" aria-pressed="false" data-i="'.concat(i, '">').concat(esc(w), "</button>")).join(""), "</div>");
      case "order":
        return '<div class="fld order" data-k="'.concat(key, '"><div class="ordsrc">').concat(f.items.map((w) => '<button class="chipw" aria-pressed="false" data-v="'.concat(esc(w), '">').concat(esc(w), "</button>")).join(""), '</div><div class="ordout">Thứ tự: <b class="ov">…</b> <button class="mini oclr">Xoá, chọn lại</button></div></div>');
      case "open":
        return '<div class="fld open" data-k="'.concat(key, '"><textarea rows="3" placeholder="Con viết câu trả lời vào đây (hoặc viết ra giấy)."></textarea></div>');
    }
    return "";
  };
  const passageHtml = (bai) => '<section class="passage"><div class="ph"><h3>Bài đọc: '.concat(esc(bai.ten), '</h3><button class="mini rd">🔊 Nghe đọc</button></div>').concat(bai.doan.map((d) => "<p>".concat(esc(d), "</p>")).join(""), '<p class="src">(Bài đọc do người soạn tự viết.)</p></section>');
  function paper(id, cache) {
    cache = cache || {};
    const ex = cache.ex || (cache.ex = makeExam(id));
    const restoring = !!cache.st;
    const st = cache.st || (cache.st = { ans: {}, ord: {}, done: false, t0: Date.now(), parent: {} });
    const items = [];
    let html = '<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1>'.concat(ex.practice ? "✏️" : "📝", " ").concat(esc(ex.ten), '</h1><button class="btn ghost prt">🖨 In</button></header>\n      <div class="sheet"><div class="sheet-h"><span>Họ và tên: <b>').concat(esc(TV.player().name), "</b></span><span>Lớp 2</span>").concat(ex.thoigian ? "<span>Thời gian: ".concat(ex.thoigian, " phút</span>") : "", '<span class="clock">⏱ 0:00</span></div>\n      ').concat(ex.truong ? '<p class="note">Số liệu giữ như đề con mang về. Phương án sai ở vài câu và hình câu 6 được vẽ lại nên có thể khác bản giấy.</p>' : "", "\n      ").concat(ex.practice ? '<div class="ot-card">'.concat(guideCard(ex.practice, false), "</div>") : "", '\n      <div class="result" hidden></div>');
    ex.parts.forEach((pt, pi) => {
      if (pt.ten) html += '<h2 class="part">'.concat(esc(pt.ten), "</h2>");
      if (pt.hd) html += '<p class="phd">'.concat(esc(pt.hd), "</p>");
      if (pi === 0 && ex.bai) html += passageHtml(ex.bai);
      pt.items.forEach((it, ii) => {
        const ik = "".concat(pi, "-").concat(ii);
        items.push([ik, it]);
        html += '<article class="pq" data-i="'.concat(ik, '"><div class="pqh"><b>').concat(esc(it.no), '</b><span class="pts">(').concat(fmt(it.pts), ' điểm)</span><button class="mini spq" aria-label="Đọc câu hỏi">🔊</button><span class="mark"></span></div>\n          <div class="pqt">').concat(it.text, "</div>").concat(it.visual ? '<div class="pqv">'.concat(it.visual, "</div>") : "", "\n          ").concat(it.goiy ? '<ul class="goiy">'.concat(it.goiy.map((g) => "<li>".concat(esc(g), "</li>")).join(""), "</ul>") : "", "\n          ").concat(it.layout === "dattinh" ? '<p class="note">Con đặt tính ra giấy nháp (thẳng hàng đơn vị, thẳng hàng chục), rồi điền kết quả.</p>' : "", "\n          ").concat(it.layout === "baigiai" ? '<p class="note">Chọn câu lời giải, phép tính, điền kết quả và chọn đáp số. Viết ra giấy đủ 3 dòng.</p>' : "", '\n          <div class="pfs">').concat(it.fields.map((f, fi) => fieldHtml(f, "".concat(ik, "-").concat(fi))).join(""), '</div><div class="pex" hidden></div></article>');
      });
    });
    if (ex.nghe) html += '<section class="ot-card nghe"><h3>✍️ Nghe – viết (bố mẹ đọc, con viết ra giấy)</h3><p>'.concat(esc(ex.nghe), '</p><p><button class="mini nr">🔊 Đọc chậm cho con viết</button></p><p class="note">Bố mẹ đọc từng cụm 2–3 tiếng, đọc lại lần cuối để con soát lỗi. Phần này bố mẹ tự chấm trên giấy, không tính vào điểm trên máy.</p></section>');
    html += '<div class="submit-row"><button class="btn go big sub">📮 Nộp bài</button></div></div>';
    const el = TV.screen("onthi", html);
    const fieldOf = (key) => {
      const [pi, ii, fi] = key.split("-").map(Number);
      return ex.parts[pi].items[ii].fields[fi];
    };
    const clk = $(".clock", el);
    const tick = setInterval(() => {
      if (!document.body.contains(clk)) return clearInterval(tick);
      if (st.done) return;
      const s = Math.floor((Date.now() - st.t0) / 1e3);
      clk.textContent = "⏱ ".concat(Math.floor(s / 60), ":").concat(String(s % 60).padStart(2, "0"));
    }, 1e3);
    $$(".fld", el).forEach((fd) => {
      const k = fd.dataset.k, f = fieldOf(k);
      if (f.kind === "mcq" || f.kind === "choice") $$("button", fd).forEach((b) => b.onclick = () => {
        if (st.done) return;
        TV.sfx("tap");
        $$("button", fd).forEach((x) => press(x, x === b));
        st.ans[k] = b.dataset.v;
      });
      if ((f.kind === "mcq" || f.kind === "choice") && st.ans[k] !== void 0) $$("button", fd).forEach((x) => press(x, x.dataset.v === st.ans[k]));
      if (f.kind === "num") {
        const inp = $("input", fd);
        if (st.ans[k]) inp.value = st.ans[k];
        inp.oninput = () => {
          inp.value = inp.value.replace(/\D/g, "");
          st.ans[k] = inp.value;
        };
      }
      if (f.kind === "open") {
        const ta = $("textarea", fd);
        if (st.ans[k]) ta.value = st.ans[k];
        ta.oninput = () => {
          st.ans[k] = ta.value;
        };
      }
      if (f.kind === "tap") {
        $$(".chipw", fd).forEach((b) => b.onclick = () => {
          if (st.done) return;
          TV.sfx("tap");
          press(b, !b.classList.contains("on"));
          st.ans[k] = $$(".chipw.on", fd).map((x) => x.dataset.i).join(",");
        });
        if (st.ans[k]) {
          const on = st.ans[k].split(",");
          $$(".chipw", fd).forEach((b) => press(b, on.includes(b.dataset.i)));
        }
      }
      if (f.kind === "order") {
        const seq = st.ord[k] || (st.ord[k] = []), out = $(".ov", fd);
        const draw = () => {
          out.textContent = seq.length ? seq.join(", ") : "…";
          st.ans[k] = seq.length === f.items.length ? seq.join(", ") : "";
          $$(".ordsrc .chipw", fd).forEach((b) => {
            const n = seq.indexOf(b.dataset.v);
            press(b, n >= 0);
            b.dataset.n = n >= 0 ? n + 1 : "";
          });
        };
        if (seq.length) draw();
        $$(".ordsrc .chipw", fd).forEach((b) => b.onclick = () => {
          if (st.done || seq.includes(b.dataset.v)) return;
          TV.sfx("tap");
          seq.push(b.dataset.v);
          draw();
        });
        $(".oclr", fd).onclick = () => {
          if (st.done) return;
          seq.length = 0;
          draw();
        };
      }
    });
    if ($(".rd", el)) $(".rd", el).onclick = () => TV.speak(ex.bai.ten + ". " + ex.bai.doan.join(" "), 0.85);
    if ($(".nr", el)) $(".nr", el).onclick = () => TV.speak(ex.nghe.replace(/,/g, ", ,").replace(/\./g, ". . "), 0.55);
    $$(".spq", el).forEach((b) => b.onclick = () => {
      const it = items.find((x) => x[0] === b.closest(".pq").dataset.i)[1];
      TV.speak(strip(it.text + " " + it.fields.map((f) => (f.label || "") + " " + (f.choices ? f.choices.map((c, i) => (f.kind === "mcq" ? L4[i] + ". " : "") + c).join(". ") : "") + (f.words ? f.words.join(", ") : "") + (f.items ? f.items.join(", ") : "")).join(". ")));
    });
    $(".bk", el).onclick = () => {
      if (st.done || !Object.keys(st.ans).length) return TV.back();
      TV.confirmBox("Con chưa nộp bài. Thoát ra sẽ mất bài làm?", () => TV.back());
    };
    $(".prt", el).onclick = () => printMenu(ex);
    $(".sub", el).onclick = () => {
      if (st.done) return;
      const blank = $$(".fld", el).filter((fd) => fieldOf(fd.dataset.k).kind !== "open" && !st.ans[fd.dataset.k]).length;
      if (blank) TV.confirmBox("Còn ".concat(blank, " chỗ chưa làm. Con vẫn nộp bài?"), grade);
      else grade();
    };
    if (restoring && st.done) setTimeout(() => grade(true), 0);
    function score() {
      let got = 0, max = 0, pend = 0;
      const wrongG = {};
      items.forEach(([ik, it]) => it.fields.forEach((f, fi) => {
        const k = "".concat(ik, "-").concat(fi);
        max += f.pts;
        if (f.kind === "open") {
          const v = st.parent[k];
          if (v === void 0) pend += f.pts;
          else got += f.pts * v;
          return;
        }
        if (sameAns(f, String(st.ans[k] || ""))) got += f.pts;
        else wrongG[it.guide] = (wrongG[it.guide] || 0) + 1;
      }));
      return { got, max, pend, wrongG };
    }
    function showResult() {
      const s = score(), box = $(".result", el), ten = s.max ? s.got / s.max * 10 : 0;
      const wg = Object.entries(s.wrongG);
      box.hidden = false;
      box.innerHTML = '<div class="rs-top"><div class="rs-score">'.concat(fmt(ex.practice ? s.got : ten), "<small>").concat(ex.practice ? "/" + fmt(s.max) + " điểm" : "/10 điểm", "</small></div>\n        <div><h2>").concat(s.pend ? "Máy đã chấm phần trắc nghiệm ✔️" : ten >= 9 ? "Giỏi quá! 🎉" : ten >= 7 ? "Khá lắm! 👍" : ten >= 5 ? "Cố thêm chút nữa nhé! 💪" : "Mình cùng xem lại cách làm nhé! 🤗", "</h2>\n        ").concat(ex.practice ? "" : ex.mon === "tv" ? "<p>Điểm phần làm trên máy: ".concat(fmt(ten), "/10").concat(s.pend ? " (chưa tính ".concat(fmt(s.pend), " điểm câu tự viết)") : "", ". Chưa có phần đọc thành tiếng và nghe – viết nên không so trực tiếp với điểm Đọc, Viết của trường.</p>") : s.pend ? "<p>Điểm tạm: ".concat(fmt(ten), " (chưa tính ").concat(fmt(s.pend), " điểm câu tự viết).</p>") : "<p>Điểm chính xác ".concat(fmt(ten), "; ghi vào sổ theo Thông tư 27 (làm tròn, không cho điểm 0): <b>").concat(tt27(ten), "</b>.</p>"), "\n        ").concat(s.pend ? '<p class="warn">Còn '.concat(fmt(s.pend), ' điểm câu tự viết chờ bố mẹ chấm: bấm nút "Bố mẹ chấm" ở dưới mỗi câu có dấu ✍️.</p>') : "", "</div></div>\n        ").concat(wg.length ? "<p><b>Cần ôn:</b> ".concat(wg.map(([g, n]) => '<button class="ot-tag" data-g="'.concat(g, '">').concat(esc(TV.GUIDES[g] ? TV.GUIDES[g].ten : g), " · sai ").concat(n, " chỗ</button>")).join(" "), "</p>") : "<p><b>Không sai chỗ nào ở phần máy chấm.</b></p>", '\n        <p class="row"><button class="btn ghost again">🔁 Làm lại đề này</button>').concat(/^(toan|toan2_)0$/.test(id) || id.startsWith("lt:") ? '<button class="btn ghost newde">🎲 Đề khác</button>' : "", "</p>");
      $$(".ot-tag", box).forEach((b) => b.onclick = () => TV.go(guideScreen, [b.dataset.g]));
      $(".again", box).onclick = () => TV.go(paper, [id, { ex }], true);
      if ($(".newde", box)) $(".newde", box).onclick = () => TV.go(paper, [id, {}], true);
      return { s, ten };
    }
    function grade(quiet) {
      st.done = true;
      clearInterval(tick);
      el.classList.add("graded");
      items.forEach(([ik, it]) => {
        const art = $('.pq[data-i="'.concat(ik, '"]'), el);
        let all = true;
        it.fields.forEach((f, fi) => {
          const k = "".concat(ik, "-").concat(fi), fd = $('.fld[data-k="'.concat(k, '"]'), art), v = String(st.ans[k] || ""), ok = sameAns(f, v);
          if (f.kind === "open") {
            fd.insertAdjacentHTML("beforeend", '<div class="pgrade"><p><b>Bài mẫu:</b> '.concat(esc(f.sample), "</p><p><b>Bố mẹ xem:</b></p><ul>").concat(f.check.map((c) => "<li>".concat(esc(c), "</li>")).join(""), '</ul>\n              <p>Bố mẹ chấm: <button class="mini pg" data-v="0">Chưa đạt</button><button class="mini pg" data-v="0.5">Đạt một nửa</button><button class="mini pg" data-v="1">Đạt đủ (').concat(fmt(f.pts), "đ)</button></p></div>"));
            $$(".pg", fd).forEach((b) => b.onclick = () => {
              const set = () => {
                st.unlocked = true;
                st.parent[k] = +b.dataset.v;
                $$(".pg", fd).forEach((x) => x.classList.toggle("on", x === b));
                const r2 = showResult();
                saveRec(r2.ten);
              };
              if (st.unlocked) set();
              else TV.gate(set);
            });
            if (st.parent[k] !== void 0) $$(".pg", fd).forEach((x) => x.classList.toggle("on", +x.dataset.v === st.parent[k]));
            return;
          }
          if (!ok) all = false;
          fd.classList.add(ok ? "ok" : "bad");
          if (f.kind === "mcq" || f.kind === "choice") $$("button", fd).forEach((b) => {
            if (b.dataset.v === f.answer) b.classList.add("right");
          });
          if (f.kind === "num") {
            const inp = $("input", fd);
            inp.disabled = true;
            if (!ok) inp.insertAdjacentHTML("afterend", '<span class="fix">→ <b>'.concat(esc(f.answer), "</b></span>"));
          }
          if (f.kind === "tap") {
            const want = f.answer.split(",");
            $$(".chipw", fd).forEach((b) => {
              if (want.includes(b.dataset.i)) b.classList.add("right");
            });
          }
          if (f.kind === "order" && !ok) fd.insertAdjacentHTML("beforeend", '<p class="fix">Đúng là: <b>'.concat(esc(f.answer), "</b></p>"));
        });
        const hasOpen = it.fields.some((f) => f.kind === "open");
        $(".mark", art).innerHTML = hasOpen ? "✍️" : all ? "✅" : "❌";
        art.classList.add(hasOpen ? "opn" : all ? "good" : "wrong");
        const pex = $(".pex", art);
        pex.hidden = false;
        pex.innerHTML = "<details ".concat(all && !hasOpen ? "" : "open", "><summary>💡 Cách làm</summary>").concat(it.explain, "</details>").concat(guideCard(it.guide, false)).concat(it.guide2 ? guideCard(it.guide2, false) : "").concat(!all && canPractice(it.guide) ? '<button class="mini more" data-g="'.concat(it.guide, '">✏️ Luyện thêm 5 câu dạng này</button>') : "");
        const mb = $(".more", pex);
        if (mb) mb.onclick = () => TV.go(paper, ["lt:" + mb.dataset.g, {}]);
      });
      $(".sub", el).closest(".submit-row").remove();
      const r = showResult();
      if (quiet) return;
      TV.sfx(r.ten >= 7 ? "win" : "tap");
      saveRec(r.ten);
      $(".result", el).scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function saveRec(ten) {
      const list = rec();
      if (cache.saved) {
        cache.saved.s = Math.round(ten * 100) / 100;
      } else {
        const saved = cache.saved = { id, d: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), s: Math.round(ten * 100) / 100, sai: Object.keys(score().wrongG) };
        list.unshift(saved);
        if (list.length > 60) list.length = 60;
      }
      TV.save();
      if (TV.onPaper) TV.onPaper(id, ex, ten);
    }
  }
  TV.onThiPaper = paper;
  TV.onThiPrintHtml = (ex, key) => printHtml(ex, key);
  function printMenu(ex) {
    const m = h('<div class="overlay"><div class="modal small"><h3>In ra giấy</h3><p>Bản đề để con làm trên giấy; bản đáp án có lời giải để bố mẹ chấm.</p>\n      <div class="row"><button class="btn go p1">In đề</button><button class="btn ghost p2">In đáp án</button></div><p><button class="btn ghost no">Đóng</button></p></div></div>');
    document.body.appendChild(m);
    $(".no", m).onclick = () => m.remove();
    $(".p1", m).onclick = () => {
      m.remove();
      doPrint(printHtml(ex, false));
    };
    $(".p2", m).onclick = () => {
      m.remove();
      doPrint(printHtml(ex, true));
    };
  }
  function printHtml(ex, key) {
    let s = "<h1>".concat(esc(ex.ten)).concat(key ? " – ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM" : "", "</h1><p>Họ và tên: ……………………………… Lớp: 2…… ").concat(ex.thoigian ? "Thời gian: ".concat(ex.thoigian, " phút") : "", "</p>");
    ex.parts.forEach((pt, pi) => {
      if (pt.ten) s += "<h2>".concat(esc(pt.ten), "</h2>");
      if (pt.hd) s += "<p><i>".concat(esc(pt.hd), "</i></p>");
      if (pi === 0 && ex.bai && !key) s += '<div class="pr-passage"><h3>'.concat(esc(ex.bai.ten), "</h3>").concat(ex.bai.doan.map((d) => "<p>".concat(esc(d), "</p>")).join(""), "</div>");
      pt.items.forEach((it) => {
        s += '<div class="pr-q"><p><b>'.concat(esc(it.no), "</b> (").concat(fmt(it.pts), " điểm) ").concat(it.text, "</p>");
        if (!key && it.visual) s += '<div class="pr-v">'.concat(it.visual, "</div>");
        if (!key && it.goiy) s += "<p><i>Gợi ý: ".concat(it.goiy.map(esc).join(" · "), "</i></p>");
        it.fields.forEach((f) => {
          if (key) {
            const a = f.kind === "tap" ? f.answer.split(",").map((i) => f.words[+i]).join(", ") : f.kind === "open" ? f.sample : f.kind === "mcq" ? "".concat(L4[f.choices.indexOf(f.answer)], ". ").concat(f.answer) : f.answer;
            s += "<p>".concat(f.label ? esc(f.label) + " " : "", "<b>").concat(esc(a), "</b></p>");
            return;
          }
          if (f.kind === "mcq") s += '<p class="pr-opts">'.concat(f.choices.map((c, i) => "<span>".concat(L4[i], ". ").concat(esc(c), "</span>")).join("&emsp;&emsp;"), "</p>");
          else if (f.kind === "choice") s += "<p>".concat(esc(f.label || ""), " ").concat(f.choices.length <= 3 && f.choices.every((c) => c.length <= 3) ? "(".concat(f.choices.map(esc).join(" / "), ") ………") : "<br>" + f.choices.map((c) => "□ ".concat(esc(c))).join("<br>"), "</p>");
          else if (f.kind === "num") s += "<p>".concat(esc(f.label || ""), " ……………</p>");
          else if (f.kind === "tap") s += "<p>".concat(f.words.map(esc).join(" &nbsp;·&nbsp; "), "</p><p>Viết các từ tìm được: ……………………………………………</p>");
          else if (f.kind === "order") s += "<p>".concat(f.items.map(esc).join(", "), " → ……………………………………</p>");
          else s += '<p class="lines">……………………………………………………………………………<br>……………………………………………………………………………<br>……………………………………………………………………………</p>';
        });
        if (!key && it.layout === "dattinh") s += '<div class="pr-grid"></div>';
        if (!key && it.layout === "baigiai") s += '<p class="lines"><b>Bài giải</b><br>……………………………………………………………<br>……………………………………………………………<br>……………………………………………………………</p>';
        if (key) s += '<div class="pr-ex">'.concat(it.explain, "</div>");
        s += "</div>";
      });
    });
    if (ex.nghe) s += "<h2>Nghe – viết".concat(key ? " (bố mẹ đọc)" : "", "</h2>").concat(key ? "<p>".concat(esc(ex.nghe), "</p>") : '<p class="lines">……………………………………………………………………………<br>……………………………………………………………………………<br>……………………………………………………………………………</p>');
    if (key) s += "<p><i>Câu tự viết: bố mẹ chấm theo bài mẫu và các ý cần có. Điểm toàn bài làm tròn thành số nguyên, không cho điểm 0 (Thông tư 27/2020/TT-BGDĐT).</i></p>";
    return s;
  }
  function doPrint(inner) {
    let pa = $("#printArea");
    if (!pa) {
      pa = document.createElement("div");
      pa.id = "printArea";
      document.body.appendChild(pa);
    }
    pa.innerHTML = inner;
    $$("details", pa).forEach((d) => d.open = true);
    document.body.classList.add("printing");
    const done = () => {
      document.body.classList.remove("printing");
      pa.innerHTML = "";
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    let ok = true;
    try {
      window.print();
    } catch (e) {
      ok = false;
    }
    setTimeout(() => {
      if (document.body.classList.contains("printing")) {
        done();
        if (!ok) TV.modal("<p>Máy này không mở được hộp thoại in ở đây. Hãy mở app này bằng trình duyệt trên máy tính rồi bấm In.</p>", "Đã hiểu");
      }
    }, ok ? 1500 : 50);
  }
})();
(function() {
  "use strict";
  const TV = window.TV, H = TV.H;
  const { $, $$, h, R, pick, shuffle } = TV;
  const stack = [];
  TV.go = function(fn, args, replace) {
    TV.stopGame();
    if (replace) stack.pop();
    stack.push([fn, args]);
    fn.apply(null, args || []);
    window.scrollTo(0, 0);
  };
  TV.back = function() {
    TV.stopGame();
    stack.pop();
    const top = stack[stack.length - 1];
    if (top) top[0].apply(null, top[1] || []);
    else TV.go(home);
  };
  const screen = TV.screen = (cls, html) => {
    const app = $("#app");
    app.innerHTML = "";
    const el = h('<div class="screen '.concat(cls, '">').concat(html, "</div>"));
    app.appendChild(el);
    return el;
  };
  TV.modal = function(html, btnText, cb, mood) {
    const m = h('<div class="overlay"><div class="modal" role="dialog"><div class="mbi">'.concat(H.bi(mood || "happy"), '</div><div class="mbody">').concat(html, '</div><button class="btn go mok">').concat(btnText || "Tiếp tục", "</button></div></div>"));
    document.body.appendChild(m);
    const ok = $(".mok", m);
    ok.onclick = () => {
      TV.sfx("tap");
      m.remove();
      if (cb) cb();
    };
    setTimeout(() => ok.focus(), 50);
    return m;
  };
  TV.confirmBox = function(text, yes, no) {
    const m = h('<div class="overlay"><div class="modal small"><div class="mbody"><h3>'.concat(text, '</h3></div><div class="row"><button class="btn ghost no">Không</button><button class="btn go yes">Có</button></div></div></div>'));
    document.body.appendChild(m);
    $(".no", m).onclick = () => {
      m.remove();
      if (no) no();
    };
    $(".yes", m).onclick = () => {
      m.remove();
      yes();
    };
  };
  TV.explainBox = function(q, cb) {
    const ans = q.svgChoices ? '<div class="ansvis">'.concat(q.answer, "</div>") : '<div class="ansbig">'.concat(TV.esc(q.answer)).concat(q.unit && q.numeric ? " " + q.unit : "", "</div>");
    TV.modal("<h3>Chưa đúng rồi! Đáp án đúng là:</h3>".concat(ans, '<div class="explain">').concat(q.explain || "", "</div>"), "Em hiểu rồi", cb, "sad");
  };
  const PRAISE = ["Giỏi quá!", "Đúng rồi!", "Tuyệt vời!", "Siêu ghê!", "Chính xác!", "Xuất sắc!"];
  const CHEER = ["Không sao, mình xem lại nhé!", "Sai một chút thôi!", "Cố lên nào!"];
  TV.bi = function(mood) {
    let b = $("#bi-float");
    if (!b) {
      b = h('<div id="bi-float"><div class="bubble"></div><div class="bbody"></div></div>');
      document.body.appendChild(b);
    }
    $(".bbody", b).innerHTML = H.bi(mood === "sad" ? "sad" : "wow");
    $(".bubble", b).textContent = mood === "sad" ? pick(CHEER) : pick(PRAISE);
    b.className = "show " + mood;
    clearTimeout(TV.bi.t);
    TV.bi.t = setTimeout(() => {
      b.className = "";
    }, 1300);
  };
  const STK = [
    ["🐶", "Cún con"],
    ["🐱", "Mèo mướp"],
    ["🐰", "Thỏ trắng"],
    ["🦊", "Cáo cam"],
    ["🐼", "Gấu trúc"],
    ["🐨", "Gấu túi"],
    ["🐯", "Hổ con"],
    ["🦁", "Sư tử"],
    ["🐸", "Ếch xanh"],
    ["🐵", "Khỉ nhỏ"],
    ["🐧", "Chim cánh cụt"],
    ["🦉", "Cú mèo"],
    ["🦄", "Kì lân"],
    ["🐢", "Rùa con"],
    ["🐬", "Cá heo"],
    ["🦋", "Bướm"],
    ["🐞", "Bọ rùa"],
    ["🦒", "Hươu cao cổ"],
    ["🐘", "Voi con"],
    ["🦜", "Vẹt"],
    ["🐙", "Bạch tuộc"],
    ["🦀", "Cua"],
    ["🐳", "Cá voi"],
    ["🦕", "Khủng long cổ dài"],
    ["🚀", "Tên lửa"],
    ["🛸", "Đĩa bay"],
    ["🌈", "Cầu vồng"],
    ["⭐", "Ngôi sao"],
    ["🌙", "Mặt trăng"],
    ["☀️", "Mặt trời"],
    ["🎠", "Ngựa gỗ"],
    ["🏰", "Lâu đài"],
    ["🎂", "Bánh kem"],
    ["🍦", "Kem ốc quế"],
    ["🏆", "Cúp vàng"],
    ["👑", "Vương miện"]
  ];
  TV.STK = STK;
  const totalStars = (p) => Object.values(p.stars).reduce((a, b) => a + b, 0);
  function grantStickers(p, extra) {
    const target = Math.min(STK.length, Math.floor(totalStars(p) / 5) + (p.bonusStk || 0) + (extra || 0));
    const fresh = [];
    while (p.stickers.length < target) {
      const left = STK.map((_, i) => i).filter((i) => !p.stickers.includes(i));
      if (!left.length) break;
      const k = left[0];
      p.stickers.push(k);
      fresh.push(k);
    }
    return fresh;
  }
  const starsFor = (acc) => acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.5 ? 1 : 0;
  const streak = (p) => {
    let n = 0;
    const d = /* @__PURE__ */ new Date();
    for (; ; ) {
      const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      if (p.days[k] && p.days[k].c > 0) {
        n++;
        d.setDate(d.getDate() - 1);
      } else if (n === 0 && k === TV.today()) {
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return n;
  };
  const GOAL = 20;
  const AVATARS = ["🦖", "🐱", "🐰", "🦊", "🐼", "🐯", "🦄", "🐸", "🐧", "🐵"];
  function players() {
    const el = screen("players", '<div class="hero-top"><div class="logo">'.concat(H.bi("happy"), '<div><h1>Xứ Sở Toán Vui</h1><p>Toán lớp 2 · cùng khủng long Bi</p></div></div></div>\n      <h2>Ai đang chơi?</h2><div class="plist"></div>\n      <button class="btn add">＋ Thêm bạn chơi</button>'));
    const list = $(".plist", el);
    TV.DB.players.forEach((p) => {
      const b = h('<button class="pcard"><span class="pav">'.concat(p.avatar, "</span><b>").concat(TV.esc(p.name), "</b><small>⭐ ").concat(totalStars(p), "</small></button>"));
      b.onclick = () => {
        TV.sfx("tap");
        TV.DB.cur = p.id;
        TV.save();
        stack.length = 0;
        TV.go(home);
      };
      list.appendChild(b);
    });
    $(".add", el).onclick = newPlayer;
    if (!TV.DB.players.length) newPlayer();
  }
  function newPlayer() {
    let av = AVATARS[0];
    const m = h('<div class="overlay"><div class="modal"><h3>Chào bạn mới! Em tên là gì?</h3>\n      <input class="nm" maxlength="14" placeholder="Tên của em" autocomplete="off">\n      <div class="avs">'.concat(AVATARS.map((a, i) => '<button class="av '.concat(i ? "" : "on", '" data-a="').concat(a, '">').concat(a, "</button>")).join(""), '</div>\n      <button class="btn go mk">Bắt đầu chơi</button></div></div>'));
    document.body.appendChild(m);
    $$(".av", m).forEach((b) => b.onclick = () => {
      $$(".av", m).forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      av = b.dataset.a;
    });
    const inp = $(".nm", m);
    setTimeout(() => inp.focus(), 50);
    $(".mk", m).onclick = () => {
      const name = inp.value.trim() || "Bé";
      const p = TV.blankPlayer(name, av);
      TV.DB.players.push(p);
      TV.DB.cur = p.id;
      TV.save();
      m.remove();
      stack.length = 0;
      TV.go(home);
    };
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") $(".mk", m).click();
    });
  }
  function home() {
    const p = TV.player();
    if (!p) return TV.go(players, [], true);
    const week = TV.schoolWeek(), curBai = TV.baiOfWeek(week);
    const day = TV.dayRec(p), pct = Math.min(1, day.c / GOAL);
    const el = screen("home", '\n      <header class="top">\n        <button class="who">'.concat(p.avatar, " <b>").concat(TV.esc(p.name), '</b></button>\n        <div class="chips"><span class="chip" title="Sao">⭐ ').concat(totalStars(p), '</span><span class="chip" title="Xu">🪙 ').concat(p.coins, '</span><span class="chip" title="Số ngày liên tiếp">🔥 ').concat(streak(p), '</span></div>\n        <button class="ibtn par" aria-label="Phụ huynh">👪</button>\n      </header>\n      <section class="today">\n        <div class="ring" style="--p:').concat(pct, '"><div><b>').concat(day.c, "</b>/").concat(GOAL, '</div></div>\n        <div class="tt"><h2>').concat(pct >= 1 ? "Xong mục tiêu hôm nay! 🎉" : "Hôm nay làm đúng " + GOAL + " câu nhé!", "</h2><p>Tuần ").concat(week, " · Bài ").concat(curBai.so, ": ").concat(curBai.ten, '</p></div>\n        <button class="btn go big mission">▶ Nhiệm vụ hôm nay</button>\n      </section>\n      <nav class="quick">\n        <button class="qbtn det"><span>🕵️</span>Thám tử lời văn<small>chọn đúng cộng hay trừ</small></button>\n        <button class="qbtn ex"><span>📚</span>Ôn thi học kì<small>đề như đề của trường</small></button>\n        <button class="qbtn rv"><span>🔁</span>Ôn câu sai<small>').concat(p.wrong.length, ' câu</small></button>\n        <button class="qbtn al"><span>🎁</span>Album sticker<small>').concat(p.stickers.length, "/").concat(STK.length, '</small></button>\n      </nav>\n      <h2 class="maph">Bản đồ Xứ Sở Toán</h2>\n      <div class="map"></div>'));
    const map = $(".map", el);
    TV.CT.forEach((cd, i) => {
      const got = cd.bai.reduce((a, b) => a + (p.stars[b.so] || 0), 0), max = cd.bai.length * 3;
      const here = cd.bai.some((b) => b.so === curBai.so);
      const isl = h('<button class="island '.concat(i % 2 ? "r" : "l", " ").concat(here ? "here" : "", '" style="--c:').concat(cd.mau, '">\n        <span class="inum">').concat(cd.id, '</span><span class="iicon">').concat(cd.icon, '</span>\n        <span class="itxt"><b>').concat(cd.ten, "</b><small>").concat(cd.hk === 1 ? "Học kì 1" : "Học kì 2", " · ⭐ ").concat(got, "/").concat(max, "</small></span>\n        ").concat(here ? '<span class="ibi">'.concat(H.bi("happy"), "</span>") : "", "</button>"));
      isl.onclick = () => {
        TV.sfx("tap");
        TV.go(topic, [cd.id]);
      };
      map.appendChild(isl);
    });
    if (TV.EM) {
      $(".who", el).disabled = true;
      $('.chip[title="Xu"]', el).remove();
    } else $(".who", el).onclick = () => TV.go(players);
    $(".par", el).onclick = () => gate(() => TV.go(parents));
    $(".mission", el).onclick = () => mission();
    $(".det", el).onclick = () => TV.go(detHub);
    $(".ex", el).onclick = () => TV.go(TV.onThiHub);
    $(".rv", el).onclick = () => review();
    $(".al", el).onclick = () => TV.go(album);
    setTimeout(() => {
      const hr = $(".island.here", el);
      if (hr && stack.length <= 1) hr.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 300);
  }
  function topic(id) {
    const p = TV.player(), cd = TV.CT.find((c) => c.id === id);
    const week = TV.schoolWeek();
    const el = screen("topic", '<header class="top"><button class="ibtn bk" aria-label="Quay lại">←</button><h1 style="--c:'.concat(cd.mau, '">').concat(cd.icon, " Chủ đề ").concat(cd.id, ": ").concat(cd.ten, '</h1></header><div class="blist"></div>'));
    $(".bk", el).onclick = TV.back;
    cd.bai.forEach((b) => {
      const st = p.stars[b.so] || 0;
      const cur = TV.baiOfWeek(week).so === b.so;
      const e = h('<button class="bai '.concat(cur ? "cur" : "", '"><span class="bso">').concat(b.so, '</span><span class="bten">').concat(b.ten).concat(cur ? "<em>Tuần này</em>" : "").concat(b.wp ? '<em class="wp">Lời văn</em>' : "", '</span><span class="bst">').concat("★".repeat(st), "<i>").concat("★".repeat(3 - st), "</i></span></button>"));
      e.onclick = () => {
        TV.sfx("tap");
        lessonSheet(b, cd);
      };
      $(".blist", el).appendChild(e);
    });
  }
  function gamesFor(b) {
    const sks = b.sk.map((s) => TV.SK[s]);
    const list = [];
    if (b.game) list.push(b.game);
    const wordy = b.wp || b.sk.some((s) => /^lv|chon_phep/.test(s));
    if (wordy) list.push("detective");
    list.push("balloon", ...wordy ? [] : ["race"], "fish", "boss");
    if (sks.every((s) => s.pair)) list.push("memory");
    return list;
  }
  function lessonSheet(b, cd) {
    const p = TV.player();
    const games = gamesFor(b);
    const rec = games[(p.games + b.so) % games.length];
    const first = b.game && !p.stars[b.so] ? b.game : b.wp ? "detective" : rec;
    const m = h('<div class="overlay"><div class="modal sheet"><button class="ibtn x" aria-label="Đóng">✕</button>\n      <h3>Bài '.concat(b.so, ": ").concat(b.ten, '</h3><p class="sub">Chọn trò chơi. Mỗi lượt ').concat(b.game && first === b.game ? 8 : 10, ' câu.</p>\n      <div class="glist">').concat(games.map((g) => '<button class="gbtn '.concat(g === first ? "rec" : "", '" data-g="').concat(g, '"><span>').concat(TV.GAMES[g].icon, "</span><b>").concat(TV.GAMES[g].ten, "</b><small>").concat(TV.GAMES[g].mo, "</small>").concat(g === first ? "<em>Gợi ý</em>" : "", "</button>")).join(""), "</div></div></div>"));
    document.body.appendChild(m);
    $(".x", m).onclick = () => m.remove();
    $$(".gbtn", m).forEach((x) => x.onclick = () => {
      m.remove();
      startRound({ bai: b, cd, game: x.dataset.g });
    });
  }
  function wpSkillsFor(skills, so) {
    const w2 = skills.filter((s) => /^(lv|bay_)/.test(s));
    if (w2.length) return w2;
    if (skills.includes("chon_phep")) return ["lv100"];
    if (so <= 8) return ["lv100n"];
    if (so <= 12) return ["lv20a"];
    if (so <= 18) return ["lv20", "lv20_ss"];
    if (so <= 23) return ["lv100a"];
    if (so <= 36) return ["lv100"];
    if (so <= 45) return ["lv_nhanchia", "lv100"];
    if (so <= 55) return ["lv100"];
    if (so <= 58) return ["lv_dodai_tien", "lv100"];
    if (so <= 62) return ["lv1000n", "lv100"];
    return ["lv1000", "lv100"];
  }
  const curSo = () => TV.baiOfWeek(TV.schoolWeek()).so;
  function limitReached() {
    const s = TV.DB.settings;
    if (!s.limitMin) return false;
    const p = TV.player();
    return TV.dayRec(p).ms >= s.limitMin * 6e4 && TV.limitOverride !== TV.today();
  }
  function startRound(o) {
    if (limitReached()) {
      TV.modal("<h3>Nghỉ mắt thôi nào!</h3><p>Hôm nay em đã chơi đủ ".concat(TV.DB.settings.limitMin, " phút rồi. Đi uống nước, vận động một chút nhé. Hẹn em ngày mai!</p>"), "Về trang chủ", () => {
        TV.go(home, [], true);
      });
      return;
    }
    const p = TV.player();
    let skills = o.skills || o.bai.sk;
    if (o.game === "detective") skills = wpSkillsFor(skills, o.bai ? o.bai.so : o.cd ? o.cd.bai[o.cd.bai.length - 1].so : curSo());
    if (o.game === "memory") skills = skills.filter((s) => TV.SK[s].pair);
    const lvl = Math.round(skills.reduce((a, s) => a + TV.levelOf(s), 0) / skills.length);
    let k = R(0, skills.length - 1);
    const recent = [];
    const next = () => {
      for (let t = 0; t < 30; t++) {
        const s = skills[k++ % skills.length];
        const q2 = TV.SK[s].gen(o.level || TV.levelOf(s));
        q2.skill = s;
        if (o.game === "detective" && !q2.wp) continue;
        const key = q2.text + q2.answer;
        if (recent.includes(key) && t < 25) continue;
        recent.push(key);
        if (recent.length > 12) recent.shift();
        return q2;
      }
      const q = TV.SK.lv100.gen(1);
      q.skill = "lv100";
      return q;
    };
    const so = o.bai ? o.bai.so : 0;
    const special = { clock: "doc_gio", shop: "tien", blocks: so >= 51 ? "so3cs" : so >= 48 ? "dv_chuc_tram" : "so100_cautao" };
    const cfg = { title: o.title || (o.bai ? "Bài ".concat(o.bai.so) : TV.GAMES[o.game].ten), next, n: o.n || (["clock", "shop", "blocks"].includes(o.game) ? 8 : 10), level: o.level || lvl, skill: special[o.game], big: so >= 48, round: so >= 48 && so < 51 };
    if (o.game === "exam") Object.assign(cfg, { n: 20, skills: o.skills });
    stack.push([() => {
    }, []]);
    TV.play(o.game, cfg, (res) => {
      if (o.after) stack.pop();
      p.games++;
      TV.dayRec(p).ms += Math.min(res.ms, 20 * 6e4);
      const used = [...new Set((res.log || []).map((x) => x.skill))];
      if (!res.exam && used.length) TV.adjustLevel(used, res.acc);
      let st = 0, prev = 0;
      if (o.bai) {
        st = starsFor(res.acc);
        prev = p.stars[o.bai.so] || 0;
        if (st > prev) p.stars[o.bai.so] = st;
      }
      if (res.exam) {
        (p.exams = p.exams || []).unshift({ de: o.deId, score: res.score10, t: Date.now() });
        p.exams.length = Math.min(p.exams.length, 30);
      }
      const day = TV.dayRec(p);
      let goalGift = 0;
      if (day.c >= GOAL && !day.goal) {
        day.goal = 1;
        p.bonusStk = (p.bonusStk || 0) + 1;
        goalGift = 1;
      }
      const fresh = grantStickers(p);
      TV.save();
      if (TV.onRound) TV.onRound(res, st);
      TV.go(result, [res, o, st, prev, fresh, goalGift], true);
    });
  }
  TV.startRound = startRound;
  TV.gate = (cb) => gate(cb);
  function result(res, o, st, prev, fresh, goalGift) {
    if (o.after) return o.after(res);
    const head = res.exam ? '<div class="score10">'.concat(String(res.score10).replace(".", ","), "<small>điểm</small></div>") : '<div class="bigstars">'.concat([1, 2, 3].map((i) => '<span class="'.concat(i <= st ? "on" : "", '" style="--d:').concat(i * 0.25, 's">★</span>')).join(""), "</div>");
    const msg = res.exam ? res.score10 >= 9 ? "Xuất sắc!" : res.score10 >= 7 ? "Khá lắm!" : res.score10 >= 5 ? "Đạt rồi, cố thêm nhé!" : "Mình ôn thêm rồi làm lại nhé!" : res.raceWon === true ? "Về đích đầu tiên! 🏁" : res.raceWon === false ? "Xe xanh về trước mất rồi!" : res.bossWon === true ? "Đánh bại Quái Mây! 💥" : res.bossWon === false ? "Quái Mây còn sống, thử lại nhé!" : ["Cố thêm chút nữa nhé!", "Khá lắm!", "Giỏi quá!", "Xuất sắc!"][st];
    const el = screen("result", '<div class="rcard">'.concat(H.bi(st >= 2 || res.exam && res.score10 >= 7 ? "happy" : "wow")).concat(head, "\n      <h1>").concat(msg, '</h1><p class="rstat">Đúng <b>').concat(res.ok, "</b>/").concat(res.total, " câu").concat(res.opAcc !== void 0 ? " · Chọn đúng phép tính <b>".concat(Math.round(res.opAcc * 100), "%</b>") : "").concat(res.memMiss !== void 0 ? " · Lật nhầm ".concat(res.memMiss, " lần") : "", "</p>\n      ").concat(st > prev && o.bai ? '<p class="new">Bài '.concat(o.bai.so, ": kỉ lục mới ").concat("★".repeat(st), "</p>") : "", "\n      ").concat(goalGift ? '<p class="new">🎯 Hoàn thành mục tiêu hôm nay! Được thêm 1 sticker.</p>' : "", "\n      ").concat(fresh.length ? '<div class="newstk">'.concat(fresh.map((i) => "<div><span>".concat(STK[i][0], "</span>").concat(STK[i][1], "</div>")).join(""), "<p>Sticker mới vào album!</p></div>") : "", '\n      <div class="row"><button class="btn ghost home">Bản đồ</button>').concat(res.wrongs.length ? '<button class="btn ghost redo">Xem lại câu sai</button>' : "", '<button class="btn go again">Chơi lại</button></div>\n      <div class="wlist"></div></div>'));
    TV.sfx(st >= 2 || res.exam && res.score10 >= 7 ? "win" : "ok");
    if (st >= 2 || fresh.length) setTimeout(() => TV.confetti(innerWidth / 2, 160, 40), 300);
    $(".home", el).onclick = () => {
      stack.length = 0;
      TV.go(home);
    };
    $(".again", el).onclick = () => {
      stack.pop();
      startRound(o);
    };
    const redo = $(".redo", el);
    if (redo) redo.onclick = () => {
      $(".wlist", el).innerHTML = res.wrongs.map((q) => '<div class="witem"><div class="qtext">'.concat(q.text, "</div>").concat(q.visual ? '<div class="qvis">'.concat(q.visual, "</div>") : "", "\n        ").concat(q.given !== void 0 ? "<p>Em chọn: <s>".concat(TV.choiceHtml(String(q.given)), "</s></p>") : "", "<p>Đáp án: <b>").concat(TV.choiceHtml(q.answer), '</b></p><div class="explain">').concat(q.explain, "</div></div>")).join("");
      redo.remove();
    };
  }
  function mission() {
    const p = TV.player();
    const cur = TV.baiOfWeek(TV.schoolWeek());
    const cd = TV.CT.find((c) => c.bai.some((b) => b.so === cur.so));
    const learned = TV.allBai().filter((b) => b.so <= cur.so).flatMap((b) => b.sk);
    const weak = Object.entries(p.skill).filter(([id, s]) => s.last.length >= 5 && learned.includes(id)).map(([id, s]) => [id, s.last.reduce((a, b) => a + b, 0) / s.last.length]).sort((a, b) => a[1] - b[1]);
    const weakSk = weak.length && weak[0][1] < 0.85 ? [weak[0][0]] : shuffle(learned).slice(0, 3);
    const games1 = gamesFor(cur);
    const steps = [
      { ten: "Bài tuần này (Bài ".concat(cur.so, ")"), run: (after) => startRound({ bai: cur, cd, game: games1[p.games % games1.length], after }) },
      { ten: "Thám tử lời văn", run: (after) => startRound({ skills: wpSkillsFor(cur.sk, cur.so), game: "detective", title: "Thám tử lời văn", after, n: 6 }) },
      { ten: weak.length ? "Luyện phần còn yếu" : "Ôn bài cũ", run: (after) => startRound({ skills: weakSk, game: pick(["balloon", "fish", "boss"]), title: "Ôn luyện", after, n: 8 }) }
    ];
    let i = 0, sumOk = 0, sumT = 0;
    const nextStep = () => {
      if (i >= steps.length) return chest();
      const s = steps[i];
      TV.go(() => {
        const el = screen("mstep", '<div class="rcard">'.concat(H.bi("happy"), "<h1>Nhiệm vụ ").concat(i + 1, '/3</h1><p class="rstat">').concat(s.ten, '</p>\n          <div class="msteps">').concat(steps.map((x, j) => '<span class="'.concat(j < i ? "done" : j === i ? "now" : "", '">').concat(j < i ? "✓" : j + 1, "</span>")).join(""), '</div>\n          <div class="row"><button class="btn ghost home">Để sau</button><button class="btn go big start">Bắt đầu</button></div></div>'));
        $(".home", el).onclick = () => {
          stack.length = 0;
          TV.go(home);
        };
        $(".start", el).onclick = () => s.run((res) => {
          sumOk += res.ok;
          sumT += res.total;
          i++;
          nextStep();
        });
      }, [], true);
    };
    const chest = () => {
      const day = TV.dayRec(p);
      let fresh = [];
      if (!day.chest) {
        day.chest = 1;
        p.bonusStk = (p.bonusStk || 0) + 1;
        fresh = grantStickers(p);
      }
      TV.save();
      TV.go(() => {
        const el = screen("result", '<div class="rcard"><div class="chest">🎁</div><h1>Hoàn thành nhiệm vụ hôm nay!</h1><p class="rstat">Đúng '.concat(sumOk, "/").concat(sumT, " câu</p>\n          ").concat(fresh.length ? '<div class="newstk">'.concat(fresh.map((k) => "<div><span>".concat(STK[k][0], "</span>").concat(STK[k][1], "</div>")).join(""), "<p>Quà: sticker mới!</p></div>") : "<p>Hôm nay em đã nhận quà rồi. Mai quay lại nhé!</p>", '\n          <div class="row"><button class="btn go home">Về bản đồ</button></div></div>'));
        TV.sfx("win");
        TV.confetti(innerWidth / 2, 160, 50);
        $(".home", el).onclick = () => {
          stack.length = 0;
          TV.go(home);
        };
      }, [], true);
    };
    nextStep();
  }
  function review() {
    const p = TV.player();
    const sks = [...new Set(p.wrong.slice(0, 30).map((w2) => w2.skill))].filter((s) => TV.SK[s]);
    if (!sks.length) {
      TV.modal("<h3>Chưa có câu sai nào!</h3><p>Em làm tốt lắm. Chơi thêm bài mới nhé.</p>", "Đồng ý");
      return;
    }
    startRound({ skills: sks, game: pick(["balloon", "fish", "race"]), title: "Ôn câu sai", level: 1 });
  }
  function detHub() {
    const p = TV.player();
    const types = Object.keys(TV.WP_TYPES);
    const el = screen("dethub", '<header class="top"><button class="ibtn bk">←</button><h1>🕵️ Thám tử lời văn</h1></header>\n      <p class="lead">Đọc kĩ đề, tìm xem <b>đề hỏi cái gì</b>. Hỏi cái <b>lớn hơn</b> (cả hai, lúc sau khi thêm, bạn có nhiều hơn) → cộng. Hỏi cái <b>bé hơn</b> (còn lại, một phần, bạn có ít hơn) hoặc <b>hơn kém bao nhiêu</b> → trừ. Đừng chỉ nhìn chữ "nhiều hơn", "ít hơn": có bẫy đấy!</p>\n      <div class="dlist">\n        <button class="dbtn" data-s="lv20,lv20_ss" data-l="0"><span>🌱</span><b>Phạm vi 20</b><small>thêm, bớt, nhiều hơn, ít hơn</small></button>\n        <button class="dbtn" data-s="lv100" data-l="0"><span>🌳</span><b>Phạm vi 100</b><small>đủ các dạng</small></button>\n        <button class="dbtn" data-s="lv_kgl,lv_dodai_tien" data-l="0"><span>⚖️</span><b>Có đơn vị đo</b><small>kg, lít, cm, m, đồng</small></button>\n        <button class="dbtn" data-s="lv1000" data-l="0"><span>🏰</span><b>Phạm vi 1000</b><small>số có ba chữ số</small></button>\n        <button class="dbtn" data-s="lv_nhanchia" data-l="0"><span>🍭</span><b>Nhân, chia</b><small>bảng 2 và 5 (học kì 2)</small></button>\n        <button class="dbtn trap" data-s="lv100" data-l="3"><span>🪤</span><b>Bẫy chữ (thử thách)</b><small>đủ '.concat(TV.BAY_ALL.length, ' loại bẫy: "nhiều hơn" mà trừ, "kém" mà cộng, "được cho", "còn lại", "thêm để bằng", số thừa…</small></button>\n        <button class="dbtn trap one"><span>🎯</span><b>Luyện từng loại bẫy</b><small>chọn đúng loại con hay nhầm</small></button>\n      </div>\n      <h2>Em chọn đúng phép tính đến đâu?</h2><div class="opstat">').concat(types.map((t) => {
      const o = p.op[t];
      const pc = o && o.n ? Math.round(o.c / o.n * 100) : null;
      return '<div class="ost"><span>'.concat(TV.WP_TYPES[t].ten, '</span><div class="obar"><i style="width:').concat(pc || 0, "%;background:").concat(pc === null ? "#ddd" : pc >= 80 ? "#5DCB61" : pc >= 60 ? "#FFC93C" : "#FF5E7E", '"></i></div><b>').concat(pc === null ? "–" : pc + "%", "</b></div>");
    }).join(""), "</div>"));
    $(".bk", el).onclick = TV.back;
    $(".dbtn.one", el).onclick = () => TV.go(bayHub);
    $$(".dbtn:not(.one)", el).forEach((b) => b.onclick = () => {
      const sk = b.dataset.s.split(","), L = +b.dataset.l;
      if (L === 3) startRound({ skills: ["lv_bay"], game: "detective", title: "Bẫy chữ", level: 3 });
      else startRound({ skills: sk, game: "detective", title: "Thám tử lời văn" });
    });
  }
  function bayHub() {
    const p = TV.player();
    const pc = (t) => {
      const o = p.op[t];
      return o && o.n ? Math.round(o.c / o.n * 100) : null;
    };
    const el = screen("bayhub", '<header class="top"><button class="ibtn bk">←</button><h1>🪤 Luyện từng loại bẫy chữ</h1></header>\n      <p class="lead">Mỗi loại bẫy có một chữ dễ làm em chọn nhầm phép tính. Trong mỗi lượt có xen vài bài <b>trông giống mà làm ngược lại</b>, để em tập đọc kĩ câu hỏi.</p>\n      <div class="bay-grid">'.concat(TV.BAY_ALL.map((t) => {
      const v2 = pc(t);
      const W = TV.WP_TYPES[t];
      return '<button class="bay-card" data-t="'.concat(t, '"><b>').concat(W.ten, "</b><small>").concat(W.hint, '</small><span class="bay-pc ').concat(v2 === null ? "" : v2 >= 80 ? "ok" : v2 >= 60 ? "mid" : "low", '">').concat(v2 === null ? "chưa làm" : "đúng " + v2 + "%", "</span></button>");
    }).join(""), "</div>"));
    $(".bk", el).onclick = TV.back;
    $$(".bay-card", el).forEach((b) => b.onclick = () => startRound({ skills: ["bay_" + b.dataset.t], game: "detective", title: "Bẫy chữ: " + TV.WP_TYPES[b.dataset.t].ten, level: 3 }));
  }
  TV.examHub = examHub;
  function examHub() {
    const p = TV.player();
    const el = screen("exhub", '<header class="top"><button class="ibtn bk">←</button><h1>📝 Kiểm tra</h1></header>\n      <p class="lead">Đề 20 câu, làm hết rồi mới chấm. Điểm tính theo thang 10.</p>\n      <div class="dlist">'.concat(Object.entries(TV.DE).map(([id, d]) => '<button class="dbtn" data-d="'.concat(id, '"><span>').concat(id === "hk1" ? "🍂" : id === "hk2" ? "🌸" : "👑", "</span><b>").concat(d.ten, "</b><small>").concat((p.exams || []).filter((e) => e.de === id).slice(0, 3).map((e) => String(e.score).replace(".", ",") + "đ").join(" · ") || "chưa làm", "</small></button>")).join(""), "</div>"));
    $(".bk", el).onclick = TV.back;
    $$(".dbtn", el).forEach((b) => b.onclick = () => {
      const d = TV.DE[b.dataset.d];
      startRound({ skills: d.sk, game: "exam", title: d.ten, deId: b.dataset.d });
    });
  }
  function album() {
    const p = TV.player();
    const el = screen("album", '<header class="top"><button class="ibtn bk">←</button><h1>🎁 Album sticker</h1></header>\n      <p class="lead">Cứ 5 sao được 1 sticker. Xong mục tiêu ngày và nhiệm vụ ngày được thêm quà. Em có <b>'.concat(p.stickers.length, "</b>/").concat(STK.length, '.</p>\n      <div class="agrid">').concat(STK.map((s, i) => p.stickers.includes(i) ? '<div class="stk on"><span>'.concat(s[0], "</span><small>").concat(s[1], "</small></div>") : '<div class="stk"><span>?</span></div>').join(""), "</div>"));
    $(".bk", el).onclick = TV.back;
  }
  function gate(ok) {
    const a = R(13, 39), b = R(3, 9);
    const m = h('<div class="overlay"><div class="modal small"><h3>Dành cho bố mẹ</h3><p>Nhập kết quả: <b>'.concat(a, " × ").concat(b, '</b></p><div class="gpad"></div><button class="btn ghost no">Huỷ</button></div></div>'));
    document.body.appendChild(m);
    $(".no", m).onclick = () => m.remove();
    TV.numpad($(".gpad", m), (v2) => {
      if (+v2 === a * b) {
        m.remove();
        ok();
      } else {
        TV.sfx("bad");
        m.querySelector("p").innerHTML = "Chưa đúng. Nhập kết quả: <b>".concat(a, " × ").concat(b, "</b>");
      }
    }, 4);
  }
  function parents() {
    const p = TV.player(), s = TV.DB.settings;
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() - i);
      const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      days.push([d, p.days[k] || { q: 0, c: 0, ms: 0 }]);
    }
    const maxQ = Math.max(10, ...days.map((d) => d[1].q));
    const wp = Object.keys(TV.WP_TYPES).map((t) => [t, p.op[t]]).filter((x) => x[1] && x[1].n);
    wp.sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
    const sk = Object.entries(p.skill).filter(([id, v2]) => v2.n >= 5 && TV.SK[id]).map(([id, v2]) => [id, v2, v2.last.reduce((a, b) => a + b, 0) / v2.last.length]).sort((a, b) => a[2] - b[2]);
    const today = TV.dayRec(p);
    const el = screen("parents", '<header class="top"><button class="ibtn bk">←</button><h1>👪 Góc phụ huynh · '.concat(TV.esc(p.name), '</h1></header>\n      <section class="pcard2"><h2>Hôm nay</h2><p><b>').concat(today.q, "</b> câu · đúng <b>").concat(today.c, "</b> · <b>").concat(Math.round(today.ms / 6e4), "</b> phút · chuỗi ").concat(streak(p), ' ngày</p>\n        <div class="chart">').concat(days.map(([d, r]) => '<div class="cb" title="'.concat(d.getDate(), "/").concat(d.getMonth() + 1, ": ").concat(r.c, "/").concat(r.q, ' câu"><i style="height:').concat(r.q / maxQ * 100, '%"></i><i class="c" style="height:').concat(r.c / maxQ * 100, '%"></i><small>').concat(d.getDate(), "</small></div>")).join(""), '</div>\n        <p class="note">Cột nhạt: số câu đã làm; cột đậm: số câu đúng (14 ngày).</p></section>\n      <section class="pcard2"><h2>Toán lời văn: chọn đúng phép tính</h2>\n        ').concat(wp.length ? '<table class="tb"><tr><th>Dạng</th><th>Số bài</th><th>Chọn đúng</th></tr>'.concat(wp.map(([t, o]) => '<tr class="'.concat(o.c / o.n < 0.7 ? "warn" : "", '"><td>').concat(TV.WP_TYPES[t].ten, "</td><td>").concat(o.n, "</td><td>").concat(Math.round(o.c / o.n * 100), "%</td></tr>")).join(""), '</table>\n        <p class="note">Dòng tô đỏ là dạng con hay nhầm (dưới 70%). Trò "Thám tử lời văn" tự cho làm nhiều hơn ở các dạng này.</p>') : '<p class="note">Chưa có dữ liệu. Cho con chơi "Thám tử lời văn" vài lượt.</p>', '</section>\n      <section class="pcard2"><h2>Kĩ năng cần luyện thêm</h2>\n        ').concat(sk.length ? '<table class="tb"><tr><th>Kĩ năng</th><th>Đã làm</th><th>20 câu gần nhất</th><th>Mức</th></tr>'.concat(sk.slice(0, 10).map(([id, v2, a]) => '<tr class="'.concat(a < 0.7 ? "warn" : "", '"><td>').concat(TV.SK[id].name, "</td><td>").concat(v2.n, "</td><td>").concat(Math.round(a * 100), "%</td><td>").concat(v2.lvl, "</td></tr>")).join(""), "</table>") : '<p class="note">Cần ít nhất 5 câu mỗi kĩ năng để đánh giá.</p>', '</section>\n      <section class="pcard2"><h2>Kiểm tra</h2>').concat((p.exams || []).length ? "<p>".concat(p.exams.slice(0, 8).map((e) => "".concat(TV.DE[e.de] ? TV.DE[e.de].ten : e.de, ": <b>").concat(String(e.score).replace(".", ","), "</b> (").concat(new Date(e.t).toLocaleDateString("vi-VN"), ")")).join("<br>"), "</p>") : '<p class="note">Chưa làm bài kiểm tra nào.</p>', '</section>\n      <section class="pcard2"><h2>Câu sai gần đây</h2>').concat(p.wrong.length ? '<ol class="wr">'.concat(p.wrong.slice(0, 10).map((w2) => "<li>".concat(w2.text.replace(/<svg[\s\S]*?<\/svg>/g, "[hình]"), " → <b>").concat(w2.ans.startsWith("<svg") ? "[hình]" : TV.esc(w2.ans), "</b></li>")).join(""), "</ol>") : '<p class="note">Chưa có.</p>', '</section>\n      <section class="pcard2"><h2>Cài đặt</h2>\n        <label class="set">Tuần học hiện tại <select class="wk"><option value="0">Tự tính theo ngày (tuần ').concat(TV.schoolWeek(), ")</option>").concat(Array.from({ length: 35 }, (_, i) => '<option value="'.concat(i + 1, '" ').concat(s.weekFixed === i + 1 ? "selected" : "", ">Tuần ").concat(i + 1, ": Bài ").concat(TV.baiOfWeek(i + 1).so, "</option>")).join(""), '</select></label>\n        <label class="set">Giới hạn thời gian mỗi ngày <select class="lim">').concat([0, 15, 20, 30, 45, 60].map((m) => '<option value="'.concat(m, '" ').concat(s.limitMin === m ? "selected" : "", ">").concat(m ? m + " phút" : "Không giới hạn", "</option>")).join(""), '</select></label>\n        <label class="set"><input type="checkbox" class="snd" ').concat(s.sound ? "checked" : "", '> Âm thanh</label>\n        <label class="set"><input type="checkbox" class="mus" ').concat(s.music ? "checked" : "", '> Nhạc nền</label>\n        <label class="set"><input type="checkbox" class="voi" ').concat(s.voice ? "checked" : "", "> Nút đọc đề 🔊 ").concat(TV.canSpeak() ? "" : "(máy này chưa có giọng tiếng Việt)", '</label>\n        <label class="set"><input type="checkbox" class="aut" ').concat(s.autoRead ? "checked" : "", "> Tự đọc đề mỗi câu</label>\n        ").concat(TV.limitOverride === TV.today() ? "" : s.limitMin ? '<button class="btn ghost more">Cho chơi thêm hôm nay</button>' : "", '\n      </section>\n      <section class="pcard2"><h2>Dữ liệu</h2><p class="note">Tiến độ lưu ngay trên máy này (không gửi đi đâu). Muốn chuyển sang máy khác: Xuất rồi Nhập.</p>\n        <div class="row"><button class="btn ghost exp">Xuất tiến độ</button><label class="btn ghost imp">Nhập tiến độ<input type="file" accept=".json" hidden></label>').concat(TV.EM ? "" : '<button class="btn ghost del">Xoá người chơi này</button>', "</div></section>"));
    $(".bk", el).onclick = TV.back;
    $(".wk", el).onchange = (e) => {
      s.weekFixed = +e.target.value;
      TV.save();
    };
    $(".lim", el).onchange = (e) => {
      s.limitMin = +e.target.value;
      TV.save();
    };
    $(".snd", el).onchange = (e) => {
      s.sound = e.target.checked;
      TV.save();
    };
    $(".mus", el).onchange = (e) => {
      s.music = e.target.checked;
      TV.save();
      TV.music(s.music);
    };
    $(".voi", el).onchange = (e) => {
      s.voice = e.target.checked;
      TV.save();
    };
    $(".aut", el).onchange = (e) => {
      s.autoRead = e.target.checked;
      TV.save();
    };
    const more = $(".more", el);
    if (more) more.onclick = () => {
      TV.limitOverride = TV.today();
      more.remove();
    };
    $(".exp", el).onclick = () => {
      const blob = new Blob([JSON.stringify(TV.DB, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "xu-so-toan-vui-" + TV.today() + ".json";
      a.click();
    };
    $(".imp input", el).onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then((t) => {
        try {
          const d = JSON.parse(t);
          if (!Array.isArray(d.players)) throw 0;
          TV.confirmBox(TV.EM ? "Thay tiến độ Toán Vui của ".concat(TV.esc(p.name), " bằng tệp vừa chọn?") : "Thay toàn bộ tiến độ trên máy này bằng tệp vừa chọn?", () => {
            if (TV.EM) TV.importInto(d);
            else {
              TV.DB = d;
              TV.save();
              TV.load();
            }
            stack.length = 0;
            TV.go(home);
          });
        } catch (x) {
          TV.modal("<h3>Tệp không đúng</h3><p>Hãy chọn tệp .json được xuất từ Xứ Sở Toán Vui.</p>", "Đóng");
        }
      });
    };
    if (!TV.EM) $(".del", el).onclick = () => TV.confirmBox("Xoá người chơi ".concat(TV.esc(p.name), " và toàn bộ tiến độ? Không lấy lại được."), () => {
      TV.DB.players = TV.DB.players.filter((x) => x.id !== p.id);
      TV.DB.cur = null;
      TV.save();
      stack.length = 0;
      TV.go(players);
    });
  }
  TV.load();
  const firstTap = () => {
    TV.music(TV.DB.settings.music);
    document.removeEventListener("pointerdown", firstTap);
  };
  document.addEventListener("pointerdown", firstTap);
  if (TV.EM) TV.useKid();
  TV.go(TV.player() ? home : players);
  const [w, v] = location.hash.slice(1).split("=");
  if (TV.EM && TV.player()) {
    if (w === "bai" && TV.findBai(+v)) {
      const b = TV.findBai(+v);
      TV.go(topic, [b.cd.id]);
      lessonSheet(b, b.cd);
    } else if (w === "cd" && TV.CT.some((c) => c.id === +v)) TV.go(topic, [+v]);
    else if (w === "nv") mission();
    else if (w === "tt") TV.go(detHub);
    else if (w === "ot") TV.go(TV.onThiHub);
    else if (w === "sai") review();
  }
  TV._screens = { home, topic, players, parents, album, detHub, examHub };
})();
