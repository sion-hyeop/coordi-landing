// about.coordi.dev — the app at work inside the phones of this page.
//
// Every phone holds a real screen of the app (the <img>). For the phones marked data-demo, the part of that screen that
// moves is drawn again here, in the app's own shapes and colours (mobile/lib/features/viewer/viewer_overlay.dart,
// notes_layer.dart, stats_charts.dart), at the same place: 1 unit = 1 pixel of the 640 wide picture.
//
// A demo is one function of time, render(t): the same t always gives the same picture, so it can stop anywhere. It runs
// while it is in view, a few times, then rests on a finished picture. With reduced motion it only shows that picture.
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', W = 640, H = 1391;
  const INK = '#111111', MUTED = '#6B6B6B', NEXT = '#FF5A1F', DONE = '#FFE14D', COUNT = '#3B82C4', DEEP = '#1D4F80', PEN = '#CF3A2E';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = () => document.documentElement.lang === 'en';
  const say = (ko, english) => (en() ? english : ko);
  const num = (n) => n.toLocaleString('en-US');

  // ---------------------------------------------------------------- time
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const part = (t, from, to) => clamp((t - from) / (to - from));
  const mix = (a, b, k) => a + (b - a) * k;
  const hand = (x) => x * x * x * (10 - 15 * x + 6 * x * x); // how a hand moves: no jerk at either end
  const out = (x) => 1 - Math.pow(1 - x, 4);
  const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const settle = (x) => (x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(8.5 * x)); // goes a little past, and comes back
  const during = (t, a, b, fade = 0.25) => Math.min(part(t, a, a + fade), 1 - part(t, b - fade, b));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const tint = (a, b, k) => `rgb(${hex(a).map((v, i) => Math.round(mix(v, hex(b)[i], k))).join()})`;

  // ---------------------------------------------------------------- drawing
  /** Makes an element; the returned function sets attributes and only touches what changed. */
  function make(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag), last = {};
    const set = (next) => {
      for (const k in next) {
        const v = typeof next[k] === 'number' ? Math.round(next[k] * 1000) / 1000 : next[k];
        if (last[k] === v) continue;
        last[k] = v;
        if (k === 'text') node.textContent = v; else node.setAttribute(k, v);
      }
      return set;
    };
    set.node = node;
    if (parent) parent.node.appendChild(node);
    return set(attrs || {});
  }
  const text = (parent, x, y, size, weight, fill, anchor = 'start') =>
    make('text', { x, y: y + size * 0.355, 'font-size': size, 'font-weight': weight, fill, 'text-anchor': anchor }, parent);
  const move = (x, y, scale = 1, turn = 0) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${scale.toFixed(4)})`;

  let ids = 0;
  /** The layer over the picture of a phone. Shapes outside the glass go to [over]. */
  function layer(phone) {
    const screen = make('svg', { class: 'demo', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMin slice', 'aria-hidden': 'true' });
    phone.querySelector('img').after(screen.node);
    return screen;
  }
  function clip(screen, x, y, w, h) {
    const id = 'demo-clip-' + ++ids;
    make('rect', { x, y, width: w, height: h }, make('clipPath', { id }, screen));
    return make('g', { 'clip-path': `url(#${id})` }, screen);
  }
  function soft(screen, color, opacity) {
    const id = 'demo-soft-' + ++ids, g = make('radialGradient', { id }, screen);
    make('stop', { offset: 0.35, 'stop-color': color, 'stop-opacity': opacity }, g);
    make('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 }, g);
    return `url(#${id})`;
  }

  /** A fingertip on the glass. down: 0 in the air, 1 pressed. */
  function finger(screen, size = 34) {
    const g = make('g', { opacity: 0 }, screen);
    const shade = make('circle', { r: size * 1.75, fill: soft(screen, '#000000', 0.17) }, g);
    const tip = make('circle', { r: size, fill: 'rgba(120,120,128,.16)', stroke: '#FFFFFF', 'stroke-width': size * 0.1 }, g);
    make('circle', { r: size * 1.045, fill: 'none', stroke: 'rgba(17,17,17,.22)', 'stroke-width': 1.4 }, g);
    return (x, y, down, seen) => {
      g({ opacity: seen, transform: move(x, y, mix(1.22, 1, down)) });
      shade({ cy: mix(size * 0.7, size * 0.12, down), opacity: mix(0.55, 1, down) });
      tip({ fill: `rgba(120,120,128,${mix(0.12, 0.24, down).toFixed(3)})` });
    };
  }

  /** A chart as it is printed in the PDF. Rows are numbered from the bottom, 1 is the lowest. */
  function chart(parent, { x, y, w, h, cols, rows, purl, cables }) {
    let tinted = '', dashes = '', thin = '', thick = '', cross = ['', ''];
    for (let r = 1; r <= rows; r++) for (let c = 0; c < cols; c++) if (purl(c, r)) {
      const left = x + c * w, top = y + (rows - r) * h;
      tinted += `M${left} ${top}h${w}v${h}h${-w}z`;
      dashes += `M${left + w * 0.31} ${top + h / 2}h${w * 0.38}`;
    }
    for (let c = 0; c <= cols; c++) (c % 8 ? (thin += `M${x + c * w} ${y}v${rows * h}`) : (thick += `M${x + c * w} ${y}v${rows * h}`));
    for (let r = 0; r <= rows; r++) ((rows - r) % 10 && r ? (thin += `M${x} ${y + r * h}h${cols * w}`) : (thick += `M${x} ${y + r * h}h${cols * w}`));
    make('rect', { x, y, width: cols * w, height: rows * h, fill: '#FFFFFF' }, parent);
    make('path', { d: tinted, fill: '#E4E9F0' }, parent);
    make('path', { d: thin, fill: 'none', stroke: '#8D979F', 'stroke-width': Math.max(0.8, w * 0.03) }, parent);
    make('path', { d: thick, fill: 'none', stroke: '#55636F', 'stroke-width': Math.max(1.1, w * 0.04) }, parent);
    make('path', { d: dashes, fill: 'none', stroke: '#4A6380', 'stroke-width': Math.max(1.5, w * 0.075) }, parent);
    for (const [from, r] of cables || []) {
      const a = x + from * w + w * 0.1, b = x + (from + 6) * w - w * 0.1, top = y + (rows - r) * h;
      cross[0] += `M${a} ${top + h * 0.12}L${b} ${top + h * 0.88}`;
      cross[1] += `M${a} ${top + h * 0.88}L${b} ${top + h * 0.12}`;
    }
    if (cross[0]) {
      make('path', { d: cross[0], stroke: '#4A5F75', 'stroke-width': 1.9 }, parent);
      make('path', { d: cross[1], stroke: '#FFFFFF', 'stroke-width': 7 }, parent);
      make('path', { d: cross[1], stroke: '#3D546C', 'stroke-width': 3 }, parent);
    }
    const top = (r) => y + (rows - r) * h; // the upper edge of row r, also between two rows
    return { x, y, w, h, cols, rows, top, right: x + cols * w, bottom: y + rows * h };
  }
  const nextBox = (parent, c) => make('rect', { x: c.x, width: c.cols * c.w, height: c.h, fill: 'rgba(255,90,31,.12)', stroke: NEXT, 'stroke-width': 3 }, parent);

  // the two patterns of the demo library
  const CLOUD = ['--..-...', '..-...--', '-...--..', '..--..-.'];
  const cloud = (c, r) => CLOUD[((r - 1) >> 2) % 4][c % 8] === '-';
  const ARAN = ['-.---......--.-.-.---......--.-.', '.-.--......---.-.-.--......---.-'];
  const aran = (c, r) => ARAN[(r - 1) % 2][c] === '-';
  const ARAN_CABLES = [5, 13, 21, 29, 37].flatMap((r) => [[5, r], [21, r]]);

  const demos = {};

  // ---------------------------------------------------------------- the row you are on (opening)
  /** Header, chart and button of the cable pattern, which both the opening and the finding of charts use. */
  function aranScreen(phone) {
    const s = layer(phone);
    make('rect', { x: 0, y: 330, width: W, height: 674, fill: '#FFFFFF' }, s);
    make('rect', { x: 20, y: 170, width: 604, height: 54, fill: '#FFFFFF' }, s);
    const c = chart(s, { x: 40.5, y: 336.5, w: 17.484, h: 17.461, cols: 32, rows: 38, purl: aran, cables: ARAN_CABLES });
    const labels = [];
    for (let r = 1; r <= 38; r++) labels[r] = text(s, c.right + 17, c.top(r) + c.h / 2, 11.5, 400, MUTED, 'middle')({ text: r, 'font-family': 'Arial, Helvetica, sans-serif' });
    const page = text(s, 24, 182, 17, 600, INK), pct = text(s, 616, 182, 18.5, 600, INK, 'end'), sums = text(s, 24, 209, 15.5, 400, MUTED);
    pct({ 'letter-spacing': '.6' }); sums({ 'letter-spacing': '.6' });
    const trackFrom = () => (en() ? 100 : 65);
    const track = make('rect', { y: 179.5, height: 5, rx: 2.5, fill: '#E5E5E5' }, s), bar = make('rect', { y: 179.5, height: 5, rx: 2.5, fill: INK }, s);
    const button = make('rect', { x: 220, y: 1250.5, width: 403, height: 77.5, rx: 10 }, s);
    const tick = make('path', { d: 'M0 0l7 7.5L21-8.5', fill: 'none', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
    const name = text(s, 0, 1278, 23.5, 700, '#FFF'), under = text(s, 0, 1304, 16, 500, '#FFF');
    return {
      s, c, labels,
      /** rows done (may be between two), rows known, and how awake the button is */
      head(done, known = 38, ready = 1, press = 0) {
        const whole = Math.round(done), share = done / 38, from = trackFrom();
        page({ text: say('2쪽', 'Page 2') });
        pct({ text: (Math.round(share * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%' });
        sums({ text: say(`${whole} / ${known}단 · ${num(whole * 32)} / ${num(known * 32)}코`, `${whole} / ${known} rows · ${num(whole * 32)} / ${num(known * 32)} sts`) });
        track({ x: from, width: 540 - from });
        bar({ x: from, width: Math.max(0.01, (540 - from) * share) });
        const fill = press ? tint(INK, '#4A4A4A', press) : tint('#E5E5E5', INK, ready), ink = tint('#8A8A8A', '#FFFFFF', ready), left = en() ? 371 : 394;
        button({ fill });
        tick({ stroke: ink, transform: `translate(${left - 35} 1289)` });
        name({ x: left, fill: ink, text: say(`${whole + 1}단 완료`, `Row ${whole + 1} done`) });
        under({ x: left, fill: ink, text: say('32코', '32 stitches') });
      },
    };
  }

  demos.rows = (phone) => {
    const { s, c, head } = aranScreen(phone), taps = [1.5, 3.1, 4.7], start = 17;
    make('rect', { x: c.x, y: c.top(start), width: c.cols * c.w, height: start * c.h, fill: DONE, opacity: 0.6 }, s);
    const fresh = taps.map((_, i) => make('rect', { x: c.x, y: c.top(start + 1 + i), height: c.h, fill: DONE }, s));
    const glow = make('rect', { x: c.x, width: c.cols * c.w, height: c.h, fill: '#FFFFFF' }, s);
    const box = nextBox(s, c), tip = finger(s, 38);
    return {
      length: 9, rest: 0,
      render(t) {
        const back = part(t, 8.2, 8.9);
        let done = start, press = 0, down = 0, flash = 0, at = start;
        taps.forEach((a, i) => {
          const wipe = inOut(part(t, a + 0.06, a + 0.6)), glide = settle(part(t, a + 0.16, a + 0.95));
          fresh[i]({ width: Math.max(0.01, c.cols * c.w * wipe), opacity: 0.6 * (1 - back) });
          done += hand(part(t, a + 0.1, a + 0.55)); at += glide;
          down = Math.max(down, Math.min(part(t, a - 0.12, a), 1 - part(t, a + 0.1, a + 0.3)));
          press = Math.max(press, Math.min(part(t, a - 0.04, a), 1 - part(t, a + 0.06, a + 0.4)));
          const lit = Math.min(part(t, a + 0.1, a + 0.25), 1 - part(t, a + 0.3, a + 0.9));
          if (lit > flash) { flash = lit; glow({ y: c.top(start + 1 + i) }); }
        });
        glow({ opacity: flash * 0.45 });
        const home = hand(back);
        box({ y: mix(c.top(at + 1), c.top(start + 1), home) });
        head(mix(done, start, home), 38, 1, press);
        const come = out(part(t, 0.7, 1.3)), leave = part(t, 5.2, 5.6);
        tip(mix(600, 566, come), mix(1370, 1291, come) + leave * 24, down, come * (1 - leave));
      },
    };
  };

  // ---------------------------------------------------------------- charts are found
  demos.find = (phone) => {
    const { s, c, labels, head } = aranScreen(phone), x = c.x, right = c.right, tall = c.rows * c.h;
    const veil = make('path', { d: `M0 232H${W}V1236H0ZM${x} ${c.y}V${c.bottom}H${right}V${c.y}Z`, fill: '#FFFFFF', 'fill-rule': 'evenodd' }, s);
    const fadeId = 'demo-sweep-' + ++ids, grad = make('linearGradient', { id: fadeId, x1: 0, y1: 0, x2: 0, y2: 1 }, s);
    make('stop', { offset: 0, 'stop-color': INK, 'stop-opacity': 0.13 }, grad);
    make('stop', { offset: 1, 'stop-color': INK, 'stop-opacity': 0 }, grad);
    const area = clip(s, x, c.y, right - x, tall);
    const trail = make('rect', { x, width: right - x, height: 150, fill: `url(#${fadeId})` }, area);
    const line = make('rect', { x, width: right - x, height: 3, fill: INK }, area);
    const box = nextBox(s, c);
    const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([dx, dy]) => [dx, dy, make('path', { d: `M${34 * dx} 0H0V${34 * dy}`, fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s)]);
    const pill = make('g', {}, s), plate = make('rect', { y: -29, height: 58, rx: 29, fill: INK }, pill), words = text(pill, 0, 0, 25, 700, '#FFFFFF', 'middle');
    let wide = 0, said = '';
    return {
      length: 9, rest: 6,
      render(t) {
        const gone = part(t, 8.3, 8.8), near = settle(part(t, 0.5, 1.5)), seen = part(t, 0.4, 0.75) * (1 - part(t, 4.1, 4.5));
        // the page steps back and the corners close in on the chart
        veil({ opacity: 0.72 * Math.min(part(t, 0.5, 1.1), 1 - part(t, 3.9, 4.4)) });
        const gap = mix(70, 9, near);
        corners.forEach(([dx, dy, set]) => set({
          transform: move(dx > 0 ? Math.max(18, x - gap) : Math.min(W - 18, right + gap), dy > 0 ? c.y - gap * 1.4 + 5 : c.bottom + gap * 1.4 - 5), opacity: seen,
        }));
        // the rows are read from the bottom up, as they are knitted
        const k = inOut(part(t, 1.45, 3.45)), at = c.bottom - tall * k, reading = Math.min(part(t, 1.35, 1.5), 1 - part(t, 3.4, 3.65));
        line({ y: at - 1.5, opacity: reading }); trail({ y: at, opacity: reading });
        const known = Math.min(38, Math.floor(38 * k + 0.001));
        labels.forEach((set, r) => {
          const since = k * 38 - r;
          const lit = since < 0 || k >= 1 ? 0 : clamp(1 - since / 5);
          set({ fill: tint(MUTED, INK, lit), 'font-weight': lit > 0.3 ? 700 : 400, opacity: mix(since >= 0 || gone > 0 ? 1 : 0.35, 1, gone) });
        });
        // what it says: this row while reading, then all of them
        const sum = part(t, 3.45, 3.5), label = sum ? say('38단 · 1,216코', '38 rows · 1,216 sts') : say(`${Math.max(1, known)}단 · 32코`, `Row ${Math.max(1, known)} · 32 sts`);
        if (label !== said) { said = label; words({ text: label }); wide = words.node.getComputedTextLength() || wide || 130; }
        const show = Math.min(part(t, 1.3, 1.55), 1 - part(t, 6.9, 7.3)), lands = settle(part(t, 3.45, 4.3));
        plate({ x: -wide / 2 - 26, width: wide + 52 });
        pill({ transform: move(320, mix(clamp(at, c.y + 30, c.bottom - 30), c.y + tall * 0.42, lands), mix(0.9, 1, out(part(t, 1.3, 1.6))) * mix(1, 1.28, lands)), opacity: show });
        // and the first row waits
        const awake = part(t, 4.3, 4.8) * (1 - gone);
        box({ y: c.top(1), opacity: awake });
        head(0, Math.round(known * (1 - (gone >= 1 ? 1 : 0))), awake);
      },
    };
  };

  // ---------------------------------------------------------------- stitches and rows counted with a fingertip
  demos.count = (phone) => {
    const s = layer(phone), cell = 44, view = clip(s, 0, 233, W, 916);
    make('rect', { x: 0, y: 233, width: W, height: 916, fill: '#FFFFFF' }, view);
    const c = chart(view, { x: 34, y: 600 - 10 * cell, w: cell, h: cell, cols: 32, rows: 38, purl: cloud });
    make('rect', { x: c.x, y: c.top(27), width: c.cols * cell, height: 27 * cell, fill: DONE, opacity: 0.6 }, view);
    nextBox(view, c)({ y: c.top(28) });
    make('rect', { x: 26, y: 1174, width: 330, height: 48, fill: '#F7F7F7' }, s);
    const panel = text(s, 39, 1197, 23, 700, INK);

    // one pass of the finger: where it starts, where it goes, and when it enters each square
    function pass(from, to, n, a, b, clear, rows) {
      const where = (t) => { const k = hand(part(t, a, b)); return [mix(from[0], to[0], k), mix(from[1], to[1], k)]; };
      const enter = [a - 0.25];
      for (let i = 1; i < n; i++) { // the finger is half a square before the middle of the next one
        let lo = a, hi = b;
        for (let j = 0; j < 24; j++) { const m = (lo + hi) / 2; if (hand(part(m, a, b)) * (n - 1) < i - 0.5) lo = m; else hi = m; }
        enter.push(hi);
      }
      const squares = enter.map((_, i) => {
        const g = make('g', { opacity: 0 }, view), px = from[0] + (rows ? 0 : i * cell), py = from[1] - (rows ? i * cell : 0);
        const face = make('g', { transform: move(px, py) }, g);
        make('rect', { x: -cell / 2, y: -cell / 2, width: cell, height: cell, fill: COUNT, 'fill-opacity': 0.24, stroke: COUNT, 'stroke-width': 2 }, face);
        const label = make('g', {}, face);
        text(label, 0, 0, i > 8 ? 24 : 26, 700, DEEP, 'middle')({ text: i + 1 });
        return { g, label };
      });
      const bubble = make('g', { opacity: 0 }, view), plate = make('rect', { fill: DEEP, height: 50, y: -25, rx: 25 }, bubble), words = text(bubble, 0, 0, 28, 700, '#FFFFFF', 'middle');
      let said = '', wide = 60;
      return (t) => {
        const off = 1 - part(t, clear, clear + 0.28);
        let count = 0, last = a;
        enter.forEach((at, i) => {
          const k = part(t, at, at + 0.17);
          if (t >= at) { count = i + 1; last = at; }
          squares[i].g({ opacity: k * off });
          squares[i].label({ transform: `scale(${mix(0.6, 1, out(k)).toFixed(3)})` });
        });
        const n = Math.max(1, count), label = rows ? say(`${n}단`, `${n} row${n > 1 ? 's' : ''}`) : say(`${n}코`, `${n} st${n > 1 ? 's' : ''}`);
        if (label !== said) { said = label; words({ text: label }); wide = words.node.getComputedTextLength() || wide; }
        const [fx, fy] = where(t - 0.03), pop = 1 + 0.07 * (1 - part(t, last, last + 0.2)) * (count > 1 ? 1 : 0);
        plate({ x: -wide / 2 - 20, width: wide + 40 });
        const w = wide / 2 + 20, bx = rows ? fx + cell / 2 + 14 + w : clamp(fx, w + 10, W - w - 10), by = rows ? fy : from[1] - cell / 2 - 38;
        bubble({ opacity: part(t, enter[0], enter[0] + 0.15) * off, transform: move(bx, by, mix(0.7, 1, settle(part(t, enter[0], enter[0] + 0.5))) * pop) });
        return { count: off > 0.5 ? count : 0, at: where(t), down: Math.min(part(t, a - 0.42, a - 0.27), 1 - part(t, b + 0.25, b + 0.42)), seen: Math.min(out(part(t, a - 0.85, a - 0.4)), 1 - part(t, b + 0.3, b + 0.6)), come: 1 - out(part(t, a - 0.85, a - 0.35)), go: part(t, b + 0.3, b + 0.6) };
      };
    }
    const mid = (col, r) => [c.x + (col + 0.5) * cell, c.top(r) + cell / 2];
    const across = pass(mid(1, 28), mid(12, 28), 12, 1.2, 3.1, 4.5, false), up = pass(mid(4, 29), mid(4, 34), 6, 5.7, 6.9, 8.3, true);
    const tip = finger(s, 36);
    return {
      length: 9, rest: 4,
      render(t) {
        const one = across(t), two = up(t), now = two.seen > 0 ? two : one;
        tip(now.at[0] + now.come * 46, now.at[1] + 6 + now.come * 84 + now.go * 14, now.down, now.seen);
        panel({ text: two.count ? say(`29단 → ${28 + two.count}단 · ${two.count}단`, `Rows 29 → ${28 + two.count} · ${two.count} row${two.count > 1 ? 's' : ''}`) : one.count ? say(`28단 · ${one.count}코`, `Row 28 · ${one.count} stitch${one.count > 1 ? 'es' : ''}`) : say('28단', 'Row 28') });
      },
    };
  };

  // ---------------------------------------------------------------- a note, moved, coloured and written larger
  const PAPER = [['#FFD6DF', '#F2B4C2'], ['#FFF1A6', '#F0DA74'], ['#D2F0DB', '#ABD9B9'], ['#D3E6FB', '#ACCAEB'], ['#FFFFFF', '#DEDEDE']];
  demos.note = (phone) => {
    const s = layer(phone), cell = 36, view = clip(s, 0, 233, W, 1001);
    make('rect', { x: 0, y: 233, width: W, height: 1001, fill: '#FFFFFF' }, view);
    const c = chart(view, { x: 30, y: 560 - 10 * cell, w: cell, h: cell, cols: 32, rows: 38, purl: cloud });
    make('rect', { x: c.x, y: c.top(27), width: c.cols * cell, height: 27 * cell, fill: DONE, opacity: 0.6 }, view);
    nextBox(view, c)({ y: c.top(28) });

    // the paper, drawn for letters of 30 units and scaled with them
    const F = 30, fold = F * 0.8, r = fold * 0.28, blurId = 'demo-blur-' + ++ids;
    make('feGaussianBlur', { stdDeviation: 9 }, make('filter', { id: blurId, x: '-40%', y: '-40%', width: '180%', height: '200%' }, s));
    const note = make('g', {}, view);
    const shade = make('path', { filter: `url(#${blurId})` }, note), sheet = make('path', {}, note), corner = make('path', {}, note);
    const lines = [0, 1].map((i) => text(note, F * 0.75, F * (0.6 + 1.35 * (i + 0.5)), F, 500, INK));
    let w = 0, h = 0, of = '';
    function write() {
      const words = en() ? ['Sky-blue yarn', 'from row 28'] : ['28단부터', '하늘색 실'];
      if (of === words[0] && w > 60) return;
      of = words[0];
      lines.forEach((set, i) => set({ text: words[i] }));
      w = Math.max(...lines.map((set) => set.node.getComputedTextLength() || 120)) + F * 1.5;
      h = F * (2.7 + 1.35);
      const d = `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - fold}L${w - fold} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`;
      sheet({ d }); shade({ d });
      corner({ d: `M${w - fold} ${h}V${h - fold + r}Q${w - fold} ${h - fold} ${w - fold + r} ${h - fold}H${w}Z` });
    }

    // the controls of the app's note page, brought out of the phone to be read
    const card = make('svg', { class: 'note-card', viewBox: '0 0 560 226', 'aria-hidden': 'true' });
    phone.after(card.node);
    const on = make('g', {}, card);
    make('rect', { x: 0, y: 0, width: 560, height: 226, rx: 26, fill: '#FFFFFF' }, on);
    const swatch = (i) => 72 + i * 104;
    PAPER.forEach(([paper, edge], i) => make('circle', { cx: swatch(i), cy: 68, r: 33, fill: paper, stroke: edge, 'stroke-width': 2 }, on));
    const ring = make('circle', { cy: 68, r: 33, fill: 'none', stroke: INK, 'stroke-width': 4.5 }, on);
    const check = make('path', { d: 'M-12 1l8.5 9L13-9', fill: 'none', stroke: INK, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, on);
    const small = text(on, 52, 163, 25, 500, INK, 'middle'), large = text(on, 508, 163, 42, 500, INK, 'middle');
    make('rect', { x: 92, y: 160, width: 364, height: 6, rx: 3, fill: '#E5E5E5' }, on);
    const filled = make('rect', { x: 92, y: 160, height: 6, rx: 3, fill: INK }, on), knob = make('circle', { cy: 163, r: 17, fill: INK }, on);
    const tip = finger(view, 36), tap = finger(card, 33);
    const from = [64, 742], to = [306, 372];
    return {
      length: 10.5, rest: 7.6,
      render(t) {
        write();
        small({ text: say('가', 'A') }); large({ text: say('가', 'A') });
        // carried to its row: it lifts, leans into the movement, and is put down
        const held = Math.min(out(part(t, 0.85, 1.15)), 1 - inOut(part(t, 2.55, 2.85))), path = (u) => { const k = hand(part(u, 1.15, 2.5)); return [mix(from[0], to[0], k), mix(from[1], to[1], k) - Math.sin(k * Math.PI) * 34 + Math.sin(k * Math.PI) * k * 20]; };
        const [x, y] = path(t), speed = (path(t + 0.02)[0] - path(t - 0.02)[0]) / 0.04, gone = part(t, 9.6, 9.95), again = out(part(t, 10, 10.4));
        const pick = inOut(part(t, 4.35, 4.7)) * (1 - part(t, 9.95, 10)), bigger = hand(part(t, 5.6, 6.7)) * (1 - part(t, 9.95, 10));
        const size = mix(1, 1.42, bigger), lift = 1 + 0.07 * held + 0.035 * Math.sin(Math.PI * part(t, 4.35, 4.75));
        const home = t > 9.96, px = home ? from[0] : x, py = home ? from[1] : y;
        // held in the middle, so it turns and grows around the finger; letters grow from the upper left corner
        const mx = w * 0.5, my = h * 0.5, k = size * lift;
        note({ transform: `translate(${(px + mx * size).toFixed(2)} ${(py + my * size - held * 10).toFixed(2)}) rotate(${(held * clamp(speed / 60, -7, 7)).toFixed(2)}) scale(${k.toFixed(4)}) translate(${-mx} ${-my})`, opacity: home ? again : 1 - gone });
        shade({ transform: `translate(0 ${mix(4, 22, held).toFixed(2)})`, fill: `rgba(0,0,0,${mix(0.2, 0.3, held).toFixed(3)})` });
        sheet({ fill: tint(PAPER[0][0], PAPER[3][0], pick) }); corner({ fill: tint(PAPER[0][1], PAPER[3][1], pick) });
        const come = out(part(t, 0.35, 0.85)), leave = part(t, 2.75, 3.1);
        tip(x + mx + 20 + (1 - come) * 50, y + my + 12 + (1 - come) * 90 + leave * 20, held, come * (1 - leave));
        // the controls
        const open = out(part(t, 3, 3.6)), shut = inOut(part(t, 9.2, 9.6)), shown = open * (1 - shut);
        card({ style: `opacity:${shown.toFixed(3)};transform:translate3d(0,${((1 - open) * 26 + shut * 14).toFixed(1)}px,0) scale(${mix(0.97, 1, shown).toFixed(4)})` });
        const which = settle(part(t, 4.3, 4.85)) * (shut < 1 ? 1 : 0), at = mix(swatch(0), swatch(3), which);
        ring({ cx: at }); check({ transform: move(at, 68) });
        const level = mix(128, 330, bigger);
        knob({ cx: level, r: mix(17, 21, Math.min(part(t, 5.3, 5.5), 1 - part(t, 6.8, 7))) }); filled({ width: level - 92 });
        const down = Math.max(Math.min(part(t, 4.15, 4.3), 1 - part(t, 4.4, 4.6)), Math.min(part(t, 5.3, 5.5), 1 - part(t, 6.8, 7))), step = hand(part(t, 4.7, 5.3));
        const entry = out(part(t, 3.55, 4.1)), exit = part(t, 6.9, 7.25);
        tap(mix(swatch(3), level, step) + (1 - entry) * 60, mix(74, 168, step) + (1 - entry) * 110 + exit * 26, down, entry * (1 - exit));
      },
    };
  };

  // ---------------------------------------------------------------- drawn with the pen, and straightened by holding still
  demos.ink = (phone) => {
    const s = layer(phone), photo = clip(s, 88, 262, 493, 651);
    make('image', { href: 'assets/p/app-ink-clean.webp', x: 58, y: 260, width: 524, height: 655, preserveAspectRatio: 'none' }, photo);
    const lerp2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    const bezier = (p, k) => { let q = p; while (q.length > 1) q = q.slice(1).map((e, i) => lerp2(q[i], e, k)); return q[0]; };
    const sample = (f, n) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    const loop = sample((k) => { const a = -0.72 - k * Math.PI * 2.13, e = 1 - 0.1 * Math.sin(k * Math.PI) + 0.05 * k; return [330 + Math.cos(a) * 67 * e + k * 3, 613 + Math.sin(a) * 52 * e - k * 2]; }, 90);
    const shaft = sample((k) => bezier([[452, 474], [408, 480], [378, 512], [369, 556]], k), 40);
    const barb = sample((k) => (k < 0.5 ? lerp2([362, 522], [368, 557], k * 2) : lerp2([368, 557], [399, 539], k * 2 - 1)), 30);
    const A = [178, 776], B = [478, 762], LEVEL = [478, 776];
    const shaky = sample((k) => [mix(A[0], B[0], k), mix(A[1], B[1], k) + (Math.sin(k * 9.2 + 0.6) * 8 + Math.sin(k * 21) * 3.2) * Math.sin(Math.min(1, k * 4 + 0.1) * Math.PI / 2)], 90);
    const level = sample((k) => lerp2(A, LEVEL, k), 90);

    /** The outline of a stroke up to share k of it: thinner where the pen is quick, with round ends. */
    function outline(points, k, width) {
      const last = k * (points.length - 1), n = Math.floor(last);
      if (last < 0.05) return '';
      const p = points.slice(0, n + 1);
      if (n < points.length - 1) p.push(lerp2(points[n], points[n + 1], last - n));
      const l = [], r = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
        const body = i / (points.length - 1), half = (width / 2) * mix(0.72, 1.08, Math.sin(clamp(body * 1.1 + 0.05) * Math.PI) ** 0.5);
        l.push([p[i][0] - (dy / d) * half, p[i][1] + (dx / d) * half]); r.push([p[i][0] + (dy / d) * half, p[i][1] - (dx / d) * half]);
      }
      const f = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1), e = (width / 2 * 0.9).toFixed(1);
      return `M${l.map(f).join('L')}A${e} ${e} 0 0 0 ${f(r[r.length - 1])}L${r.reverse().map(f).join('L')}A${e} ${e} 0 0 0 ${f(l[0])}Z`;
    }
    const drawn = [[loop, 1.1, 2.35], [shaft, 2.75, 3.2], [barb, 3.4, 3.75]].map(([p, a, b]) => ({ p, a, b, set: make('path', { fill: PEN }, photo) }));
    const rule = { a: 4.5, b: 5.75, set: make('path', { fill: PEN }, photo) }, HOLD = [5.85, 6.6];
    const wait = make('circle', { r: 30, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-linecap': 'round', pathLength: 100 }, s), wave = make('circle', { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4 }, s);

    // a pencil over the glass
    const over = make('svg', { class: 'demo over', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMin slice', 'aria-hidden': 'true' });
    phone.appendChild(over.node);
    const blurId = 'demo-blur-' + ++ids, bodyId = 'demo-body-' + ++ids, coneId = 'demo-cone-' + ++ids;
    make('feGaussianBlur', { stdDeviation: 9 }, make('filter', { id: blurId, x: '-200%', y: '-10%', width: '500%', height: '120%' }, over));
    const shades = (id, stops) => { const g = make('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, over); stops.forEach(([offset, color]) => make('stop', { offset, 'stop-color': color }, g)); return `url(#${id})`; };
    const white = shades(bodyId, [[0, '#CFCFD2'], [0.2, '#F7F7F8'], [0.48, '#FFFFFF'], [0.78, '#E6E6E9'], [1, '#B9B9BE']]), cone = shades(coneId, [[0, '#C4C4C8'], [0.35, '#FAFAFA'], [0.7, '#E2E2E5'], [1, '#AEAEB3']]);
    const shadow = make('g', { filter: `url(#${blurId})` }, over), pencil = make('g', {}, over), LONG = 640;
    make('path', { d: `M0 0L-13 66V${LONG}H13V66Z`, fill: '#000000' }, shadow);
    make('path', { d: `M-15.5 74V${LONG - 16}Q-15.5 ${LONG} 0 ${LONG}Q15.5 ${LONG} 15.5 ${LONG - 16}V74Z`, fill: white }, pencil);
    make('path', { d: 'M-15.5 75Q-12 44-3.4 5Q0-3 3.4 5Q12 44 15.5 75Q0 80-15.5 75Z', fill: cone }, pencil);
    make('path', { d: 'M-15.5 75Q0 80 15.5 75', fill: 'none', stroke: 'rgba(0,0,0,.16)', 'stroke-width': 1.3 }, pencil);

    // where the tip is: on the strokes, and through the air between them
    const ends = [...drawn.map(({ p, a, b }) => [a, b, p]), [rule.a, rule.b, shaky]];
    function tipAt(t) {
      let prev = [[560, 980], 0.2];
      for (const [a, b, p] of ends) {
        if (t < a) { const k = hand(part(t, prev[1], a)); return [...lerp2(prev[0], p[0], k), Math.sin(k * Math.PI) ** 0.7 || (k < 1 && prev[1] === 0.2 ? 1 - k : 0)]; }
        if (t <= b) { const i = inkShare(t, a, b) * (p.length - 1), n = Math.min(p.length - 2, Math.floor(i)); return [...lerp2(p[n], p[n + 1], i - n), 0]; }
        prev = [p[p.length - 1], b];
      }
      if (t < 7.35) return [...lerp2(B, LEVEL, straight(t)), 0];
      const k = inOut(part(t, 7.35, 8.1));
      return [...lerp2(LEVEL, [600, 1010], k), k];
    }
    const inkShare = (t, a, b) => inOut(part(t, a, b)) * 0.45 + hand(part(t, a, b)) * 0.55;
    const straight = (t) => settle(part(t, HOLD[1], HOLD[1] + 0.55));
    return {
      length: 10.4, rest: 9,
      render(t) {
        const off = 1 - part(t, 9.7, 10.2);
        drawn.forEach(({ p, a, b, set }) => set({ d: outline(p, inkShare(t, a, b), 7.6), opacity: off }));
        const k = t > HOLD[1] ? straight(t) : 0;
        rule.set({ d: outline(k ? shaky.map((q, i) => lerp2(q, level[i], k)) : shaky, inkShare(t, rule.a, rule.b), 7.6), opacity: off });
        // held still: a ring fills, then the line snaps straight
        const held = part(t, ...HOLD), [x, y, air] = tipAt(t);
        wait({ cx: x, cy: y, opacity: Math.min(part(t, HOLD[0], HOLD[0] + 0.12), 1 - part(t, HOLD[1], HOLD[1] + 0.15)) * 0.95, 'stroke-dasharray': `${(held * 100).toFixed(1)} 100`, transform: `rotate(-90 ${x.toFixed(1)} ${y.toFixed(1)})` });
        const ripple = part(t, HOLD[1], HOLD[1] + 0.7);
        wave({ cx: x, cy: y, r: mix(30, 74, out(ripple)), opacity: ripple ? (1 - ripple) * 0.85 : 0 });
        const seen = part(t, 0.25, 0.7) * (1 - part(t, 7.6, 8.1)), lean = -33 + Math.sin(t * 2.1) * 1.1 + (x - 330) * 0.016;
        pencil({ transform: move(x, y - air * 20, 1 + air * 0.03, lean), opacity: seen });
        shadow({ transform: move(x + 10 + air * 30, y + 8 + air * 34, 1, lean + 5), opacity: seen * mix(0.3, 0.17, air) });
      },
    };
  };

  // ---------------------------------------------------------------- the week, as it is knitted
  demos.stats = (phone) => {
    const s = layer(phone);
    make('rect', { x: 20, y: 236, width: 600, height: 446, fill: '#FFFFFF' }, s);
    make('rect', { x: 104, y: 764, width: 516, height: 262, fill: '#FFFFFF' }, s);
    const MINUTES = [105, 63, 67, 36, 91, 62, 3], ROWS = [10, 6, 7, 3, 9, 5, 0], X = [70.5, 153.5, 236.5, 320, 403, 486, 569.5], BASE = 551.5;
    const DAYS = [['일', '월', '화', '수', '목', '금', '토'], ['S', 'M', 'T', 'W', 'T', 'F', 'S']], LONG = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DATES = [[12, 27], [12, 28], [12, 29], [12, 30], [12, 31], [1, 1], [1, 2]];
    const WORK = [['케이블 스웨터', 'Cable Knit', 297, 26, 260], ['모헤어 가디건', 'Soft Mohair', 112, 11, 99], ['마르쉐 네트백', 'Market Bag', 17, 3, 18]];
    const time = (m) => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? say(`${h}시간 ${r}분`, `${h} h ${r} min`) : say(`${r}분`, `${r} min`); };
    const total = text(s, 29, 268, 42, 800, INK)({ 'letter-spacing': '-.6' }), more = text(s, 29, 317, 19.5, 400, MUTED);
    make('rect', { x: 29, y: 551, width: 582, height: 1.6, fill: '#E5E5E5' }, s);
    const bars = X.map(() => make('path', {}, s)), names = X.map((x) => text(s, x, 576, 18.5, 500, MUTED, 'middle'));
    make('rect', { x: 29, y: 611.5, width: 582, height: 64.5, rx: 11, fill: '#F7F7F7' }, s);
    const day = text(s, 50, 643, 20, 400, MUTED), made = text(s, 590, 643, 20, 700, INK, 'end');
    const works = WORK.map((_, i) => {
      const y = 789 + i * 93;
      return { name: text(s, 113, y, 20.5, 500, INK), track: make('rect', { x: 113, y: y + 27.5, height: 6, rx: 3, fill: '#F2F2F2' }, s), bar: make('rect', { x: 113, y: y + 27.5, height: 6, rx: 3, fill: INK }, s), time: text(s, 610, y - 4, 20.5, 700, INK, 'end'), rows: text(s, 610, y + 25, 18, 400, MUTED, 'end') };
    });
    const tip = finger(s, 36), TAPS = [[4.9, 4], [6.4, 0]];
    return {
      length: 9.2, rest: 4.2,
      render(t) {
        const down = inOut(part(t, 8.3, 8.9)), grow = X.map((_, i) => out(part(t, 0.35 + i * 0.36, 1.2 + i * 0.36)) * (1 - down));
        // the day being knitted is the black one; then the finger chooses
        let chosen = Math.min(5, Math.max(0, Math.floor((t - 0.35) / 0.36)));
        const shade = X.map((_, i) => (i === chosen ? 1 : 0));
        TAPS.forEach(([a, i]) => { if (t >= a) { const k = part(t, a, a + 0.24); shade.fill(0); shade[chosen] = 1 - k; shade[i] = k; chosen = i; } });
        let sum = 0;
        bars.forEach((set, i) => {
          const h = Math.max(0.01, MINUTES[i] * 1.78 * grow[i]), r = Math.min(7, h), x = X[i] - 16;
          sum += MINUTES[i] * grow[i];
          set({ d: `M${x} ${BASE}V${(BASE - h + r).toFixed(2)}q0 ${-r} ${r} ${-r}H${x + 32 - r}q${r} 0 ${r} ${r}V${BASE}Z`, fill: tint('#CFCFCF', INK, shade[i]) });
          names[i]({ text: DAYS[en() ? 1 : 0][i], fill: tint(MUTED, INK, shade[i]), 'font-weight': shade[i] > 0.5 ? 700 : 500 });
        });
        total({ text: time(sum) });
        more({ text: say('지난주 이맘때보다 28분 더 떴어요', '28 min more than by this day last week'), opacity: part(t, 3, 3.5) * (1 - down) });
        const [m, d] = DATES[chosen], part1 = grow[chosen];
        day({ text: say(`${m}월 ${d}일 (${DAYS[0][chosen]})`, `${LONG[chosen]}, ${m === 1 ? 'Jan' : 'Dec'} ${d}`) });
        made({ text: `${time(MINUTES[chosen] * part1)} · ${say(`${Math.round(ROWS[chosen] * part1)}단`, `${Math.round(ROWS[chosen] * part1)} rows`)}` });
        const all = sum / 427;
        works.forEach((o, i) => {
          const [ko, english, minutes, rows, width] = WORK[i], k = clamp(all * 1.18 - i * 0.09), end = (en() ? [477, 479, 519] : [487, 489, 547])[i];
          o.name({ text: say(ko, english) }); o.time({ text: time(minutes * k) }); o.rows({ text: say(`${Math.round(rows * k)}단`, `${Math.round(rows * k)} rows`) });
          o.track({ width: end - 113 }); o.bar({ width: Math.max(0.01, width * k) });
        });
        const go = hand(part(t, 5.35, 6.2)), come = out(part(t, 4.2, 4.75)), leave = part(t, 6.9, 7.25);
        const press = TAPS.reduce((v, [a]) => Math.max(v, Math.min(part(t, a - 0.12, a), 1 - part(t, a + 0.1, a + 0.3))), 0);
        tip(mix(X[4], X[0], go) + (1 - come) * 40, 482 + (1 - come) * 110 - Math.sin(go * Math.PI) * 18 + leave * 20, press, come * (1 - leave));
      },
    };
  };

  // ---------------------------------------------------------------- when they run
  const TIMES = 3;
  document.querySelectorAll('[data-demo]').forEach((phone) => {
    const demo = demos[phone.dataset.demo](phone);
    let t = 0, round = 0, last = 0, frame = 0, shown = false;
    const paint = () => demo.render(t);
    phone.demo = { render: demo.render, length: demo.length, rest: demo.rest };
    // other words, and letters that are wider once the font is there
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (document.fonts) document.fonts.ready.then(paint);
    if (reduce) { t = demo.rest; paint(); return; }
    paint();
    const step = (now) => {
      frame = 0;
      if (!shown) return;
      t += Math.min(0.05, (now - last) / 1000); last = now;
      const end = round === TIMES - 1 && demo.rest ? demo.rest : demo.length;
      if (t >= end) { round++; if (round >= TIMES) { t = demo.rest; paint(); return; } t = 0; }
      paint();
      frame = requestAnimationFrame(step);
    };
    new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      if (!shown) { if (round >= TIMES) { round = 0; t = 0; } return; } // out of view: it may start over when it comes back
      if (!frame && round < TIMES) { last = performance.now(); frame = requestAnimationFrame(step); }
    }, { threshold: 0.35 }).observe(phone);
  });
})();
