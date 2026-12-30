/* Cầu nối: Xứ Sở Toán Vui chạy trong app "Bé lớn mỗi ngày".
   Dùng chung hồ sơ bé (khoá be-kids), báo kết quả cho app để cộng xu và đánh dấu nhiệm vụ. */
(function () {
  'use strict';
  const TV = window.TV;
  if (!TV.EM) return;
  const kid = () => {
    try { const r = JSON.parse(localStorage.getItem('be-kids')); return r.list.find((k) => k.id === r.cur) || r.list[0]; } catch (e) { return null; }
  };
  // mỗi bé trong app là một người chơi riêng
  TV.useKid = function () {
    const k = kid() || { id: 'k1' }, id = 'kid-' + k.id;
    const name = k.name || 'Bé', av = k.av && !/^data:/.test(k.av) ? TV.esc(k.av) : '🦖';
    let p = TV.DB.players.find((x) => x.id === id);
    if (!p) { p = TV.blankPlayer(name, av); p.id = id; TV.DB.players.push(p); }
    p.name = name; p.avatar = av; TV.DB.cur = id; TV.save();
  };
  // nhập tệp xuất từ bản cũ: chỉ thay tiến độ của bé đang dùng, không đụng tới bé khác
  TV.importInto = function (d) {
    const me = TV.player(), low = (s) => String(s || '').trim().toLowerCase();
    const src = d.players.find((p) => p && low(p.name) === low(me.name)) || d.players.find((p) => p && p.id === d.cur) || d.players[0];
    if (src) TV.DB.players = TV.DB.players.map((p) => (p.id === me.id ? Object.assign({}, src, { id: me.id }) : p));
    TV.save(); TV.load(); TV.useKid();
  };
  const tell = (m) => { if (window.parent !== window) window.parent.postMessage(Object.assign({ toanVui: 1 }, m), location.origin === 'null' ? '*' : location.origin); };
  TV.onRound = (res, st) => tell({ t: 'round', ok: res.ok, st: res.exam ? (res.score10 >= 9 ? 3 : res.score10 >= 7 ? 2 : res.score10 >= 5 ? 1 : 0) : st });
  TV.onPaper = (id, ex, ten) => tell({ t: 'paper', id, tv: /^(lt:)?tv/.test(id), ten: Math.round(ten), small: !!ex.practice });
})();
