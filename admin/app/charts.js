// Hand-written charts: a line chart of one or two series with crosshair tooltip, horizontal bars,
// a two/three-part split bar and the step funnel. All read colours from CSS variables.
import { html, raw, num, pct, esc } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';

/** Whole, round steps for an axis from 0 to at least [v]. */
function ticksTo(v) {
  let step = 1;
  for (let p = 1; step * 4 < v; p *= 10) for (const n of [1, 2, 5]) if (step * 4 < v) step = n * p;
  return Array.from({ length: Math.ceil(v / step) + 1 }, (_, i) => i * step);
}

/** The figures over the chart of the days, of the same days: the last one is today. */
export function dayFigures(daily, { unit = '대', today = '집계 중' } = {}) {
  const one = (label, value) => html`<div><dt>${label}</dt><dd>${value}<small>${unit}</small></dd></div>`;
  return html`<dl class="figures">${one(html`오늘 <span class="muted">${today}</span>`, num(daily.at(-1).value))}${one('어제', num(daily.at(-2).value))}
    ${one(html`<span class="until">어제까지 </span>7일 하루 평균`, (daily.slice(-8, -1).reduce((s, x) => s + x.value, 0) / 7).toFixed(1))}</dl>`;
}

// data: [{label, value}] — redrawn at the container's real width so text stays readable on phones
// names: ['사용자', '신규 가입'] for a second line of the same unit, in orange: each `also` of the data
export function lineChart(el, data, { unit = '대', label = '날짜별 활성 기기', low = false, names = null } = {}) {
  el.classList.add('chart-line');
  const draw = () => {
    const W = Math.max(280, el.clientWidth), H = (W < 520 ? 200 : 240) - (low ? 80 : 0);
    const L = 44, R = 16, T = 16, B = 28, iw = W - L - R, ih = H - T - B;
    const ticks = ticksTo(Math.max(4, ...data.map((d) => Math.max(d.value, names ? d.also : 0)))), max = ticks.at(-1);
    const x = (i) => L + (data.length < 2 ? iw / 2 : (i * iw) / (data.length - 1));
    const y = (v) => T + ih - (v / max) * ih;
    const every = Math.ceil(data.length / (W < 520 ? 4 : 7));
    const line = (of) => data.map((d, i) => `${x(i).toFixed(1)},${y(of(d)).toFixed(1)}`).join(' '), pts = line((d) => d.value);
    const last = data.length - 1;
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} 선 그래프">
      ${ticks.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/>
        <text class="tick" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`).join('')}
      ${data.map((d, i) => (i % every === 0 || i === last) && (i === last || last - i >= every / 2)
    ? `<text class="tick" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(d.label)}</text>` : '').join('')}
      <polygon class="area" points="${L},${T + ih} ${pts} ${x(last)},${T + ih}"/>
      <polyline class="line" points="${pts}"/>
      ${names ? `<polyline class="line also" points="${line((d) => d.also)}"/><circle class="end also" cx="${x(last)}" cy="${y(data[last]?.also || 0)}" r="4"/>` : ''}
      <circle class="end" cx="${x(last)}" cy="${y(data[last]?.value || 0)}" r="4"/>
      <g class="hover" style="display:none"><line class="cross" y1="${T}" y2="${T + ih}"/>${names ? '<circle class="dot also" r="5"/>' : ''}<circle class="dot" r="5"/></g>
      <rect class="hit" x="${L}" y="${T}" width="${iw}" height="${ih}" fill="transparent"/>
    </svg><div class="tip" hidden></div>`;
    const svg = el.querySelector('svg'), g = el.querySelector('.hover'), tip = el.querySelector('.tip');
    const show = (evt) => {
      const r = svg.getBoundingClientRect();
      const px = evt.clientX - r.left;
      const i = Math.max(0, Math.min(last, Math.round(((px - L) / iw) * last)));
      g.style.display = '';
      g.querySelector('.cross').setAttribute('x1', x(i)); g.querySelector('.cross').setAttribute('x2', x(i));
      for (const dot of g.querySelectorAll('.dot')) {
        dot.setAttribute('cx', x(i));
        dot.setAttribute('cy', y(dot.classList.contains('also') ? data[i].also : data[i].value));
      }
      tip.hidden = false;
      tip.innerHTML = `${names ? names.map((n, k) => `<b><i class="${k ? 'also' : ''}"></i>${esc(n)} ${num(k ? data[i].also : data[i].value)}${unit}</b>`).join('') : `<b>${num(data[i].value)}${unit}</b>`}<span>${esc(data[i].full || data[i].label)}</span>`;
      const tx = Math.min(W - tip.offsetWidth - 4, Math.max(4, x(i) - tip.offsetWidth / 2));
      tip.style.left = `${tx}px`; tip.style.top = `${Math.max(0, y(data[i].value) - tip.offsetHeight - 12)}px`;
    };
    const hide = () => { g.style.display = 'none'; tip.hidden = true; };
    svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', hide);
  };
  draw();
  let w = el.clientWidth;
  const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 4) { w = el.clientWidth; draw(); } });
  ro.observe(el);
  return () => ro.disconnect();
}

// rows: [{label, value, sub?}] → horizontal bars scaled to the largest value
export function barList(rows, { unit = '', empty = '데이터가 없어요' } = {}) {
  if (!rows.length) return html`<p class="muted small">${empty}</p>`;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return html`<ul class="bars">${rows.map((r) => html`<li title="${r.label}: ${num(r.value)}${unit}">
    <span class="bars-label">${r.label}${r.sub ? html` <small>${r.sub}</small>` : ''}</span>
    <span class="bars-track"><i style="width:${Math.max(1.5, (r.value / max) * 100)}%"></i></span>
    <span class="bars-value">${num(r.value)}${unit}</span></li>`)}</ul>`;
}

// parts: [{label, value, color}] → one split bar with a legend that also carries the numbers
// (legend: false where a table beside it says the same)
export function splitBar(parts, { legend = true } = {}) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  if (!total) return html`<p class="muted small">데이터가 없어요</p>`;
  return html`<div class="split" role="img" aria-label="${parts.map((p) => `${p.label} ${pct(p.value, total)}`).join(', ')}">
      ${parts.filter((p) => p.value > 0).map((p) => html`<i style="flex:${p.value};background:${p.color}" title="${p.label} ${num(p.value)}대 (${pct(p.value, total)})"></i>`)}
    </div>
    ${legend ? html`<ul class="legend">${parts.map((p) => html`<li><span class="sw" style="background:${p.color}"></span>${p.label}
      <b>${pct(p.value, total)}</b><small>${num(p.value)}대</small></li>`)}</ul>` : ''}`;
}

// steps: [{label, desc, value}] → process cards ("절차") with the share kept from the first step
// and the conversion from the previous one; the weakest step is marked.
export function funnel(steps) {
  const first = steps[0]?.value || 0;
  let worst = -1, worstRate = 2;
  steps.forEach((s, i) => {
    if (i === 0) return;
    const prev = steps[i - 1].value;
    const rate = prev ? s.value / prev : 1;
    if (prev && rate < worstRate) { worstRate = rate; worst = i; }
  });
  return html`<ol class="funnel">${steps.map((s, i) => html`<li class="${i === worst ? 'weak' : ''}">
      ${i > 0 ? html`<span class="funnel-rate" title="이전 단계 대비">${raw('&rarr;')} ${pct(s.value, steps[i - 1].value)}</span>` : ''}
      <div class="funnel-card">
        <span class="funnel-no">${String(i + 1).padStart(2, '0')}</span>
        <strong>${s.label}</strong>
        <small>${s.desc}</small>
        <span class="funnel-value">${num(s.value)}<em>대</em></span>
        <span class="funnel-bar"><i style="width:${first ? Math.max(2, (s.value / first) * 100) : 0}%"></i></span>
        <span class="funnel-share">첫 단계의 ${pct(s.value, first)}</span>
        ${i === worst ? html`<span class="badge badge-warn">이탈 최대</span>` : ''}
      </div></li>`)}</ol>`;
}
