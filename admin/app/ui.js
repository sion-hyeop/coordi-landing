// Small helpers shared by the screens: escaped HTML templates, number/date formatting, labels,
// badges, toasts, confirm dialogs, pagination and empty states.
import { ms } from './data.js';

class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s));
export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const part = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(part).join('') : v === false || v == null ? '' : esc(v));
export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => { out += part(v) + strings[i + 1]; });
  return new Raw(out);
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- formatting ----------
export const num = (n) => (Number(n) || 0).toLocaleString('ko-KR');
export const won = (n) => `${num(n)}원`;
/** In the money it was paid in: 2,900원, US$1.99. */
export const money = (n, currency) => (currency === 'KRW' ? won(n) : new Intl.NumberFormat('ko-KR', { style: 'currency', currency }).format(n));
const pad = (n) => String(n).padStart(2, '0');
export function date(v) {
  const t = ms(v); if (!t) return '—';
  const d = new Date(t); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}
export function dateTime(v) {
  const t = ms(v); if (!t) return '—';
  const d = new Date(t); return `${date(t)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export function ago(v) {
  const t = ms(v); if (!t) return '—';
  const s = (Date.now() - t) / 1000;
  if (s < 60) return '방금';
  if (s < 3600) return `${Math.floor(s / 60)}분 전`;
  if (s < 86400) return `${Math.floor(s / 3600)}시간 전`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}일 전`;
  return date(t);
}
export function duration(sec) {
  sec = Math.round(Number(sec) || 0);
  if (sec < 60) return `${sec}초`;
  const m = Math.floor(sec / 60), s = sec % 60;
  if (m >= 60) return m % 60 ? `${num(Math.floor(m / 60))}시간 ${m % 60}분` : `${num(m / 60)}시간`;
  return s ? `${m}분 ${s}초` : `${m}분`;
}
// Firebase states its sizes in 1024s, Cloudflare in 1000s
export function bytes(b, base = 1024) {
  if (b == null) return '—';
  if (b < base) return `${b} B`;
  const u = ['KB', 'MB', 'GB', 'TB'];
  let i = -1, v = b;
  do { v /= base; i++; } while (v >= base && i < u.length - 1);
  return `${v.toFixed(v < 10 ? 2 : 1)} ${u[i]}`;
}
export const pct = (a, b) => (b ? `${Math.round((a / b) * 1000) / 10}%` : '—');
export const shortId = (id) => (id && id.length > 10 ? `${id.slice(0, 6)}…${id.slice(-3)}` : id || '');
export const imgSrc = (data) => (!data ? '' : data.startsWith('data:') ? data : `data:image/jpeg;base64,${data}`);

// ---------- labels ----------
export const DIFFICULTY = { beginner: '입문', easy: '쉬움', intermediate: '중급', advanced: '고급' };
export const ROLE = { creator: '크리에이터', user: '일반' };
export const INQ_CATEGORY = { general: '일반 문의', bug: '오류 신고', payment: '결제', market: '마켓', account: '계정' };
export const INQ_STATUS = { open: '답변 대기', answered: '답변 완료', closed: '종료' };
export const SELLER = { individual: '개인', business: '사업자' };

export function badge(text, tone = 'gray') { return html`<span class="badge badge-${tone}">${text}</span>`; }
export const statusBadge = (s) => badge(INQ_STATUS[s] || s || '—', { open: 'warn', answered: 'info', closed: 'gray' }[s] || 'gray');
export const postBadge = (p) => (p.hidden ? badge('숨김', 'danger') : badge('노출', 'success'));
export const roleBadge = (r) => badge(ROLE[r] || '미등록', r === 'creator' ? 'info' : 'gray');

// ---------- feedback ----------
/** [stay]: how long, in ms. What nobody has asked for needs longer to be noticed than the answer to a click. */
export function toast(msg, tone = 'ok', stay = 2600) {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  const el = document.createElement('div');
  el.className = `toast toast-${tone}`; el.textContent = msg; box.appendChild(el);
  setTimeout(() => el.classList.add('out'), stay);
  setTimeout(() => el.remove(), stay + 400);
}

// Confirm dialog. With `input`, resolves to the typed text (or null when cancelled).
export function dialog({ title, body = '', ok = '확인', cancel = '취소', danger = false, input = null }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'modal';
    d.innerHTML = html`<form method="dialog">
      <h2 class="modal-title">${title}</h2>
      ${body ? html`<div class="modal-body">${body}</div>` : ''}
      ${input ? html`<label class="field"><span class="field-label">${input.label}</span>
        <input class="input" name="v" value="${input.value || ''}" placeholder="${input.placeholder || ''}" ${input.required ? raw('required') : ''}></label>` : ''}
      <div class="modal-actions">
        <button class="btn btn-secondary" value="cancel" formnovalidate>${cancel}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" value="ok">${ok}</button>
      </div></form>`.s;
    document.body.appendChild(d);
    d.addEventListener('close', () => {
      const okd = d.returnValue === 'ok';
      resolve(input ? (okd ? d.querySelector('input').value.trim() : null) : okd);
      d.remove();
    });
    d.showModal();
  });
}

// ---------- blocks ----------
export function empty(title, desc = '', icon = 'inbox') {
  return html`<div class="empty"><div class="empty-icon">${raw(ICONS[icon] || ICONS.inbox)}</div>
    <p class="empty-title">${title}</p>${desc ? html`<p class="empty-desc">${desc}</p>` : ''}</div>`;
}
export const loading = (text = '불러오는 중이에요') => html`<div class="loading"><span class="spinner"></span>${text}</div>`;
export function errorBox(e, what = '데이터를 불러오지 못했어요') {
  const denied = e && e.code === 'permission-denied';
  return html`<div class="notice notice-danger"><strong>${what}</strong>
    <p>${denied ? '권한이 없어요. 관리자 계정으로 로그인했는지 확인하세요.' : (e && (e.message || e.code)) || String(e)}</p></div>`;
}

/** A long explanation behind one line, [title]: a press opens it. What must be seen (an error, a warning) is no such thing. */
export const fold = (title, body) => html`<details class="fold"><summary><span>${title}</span></summary><div class="fold-body">${body}</div></details>`;
/** A button that lets a panel down over what is below it, for what is needed now and then. */
export const drop = (id, label, body) => html`<details class="drop" id="${id}"><summary class="btn btn-tertiary btn-sm">${label}</summary><div class="drop-body">${body}</div></details>`;
/** One panel at a time in [box]; Esc and a press anywhere else close it. Gives back what to call at the end. */
export function bindDrops(box) {
  const open = () => $$('details.drop[open]', box);
  const press = (e) => open().forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  const key = (e) => { if (e.key === 'Escape') open().forEach((d) => { d.open = false; $('summary', d).focus(); }); };
  document.addEventListener('click', press);
  document.addEventListener('keydown', key);
  return () => { document.removeEventListener('click', press); document.removeEventListener('keydown', key); };
}

export function pager(total, page, size, onGo) {
  const pages = Math.max(1, Math.ceil(total / size));
  const wrap = document.createElement('nav');
  wrap.className = 'pager'; wrap.setAttribute('aria-label', '페이지');
  if (pages <= 1) return wrap;
  const btn = (label, p, cls = '', disabled = false) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `pager-btn ${cls}`; b.innerHTML = label; b.disabled = disabled;
    if (p === page && cls === '') b.setAttribute('aria-current', 'page');
    b.addEventListener('click', () => onGo(p)); wrap.appendChild(b);
  };
  btn('‹ 이전', page - 1, 'pager-step', page === 1);
  const from = Math.max(1, Math.min(page - 2, pages - 4)), to = Math.min(pages, from + 4);
  for (let p = from; p <= to; p++) btn(String(p), p);
  btn('다음 ›', page + 1, 'pager-step', page === pages);
  return wrap;
}

/** A table wider than its frame (.tbl-frame > .tbl-wrap): shades tell what is out of sight at either side. Gives back what
 *  to call when the table was drawn anew, and what to call at the end. */
export function sideways(wrap) {
  const edge = () => {
    wrap.parentElement.classList.toggle('more', wrap.scrollWidth - wrap.clientWidth - wrap.scrollLeft > 1);
    wrap.classList.toggle('moved', wrap.scrollLeft > 0);
  };
  wrap.addEventListener('scroll', edge, { passive: true });
  const size = new ResizeObserver(edge);
  size.observe(wrap);
  return [edge, () => size.disconnect()];
}

// Sortable table header helper: <th data-sort="key"> cells go through `state` {key, dir}: from the highest down,
// from the lowest up, and with the third click no column (key: null), which is the table's own order.
export const nextSort = ({ key, dir }, k) => (key !== k ? { key: k, dir: -1 } : dir < 0 ? { key: k, dir: 1 } : { key: null, dir: -1 });
export function bindSort(table, state, onChange) {
  $$('th[data-sort]', table).forEach((th) => {
    const k = th.dataset.sort;
    th.classList.add('sortable');
    th.setAttribute('aria-sort', state.key === k ? (state.dir > 0 ? 'ascending' : 'descending') : 'none');
    th.tabIndex = 0;
    const go = () => { Object.assign(state, nextSort(state, k)); onChange(); };
    th.addEventListener('click', go);
    th.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const box = table.parentElement;
      go();
      if (box) $(`th[data-sort="${k}"]`, box)?.focus({ preventScroll: true }); // the table is drawn anew
    });
  });
}

export const ICONS = {
  // of the groups in the side menu
  home: '<svg viewBox="0 0 24 24"><path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v10h13V10M10 20v-5.5h4V20"/></svg>',
  store: '<svg viewBox="0 0 24 24"><path d="M3.5 9L5.5 4h13l2 5zM5 12.5V20h14v-7.5M10 20v-4.5h4V20"/><path d="M3.5 9a2.83 2.83 0 0 0 5.67 0 2.83 2.83 0 0 0 5.66 0 2.83 2.83 0 0 0 5.67 0"/></svg>',
  wallet: '<svg viewBox="0 0 24 24"><path d="M17.5 7.5V5a1 1 0 0 0-1-1H5.75a1.75 1.75 0 0 0 0 3.5H19a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5.75"/><path d="M20 11.5h-3.5a2.25 2.25 0 0 0 0 4.5H20"/></svg>',
  headset: '<svg viewBox="0 0 24 24"><path d="M4.5 14v-2.5a7.5 7.5 0 0 1 15 0V14"/><rect x="3.5" y="13" width="4" height="6" rx="1.5"/><rect x="16.5" y="13" width="4" height="6" rx="1.5"/><path d="M18.5 19c0 1.5-1.5 2-3.5 2h-2"/></svg>',
  code: '<svg viewBox="0 0 24 24"><path d="M8 7.5L3.5 12 8 16.5M16 7.5l4.5 4.5-4.5 4.5M13.5 5l-3 14"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9.5 17c0-2.5-3.5-3.5-3.5-7.5a6 6 0 0 1 12 0c0 4-3.5 5-3.5 7.5zM10 20.5h4"/></svg>',
  // of its entries, and elsewhere
  gauge: '<svg viewBox="0 0 24 24"><path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2"/></svg>',
  won: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 9l1.7 6L12 10l2.3 5L16 9M7.5 11.5h9M7.5 13.5h9"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><path d="M4 11.5h16V20H4zM3 7.5h18v4H3zM12 7.5V20"/><path d="M12 7.5C9 7.5 7.5 6.5 7.5 5s2.8-2.3 4.5 2.5C13.7 2.7 16.5 3.5 16.5 5S15 7.5 12 7.5"/></svg>',
  tag: '<svg viewBox="0 0 24 24"><path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.2"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  inbox: '<svg viewBox="0 0 24 24"><path d="M4 13h4l1.5 2.5h5L16 13h4M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.3 3.5 4.7"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="12" height="12" rx="2"/><path d="M15.5 10.5l5-3v9l-5-3"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  scan: '<svg viewBox="0 0 24 24"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8h8v8H8zM8 12h8M12 8v8"/></svg>',
  slides: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M12 16.5V20M8.5 20h7M7 9h6M7 12h9"/></svg>',
  external: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};
export const icon = (name) => raw(`<span class="ico" aria-hidden="true">${ICONS[name] || ''}</span>`);
