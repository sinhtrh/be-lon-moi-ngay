/* Xứ Sở Toán Vui – hình vẽ SVG cho câu hỏi */
(function () {
  'use strict';
  const TV = window.TV;
  const INK = '#23305C';
  const svg = (w, h, body, cls) =>
    `<svg class="vis ${cls || ''}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
  const H = (TV.H = {});

  /* Đồng hồ kim */
  H.clock = function (h, m, size) {
    const r = 90, cx = 100, cy = 100;
    let b = `<circle cx="100" cy="100" r="96" fill="#FFC93C" stroke="${INK}" stroke-width="5"/>
      <circle cx="100" cy="100" r="84" fill="#FFFDF6"/>`;
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 - 90) * Math.PI / 180, big = i % 5 === 0;
      const r1 = big ? 72 : 77, r2 = 82;
      b += `<line x1="${cx + r1 * Math.cos(a)}" y1="${cy + r1 * Math.sin(a)}" x2="${cx + r2 * Math.cos(a)}" y2="${cy + r2 * Math.sin(a)}" stroke="${INK}" stroke-width="${big ? 3 : 1.2}"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const a = (n * 30 - 90) * Math.PI / 180;
      b += `<text x="${cx + 58 * Math.cos(a)}" y="${cy + 58 * Math.sin(a) + 7}" font-size="20" font-weight="800" text-anchor="middle" fill="${INK}">${n}</text>`;
    }
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    b += `<g class="hand-h" transform="rotate(${ha} 100 100)"><line x1="100" y1="108" x2="100" y2="56" stroke="#FF5E7E" stroke-width="9" stroke-linecap="round"/></g>
      <g class="hand-m" transform="rotate(${ma} 100 100)"><line x1="100" y1="112" x2="100" y2="28" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="100" cy="100" r="7" fill="${INK}"/>`;
    void r;
    return svg(200, 200, b, 'clock ' + (size || ''));
  };

  /* Khối trăm – chục – đơn vị */
  H.blocks = function (tram, chuc, dv) {
    let x = 6, b = '';
    const S = 46, cell = S / 10;
    for (let i = 0; i < tram; i++) {
      b += `<rect x="${x}" y="8" width="${S}" height="${S}" fill="#FF8FA3" stroke="${INK}" stroke-width="2"/>`;
      for (let k = 1; k < 10; k++) {
        b += `<line x1="${x + k * cell}" y1="8" x2="${x + k * cell}" y2="${8 + S}" stroke="${INK}" stroke-width=".5"/><line x1="${x}" y1="${8 + k * cell}" x2="${x + S}" y2="${8 + k * cell}" stroke="${INK}" stroke-width=".5"/>`;
      }
      x += S + 6;
    }
    if (tram) x += 6;
    for (let i = 0; i < chuc; i++) {
      b += `<rect x="${x}" y="8" width="${cell + 1}" height="${S}" fill="#5DCB61" stroke="${INK}" stroke-width="1.5"/>`;
      for (let k = 1; k < 10; k++) b += `<line x1="${x}" y1="${8 + k * cell}" x2="${x + cell + 1}" y2="${8 + k * cell}" stroke="${INK}" stroke-width=".5"/>`;
      x += cell + 5;
    }
    if (chuc) x += 6;
    for (let i = 0; i < dv; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      b += `<rect x="${x + col * 9}" y="${10 + row * 9}" width="7" height="7" fill="#3DB9F5" stroke="${INK}" stroke-width="1"/>`;
    }
    if (dv) x += Math.ceil(dv / 5) * 9 + 4;
    return svg(Math.max(x + 4, 60), 62, b, 'blocks');
  };

  /* Tờ tiền (hình vẽ đơn giản, không phải tiền thật) */
  const NOTE = { 100: '#9CC77E', 200: '#D9A066', 500: '#E58FA9', 1000: '#A98BD8' };
  H.note = function (v, w) {
    w = w || 120; const hgt = w * 0.5;
    return svg(w, hgt, `<rect x="2" y="2" width="${w - 4}" height="${hgt - 4}" rx="8" fill="${NOTE[v] || '#ccc'}" stroke="${INK}" stroke-width="3"/>
      <circle cx="${w * 0.22}" cy="${hgt / 2}" r="${hgt * 0.26}" fill="#FFFDF6" opacity=".7"/>
      <text x="${w * 0.62}" y="${hgt * 0.55}" font-size="${hgt * 0.34}" font-weight="900" text-anchor="middle" fill="${INK}">${v}</text>
      <text x="${w * 0.62}" y="${hgt * 0.82}" font-size="${hgt * 0.17}" font-weight="700" text-anchor="middle" fill="${INK}">đồng</text>`, 'note');
  };
  H.money = function (list) {
    let b = '', x = 0;
    const w = 110, hgt = 55;
    list.forEach((v) => {
      b += `<g transform="translate(${x},4)"><rect x="2" y="2" width="${w - 4}" height="${hgt - 4}" rx="8" fill="${NOTE[v]}" stroke="${INK}" stroke-width="3"/>
        <circle cx="${w * 0.22}" cy="${hgt / 2}" r="${hgt * 0.26}" fill="#FFFDF6" opacity=".7"/>
        <text x="${w * 0.62}" y="${hgt * 0.55}" font-size="19" font-weight="900" text-anchor="middle" fill="${INK}">${v}</text>
        <text x="${w * 0.62}" y="${hgt * 0.84}" font-size="10" font-weight="700" text-anchor="middle" fill="${INK}">đồng</text></g>`;
      x += w + 8;
    });
    return svg(Math.max(x, 60), hgt + 8, b, 'money');
  };

  /* Cân đĩa thăng bằng: vật bên trái, quả cân bên phải */
  H.scale = function (emoji, weights) {
    let b = `<rect x="140" y="40" width="10" height="110" fill="${INK}"/><rect x="100" y="150" width="90" height="12" rx="4" fill="${INK}"/>
      <rect x="40" y="36" width="210" height="8" rx="4" fill="${INK}"/>
      <line x1="60" y1="44" x2="60" y2="88" stroke="${INK}" stroke-width="2"/><line x1="230" y1="44" x2="230" y2="88" stroke="${INK}" stroke-width="2"/>
      <path d="M20 88 h80 a40 14 0 0 1 -80 0z" fill="#FFC93C" stroke="${INK}" stroke-width="3"/>
      <path d="M190 88 h80 a40 14 0 0 1 -80 0z" fill="#FFC93C" stroke="${INK}" stroke-width="3"/>
      <text x="60" y="84" font-size="40" text-anchor="middle">${emoji}</text>`;
    let x = 230 - (weights.length - 1) * 17;
    weights.forEach((w) => {
      const s = 14 + w * 2;
      b += `<path d="M${x - s / 2} 86 l4 ${-s} h${s - 8} l4 ${s}z" fill="#8A93B8" stroke="${INK}" stroke-width="2"/>
        <text x="${x}" y="${86 - s / 3}" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">${w}kg</text>`;
      x += 34;
    });
    return svg(290, 168, b, 'scale');
  };

  /* Ca 1 lít */
  H.cups = function (k, filled) {
    let b = '';
    for (let i = 0; i < k; i++) {
      const x = 8 + i * 46;
      b += `<path d="M${x} 20 h34 l-4 52 h-26z" fill="#FFFDF6" stroke="${INK}" stroke-width="3"/>
        ${(filled === undefined || i < filled) ? `<path d="M${x + 2} 32 h30 l-3 38 h-24z" fill="#5BC8F5"/>` : ''}
        <path d="M${x + 34} 30 q12 4 0 22" fill="none" stroke="${INK}" stroke-width="3"/>
        <text x="${x + 17}" y="14" font-size="12" font-weight="800" text-anchor="middle" fill="${INK}">1 l</text>`;
    }
    return svg(8 + k * 46 + 8, 80, b, 'cups');
  };

  /* Tia số: start, step, count; hide: chỉ số ô "?" */
  H.numberLine = function (start, step, count, hide, showAll) {
    const W = 60 * count + 30;
    let b = `<line x1="10" y1="40" x2="${W - 6}" y2="40" stroke="${INK}" stroke-width="3"/><path d="M${W - 6} 33 l10 7 -10 7z" fill="${INK}"/>`;
    for (let i = 0; i < count; i++) {
      const x = 30 + i * 60, v = start + i * step;
      b += `<line x1="${x}" y1="30" x2="${x}" y2="50" stroke="${INK}" stroke-width="3"/>`;
      if (hide.includes(i)) b += `<rect x="${x - 22}" y="56" width="44" height="28" rx="6" fill="#FFC93C" stroke="${INK}" stroke-width="2"/><text x="${x}" y="77" font-size="20" font-weight="900" text-anchor="middle" fill="${INK}">?</text>`;
      else if (showAll || i === 0 || i === count - 1 || i % 2 === 0) b += `<text x="${x}" y="78" font-size="19" font-weight="800" text-anchor="middle" fill="${INK}">${v}</text>`;
    }
    return svg(W + 6, 92, b, 'nline');
  };

  /* Tờ lịch tháng (thứ Hai đầu tuần) */
  const THU = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
  TV.THU = THU;
  TV.daysIn = (y, m) => new Date(y, m, 0).getDate(); // m: 1..12
  TV.thuOf = (y, m, d) => (new Date(y, m - 1, d).getDay() + 6) % 7; // 0 = Thứ Hai
  H.calendar = function (y, m, mark) {
    const short = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    let b = `<rect x="2" y="2" width="296" height="${46 + 6 * 34}" rx="10" fill="#FFFDF6" stroke="${INK}" stroke-width="3"/>
      <rect x="2" y="2" width="296" height="30" rx="10" fill="#FF5E7E"/><text x="150" y="23" font-size="17" font-weight="900" text-anchor="middle" fill="#fff">Tháng ${m} năm ${y}</text>`;
    short.forEach((s, i) => { b += `<text x="${24 + i * 42}" y="50" font-size="13" font-weight="800" text-anchor="middle" fill="${i === 6 ? '#E0344F' : INK}">${s}</text>`; });
    const first = TV.thuOf(y, m, 1), n = TV.daysIn(y, m);
    for (let d = 1; d <= n; d++) {
      const idx = first + d - 1, col = idx % 7, row = Math.floor(idx / 7);
      const x = 24 + col * 42, yy = 78 + row * 32;
      if (mark && mark.includes(d)) b += `<circle cx="${x}" cy="${yy - 6}" r="14" fill="#FFC93C"/>`;
      b += `<text x="${x}" y="${yy}" font-size="16" font-weight="700" text-anchor="middle" fill="${col === 6 ? '#E0344F' : INK}">${d}</text>`;
    }
    const rows = Math.ceil((first + n) / 7);
    return svg(300, 60 + rows * 32 + 6, b, 'cal');
  };

  /* Biểu đồ tranh: rows [{icon,label,n}] */
  H.graph = function (rows, note) {
    const maxN = Math.max(...rows.map((r) => r.n));
    const W = 110 + maxN * 30 + 10;
    let b = '';
    rows.forEach((r, i) => {
      const y = 8 + i * 40;
      b += `<rect x="2" y="${y}" width="${W - 4}" height="36" rx="6" fill="${i % 2 ? '#EAF7FF' : '#FFF6DA'}"/>
        <text x="10" y="${y + 24}" font-size="15" font-weight="800" fill="${INK}">${r.label}</text>`;
      for (let k = 0; k < r.n; k++) b += `<text x="${110 + k * 30}" y="${y + 27}" font-size="24">${r.icon}</text>`;
    });
    const hgt = 12 + rows.length * 40;
    return svg(W, hgt + (note ? 22 : 0), b + (note ? `<text x="6" y="${hgt + 14}" font-size="13" font-style="italic" fill="${INK}">${note}</text>` : ''), 'graph');
  };

  /* Đường: doan / duong / cong / gapkhuc */
  H.lineType = function (t) {
    let b = '';
    const dot = (x, y, l) => `<circle cx="${x}" cy="${y}" r="5" fill="${INK}"/><text x="${x}" y="${y - 12}" font-size="16" font-weight="800" text-anchor="middle" fill="${INK}">${l}</text>`;
    if (t === 'doan') b = `<line x1="40" y1="60" x2="200" y2="60" stroke="${INK}" stroke-width="4"/>` + dot(40, 60, 'A') + dot(200, 60, 'B');
    if (t === 'duong') b = `<line x1="0" y1="66" x2="240" y2="54" stroke="${INK}" stroke-width="4"/>` + dot(70, 64.5, 'A') + dot(170, 59.5, 'B');
    if (t === 'cong') b = `<path d="M20 80 C 70 0, 120 120, 220 40" fill="none" stroke="${INK}" stroke-width="4"/>`;
    if (t === 'gapkhuc') b = `<polyline points="20,90 80,30 140,80 210,25" fill="none" stroke="${INK}" stroke-width="4"/>` + dot(20, 90, 'A') + dot(80, 30, 'B') + dot(140, 80, 'C') + dot(210, 25, 'D');
    return svg(240, 110, b, 'shape');
  };
  /* Đa giác n cạnh (n=0: hình tròn) */
  H.polygon = function (n, color) {
    color = color || '#3DB9F5';
    if (n === 0) return svg(100, 100, `<circle cx="50" cy="50" r="40" fill="${color}" stroke="${INK}" stroke-width="4"/>`, 'poly');
    const pts = [];
    const rot = Math.random() * 0.6 - 0.3;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = 40 * (0.8 + Math.random() * 0.2);
      pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (52 + r * Math.sin(a)).toFixed(1));
    }
    return svg(100, 100, `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`, 'poly');
  };
  /* Bốn điểm, đúng ba điểm thẳng hàng */
  H.collinear = function (labels, lineIdx) {
    // lineIdx: chỉ số 3 điểm thẳng hàng trong labels
    const a = Math.random() * 0.8 - 0.4;
    const ux = Math.cos(a), uy = Math.sin(a);
    const pos = [];
    const ts = [-80, TV.R(-15, 15), 80];
    let k = 0;
    const off = { x: 120 - uy * 55 * (Math.random() < 0.5 ? 1 : -1), y: 70 + ux * 55 };
    for (let i = 0; i < 4; i++) {
      if (lineIdx.includes(i)) { pos.push({ x: 120 + ux * ts[k], y: 70 + uy * ts[k] }); k++; }
      else pos.push(off);
    }
    let b = '';
    pos.forEach((p, i) => { b += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="${INK}"/><text x="${(p.x + 12).toFixed(1)}" y="${(p.y - 8).toFixed(1)}" font-size="18" font-weight="800" fill="${INK}">${labels[i]}</text>`; });
    return svg(240, 140, b, 'shape');
  };
  /* Đường gấp khúc có ghi độ dài từng đoạn */
  H.polyLen = function (lens, unit) {
    const n = lens.length;
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push({ x: 20 + i * (220 / n), y: i % 2 === 0 ? 95 : 30 });
    const letters = 'ABCDE';
    let b = `<polyline points="${pts.map((p) => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    pts.forEach((p, i) => { b += `<circle cx="${p.x}" cy="${p.y}" r="5" fill="${INK}"/><text x="${p.x}" y="${p.y + (i % 2 === 0 ? 22 : -10)}" font-size="16" font-weight="800" text-anchor="middle" fill="${INK}">${letters[i]}</text>`; });
    for (let i = 0; i < n; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      b += `<rect x="${mx - 4}" y="${my - 13}" width="${String(lens[i]).length * 9 + unit.length * 8 + 14}" height="22" rx="5" fill="#FFC93C"/><text x="${mx + 3}" y="${my + 4}" font-size="14" font-weight="800" fill="${INK}">${lens[i]} ${unit}</text>`;
    }
    return svg(270, 125, b, 'shape');
  };
  /* Hình khối: cau, tru, lapphuong, hop — vẽ như đồ vật */
  H.solid = function (t, color) {
    color = color || TV.pick(['#FF8FA3', '#5DCB61', '#3DB9F5', '#FFC93C', '#B37CFF']);
    let b = '';
    if (t === 'cau') b = `<circle cx="60" cy="60" r="44" fill="${color}" stroke="${INK}" stroke-width="4"/><ellipse cx="45" cy="42" rx="12" ry="8" fill="#fff" opacity=".6"/><path d="M18 64 q42 20 84 0" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>`;
    if (t === 'tru') b = `<path d="M24 28 v64 a36 12 0 0 0 72 0 v-64" fill="${color}" stroke="${INK}" stroke-width="4"/><ellipse cx="60" cy="28" rx="36" ry="12" fill="#fff" stroke="${INK}" stroke-width="4" opacity=".95"/>`;
    if (t === 'lapphuong') b = `<path d="M20 40 l30 -18 h50 l-30 18z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M20 40 h50 v50 h-50z" fill="${color}" stroke="${INK}" stroke-width="4"/><path d="M70 40 l30 -18 v50 l-30 18z" fill="${color}" opacity=".7" stroke="${INK}" stroke-width="4"/>`;
    if (t === 'hop') b = `<path d="M8 50 l24 -16 h80 l-24 16z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M8 50 h80 v38 h-80z" fill="${color}" stroke="${INK}" stroke-width="4"/><path d="M88 50 l24 -16 v38 l-24 16z" fill="${color}" opacity=".7" stroke="${INK}" stroke-width="4"/>`;
    return svg(120, 112, b, 'solid');
  };
  /* Túi bóng màu: {do: n, xanh: n, vang: n} */
  const BALL = { 'đỏ': '#FF4D5E', 'xanh': '#3DB9F5', 'vàng': '#FFC93C', 'tím': '#B37CFF' };
  TV.BALL = BALL;
  H.bag = function (counts) {
    const balls = [];
    Object.keys(counts).forEach((c) => { for (let i = 0; i < counts[c]; i++) balls.push(BALL[c]); });
    let b = `<path d="M40 40 q-30 100 20 110 h120 q50 -10 20 -110z" fill="#E9D5B5" stroke="${INK}" stroke-width="4"/><path d="M40 40 q80 -30 160 0" fill="none" stroke="${INK}" stroke-width="4"/>`;
    TV.shuffle(balls).forEach((col, i) => {
      const x = 62 + (i % 5) * 29, y = 132 - Math.floor(i / 5) * 28;
      b += `<circle cx="${x}" cy="${y}" r="13" fill="${col}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x - 4}" cy="${y - 4}" r="3.5" fill="#fff" opacity=".7"/>`;
    });
    return svg(240, 160, b, 'bag');
  };
  /* k nhóm, mỗi nhóm n đồ vật */
  H.groups = function (k, n, emoji) {
    const gw = Math.min(5, n) * 26 + 16;
    let b = '';
    for (let g = 0; g < k; g++) {
      const x = 4 + g * (gw + 10);
      const rows = Math.ceil(n / 5);
      b += `<rect x="${x}" y="4" width="${gw}" height="${rows * 28 + 12}" rx="12" fill="#FFF6DA" stroke="${INK}" stroke-width="2.5"/>`;
      for (let i = 0; i < n; i++) b += `<text x="${x + 8 + (i % 5) * 26}" y="${30 + Math.floor(i / 5) * 28}" font-size="22">${emoji}</text>`;
    }
    return svg(4 + k * (gw + 10), Math.ceil(n / 5) * 28 + 22, b, 'groups');
  };

  /* Sơ đồ đoạn thẳng cho toán lời văn
     pw: {type:'pw', a, b, la, lb, ask:'whole'|'a'|'b', unit}
     cmp: {type:'cmp', big, small, lbig, lsmall, ask:'big'|'small'|'diff', unit} */
  H.bar = function (o) {
    const u = o.unit ? ' ' + o.unit : '';
    const lab = (v, ask) => (ask ? '?' : v + u);
    let b = '';
    if (o.type === 'pw') {
      const tot = o.a + o.b, W = 300;
      const wa = Math.min(W - 60, Math.max(60, Math.round((o.a / tot) * W))), wb = W - wa;
      b += `<rect x="20" y="40" width="${wa}" height="30" rx="6" fill="#7FD3F7" stroke="${INK}" stroke-width="2.5"/>
        <rect x="${20 + wa}" y="40" width="${wb}" height="30" rx="6" fill="#FFD66B" stroke="${INK}" stroke-width="2.5"/>
        <text x="${20 + wa / 2}" y="61" font-size="15" font-weight="900" text-anchor="middle" fill="${INK}">${lab(o.a, o.ask === 'a')}</text>
        <text x="${20 + wa + wb / 2}" y="61" font-size="15" font-weight="900" text-anchor="middle" fill="${INK}">${lab(o.b, o.ask === 'b')}</text>
        <text x="${20 + wa / 2}" y="90" font-size="12" text-anchor="middle" fill="${INK}">${o.la}</text>
        <text x="${20 + wa + wb / 2}" y="90" font-size="12" text-anchor="middle" fill="${INK}">${o.lb}</text>
        <path d="M20 32 q0 -12 12 -12 h${(wa + wb) / 2 - 18} l6 -8 l6 8 h${(wa + wb) / 2 - 18} q12 0 12 12" fill="none" stroke="${o.ask === 'whole' ? '#E0344F' : INK}" stroke-width="2.5"/>
        <text x="${20 + (wa + wb) / 2}" y="8" font-size="14" font-weight="900" text-anchor="middle" fill="${o.ask === 'whole' ? '#E0344F' : INK}">${o.ask === 'whole' ? 'Tất cả: ?' : 'Tất cả: ' + tot + u}</text>`;
      return svg(340, 98, `<g transform="translate(0,6)">${b}</g>`, 'bar');
    }
    // nhãn tên nằm trên thanh để không chèn vào thanh khi tên dài
    const X = 12, W = 340, wb = W, ws = Math.min(W - 56, Math.max(56, Math.round((o.small / o.big) * W)));
    b += `<text x="${X}" y="14" font-size="13" font-weight="800" fill="${INK}">${o.lbig}</text>
      <rect x="${X}" y="20" width="${wb}" height="26" rx="6" fill="#7FD3F7" stroke="${INK}" stroke-width="2.5"/>
      <text x="${X + wb / 2}" y="39" font-size="15" font-weight="900" text-anchor="middle" fill="${INK}">${lab(o.big, o.ask === 'big')}</text>
      <text x="${X}" y="66" font-size="13" font-weight="800" fill="${INK}">${o.lsmall}</text>
      <rect x="${X}" y="72" width="${ws}" height="26" rx="6" fill="#FFD66B" stroke="${INK}" stroke-width="2.5"/>
      <text x="${X + ws / 2}" y="91" font-size="15" font-weight="900" text-anchor="middle" fill="${INK}">${lab(o.small, o.ask === 'small')}</text>
      <rect x="${X + ws}" y="72" width="${wb - ws}" height="26" rx="6" fill="none" stroke="#E0344F" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="${X + ws + (wb - ws) / 2}" y="91" font-size="14" font-weight="900" text-anchor="middle" fill="#E0344F">${o.ask === 'diff' ? '?' : (o.big - o.small) + u}</text>`;
    return svg(364, 104, b, 'bar');
  };

  /* Đặt tính cột dọc (HTML) */
  H.datTinh = function (a, b, op, res) {
    const w = Math.max(String(a).length, String(b).length, String(res).length);
    const pad = (n) => String(n).padStart(w, ' ');
    return `<div class="dattinh"><div><span class="op">${op}</span>${pad(a)}</div><div>${pad(b)}</div><div class="ln">${pad(res)}</div></div>`;
  };

  /* Khủng long Bi – linh vật */
  H.bi = function (mood) {
    const mouth = mood === 'sad' ? '<path d="M88 74 q10 -8 20 0" fill="none" stroke="#23305C" stroke-width="4" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="98" cy="74" rx="7" ry="9" fill="#23305C"/>'
        : '<path d="M84 68 q14 16 28 0" fill="#fff" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>';
    return `<svg class="bi ${mood || ''}" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg" aria-label="Khủng long Bi">
      <path d="M30 120 q-26 -4 -24 -30 q14 18 34 14z" fill="#4DB85A" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>
      <path d="M58 40 l6 -16 l10 14 l8 -18 l10 16 l10 -14 l4 18" fill="#FFC93C" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="78" cy="98" rx="46" ry="40" fill="#5DCB61" stroke="#23305C" stroke-width="4"/>
      <ellipse cx="80" cy="108" rx="26" ry="22" fill="#D9F5C6"/>
      <circle cx="96" cy="58" r="34" fill="#5DCB61" stroke="#23305C" stroke-width="4"/>
      <circle cx="86" cy="52" r="9" fill="#fff" stroke="#23305C" stroke-width="3"/><circle cx="110" cy="52" r="9" fill="#fff" stroke="#23305C" stroke-width="3"/>
      <circle class="pupil" cx="88" cy="53" r="4.5" fill="#23305C"/><circle class="pupil" cx="112" cy="53" r="4.5" fill="#23305C"/>
      <circle cx="78" cy="66" r="5" fill="#FF8FA3" opacity=".7"/><circle cx="120" cy="66" r="5" fill="#FF8FA3" opacity=".7"/>
      ${mouth}
      <ellipse cx="54" cy="136" rx="12" ry="7" fill="#4DB85A" stroke="#23305C" stroke-width="4"/><ellipse cx="100" cy="136" rx="12" ry="7" fill="#4DB85A" stroke="#23305C" stroke-width="4"/>
    </svg>`;
  };
  /* Quái Mây – trùm cuối */
  H.monster = function (hurt) {
    return `<svg class="monster ${hurt ? 'hurt' : ''}" viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 120 q-34 -6 -24 -40 q-4 -36 36 -38 q10 -34 50 -26 q34 -18 56 14 q40 4 30 44 q16 34 -24 46 q-20 22 -60 8 q-40 14 -64 -8z" fill="#9B7CF2" stroke="#23305C" stroke-width="5" stroke-linejoin="round"/>
      <path d="M62 52 l-8 -26 l20 14z M138 50 l10 -26 l-22 12z" fill="#FFC93C" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="78" cy="82" r="16" fill="#fff" stroke="#23305C" stroke-width="4"/><circle cx="124" cy="82" r="16" fill="#fff" stroke="#23305C" stroke-width="4"/>
      <circle cx="${hurt ? 78 : 82}" cy="86" r="7" fill="#23305C"/><circle cx="${hurt ? 124 : 120}" cy="86" r="7" fill="#23305C"/>
      <path d="M60 64 l30 8 M142 64 l-30 8" stroke="#23305C" stroke-width="5" stroke-linecap="round"/>
      <path d="M76 116 q26 ${hurt ? -14 : 16} 52 0" fill="#fff" stroke="#23305C" stroke-width="4" stroke-linejoin="round"/>
      <path d="M86 118 l4 8 l4 -7 M110 118 l4 8 l4 -8" fill="#fff" stroke="#23305C" stroke-width="2"/>
    </svg>`;
  };
})();
