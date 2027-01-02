// coordi.dev/about — language, store buttons, folders and the chart to try. The pictures of things were made for this page,
// those of the app are its own demo patterns.
(function () {
  'use strict';
  const oldLanding = location.hostname === 'landing.coordi.dev' || (location.hostname === 'coordi.dev' && /^\/about\/?$/.test(location.pathname));
  if (oldLanding) {
    const next = new URL('https://about.coordi.dev/');
    next.search = location.search;
    next.hash = location.hash;
    location.replace(next.href);
    return;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const fmt = (n) => n.toLocaleString('en-US');

  // ---------------------------------------------------------------- language
  const T = {
    ko: {},
    en: {
      pageTitle: 'Coordi · A calmer workspace for every knitting project', heroEyebrow: 'A thoughtful workspace for your knitting', brand: 'Coordi', navWeb: 'Web app',
      navProgress: 'Rows', navLibrary: 'Library', navTools: 'Patterns', navStats: 'Stats', navAnywhere: 'Web',
      heroTitle: 'Pick up where<br>you left off',
      heroLead: 'Open a PDF pattern and Coordi finds the charts and counts the stitches in every row. Tap the row you’ve finished to see the next one.',
      altViewer: 'Coordi with the pattern Cable Knit open. Rows up to 17 are yellow and row 18 is next.',
      proTitle: 'Knit a row, tap once',
      proBody: 'Every tap updates your progress and the stitch count of the next row. Go on, knit a few rows here.',
      proNote: 'In the app, finished rows turn yellow and the next row gets an orange outline.',
      yarnLabel: 'Yarn', red: 'Red', blue: 'Blue', green: 'Green', pink: 'Pink', black: 'Black', undo: 'Undo',
      shelfTitle: 'Find it by photo. File it by folder.',
      shelfLead: 'A photo of the finished knit becomes the cover. If no photo is found, you’ll see the title page or chart.',
      all: 'All', garment: 'Clothing', accessory: 'Accessories', finished: 'Done',
      p_red: 'Cable Turtleneck', p_mittens: 'Snowflake Mittens', p_ivory: 'Aran Sweater', p_beanie: 'Beanie & Scarf',
      p_sky: 'Mohair Cardigan', p_socks: 'Striped Socks', p_blue: 'Moss Stitch Cardigan', p_bag: 'Market Bag',
      toolsTitle: 'Easier than paper', isNew: 'New',
      recTitle: 'It finds the charts', recBody: 'Coordi reads the grid on every page and lists row numbers and stitch counts, even when the width changes as you shape a sleeve.',
      cntTitle: 'Count with a fingertip', cntBody: 'Hold a square and slide across to count stitches, or up and down to count rows.', altCount: 'Twelve stitches counted by sliding a finger',
      noteTitle: 'Stick a note on it', noteBody: 'Drag it anywhere and pick its colour and text size.', altNotes: 'A yellow and a blue sticky note on a chart',
      inkTitle: 'Draw on the pattern', inkBody: 'Write with a finger or Apple Pencil. Hold at the end of a stroke to straighten it.', altInk: 'A circle and an arrow drawn in red on a photo of a bag',
      statTitle: 'See it add up', statBody: 'Just check your rows. The Stats tab does the rest.', altStats: 'The Stats tab with this week’s knitting time as bars',
      stat1: 'Knitting time', stat1s: 'by week and by pattern', stat2: 'Knitting calendar', stat2s: 'every day you knitted',
      stat3: 'Pace', stat3s: 'time per row', stat4: 'Streak', stat4s: 'days in a row',
      webTitle: 'Start on your phone,<br>carry on at your desk',
      webBody: 'Sign in with the same account and your backed-up patterns, folders, rows and notes come along.', webCta: 'Open coordi.dev',
      altWeb: 'The Coordi library in a browser on a computer', altPad: 'A cable sweater pattern on a tablet', altHome: 'The Coordi library on a phone',
      faqTitle: 'Where are my patterns saved?',
      localQ: 'Can I knit without signing in?',
      localA: 'Yes. Without a subscription you can add up to 2 patterns. When signed out, your patterns and notes stay on this device. You can open files larger than 50 MB if you have enough space. Keep a separate copy before deleting the app or clearing browser data.',
      syncQ: 'How do I switch between devices?',
      syncA: 'Sign in with the same account on iPhone, iPad, Android and the web. Your backed-up PDFs, folders, progress and annotations sync across devices. Check backup status in the library on your profile.',
      spaceQ: 'How much storage is free?',
      spaceA: 'Without a subscription you can add up to 2 patterns, and 50 MB in total is backed up when you sign in. A subscription has no pattern limit and 5 GB of space. When your storage is full, new files stay on your device. You can still open and download earlier backups. With a subscription, each PDF you back up can be up to 60 MB.',
      paidQ: 'How do I back up more patterns?',
      paidA: 'The monthly and annual app subscriptions include 5 GB of storage and ZIP exports by folder. You must sign in to subscribe or restore a purchase. Subscriptions renew until cancelled. The annual price is charged in full.',
      dlTitle: 'Ready for the next row?', dlBody: 'Start with a PDF of a pattern you love.',
      terms: 'Terms', privacy: 'Privacy', support: 'Support', storeWebSmall: 'No install', storeWeb: 'Open on web',
      storeAppleSmall: 'iPhone · iPad', storeGoogleSmall: 'Android',
    },
  };
  // Korean texts are the ones in the HTML
  $$('[data-i18n]').forEach((e) => { T.ko[e.dataset.i18n] = e.textContent; });
  $$('[data-i18n-html]').forEach((e) => { T.ko[e.dataset.i18nHtml] = e.innerHTML; });
  $$('[data-i18n-alt]').forEach((e) => { T.ko[e.dataset.i18nAlt] = e.alt; });
  $$('[data-i18n-label]').forEach((e) => { T.ko[e.dataset.i18nLabel] = e.getAttribute('aria-label'); });
  Object.assign(T.ko, {
    nextRow: (n) => `${n}단 완료`, again: '처음부터 다시',
    nums: (dr, r, ds, s) => `${dr} / ${r}단 · ${fmt(ds)} / ${fmt(s)}코`,
    storeAppleSmall: 'iPhone · iPad', storeGoogleSmall: 'Android', storeWebSmall: '설치 없이 바로', storeWeb: '웹에서 열기',
    patternCount: (n) => n + '개 도안',
  });
  Object.assign(T.en, {
    nextRow: (n) => `Row ${n} done`, again: 'Start again',
    nums: (dr, r, ds, s) => `${dr} / ${r} rows · ${fmt(ds)} / ${fmt(s)} sts`,
    patternCount: (n) => n === 1 ? '1 pattern' : n + ' patterns',
  });
  // The address says the language (?lang=en), then what was chosen here before. A browser in another language gets a
  // link to the English page and not another text at the same address: a search engine reads the page in English, and
  // would never see the Korean one.
  let lang = new URLSearchParams(location.search).get('lang') || '';
  try { lang = lang || localStorage.getItem('lang') || ''; } catch (e) { /* storage blocked */ }
  if (lang !== 'ko' && lang !== 'en') {
    lang = 'ko';
    $('#in-english').hidden = (navigator.language || 'ko').toLowerCase().startsWith('ko');
  }
  const t = (k, ...a) => { const v = T[lang][k] ?? T.ko[k]; return typeof v === 'function' ? v(...a) : v; };
  const listeners = [];
  function applyLang() {
    document.documentElement.lang = lang;
    $('link[rel=canonical]').href = 'https://about.coordi.dev/' + (lang === 'en' ? '?lang=en' : '');
    $$('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
    $$('[data-i18n-html]').forEach((e) => { e.innerHTML = t(e.dataset.i18nHtml); });
    $$('[data-i18n-alt]').forEach((e) => { e.alt = t(e.dataset.i18nAlt); });
    $$('[data-i18n-label]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.i18nLabel)); });
    // the screens of the app speak the language of the page
    $$('[data-shot]').forEach((e) => { const src = e.getAttribute('src').replace(/-(ko|en)\.webp/, `-${lang}.webp`); if (src !== e.getAttribute('src')) e.src = src; });
    $('#lang').textContent = lang === 'ko' ? 'EN' : '한국어';
    $('#lang').setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 보기');
    listeners.forEach((f) => f());
  }
  $('#lang').addEventListener('click', () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    try { localStorage.setItem('lang', lang); } catch (e) { /* storage blocked */ }
    history.replaceState(null, '', location.pathname + (lang === 'en' ? '?lang=en' : '') + location.hash);
    $('#in-english').hidden = true;
    applyLang();
  });

  // store buttons in both places
  $$('[data-stores]').forEach((el) => el.appendChild($('#storesTpl').content.cloneNode(true)));

  // The figures are sample projects. A folder filters this preview only.
  const folders = $$('[data-folder]'), projects = $$('#shelf figure');
  const updateCount = () => { $('#folder-count').textContent = t('patternCount', projects.filter((x) => !x.hidden).length); };
  listeners.push(updateCount);
  folders.forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.folder;
    folders.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    projects.forEach((item) => {
      item.hidden = key !== 'all' && item.dataset.kind !== key;
      if (!item.hidden && !reduce) item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    });
    updateCount();
  }));

  const nav = $('.nav');
  const meter = $('.scroll-progress span');
  let scrollPending = false;
  const paintScroll = () => {
    scrollPending = false;
    nav.classList.toggle('scrolled', scrollY > 8);
    const range = document.documentElement.scrollHeight - innerHeight;
    if (meter) meter.style.transform = `scaleX(${range > 0 ? Math.min(1, scrollY / range) : 0})`;
  };
  addEventListener('scroll', () => {
    if (!scrollPending) { scrollPending = true; requestAnimationFrame(paintScroll); }
  }, { passive: true });
  paintScroll();

  // Editorial reveals arrive once, in small staggered groups, when they enter view.
  if (!reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('come');
      e.target.classList.remove('wait');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    const staggered = new Map();
    $$('.shelf, .tiles, .answers').forEach((group) => [...group.children].forEach((el, i) => staggered.set(el, `${Math.min(i, 4) * 85}ms`)));
    const targets = [
      ...$$('.head'), ...$$('.shelf figure'), ...$$('.tiles .tile'), ...$$('.stats-photo, .stats-text'), ...$$('.table'),
      ...$$('.faq > h2, .answers details'), ...$$('.download-text'),
      ...$$('.tile .phone, .stats-photo .phone, .laptop, .pad, .table .phone'),
    ];
    [...new Set(targets)].forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('wait');
      el.style.setProperty('--reveal-delay', staggered.get(el) || '0ms');
      io.observe(el);
    });
  }

  // ---------------------------------------------------------------- to try: a chart whose finished rows are knitted fabric
  (function knit() {
    const canvas = $('#knit'), g = canvas.getContext('2d'), next = $('#knitNext'), undo = $('#knitUndo');
    const ROWS = 31, FLAT = 0.86; // a stitch is wider than it is high
    const YARN = { red: '#D0141B', blue: '#143FC4', green: '#2C8A37', pink: '#EC6B9C', black: '#232325' }, WHITE = '#F4F1EA';
    let yarn = 'red', cols = 0, cell = 0, high = 0, left = 0, top = 0, dpr = 1, done = 0, goal = 0, cursor = 0, frame = 0, touched = false, sprites = {};

    // White stitches of row r (0 is the lowest) in column c: a band of eight-pointed stars, 24 stitches apart.
    function white(c, r) {
      if (r === 1 || r === 29) return true;
      if (r === 3 || r === 27) return c % 2 === 0;
      if (r === 5 || r === 25) return c % 4 === (r === 5 ? 0 : 2);
      const x = Math.abs((c % 24) - 12), y = Math.abs(r - 15), a = Math.max(x, y), b = Math.min(x, y);
      if (b >= 1 && a - b >= 1 && a - b <= 4 && b <= 4) return true;
      const d = 12 - x, k = d + y; // between two stars
      return (k <= 3 && k >= 2) || k === 0 || d + Math.abs(y - 7) === 1;
    }

    const mix = (hex, to, k) => {
      const v = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
      return `rgb(${[0, 1, 2].map((i) => Math.round(v(hex, i) + (v(to, i) - v(hex, i)) * k))})`;
    };
    /** One knitted stitch: two strands that meet at the bottom, with the fibres of the wool. */
    function stitch(color, seed) {
      const w = cell * dpr, h = high * dpr, s = document.createElement('canvas'), x = s.getContext('2d');
      s.width = Math.ceil(w * 1.2); s.height = Math.ceil(h * 2);
      let n = seed * 7919 + 13;
      const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
      for (const side of [-1, 1]) {
        x.save();
        x.translate(s.width / 2 + side * w * 0.245, s.height / 2);
        x.rotate(side * 0.44);
        const rx = w * 0.262, ry = h * 0.82, across = x.createLinearGradient(-rx, 0, rx, 0);
        across.addColorStop(0, mix(color, '#000000', side < 0 ? 0.16 : 0.34));
        across.addColorStop(0.42, mix(color, '#FFFFFF', 0.15));
        across.addColorStop(1, mix(color, '#000000', side < 0 ? 0.34 : 0.18));
        x.beginPath();
        x.ellipse(0, 0, rx, ry, 0, 0, 7);
        x.fillStyle = across;
        x.fill();
        x.clip();
        x.lineWidth = Math.max(0.6, w * 0.035);
        for (let i = 0; i < 9; i++) { // the twist of the yarn
          const y = -ry + (i + rnd() * 0.5) * ry * 0.25;
          x.strokeStyle = i % 2 ? mix(color, '#FFFFFF', 0.34) : mix(color, '#000000', 0.36);
          x.globalAlpha = 0.3 + rnd() * 0.25;
          x.beginPath();
          x.moveTo(-rx * 1.1, y + rx * 0.9);
          x.quadraticCurveTo(0, y + rx * 0.5, rx * 1.1, y - rx * 0.7);
          x.stroke();
        }
        x.restore();
      }
      return s;
    }

    function size() {
      const W = canvas.clientWidth;
      if (!W) return;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cols = W > 900 ? 72 : W > 560 ? 48 : 24;
      left = W > 560 ? 30 : 16;
      cell = (W - left - 34) / cols;
      high = cell * FLAT;
      top = high * 1.4;
      const H = top + ROWS * high + 6;
      canvas.style.height = H + 'px';
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      sprites = {};
      draw();
    }
    const wool = (color) => sprites[color] ||= [1, 2, 3, 4].map((i) => stitch(color, i));
    /** A loop as it lies over the needle. */
    function loop(color) {
      if (sprites['loop' + color]) return sprites['loop' + color];
      const thick = Math.max(5, high * 0.56), s = document.createElement('canvas'), x = s.getContext('2d');
      s.width = Math.ceil(cell * 0.64 * dpr); s.height = Math.ceil(thick * 1.7 * dpr);
      x.scale(dpr, dpr);
      x.translate(s.width / dpr / 2, s.height / dpr / 2);
      const round = x.createLinearGradient(-cell * 0.24, 0, cell * 0.24, 0);
      round.addColorStop(0, mix(color, '#000000', 0.28)); round.addColorStop(0.45, mix(color, '#FFFFFF', 0.14)); round.addColorStop(1, mix(color, '#000000', 0.34));
      x.fillStyle = round;
      x.beginPath(); x.ellipse(0, 0, cell * 0.25, thick * 0.74, 0.16, 0, 7); x.fill();
      return (sprites['loop' + color] = s);
    }
    /** A needle from its point at (x, y) towards way (1 right, -1 left). Near the work it leans by [lean]; then it runs level at [base]. */
    function needle(x, y, way, long, lean, thick, base = y) {
      const tip = Math.max(22, cell * 1.6), bend = cell * 9, end = x + way * long, half = thick / 2, W = canvas.clientWidth;
      const mid = lean ? (q) => base + (y - base) * Math.exp(-q / (bend * 0.5)) : () => base;
      g.save();
      g.shadowColor = 'rgba(0,0,0,.32)'; g.shadowBlur = 5; g.shadowOffsetY = 3 * dpr;
      const metal = g.createLinearGradient(0, base - half, 0, base + half);
      metal.addColorStop(0, '#5A5A5E'); metal.addColorStop(0.32, '#1D1D1F'); metal.addColorStop(1, '#050505');
      g.fillStyle = metal;
      const path = [];
      for (let i = 0; i <= 24; i++) { const q = (i / 24) ** 1.6 * Math.min(long, bend * 2.5); path.push([x + way * q, mid(q), half * Math.min(1, Math.sqrt(q / tip) * 0.96 + 0.04)]); }
      g.beginPath();
      path.forEach(([px, py, r], i) => (i ? g.lineTo(px, py - r) : g.moveTo(px, py)));
      g.lineTo(end, base - half); g.lineTo(end, base + half);
      path.reverse().forEach(([px, py, r]) => g.lineTo(px, py + r));
      g.fill();
      if (end > -thick && end < W + thick) { g.beginPath(); g.arc(end, base, thick * 0.95, 0, 7); g.fill(); }
      g.restore();
    }
    const yOf = (r) => top + (ROWS - 1 - r) * high; // the upper edge of row r

    function draw() {
      const color = YARN[yarn], W = canvas.clientWidth;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, canvas.height);
      // the paper, what is still to come
      const paper = mix(color, '#FFFFFF', 0.72);
      for (let r = done; r < ROWS; r++) for (let c = 0; c < cols; c++) {
        g.fillStyle = white(c, r) ? '#FFFFFF' : paper;
        g.fillRect(left + c * cell, yOf(r), cell + 0.3, high + 0.3);
      }
      g.beginPath();
      for (let r = done; r <= ROWS; r++) { const y = top + (ROWS - r) * high; g.moveTo(left, y); g.lineTo(left + cols * cell, y); }
      for (let c = 0; c <= cols; c++) { const x = left + c * cell; g.moveTo(x, top); g.lineTo(x, yOf(done) + high); }
      g.strokeStyle = 'rgba(17,17,17,.2)';
      g.lineWidth = 0.6;
      g.stroke();
      // the fabric; each row lies over the foot of the one above it
      if (done) {
        g.fillStyle = mix(color, '#000000', 0.55);
        g.fillRect(left + cell * 0.1, yOf(done - 1) + high * 0.2, (cols - 0.2) * cell, done * high - high * 0.25);
        const a = wool(color), b = wool(WHITE), w = a[0].width / dpr, h = a[0].height / dpr;
        for (let r = done - 1; r >= 0; r--) for (let c = 0; c < cols; c++) {
          g.drawImage((white(c, r) ? b : a)[(c * 7 + r * 13) % 4], left + (c + 0.5) * cell - w / 2, yOf(r) + high / 2 - h / 2, w, h);
        }
      }
      // The row being knitted. Two needles, as in the hand: one gives up its loops while the other, a row higher, takes the
      // new ones, and they cross where the work is. Every other row is worked from the other side.
      const across = cols * cell, right = left + across, thick = Math.max(5, high * 0.56), busy = cursor > 0 && done < ROWS;
      const fromLeft = done % 2 === 0, at = fromLeft ? left + cursor * cell : right - cursor * cell;
      const low = yOf(done) + high * (done ? 1.02 : 1), up = yOf(done) + high * 0.02;
      if (done < ROWS) { // the row to knit, as the app marks it; it steps back while the needles are there
        g.globalAlpha = Math.max(0, 1 - Math.min(cursor, cols - cursor) / (cols * 0.08));
        g.fillStyle = 'rgba(255,90,31,.12)';
        g.fillRect(left, yOf(done), across, high);
        g.strokeStyle = '#FF5A1F';
        g.lineWidth = 2;
        g.strokeRect(left - 1, yOf(done) - 1, across + 2, high + 1);
        g.globalAlpha = 1;
      }
      if (busy) {
        const a = wool(color), b = wool(WHITE), w = a[0].width / dpr, h = a[0].height / dpr, soft = Math.min(6, cols / 8);
        for (let i = 0; i < cursor; i++) {
          const c = fromLeft ? i : cols - 1 - i, k = Math.min(1, (cursor - i) / soft), ease = 1 - (1 - k) * (1 - k); // the newest are still loops
          g.globalAlpha = Math.min(1, k * 2.2);
          g.drawImage((white(c, done) ? b : a)[(c * 7 + done * 13) % 4], left + (c + 0.5) * cell - w / 2, yOf(done) + high / 2 - (h / 2) * ease + (1 - ease) * high * 0.4, w, h * ease);
        }
        g.globalAlpha = 1;
      }
      const loops = (row, y, has) => { for (let c = 0; c < cols; c++) if (row >= 0 && has(c)) { const k = loop(white(c, row) ? WHITE : color); g.drawImage(k, left + (c + 0.5) * cell - k.width / dpr / 2, y((c + 0.5) * cell + left) - k.height / dpr / 2, k.width / dpr, k.height / dpr); } };
      const knob = across + thick * 1.6; // from the point to the knob
      if (!busy) {
        const side = done % 2 ? -1 : 1; // the knob is where the last row began
        needle(side > 0 ? left - 24 : right + 24, low, side, knob + 24, 0, thick);
        loops(done - 1, () => low, () => true);
      } else {
        const way = fromLeft ? 1 : -1, tilt = high * 0.5, reach = cell * 1.5;
        const old = (x) => low - tilt * Math.exp(-Math.abs(x - at) / (cell * 5)), fresh = (x) => up + tilt * Math.exp(-Math.abs(x - at) / (cell * 5));
        needle(at - way * reach, old(at) - high * 0.16, way, knob, (old(at) - low - high * 0.16) / (cell * 9), thick, low);
        loops(done - 1, old, (c) => (fromLeft ? c + 0.5 > cursor : cols - c - 0.5 > cursor));
        needle(at + way * reach, fresh(at) + high * 0.16, -way, knob, (fresh(at) - up + high * 0.16) / (cell * 9), thick, up);
        loops(done, fresh, (c) => (fromLeft ? c + 0.5 < cursor - 0.6 : cols - c - 0.5 < cursor - 0.6));
        // the needles are longer than the picture: they fade where it ends
        g.save();
        g.globalCompositeOperation = 'destination-out';
        g.globalAlpha = Math.min(1, Math.min(cursor, cols - cursor) / (cols * 0.08));
        for (const [from, to] of [[0, left], [W, right]]) {
          const edge = g.createLinearGradient(from, 0, to, 0);
          edge.addColorStop(0, '#000'); edge.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = edge;
          g.fillRect(Math.min(from, to), up - thick * 2, Math.abs(to - from), high + thick * 4);
        }
        g.restore();
      }
      // the numbers of the rows
      g.fillStyle = '#6B6B6B';
      g.font = `${cell > 12 ? 11 : 10}px "Pretendard Variable", sans-serif`;
      g.textBaseline = 'middle';
      for (let r = 0; r < ROWS; r++) if ((r + 1) % 5 === 0 || r === 0) {
        const at = yOf(r) + high / 2;
        if (Math.abs(at - low) > high * 1.3 && (!busy || Math.abs(at - up) > high * 1.3)) g.fillText(r + 1, left + cols * cell + 9, at);
      }
    }

    function tell() {
      const p = Math.round(((done + cursor / cols) / ROWS) * 1000) / 10;
      $('#knitPct').textContent = (Number.isInteger(p) ? p : p.toFixed(1)) + '%';
      $('#knitNums').textContent = t('nums', Math.min(goal, done + Math.floor(cursor / cols)), ROWS, Math.min(goal, done + Math.floor(cursor / cols)) * cols, ROWS * cols);
      next.textContent = goal < ROWS ? t('nextRow', goal + 1) : t('again');
      undo.disabled = !goal;
    }
    /** Knits (or takes back) up to row [to] in [ms]: gently off, steady over the rows, gently to rest. */
    function go(to, ms) {
      goal = Math.max(0, Math.min(ROWS, to));
      cancelAnimationFrame(frame);
      const from = done + cursor / cols, way = goal - from;
      const place = (p) => { done = Math.min(ROWS, Math.floor(p + 1e-6)); cursor = Math.max(0, (p - done) * cols); if (cursor < 1e-3) cursor = 0; draw(); tell(); };
      if (reduce || !way) { place(goal); return; }
      const time = ms || (Math.abs(way) <= 1.01 ? 1050 : Math.min(2600, 480 * Math.abs(way)));
      let first = 0;
      const step = (now) => {
        first ||= now;
        const x = Math.min(1, (now - first) / time), e = 0.5 - Math.cos(Math.PI * x) / 2;
        place(x < 1 ? from + way * (0.35 * x + 0.65 * e) : goal);
        if (x < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    next.addEventListener('click', () => { touched = true; go(goal < ROWS ? goal + 1 : 0, goal < ROWS ? 0 : 1100); });
    undo.addEventListener('click', () => { touched = true; go(goal - 1); });
    const rowAt = (e) => Math.floor((canvas.getBoundingClientRect().top + top + ROWS * high - e.clientY) / high);
    canvas.addEventListener('click', (e) => { // a tap on the last row takes it back
      if (moved) { moved = false; return; }
      const r = rowAt(e);
      if (r < 0 || r >= ROWS) return;
      touched = true;
      go(r + 1 === goal ? r : r + 1);
    });
    // With a mouse the needle can be dragged; a finger that moves here scrolls the page.
    let held = false, moved = false;
    canvas.addEventListener('pointerdown', (e) => { moved = false; held = e.pointerType === 'mouse' && e.button === 0; if (held) canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!held) return;
      const to = Math.max(0, Math.min(ROWS, rowAt(e) + 1));
      if (!moved && Math.abs(to - goal) < 1) return;
      moved = touched = true;
      go(to, 130);
    });
    canvas.addEventListener('lostpointercapture', () => { held = false; });
    $$('[data-yarn]').forEach((b) => b.addEventListener('click', () => {
      yarn = b.dataset.yarn;
      $$('[data-yarn]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      draw();
    }));

    listeners.push(tell);
    size();
    new ResizeObserver(() => { if (canvas.width !== Math.round(canvas.clientWidth * dpr)) { size(); tell(); } }).observe(canvas);
    // the first rows knit themselves when it is reached
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!touched) go(7, 3600);
    }, { threshold: 0.45 });
    io.observe(canvas);
  })();

  applyLang();
})();
