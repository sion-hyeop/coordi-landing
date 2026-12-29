// coordi.dev — language, store buttons, and the little demos (all drawn in SVG; the charts are a
// generated motif, never a real pattern).
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => n.toLocaleString('en-US');

  // ---------------------------------------------------------------- language
  const T = {
    ko: {},
    en: {
      pageTitle: 'Coordi · Knitting chart reader & row tracker for PDF patterns', brand: 'Coordi', navWeb: 'Web app',
      navLibrary: 'Library', navRecognize: 'Charts', navProgress: 'Rows', navCount: 'Counting', navInk: 'Notes',
      eyebrow: 'Knitting PDF reader',
      heroTitle: 'Pick up where<br><em>you left off</em>',
      heroLead: 'Open a pattern to see stitch counts for each row. Tap the rows you’ve finished to track your progress and find the next one.',
      heroTry: 'Try the row tracker',
      demoTitle: 'Cable Sweater', demoPage: 'p. 3', demoNextIdle: 'Reading the chart…',
      shelfTitle: 'Find it by photo. File it by folder.',
      shelfLead: 'A photo of the finished knit becomes the cover. If no photo is found, you’ll see the title page or chart.',
      all: 'All', garment: 'Clothing', accessory: 'Accessories',
      ivory: 'Cable Sweater', sky: 'Mohair Cardigan', hobo: 'Market Bag', mocha: 'Zip Cardigan',
      shelfSync: 'Sign in with the same account to sync backed-up PDFs, folders and progress across the app and web.',
      recTitle: 'Find charts in your PDF',
      recBody: 'The reader looks for grids on each page and lists the stitches in every row, even when the width changes as you shape a sleeve.',
      recStep1: 'Open your PDF', recStep1s: 'Share it from Files or Mail, or add it to the library.',
      recStep2: 'Find the charts', recStep2s: 'The reader highlights the grids on each page.',
      recStep3: 'Check stitch counts', recStep3s: 'See the stitch count for each row, from first to last.',
      recNote: 'Charts are read on your device. When you sign in, original PDFs are backed up automatically within your storage allowance.',
      unitRows: 'rows', unitSts: 'sts wide', unitTotal: 'sts total',
      proTitle: 'One tap per row',
      proBody: 'Yellow marks the rows you’ve knitted. The orange outline shows where to start next. Drag it up to finish several rows at once.',
      proB1: 'See completed rows and stitches by page', proB2: 'Tap “Row done” to move on', proB3: 'Track progress by the stitches you’ve knitted',
      tryLabel: 'Try it', tryHint: 'Tap a row or drag the orange outline up.',
      cntTitle: 'How many stitches to go?',
      cntBody: 'Hold a square and slide across to count stitches or up and down to count rows. See how far you are from the next repeat.',
      inkTitle: 'Make the pattern yours',
      inkBody: 'Planning longer sleeves? Jot down the extra rows on the pattern with your finger or Apple Pencil.',
      inkB1: 'Write, highlight and erase', inkB2: 'Hold at the end of a stroke to straighten it', inkB3: 'Sync notes with the same account on another device',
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
  document.querySelectorAll('[data-i18n]').forEach((e) => { T.ko[e.dataset.i18n] = e.textContent; });
  document.querySelectorAll('[data-i18n-html]').forEach((e) => { T.ko[e.dataset.i18nHtml] = e.innerHTML; });
  Object.assign(T.ko, {
    chipFound: (r, c) => `차트 인식 · ${r}단 × ${c}코`,
    nextRow: (n, s) => `${n}단 완료 · ${s}코`,
    allDone: '모두 완료!',
    nums: (dr, r, ds, s) => `${dr} / ${r}단 · ${fmt(ds)} / ${fmt(s)}코`,
    countSts: (n) => `${n}코`, countRows: (n) => `${n}단`,
    storeAppleSmall: 'iPhone · iPad', storeGoogleSmall: 'Android', storeWebSmall: '설치 없이 바로', storeWeb: '웹에서 열기',
    patternCount: (n) => n + '개 도안',
    inkNote: '소매 늘림 6단마다', inkPrint: '12–18단: 양쪽 1코씩 줄이기',
  });
  Object.assign(T.en, {
    chipFound: (r, c) => `Chart found · ${r} rows × ${c} sts`,
    nextRow: (n, s) => `Row ${n} done · ${s} sts`,
    allDone: 'All done!',
    nums: (dr, r, ds, s) => `${dr} / ${r} rows · ${fmt(ds)} / ${fmt(s)} sts`,
    countSts: (n) => `${n} sts`, countRows: (n) => `${n} rows`,
    patternCount: (n) => n === 1 ? '1 pattern' : n + ' patterns',
    inkNote: 'inc every 6th row', inkPrint: 'Rows 12–18: dec 1 st each side',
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
    $('link[rel=canonical]').href = 'https://coordi.dev/about/' + (lang === 'en' ? '?lang=en' : '');
    document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((e) => { e.innerHTML = t(e.dataset.i18nHtml); });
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
  const tpl = $('#storesTpl');
  document.querySelectorAll('[data-stores]').forEach((el) => el.appendChild(tpl.content.cloneNode(true)));

  // The figures are sample projects. A folder filters this preview only.
  const folders = document.querySelectorAll('[data-folder]');
  const projects = document.querySelectorAll('#shelf figure');
  const updateCount = () => {
    $('#folder-count').textContent = t('patternCount', $('#shelf').querySelectorAll('figure:not([hidden])').length);
  };
  listeners.push(updateCount);
  folders.forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.folder;
    folders.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    projects.forEach((item) => { item.hidden = key !== 'all' && item.dataset.kind !== key; });
    updateCount();
  }));

  // nav border once scrolled
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });

  // reveal sections
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.feature, .download').forEach((el) => { el.classList.add('reveal'); io.observe(el); });

  // run a looping demo only while it is on screen
  function whileVisible(el, loop) {
    let visible = false, running = false;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !running) {
        running = true;
        (async () => { while (visible) await loop(() => visible); running = false; })();
      }
    }, { threshold: 0.25 }).observe(el);
  }

  // ---------------------------------------------------------------- chart drawing
  // A shaped chart (a sleeve: it widens every few rows), so rows have different stitch counts.
  function makeChart(svg, { cols = 21, rows = 24, cell = 12, labels = true, shape = true, motifOn = true } = {}) {
    const W = cols * cell, H = rows * cell, lab = labels ? 22 : 2;
    svg.setAttribute('viewBox', `-2 -2 ${W + lab + 2} ${H + 4}`);
    svg.innerHTML = '';
    const g = (cls) => { const e = document.createElementNS(NS, 'g'); if (cls) e.setAttribute('class', cls); svg.appendChild(e); return e; };
    const add = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    const width = (r) => (shape ? Math.min(cols, 11 + 2 * Math.floor(r / 3)) : cols); // r: 0 = row 1 (bottom)
    const span = (r) => { const w = width(r); const x0 = Math.floor((cols - w) / 2); return [x0, x0 + w]; };
    const motif = (c, r) => {
      if (!motifOn) return '';
      const cx = (cols - 1) / 2, cy = rows * 0.5, dx = Math.abs(c - cx), dy = Math.abs(r - cy);
      if (dx + dy * 0.9 < 4.2) return dx + dy < 1.6 ? 'b' : 'a';
      if (r % 6 === 2 && (c + r) % 4 === 0) return 'c';
      return '';
    };
    const cells = g(), fills = g('fills'), lines = g(), over = g('over'), text = g();
    for (let r = 0; r < rows; r++) {
      const [a, b] = span(r), y = H - (r + 1) * cell;
      for (let c = a; c < b; c++) {
        const m = motif(c, r);
        add(cells, 'rect', { x: c * cell, y, width: cell, height: cell, fill: m ? `var(--cell-${m})` : 'var(--cell-bg)', stroke: 'var(--grid)', 'stroke-width': 0.6 });
      }
      if (labels) { const tx = add(text, 'text', { x: W + 6, y: y + cell * 0.72, 'font-size': cell * 0.58, fill: 'var(--muted)', 'font-family': 'inherit' }); tx.textContent = r + 1; }
    }
    const sts = (r) => width(r);
    const rowBox = (r) => { const [a, b] = span(r); return { x: a * cell, y: H - (r + 1) * cell, w: (b - a) * cell, h: cell }; };
    return { svg, add, fills, over, lines, text, cell, rows, cols, W, H, span, sts, rowBox,
      total: Array.from({ length: rows }, (_, r) => sts(r)).reduce((x, y) => x + y, 0) };
  }

  // done rows in yellow + the orange next-row box
  function paintProgress(ch, doneSet, next) {
    ch.fills.innerHTML = '';
    ch.over.innerHTML = '';
    for (const r of doneSet) { const b = ch.rowBox(r); ch.add(ch.fills, 'rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: 'var(--hl)', opacity: 0.62 }); }
    if (next != null && next < ch.rows) {
      const b = ch.rowBox(next);
      ch.add(ch.over, 'rect', { x: b.x - 1, y: b.y - 1, width: b.w + 2, height: b.h + 2, rx: 2, fill: 'rgba(255,90,31,.1)', stroke: 'var(--accent)', 'stroke-width': 2 });
    }
  }
  const stsDone = (ch, set) => [...set].reduce((s, r) => s + ch.sts(r), 0);
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);

  // ---------------------------------------------------------------- hero phone
  (function hero() {
    const ch = makeChart($('#heroChart'), { cols: 21, rows: 24, cell: 12 });
    const bar = $('#heroBar'), pctEl = $('#heroPct'), nums = $('#heroNums'), chip = $('#heroChip'), next = $('#heroNext');
    let state = { found: false, done: new Set() };
    function render() {
      const ds = stsDone(ch, state.done);
      const p = state.found ? pct(ds, ch.total) : 0;
      bar.style.width = p + '%';
      pctEl.textContent = (Number.isInteger(p) ? p : p.toFixed(1)) + '%';
      nums.textContent = state.found ? t('nums', state.done.size, ch.rows, ds, ch.total) : ' ';
      chip.textContent = t('chipFound', ch.rows, ch.cols);
      const n = state.done.size;
      next.innerHTML = '✓ <b></b>';
      next.querySelector('b').textContent = !state.found ? t('demoNextIdle') : n >= ch.rows ? t('allDone') : t('nextRow', n + 1, ch.sts(n));
    }
    listeners.push(render);
    // the chart starts faint (a page of the PDF), lights up once "read"
    const setFound = (on) => { state.found = on; ch.svg.style.transition = 'opacity .5s'; ch.svg.style.opacity = on ? 1 : 0.45; };
    if (reduce) { setFound(true); for (let r = 0; r < 9; r++) state.done.add(r); paintProgress(ch, state.done, 9); chip.classList.add('on'); render(); return; }
    whileVisible($('.phone'), async (alive) => {
      state = { found: false, done: new Set() };
      setFound(false); paintProgress(ch, state.done, null); chip.classList.remove('on'); render();
      // scan
      const beam = ch.add(ch.over, 'rect', { x: -2, y: 0, width: ch.W + 4, height: 3, fill: 'var(--accent)', opacity: 0.9 });
      for (let y = 0; y <= ch.H && alive(); y += ch.H / 40) { beam.setAttribute('y', y); await sleep(28); }
      beam.remove();
      setFound(true); chip.classList.add('on'); render();
      await sleep(1100); chip.classList.remove('on'); paintProgress(ch, state.done, 0);
      // tap "row done" a few times
      for (let r = 0; r < 6 && alive(); r++) {
        await sleep(650);
        next.classList.add('press'); await sleep(120); next.classList.remove('press');
        state.done.add(r); paintProgress(ch, state.done, r + 1); render();
      }
      // then slide the orange box up: several rows at once
      await sleep(700);
      for (let r = 6; r < 15 && alive(); r++) { state.done.add(r); paintProgress(ch, state.done, r + 1); render(); await sleep(110); }
      await sleep(2600);
    });
    render();
  })();

  // ---------------------------------------------------------------- recognition
  (function recognize() {
    const ch = makeChart($('#recChart'), { cols: 21, rows: 18, cell: 12 });
    const beam = $('#recBeam'), page = $('.scan-page');
    const rowsEl = $('#recRows'), colsEl = $('#recCols'), stsEl = $('#recSts');
    const show = (k) => {
      rowsEl.textContent = Math.round(ch.rows * k);
      colsEl.textContent = Math.round(ch.cols * k);
      stsEl.textContent = fmt(Math.round(ch.total * k));
    };
    const outline = () => {
      ch.over.innerHTML = '';
      for (let r = 0; r < ch.rows; r++) { const b = ch.rowBox(r); ch.add(ch.over, 'rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 1.2, opacity: 0.85 }); }
    };
    if (reduce) { outline(); show(1); return; }
    whileVisible(page, async (alive) => {
      ch.over.innerHTML = ''; show(0); ch.svg.style.opacity = 0.5;
      beam.style.transition = 'none'; beam.style.top = '-60px'; beam.style.opacity = 1;
      await sleep(50);
      beam.style.transition = 'top 1.6s cubic-bezier(.4,0,.2,1)'; beam.style.top = (page.clientHeight) + 'px';
      await sleep(1600); beam.style.opacity = 0;
      ch.svg.style.transition = 'opacity .4s'; ch.svg.style.opacity = 1;
      // rows outlined one by one from the bottom, numbers counting up
      for (let r = 0; r < ch.rows && alive(); r++) {
        const b = ch.rowBox(r);
        ch.add(ch.over, 'rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: 'rgba(255,90,31,.06)', stroke: 'var(--accent)', 'stroke-width': 1.2 });
        rowsEl.textContent = r + 1;
        colsEl.textContent = Math.max(+colsEl.textContent || 0, ch.sts(r));
        stsEl.textContent = fmt(Array.from({ length: r + 1 }, (_, i) => ch.sts(i)).reduce((x, y) => x + y, 0));
        await sleep(70);
      }
      await sleep(3200);
    });
  })();

  // ---------------------------------------------------------------- try it (interactive)
  (function tryIt() {
    const svg = $('#tryChart');
    const ch = makeChart(svg, { cols: 19, rows: 16, cell: 14 });
    const done = new Set();
    const nextRow = () => { let last = -1; for (const r of done) last = Math.max(last, r); for (let r = last + 1; r < ch.rows; r++) if (!done.has(r)) return r; for (let r = 0; r < ch.rows; r++) if (!done.has(r)) return r; return null; };
    const btn = $('#tryNext');
    function render() {
      const n = nextRow();
      paintProgress(ch, done, n);
      const ds = stsDone(ch, done), p = pct(ds, ch.total);
      $('#tryBar').style.width = p + '%';
      $('#tryPct').textContent = (Number.isInteger(p) ? p : p.toFixed(1)) + '%';
      $('#tryNums').textContent = t('nums', done.size, ch.rows, ds, ch.total);
      btn.disabled = n == null;
      btn.textContent = n == null ? t('allDone') : t('nextRow', n + 1, ch.sts(n));
    }
    listeners.push(render);
    for (let r = 0; r < 3; r++) done.add(r);
    render();
    const rowAt = (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const r = Math.floor((ch.H - p.y) / ch.cell);
      return { r, x: p.x, y: p.y };
    };
    let drag = null;
    svg.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const { r } = rowAt(e);
      if (r < 0 || r >= ch.rows) return;
      if (r === nextRow()) {
        drag = { id: e.pointerId, start: r, moved: false };
        svg.setPointerCapture(e.pointerId);
        return;
      }
      if (done.has(r)) done.delete(r); else done.add(r);
      render();
    });
    svg.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const r = Math.max(0, Math.min(ch.rows, rowAt(e).r));
      if (!drag.moved && r === drag.start) return;
      drag.moved = true;
      done.clear();
      for (let i = 0; i < r; i++) done.add(i);
      render();
    });
    svg.addEventListener('pointerup', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved) { done.add(drag.start); render(); }
      drag = null;
    });
    svg.addEventListener('lostpointercapture', (e) => {
      if (drag && drag.id === e.pointerId) drag = null;
    });
    btn.addEventListener('click', () => { const n = nextRow(); if (n != null) { done.add(n); render(); } });
  })();

  // ---------------------------------------------------------------- counting
  (function counting() {
    const svg = $('#cntChart');
    const ch = makeChart(svg, { cols: 22, rows: 14, cell: 16, shape: false, labels: true });
    function bubble(x, y, text) {
      const g = document.createElementNS(NS, 'g');
      const w = 12 + text.length * 8.5;
      g.innerHTML = `<rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="22" rx="11" fill="var(--count-deep)"/><text x="${x}" y="${y - 10.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${text}</text>`;
      ch.over.appendChild(g);
    }
    function cellMark(c, r, n) {
      const x = c * ch.cell, y = ch.H - (r + 1) * ch.cell;
      ch.add(ch.fills, 'rect', { x, y, width: ch.cell, height: ch.cell, fill: 'rgba(59,130,196,.22)', stroke: 'var(--count)', 'stroke-width': 1 });
      const tx = ch.add(ch.fills, 'text', { x: x + ch.cell / 2, y: y + ch.cell * 0.72, 'text-anchor': 'middle', 'font-size': n > 9 ? 8.5 : 10, 'font-weight': 700, fill: 'var(--count-deep)' });
      tx.textContent = n;
    }
    const finger = () => ch.add(ch.over, 'circle', { r: 9, fill: 'rgba(17,17,17,.18)', stroke: 'rgba(17,17,17,.35)', 'stroke-width': 1.5 });
    if (reduce) {
      for (let i = 0; i < 12; i++) cellMark(4 + i, 5, i + 1);
      listeners.push(() => {
        ch.over.innerHTML = '';
        bubble(15.5 * ch.cell, ch.H - 6 * ch.cell, t('countSts', 12));
      });
      return;
    }
    whileVisible(svg, async (alive) => {
      // stitches: slide sideways along row 6
      ch.fills.innerHTML = ''; ch.over.innerHTML = '';
      let f = finger();
      const r = 5, c0 = 4, n = 12;
      for (let i = 0; i < n && alive(); i++) {
        const c = c0 + i;
        f.setAttribute('cx', (c + 0.5) * ch.cell); f.setAttribute('cy', ch.H - (r + 0.5) * ch.cell);
        cellMark(c, r, i + 1); await sleep(140);
      }
      bubble((c0 + n - 0.5) * ch.cell, ch.H - (r + 1) * ch.cell, t('countSts', n));
      await sleep(1800);
      // rows: slide up in one column
      ch.fills.innerHTML = ''; ch.over.innerHTML = ''; f = finger();
      const col = 15, r0 = 2, m = 9;
      for (let i = 0; i < m && alive(); i++) {
        const rr = r0 + i;
        f.setAttribute('cx', (col + 0.5) * ch.cell); f.setAttribute('cy', ch.H - (rr + 0.5) * ch.cell);
        cellMark(col, rr, i + 1); await sleep(160);
      }
      bubble((col + 0.5) * ch.cell, ch.H - (r0 + m) * ch.cell, t('countRows', m));
      await sleep(1800);
    });
  })();

  // ---------------------------------------------------------------- ink
  (function ink() {
    const svg = $('#inkSvg');
    svg.innerHTML = `
      <rect x="0" y="0" width="360" height="240" rx="12" fill="#fff"/>
      <g id="inkHl"></g>
      <text id="inkPrint" x="24" y="56" font-size="17" font-weight="600" fill="#111111"></text>
      <g fill="#E5E5E5"><rect x="24" y="76" width="250" height="7" rx="3.5"/><rect x="24" y="92" width="190" height="7" rx="3.5"/></g>
      <g id="inkGrid"></g>
      <path id="inkPen" fill="none" stroke="#2f6fd0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle id="inkHold" r="0" fill="none" stroke="#2f6fd0" stroke-width="2" opacity="0"/>
      <defs><clipPath id="inkNoteClip"><rect id="inkNoteMask" x="0" y="170" width="0" height="70"/></clipPath></defs>
      <g transform="rotate(-4 196 212)">
        <text id="inkNote" x="196" y="214" font-size="25" fill="#d6402b" clip-path="url(#inkNoteClip)"
          style="font-family:'Nanum Pen Script',cursive"></text>
      </g>
      <circle id="inkNib" r="2.6" fill="#d6402b" opacity="0"/>`;
    // a strip of chart at the bottom
    const grid = svg.querySelector('#inkGrid');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 13; c++) {
      const e = document.createElementNS(NS, 'rect');
      e.setAttribute('x', 24 + c * 13); e.setAttribute('y', 130 + r * 13); e.setAttribute('width', 13); e.setAttribute('height', 13);
      e.setAttribute('fill', (c + r) % 5 === 0 ? 'var(--cell-a)' : '#fff'); e.setAttribute('stroke', 'var(--grid)'); e.setAttribute('stroke-width', 0.6);
      grid.appendChild(e);
    }
    const hl = svg.querySelector('#inkHl'), pen = svg.querySelector('#inkPen'), hold = svg.querySelector('#inkHold');
    const print = svg.querySelector('#inkPrint'), note = svg.querySelector('#inkNote');
    const mask = svg.querySelector('#inkNoteMask'), nib = svg.querySelector('#inkNib');
    // write the note like a hand: glyph by glyph, a little uneven in speed, with the pen tip
    // moving along (the group is tilted, so the tip follows the same tilt)
    const tilt = (x, y) => { const a = (-4 * Math.PI) / 180, dx = x - 196, dy = y - 212; return [196 + dx * Math.cos(a) - dy * Math.sin(a), 212 + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const setMask = (x) => { mask.setAttribute('x', 190); mask.setAttribute('width', Math.max(0, x - 190)); };
    async function writeNote(alive) {
      try { await document.fonts.load("25px 'Nanum Pen Script'"); } catch (e) { /* fall back */ }
      const n = note.getNumberOfChars();
      setMask(190); nib.setAttribute('opacity', 1);
      for (let i = 0; i < n && alive() && i < note.getNumberOfChars(); i++) {
        const a = note.getStartPositionOfChar(i).x, b = note.getEndPositionOfChar(i).x;
        const ch = note.textContent[i];
        if (ch === ' ') { setMask(b); await sleep(140); continue; }
        const steps = 5 + Math.round(Math.random() * 3);
        for (let k = 1; k <= steps && alive(); k++) {
          const x = a + ((b - a) * k) / steps;
          setMask(x);
          const [px, py] = tilt(x, 214 - 8 + Math.sin(k * 1.7 + i) * 6);
          nib.setAttribute('cx', px.toFixed(1)); nib.setAttribute('cy', py.toFixed(1));
          await sleep(22 + Math.random() * 18);
        }
        await sleep(40 + Math.random() * 70); // the pen lifts between letters
      }
      setMask(400); nib.setAttribute('opacity', 0);
    }
    const texts = () => { print.textContent = t('inkPrint'); note.textContent = t('inkNote'); };
    listeners.push(texts); texts();
    // a hand-drawn line from under the chart strip, ending near the note
    const wobble = (k) => { const x = 24 + k * 160, y = 196 + Math.sin(k * 9) * 3 + Math.sin(k * 23) * 1.4 - k * 4; return [x, y]; };
    const drawHl = (w) => { hl.innerHTML = `<rect x="20" y="40" width="${w}" height="22" rx="4" fill="var(--hl)" style="mix-blend-mode:multiply" opacity=".85"/>`; };
    if (reduce) { listeners.push(() => drawHl(print.getComputedTextLength() + 10)); pen.setAttribute('d', 'M24 196 L184 192'); setMask(400); return; }
    whileVisible(svg, async (alive) => {
      hl.innerHTML = ''; pen.setAttribute('d', ''); setMask(190); nib.setAttribute('opacity', 0); hold.setAttribute('opacity', 0);
      await sleep(500);
      // highlighter goes behind the print
      const full = print.getComputedTextLength() + 10;
      for (let w = 0; w <= full && alive(); w += full / 24) { drawHl(w); await sleep(22); }
      await sleep(500);
      // wobbly pen line …
      let d = '';
      for (let i = 0; i <= 40 && alive(); i++) { const [x, y] = wobble(i / 40); d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); pen.setAttribute('d', d); await sleep(18); }
      // … held at the end: a ring fills, then it snaps straight
      const [ex, ey] = wobble(1);
      hold.setAttribute('cx', ex); hold.setAttribute('cy', ey); hold.setAttribute('opacity', 0.8);
      for (let k = 0; k <= 14 && alive(); k++) { hold.setAttribute('r', 4 + k); hold.setAttribute('opacity', 0.8 - k * 0.05); await sleep(40); }
      hold.setAttribute('opacity', 0);
      pen.setAttribute('d', `M24 ${ey.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`);
      await sleep(400);
      await writeNote(alive);
      await sleep(2600);
    });
  })();

  applyLang();
})();
