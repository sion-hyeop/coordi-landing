// 결제 현황: who paid what, where and how much, how it stands and what became of it. All of it is one answer of the media
// Worker (GET /admin/payments). ../payments.js hears of every change and asks again; then only the numbers and the table
// are drawn anew, and the order, the page of the list, the open histories and the place on the screen stay.
// Tests are left out unless the header's checkbox is on: test payments, a store's sandbox, admins and flagged accounts.
import { html, raw, num, won, money, date, dateTime, badge, loading, empty, errorBox, icon, pager, bindSort, sideways, shortId, toast, $, $$ } from '../ui.js';
import { amountOf, charged, isTest, latest, nameOf, productOf } from '../payments.js';
import { sortLines } from './people.js';

const PAGE = 20;
const start = () => ({ q: '', state: 'all', page: 1, sort: { key: null, dir: -1 } }); // no key: the last payment first
let f = start(); // stays as the list was left
const open = new Set(); // whose history is open

const STORE = { ios: 'App Store', android: 'Google Play', web: '웹', test: '테스트' };
const KIND = { subscription: '도안 보관함', pattern: '도안', buttons: '버튼' };
/** How a purchase stands: what that is called, the tone of its badge, and what its date is. */
export const STATE = {
  active: ['이용 중', 'info', '다음 결제'], cancelled: ['해지 예약', 'gray', '끝나는 날'], grace: ['결제 보류', 'danger', '유예 기간 끝'], held: ['결제 보류', 'danger', '멈춘 날'],
  paused: ['일시중지', 'gray', '멈춘 날'], expired: ['만료', 'gray', '끝난 날'], refunded: ['환불', 'gray', '끝난 날'], revoked: ['환불', 'gray', '끝난 날'],
  replaced: ['요금제 변경', 'gray', '끝난 날'], movedOut: ['계정 이동', 'gray', '옮긴 날'], done: ['구매 완료', 'gray', ''],
};
const RUNNING = ['active', 'cancelled', 'grace'], RENEWS = (p) => p.store === 'ios' || p.store === 'android';

/** A line of the list. null: nothing is known, which is sorted last. */
export function lineOf(p, people) {
  const u = people[p.uid] || {};
  return { p, u, test: isTest(p, people), title: nameOf(u), product: productOf(p), amount: p.currency === 'KRW' ? p.amount : p.price, store: STORE[p.store] || p.store, last: p.at, until: p.until || null, state: STATE[p.state]?.[0] || p.state, count: p.count };
}

/** The numbers above the list. The money is this month's, by when it was charged or given back; every currency has its own
 *  sum. A payment of which only our price is known counts with that price (listed: how many). tests: how many of the
 *  payments nobody paid for. */
export function totals(lines, now = Date.now()) {
  const day = new Date(now), month = new Date(day.getFullYear(), day.getMonth(), 1).getTime();
  const people = (states) => new Set(lines.filter((x) => states.includes(x.p.state)).map((x) => x.p.uid)).size;
  const plans = new Map(), rank = ['monthly', 'yearly', 'lifetime']; // who has two is one person, with the longer one
  for (const { p } of lines) {
    if (p.kind === 'subscription' && RUNNING.includes(p.state) && rank.indexOf(p.plan) > rank.indexOf(plans.get(p.uid))) plans.set(p.uid, p.plan);
  }
  const t = { month: day.getMonth() + 1, using: plans.size, plans: rank.map((plan) => [plan, [...plans.values()].filter((x) => x === plan).length]).filter(([, n]) => n),
    ending: people(['cancelled']), held: people(['grace', 'held']), sums: { KRW: 0 }, paid: 0, tests: 0, listed: 0, refunds: 0, unknown: 0 };
  for (const { p, test } of lines) {
    for (const e of p.log) {
      const paid = charged(e), back = e.kind === 'refunded' || (e.kind === 'revoked' && !p.log.some((x) => x.kind === 'refunded'));
      if (e.at < month || !(paid || back)) continue;
      if (paid) t.paid++; else t.refunds++;
      if (paid && test) t.tests++;
      if (e.amount != null) t.sums[e.currency] = (t.sums[e.currency] || 0) + (paid ? e.amount : -e.amount);
      else if (paid) { t.listed++; t.sums.KRW += e.price || 0; } else t.unknown++; // the store took the plan back and keeps the amount to itself
    }
  }
  return t;
}

const NONE = html`<span class="none">—</span>`, sub = (text) => (text ? html`<span class="sub">${text}</span>` : '');
const day = (t) => html`${date(t)}${sub(dateTime(t).slice(11))}`;
/** What the date of a purchase is: the next payment only where the store will charge again. */
const dateIs = (p) => (p.state === 'active' && !RENEWS(p) ? STATE.cancelled : STATE[p.state])?.[2];
/** The columns after the name. k: the field of a line it is about; r: a number, to the right. */
export const COLUMNS = [
  { k: 'product', label: '상품', cell: ({ p, product }) => html`<span class="pay-what">${product}</span>${sub(KIND[p.kind])}` },
  { k: 'amount', label: '금액', r: true, cell: ({ p }) => (p.amount == null ? html`${won(p.price)}${sub('정가')}` : money(p.amount, p.currency)) },
  { k: 'store', label: '결제한 곳', cell: ({ store }) => store },
  { k: 'last', label: '결제한 때', cell: ({ last }) => day(last) },
  { k: 'until', label: '다음 결제 · 종료', cell: ({ p, until }) => (until ? html`${date(until)}${sub(dateIs(p))}` : NONE) },
  { k: 'state', label: '상태', cell: ({ p, state }) => badge(state, STATE[p.state]?.[1]) },
  { k: 'count', label: '결제 횟수', cell: ({ p, count }) => html`<button type="button" class="vtoggle" aria-expanded="${String(open.has(p.id))}" aria-label="${num(count)}회, 있었던 일 보기">${num(count)}회</button>` },
];

const HAPPENED = {
  bought: ['결제'], renewed: ['갱신 결제'], refunded: ['환불'], cancelled: ['자동 갱신을 껐어요'], resumed: ['자동 갱신을 다시 켰어요'],
  grace: ['결제가 안 됐어요', '스토어가 다시 결제해 보는 동안은 쓸 수 있어요'], held: ['결제가 안 돼서 이용이 멈췄어요', '결제 수단을 고치면 다시 쓸 수 있어요'],
  paused: ['구독을 잠시 멈췄어요'], recovered: ['다시 이용해요'], expired: ['이용이 끝났어요'], revoked: ['스토어가 이용권을 거뒀어요', '보통 환불이에요. 금액은 Play Console에서 확인하세요'],
  replaced: ['다른 요금제로 바꿨어요'], reopened: ['다시 이용해요'], movedIn: ['다른 계정에서 옮겨 왔어요', '결제는 그 계정에서 했어요'], movedOut: ['다른 계정으로 옮겼어요'],
};
/** What happened, the latest first: {kind, at, what, money, more: […]}. */
export function happened(p) {
  const first = p.log.find((e) => charged(e)), many = new Set(p.log.map((e) => e.productId).filter(Boolean)).size > 1;
  return [...p.log].reverse().map((e) => {
    const [what, more] = HAPPENED[e.kind] || [e.kind], charge = e.kind === 'bought' || e.kind === 'renewed';
    return { kind: e.kind, at: e.at, what: `${e === first && e.kind === 'bought' && p.kind === 'subscription' ? '첫 결제' : what}${charge && many ? ` · ${productOf(p, e.productId)}` : ''}`,
      money: charge ? amountOf(e) : e.kind === 'refunded' && e.amount != null ? `− ${money(e.amount, e.currency)}` : '',
      more: [more, charge && e.until && `${date(e.until)}까지`, charge && p.store === 'android' && e.amount != null && !e.sure && p.kind === 'subscription' && 'Google이 알려 준 요금제 가격', e.orderId && `주문 번호 ${e.orderId}`].filter(Boolean) };
  });
}
const why = ({ p, u }) => (p.store === 'test' ? '관리자가 한 테스트 결제' : p.test ? '스토어의 테스트 결제라 돈이 나가지 않았어요' : u.admin ? '관리자 계정의 결제' : '테스트 계정의 결제');
const story = (x) => html`<div class="pay-log">${x.test ? html`<p class="small muted">${why(x)}</p>` : ''}
  <ol class="sg-time">${happened(x.p).map((e) => html`<li><b>${e.what} <span class="num">${e.money}</span></b><span class="num">${[dateTime(e.at), ...e.more].join(' · ')}</span></li>`)}</ol></div>`;

const nameCell = ({ p, u, title, test }) => html`<td class="l">${u.gone ? html`<b>${title}</b>` : html`<a class="title-cell" href="#/people/a/${encodeURIComponent(p.uid)}">${title}</a>`}${test ? html` ${badge('테스트', 'gray')}` : ''}${sub(u.email && u.email !== title ? u.email : shortId(p.uid))}</td>`;
const kpi = (label, value, unit, ...hints) => html`<div class="kpi"><span class="label">${label}</span><span class="value">${value}<small>${unit}</small></span>${hints.filter(Boolean).map((h) => html`<span class="hint">${h}</span>`)}</div>`;
const select = (name, label, now, options) => html`<label class="field"><span class="field-label">${label}</span><select class="select" name="${name}">${options.map(([v, l]) => html`<option value="${v}" ${v === now ? raw('selected') : ''}>${l}</option>`)}</select></label>`;

function tiles(lines) {
  const t = totals(lines), back = t.refunds - t.unknown, names = { monthly: '월', yearly: '1년', lifetime: '평생' };
  const others = Object.entries(t.sums).filter(([currency]) => currency !== 'KRW').map(([currency, sum]) => money(sum, currency));
  return html`${kpi('지금 구독 중', num(t.using), '명', t.plans.map(([plan, n]) => `${names[plan]} ${num(n)}명`).join(' · ') || '남은 기간이 있는 사람')}
    ${kpi(`${t.month}월 결제 금액`, num(t.sums.KRW), '원', `결제 ${num(t.paid)}건${t.tests ? `(테스트 ${num(t.tests)}건 포함)` : ''}${back ? ` · 환불 ${num(back)}건 뺌` : ''}`, others.length && `외화는 따로: ${others.join(' · ')}`,
    t.listed && `청구 금액을 모르는 ${num(t.listed)}건은 정가로 더했어요`, t.unknown && `금액을 모르는 환불 ${num(t.unknown)}건은 못 뺐어요`)}
    ${kpi('해지 예약', num(t.ending), '명', '자동 갱신을 껐고 아직 쓰는 중')}
    ${t.held ? kpi('결제 보류', num(t.held), '명', '결제가 안 돼서 스토어가 다시 시도 중') : ''}
    ${t.refunds ? kpi(`${t.month}월 환불`, num(t.refunds), '건', '스토어가 돌려준 결제') : ''}`;
}

export function render(el, _params, ctx) {
  const live = ctx.payments;
  let shown = null, lines = [], shade = null; // the frame is there once the shades of its table are
  const off = [];
  if (live.count()) f = start(); // whoever comes for what is new shall see it
  ctx.setHead({ title: '결제 현황', desc: ctx.route.desc, crumbs: [['결제 현황']],
    actions: html`<span class="live" id="live"></span>${ctx.preview ? html`<button class="btn btn-tertiary" type="button" id="pretend">결제 흉내 내기</button>` : ''}<button class="btn btn-tertiary" type="button" id="refresh">새로고침</button>` });
  $('#refresh').addEventListener('click', async (e) => { e.target.disabled = true; await live.refresh(); e.target.disabled = false; });
  $('#pretend')?.addEventListener('click', () => { toast('3초 뒤에 결제가 들어와요. 다른 메뉴로 가도 돼요'); setTimeout(() => ctx.api.pretendPayment(), 3000); });
  el.innerHTML = loading().s;

  function frame() {
    el.innerHTML = html`<div class="stack">
      <div class="stack" id="notes"></div>
      <div class="kpis" id="tiles"></div>
      <form class="filters" id="f" role="search">
        <label class="field grow"><span class="field-label">검색어</span><span class="search">${icon('search')}<input class="input" name="q" value="${f.q}" placeholder="이름, 닉네임, UID, 이메일 앞 두 글자, 상품 또는 주문 번호"></span></label>
        ${select('state', '상태', f.state, [['all', '전체'], ...[...new Set(Object.values(STATE).map(([label]) => label))].map((l) => [l, l])])}
        <button class="btn btn-primary" style="height:44px">검색</button>
      </form>
      <section><div class="tbl-top" id="top"></div>
        <div class="tbl-frame"><div class="tbl-wrap pay-wrap" id="tw" tabindex="0" role="region" aria-label="결제 표"></div></div><div id="pg"></div></section>
      <div class="notice notice-gray">
        <p>구독은 갱신돼도 한 줄이고, 줄을 누르면 있었던 일이 나와요. 새 결제와 갱신, 해지, 환불은 스토어가 알려 주는 대로 바로 나와요. Google Play에서 이용권은 두고 돈만 돌려준 환불은 다음 결제나 종료 때 나올 수 있어요.</p>
        <p><b>지금 구독 중</b>은 구독이나 이용권 기간이 남은 사람 수예요. 해지를 예약했거나 결제 유예 기간인 사람도 들어가고, 한 사람이 두 개를 써도 한 명이에요.</p>
        <p><b>결제 금액</b>은 이번 달에 청구된 돈에서 이번 달에 환불한 돈을 뺀 거예요. 원화만 더하고 외화는 따로 적어요. 청구된 금액을 모르는 결제는 정가로 더해요. 스토어 수수료를 떼기 전이라 들어올 돈과는 달라요. 회계에는 App Store Connect와 Play Console의 보고서를 쓰세요.</p>
        <p><b>정가</b>는 얼마가 청구됐는지 몰라서 우리 판매 가격을 적은 거예요. 서버가 결제 내역을 기록하기 전의 결제가 그래요. 그때의 갱신은 횟수에서 빠졌을 수 있어요. 스토어의 테스트 결제였는지도 알 수 없어요. 마켓 프로필이 있는 계정이면 마켓의 사용자별 현황에서 테스트 계정으로 표시해 뺄 수 있어요.</p>
      </div></div>`.s;
    const form = $('#f', el), wide = $('#tw', el);
    form.addEventListener('submit', (e) => { e.preventDefault(); f.q = form.q.value.trim(); f.page = 1; table(); });
    form.state.addEventListener('change', () => { f.state = form.state.value; f.page = 1; table(); });
    wide.addEventListener('click', (e) => {
      const id = e.target.closest('tr[data-id]')?.dataset.id;
      if (!id || e.target.closest('a') || (String(getSelection()) && !e.target.closest('button'))) return; // a number is being copied
      if (!open.delete(id)) open.add(id);
      table();
    });
    const [edges, stop] = sideways(wide);
    shade = edges;
    off.push(stop);
  }

  function table() {
    const wide = $('#tw', el), q = f.q.toLowerCase();
    const has = ({ p, u, product }) => `${u.name} ${u.nickname} ${p.uid} ${product} ${p.title} ${p.log.map((e) => e.orderId || '').join(' ')}`.toLowerCase().includes(q) || (u.email || '').toLowerCase().startsWith(q);
    const rows = sortLines(lines.filter((x) => (f.state === 'all' || x.state === f.state) && (!q || has(x))), f.sort);
    f.page = Math.min(f.page, Math.max(1, Math.ceil(rows.length / PAGE)));
    const hidden = shown.payments.length - lines.length;
    $('#top', el).innerHTML = html`<span>구독·구매 <b>${num(rows.length)}</b>건${hidden ? html` <span class="muted small">· 테스트와 관리자 것 ${num(hidden)}건은 뺐어요 (맨 위 '테스트 계정 수치'를 켜면 보여요)</span>` : ''}</span>`.s;
    const at = wide.contains(document.activeElement) && document.activeElement, row = at && at.closest('tr[data-id]');
    const focus = row ? `tr[data-id="${CSS.escape(row.dataset.id)}"] ${at.tagName}` : at && at.dataset.sort ? `th[data-sort="${at.dataset.sort}"]` : '';
    wide.innerHTML = html`<table class="tbl tbl-wide"><caption class="sr-only">결제한 사람, ${COLUMNS.map((c) => c.label).join(', ')}</caption>
      <thead><tr><th scope="col" class="l" data-sort="title">결제한 사람</th>${COLUMNS.map((c) => html`<th scope="col" data-sort="${c.k}">${c.label}</th>`)}</tr></thead>
      <tbody>${rows.length ? rows.slice((f.page - 1) * PAGE, f.page * PAGE).map((x) => html`<tr class="link" data-id="${x.p.id}">${nameCell(x)}${COLUMNS.map((c) => html`<td class="${c.r ? 'r' : 'num'}">${c.cell(x)}</td>`)}</tr>
        ${open.has(x.p.id) ? html`<tr class="vdetail"><td colspan="${COLUMNS.length + 1}">${story(x)}</td></tr>` : ''}`)
      : html`<tr class="tbl-empty"><td colspan="${COLUMNS.length + 1}">${lines.length ? empty('조건에 맞는 결제가 없어요', '', 'search') : empty('아직 결제가 없어요', '결제가 들어오면 바로 나와요.', 'card')}</td></tr>`}</tbody></table>`.s;
    bindSort($('table', wide), f.sort, () => { f.page = 1; table(); });
    if (focus) $(focus, wide)?.focus({ preventScroll: true });
    $('#pg', el).replaceChildren(pager(rows.length, f.page, PAGE, (p) => { f.page = p; table(); }));
    shade();
  }

  /** The numbers and the table anew. What is being read stays where it is on the screen when a row comes in above it; at the
   *  top of the list the new row is what is to be seen. */
  function draw(data) {
    if (!shade) frame();
    shown = data;
    lines = data.payments.map((p) => lineOf(p, data.people)).filter((x) => ctx.includeTest() || !x.test);
    const under = $('.header').offsetHeight, rows = $$('#tw tbody tr', el), at = rows.findIndex((r) => r.getBoundingClientRect().bottom > under);
    const row = at > 0 && (rows[at].dataset.id ? rows[at] : rows[at - 1]), was = row && row.getBoundingClientRect().top; // a history goes with its row
    $('#tiles', el).innerHTML = tiles(lines).s;
    table();
    const now = row && $(`#tw tr[data-id="${CSS.escape(row.dataset.id)}"]`, el);
    if (now) window.scrollBy(0, now.getBoundingClientRect().top - was);
  }
  function tell({ data, error, link }) {
    if (data && data !== shown) draw(data);
    if (!data && error) { el.innerHTML = errorBox(error, '결제를 불러오지 못했어요').s; shade = null; }
    if (shown) {
      const notes = [error && errorBox(error, `새로 불러오지 못했어요. ${dateTime(shown.at)}에 받은 내용이에요`),
        shown.accounts !== 'ok' && html`<div class="notice notice-warn"><p>서버에 Firebase 계정 목록을 읽는 권한이 없어서 이름과 이메일을 아직 알 수 없어요. 할 일은 개요의 사용자별 현황에 나와요.</p></div>`,
        shown.partial && html`<div class="notice notice-warn"><p>한 번에 읽을 수 있는 양을 넘어서 오래된 결제나 이름이 빠졌어요.</p></div>`].filter(Boolean);
      $('#notes', el).innerHTML = html`${notes}`.s;
    }
    const when = latest(lines.flatMap((x) => x.p.log.map((e) => e.noted)));
    $('#live').className = `live ${link}`;
    $('#live').textContent = { on: `실시간${when ? ` · 마지막 변경 ${dateTime(when)}` : ''}`, wait: '실시간으로 연결하는 중이에요', off: '실시간 연결이 끊겼어요. 잠시 뒤에 다시 연결해요' }[link];
    look();
  }
  const look = () => { if (shown && !document.hidden) live.look(); }; // who is on another tab has not seen it yet
  const back = () => { if (!document.hidden) { live.fresh(); look(); } };
  document.addEventListener('visibilitychange', back);
  const hourly = setInterval(back, 3600_000); // a pass that ran out and a new month say nothing
  off.push(live.on(tell), live.open(), () => { document.removeEventListener('visibilitychange', back); clearInterval(hourly); });
  return { update() {}, cleanup() { off.forEach((stop) => stop()); } };
}
