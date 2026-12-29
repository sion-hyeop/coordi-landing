// 이용권 지급: the plan for everybody who signed up by some day, put straight into their accounts. First [대상 확인], which
// writes nothing, then [지급]. The media Worker does both (core-d: mobile/server/media-worker/src/gifts.js).
import { html, raw, num, dateTime, badge, loading, empty, errorBox, toast, dialog, $ } from '../ui.js';

const UNIT = { month: '개월', day: '일' };
const MOST = { month: 12, day: 365 };

/** Today in Korea, as a date field writes it. */
export const today = (now = Date.now()) => new Date(now + 9 * 3600_000).toISOString().slice(0, 10);
export const day = (d) => { const [y, m, n] = d.split('-').map(Number); return `${y}년 ${m}월 ${n}일`; };
export const lengthText = (g) => `${num(g.amount)}${UNIT[g.unit] || ''}`;
export const whoText = (g) => (!g.from ? `${day(g.to)}까지 가입` : g.from === g.to ? `${day(g.to)} 가입` : `${day(g.from)} ~ ${day(g.to)} 가입`);
/** Until when how many have it: the three most common days, and how many have another one. */
export function endsText(ends) {
  const rest = ends.slice(3).reduce((n, e) => n + e.count, 0);
  return ends.slice(0, 3).map((e) => `${day(e.day)}까지 ${num(e.count)}명`).join(', ') + (rest ? `, 그 외 ${num(rest)}명` : '');
}
/** What is wrong with the terms, or ''. */
export function problem({ name, from, to, amount, unit }, now = Date.now()) {
  if (!name) return '이름을 적어 주세요.';
  if (!to) return '언제까지 가입한 사람에게 줄지 골라 주세요.';
  if (to > today(now)) return '아직 오지 않은 날은 고를 수 없어요. 앞으로 가입할 사람에게는 지급하지 않아요.';
  if (from && from > to) return '가입일의 시작이 끝보다 늦어요.';
  if (!Number.isInteger(amount) || amount < 1 || amount > MOST[unit]) return `기간은 1~${MOST[unit]}${UNIT[unit]} 사이로 적어 주세요.`;
  return '';
}

export function render(el, params, ctx) {
  let alive = true, checked = null; // the terms that were looked at, with their id: any change makes them void
  ctx.setHead({ title: '이용권 지급', desc: ctx.route.desc, crumbs: [['이용권 지급']] });
  el.innerHTML = html`<div class="stack">
    <section class="box"><div class="box-head"><h2>지급하기</h2><span class="desc">플러스 보관함(5 GB, 도안 개수 제한 없음)을 계정에 바로 넣어요. 코드를 입력할 필요가 없고 자동 결제로 이어지지 않아요.</span></div>
      <form class="box-body" id="gf" style="display:grid;gap:16px" novalidate>
        <div class="form-row">
          <label class="field span-2"><span class="field-label">이름 (관리용)</span><input class="input" name="name" maxlength="60" placeholder="예: 봄맞이 감사 선물"><span class="field-help">사용자에게는 보이지 않아요</span></label>
          <label class="field"><span class="field-label">기간</span><input class="input" name="amount" type="number" min="1" step="1" value="1"></label>
          <label class="field"><span class="field-label">단위</span><select class="select" name="unit">${Object.entries(UNIT).map(([v, l]) => html`<option value="${v}">${l}</option>`)}</select></label>
          <label class="field span-2"><span class="field-label">가입일 시작</span><input class="input" name="from" type="date" max="${today()}"><span class="field-help">비우면 처음 가입한 사람부터</span></label>
          <label class="field span-2"><span class="field-label">가입일 끝</span><input class="input" name="to" type="date" max="${today()}"><span class="field-help">이 날까지 가입한 사람만 받아요. 그 뒤에 가입하면 받지 않아요</span></label>
        </div>
        <div class="btn-row"><button class="btn btn-secondary" type="submit" id="look">대상 확인</button><span class="muted small">확인만으로는 아무것도 지급되지 않아요.</span></div>
        <div id="found" class="stack" aria-live="polite"></div>
      </form>
      <div class="box-foot">앱에 알림이 뜨지 않아요. 알리려면 ‘공지 · 이벤트’에 공지를 올려 주세요. 이용권이 있는 동안에는 구독을 새로 시작할 수 없고, 이미 구독 중인 사람의 자동 결제는 멈추지 않아요.</div></section>
    <section class="box"><div class="box-head"><h2>지급 기록</h2></div><div id="past">${loading()}</div></section>
  </div>`.s;
  const form = $('#gf', el), found = $('#found', el), past = $('#past', el), look = $('#look', el);
  const terms = () => ({ name: form.name.value.trim(), from: form.from.value, to: form.to.value, amount: Number(form.amount.value), unit: form.unit.value });
  const forget = () => { checked = null; found.innerHTML = ''; };

  async function history() {
    let gifts;
    try { gifts = await ctx.api.listGifts(); } catch (e) { if (alive) past.innerHTML = errorBox(e).s; return; }
    if (!alive) return;
    past.innerHTML = (gifts.length ? html`<div class="tbl-wrap"><table class="tbl" style="min-width:820px"><caption class="sr-only">지급 기록</caption>
      <thead><tr><th class="l">이름</th><th class="l">대상</th><th>기간</th><th>받은 계정</th><th>지급한 때</th><th>지급한 관리자</th><th>상태</th></tr></thead>
      <tbody>${gifts.map((g) => html`<tr><td class="l"><b>${g.name}</b></td><td class="l">${whoText(g)}</td><td>${lengthText(g)}</td><td class="num">${num(g.count)}</td>
        <td class="num">${dateTime(g.at)}</td><td>${g.by || '—'}</td>
        <td>${g.done ? badge('완료', 'success') : html`<span class="btn-row" style="justify-content:center">${badge('멈춤', 'warn')}<button class="btn btn-tertiary btn-sm" type="button" data-on="${g.id}" title="아직 받지 못한 계정에만 이어서 지급해요">이어서 지급</button></span>`}</td></tr>`)}</tbody></table></div>`
      : empty('아직 지급한 기록이 없어요', '위에서 대상을 확인하고 지급해 보세요')).s;
  }

  function show(r) {
    if (!r.count) { found.innerHTML = html`<div class="notice notice-gray"><strong>그때 가입한 계정이 없어요</strong><p>가입일을 다시 골라 주세요.</p></div>`.s; return; }
    found.innerHTML = html`<div class="kpis">
        <div class="kpi"><span class="label">지급할 계정</span><span class="value">${num(r.count)}<small>명</small></span><span class="hint">${whoText(checked)}</span></div>
        <div class="kpi"><span class="label">바로 시작</span><span class="value">${num(r.count - r.later)}<small>명</small></span><span class="hint">지금 플러스가 아닌 계정</span></div>
        <div class="kpi"><span class="label">남은 기간 뒤에 더함</span><span class="value">${num(r.later)}<small>명</small></span><span class="hint">${r.renewing ? `자동 결제 중 ${num(r.renewing)}명 포함` : '이미 플러스인 계정'}</span></div>
      </div>
      <p>${endsText(r.ends)} 쓸 수 있어요.</p>
      ${r.again ? html`<div class="notice notice-warn"><strong>${num(r.again)}명은 전에도 지급받았어요</strong><p>그대로 지급하면 이 사람들의 기간이 더 늘어나요. 빼려면 가입일 시작을 바꿔 주세요.</p></div>` : ''}
      <div class="btn-row"><button class="btn btn-primary" type="button" id="give">${num(r.count)}명에게 ${lengthText(checked)} 지급</button></div>`.s;
  }

  async function check() {
    const t = terms(), wrong = problem(t);
    forget();
    if (wrong) { toast(wrong, 'err'); return; }
    look.disabled = true;
    found.innerHTML = loading('대상을 찾고 있어요').s;
    const mine = checked = { ...t, id: crypto.randomUUID() };
    try {
      const r = await ctx.api.previewGift(t);
      if (!alive || checked !== mine) return;
      mine.expect = r.count;
      show(r);
    } catch (e) {
      if (alive && checked === mine) { forget(); found.innerHTML = errorBox(e, '대상을 확인하지 못했어요').s; }
    } finally { look.disabled = false; }
  }

  /** Gives [gift], or goes on with it when it is only an id. */
  async function give(gift, button) {
    button.disabled = true;
    button.textContent = '지급하고 있어요…';
    try {
      const r = await ctx.api.giveGift(gift);
      if (!alive) return;
      toast(`${num(r.count)}명에게 지급했어요`);
      if (gift.expect) { forget(); form.reset(); }
    } catch (e) {
      if (!alive) return;
      if (e.status === 409 && gift.expect) { toast('그 사이에 대상이 바뀌어서 지급하지 않았어요. 다시 확인해 주세요.', 'err', 6000); await check(); }
      else { forget(); toast('끝까지 됐는지 확인하지 못했어요. 아래 지급 기록을 봐 주세요.', 'err', 8000); }
    }
    await history();
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); check(); });
  form.addEventListener('input', forget);
  found.addEventListener('click', async (e) => {
    const b = e.target.closest('#give'), gift = checked;
    if (!b || !gift?.expect) return;
    const ok = await dialog({ title: `${num(gift.expect)}명에게 ${lengthText(gift)}을 지급할까요?`, ok: '지급',
      body: html`<b>${gift.name}</b><br>${whoText(gift)}한 계정에 바로 들어가요. 지급한 뒤에는 이 화면에서 되돌릴 수 없어요.` });
    if (ok && alive && checked === gift) give(gift, b);
  });
  past.addEventListener('click', (e) => { const b = e.target.closest('[data-on]'); if (b) give({ id: b.dataset.on }, b); });
  history();
  return { cleanup() { alive = false; } };
}
