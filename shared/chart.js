// Draws a knitting chart as SVG into every <svg class="chart" data-cols data-rows data-done>.
// Colours come from CSS variables of the variant (--cell-*, --done-soft, --accent), so a theme
// change restyles the chart too. The motif is generated, not taken from any real pattern.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  function motif(c, r, cols, rows) {
    const cx = (cols - 1) / 2, cy = rows * 0.55, dx = Math.abs(c - cx), dy = Math.abs(r - cy);
    if (dx / (cols * 0.34) + dy / (rows * 0.3) < 1) return dx + dy < cols * 0.12 ? 'b' : 'a';
    if (r > rows * 0.12 && r < rows * 0.22 && Math.abs(c - cx - 2) < 3 - (r % 3)) return 'c';
    if (r === rows - 4 && c % 2 === 0) return 'c';
    if (r === rows - 2 && c % 4 === 1) return 'a';
    return '';
  }
  document.querySelectorAll('svg.chart').forEach((svg) => {
    const cols = +svg.dataset.cols || 31, rows = +svg.dataset.rows || 38, done = +svg.dataset.done || 0;
    const s = 10, W = cols * s, H = rows * s;
    svg.setAttribute('viewBox', `-1 -1 ${W + 26} ${H + 2}`);
    const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const m = motif(c, r, cols, rows);
        add('rect', { x: c * s, y: r * s, width: s, height: s, fill: m ? `var(--cell-${m})` : 'var(--cell-bg)' });
      }
    }
    for (let i = 0; i <= cols; i++) add('line', { x1: i * s, y1: 0, x2: i * s, y2: H, stroke: 'var(--grid)', 'stroke-width': i % 10 === 0 ? 1.1 : 0.5 });
    for (let j = 0; j <= rows; j++) add('line', { x1: 0, y1: j * s, x2: W, y2: j * s, stroke: 'var(--grid)', 'stroke-width': (rows - j) % 10 === 0 ? 1.1 : 0.5 });
    for (let j = 0; j < rows; j++) {
      const t = add('text', { x: W + 5, y: j * s + 7.5, 'font-size': 6.5, fill: 'var(--muted)' }); t.textContent = rows - j;
    }
    // rows done (bottom up), then the next row
    for (let k = 0; k < done; k++) add('rect', { x: 0, y: H - (k + 1) * s, width: W, height: s, fill: 'var(--done-soft)', opacity: 0.75 });
    if (done < rows) add('rect', { class: 'next-row', x: -1, y: H - (done + 1) * s - 1, width: W + 2, height: s + 2, rx: 1.5 });
  });
})();
