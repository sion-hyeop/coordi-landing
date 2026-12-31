// 프로모션 · 쿠폰: what the app's Pro paywall offers beyond the list price.
//  - config/promo   : "첫 결제 기간 무료" on/off, and a sale (percent off every plan until a date)
//  - coupons/{CODE} : codes users type in the app: 무료 N일 (free days),
//                     할인 N% (percent off the next payment, for one plan or any)
import { html, raw, num, date, dateTime, badge, loading, empty, errorBox, fold, icon, toast, dialog, $, $$ } from '../ui.js';
import { ms } from '../data.js';

const KIND = { free: '무료 이용', discount: '테스트 할인' };
const PLAN = { any: '모든 요금제', monthly: '1개월', yearly: '1년' };
const dayEnd = (s) => (s ? new Date(`${s}T23:59:59`).getTime() : 0);
const toInput = (v) => { const t = ms(v); if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function genCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  const r = crypto.getRandomValues(new Uint8Array(8));
  return [...r].map((n) => A[n % A.length]).join('');
}

const retired = c => c.kind === 'lifetime' || c.plan === 'lifetime';
// The web app reads the code from this address and opens 쿠폰 등록 with it filled in
// (core-d mobile/lib/features/pro/coupon_link.dart). The iPhone app takes no codes itself.
export const couponLink = (code) => `https://coordi.dev/?coupon=${encodeURIComponent(code)}`;
function summary(c) {
  if (c.kind === 'free') return `5 GB · ${num(c.days)}일 무료`;
  if (retired(c)) return '기존 1 GB 이용권';
  return `${PLAN[c.plan] || '모든 요금제'} ${num(c.pct)}% 할인`;
}
function state(c) {
  if (retired(c)) return badge('발급 종료', 'gray');
  const exp = ms(c.expiresAt);
  if (!c.active) return badge('중지', 'gray');
  if (exp && exp < Date.now()) return badge('기간 만료', 'danger');
  if (c.maxUses && c.used >= c.maxUses) return badge('소진', 'warn');
  return badge('사용 가능', 'success');
}

export function render(el, params, ctx) {
  let alive = true;
  ctx.setHead({ title: '프로모션 · 쿠폰', desc: ctx.route.desc, crumbs: [['프로모션 · 쿠폰']] });
  (async () => {
    el.innerHTML = loading().s;
    let coupons, promo;
    try { [coupons, promo] = await Promise.all([ctx.api.listCoupons(), ctx.api.getPromo()]); }
    catch (e) { if (alive) el.innerHTML = errorBox(e).s; return; }
    if (!alive) return;

    const draw = () => {
      el.innerHTML = html`<div class="stack">
        <section class="box"><div class="box-head"><h2>자동 프로모션</h2><span class="desc">개발용 설정이에요. 실제 스토어 결제에는 적용되지 않아요.</span></div>
          <form class="box-body" id="pf" style="display:grid;gap:18px">
            <label class="check" style="white-space:normal;align-items:flex-start"><input type="checkbox" name="first" ${promo.firstPeriodFree ? raw('checked') : ''}>
              <span><b>첫 결제 기간 무료</b> — 기존 테스트 빌드에서만 사용해요.</span></label>
            <div class="form-row">
              <label class="field"><span class="field-label">할인 이벤트 (%)</span><input class="input" name="pct" type="number" min="0" max="90" value="${promo.salePct || 0}"><span class="field-help">0이면 끔</span></label>
              <label class="field span-2"><span class="field-label">이벤트 이름 (앱에 보여요)</span><input class="input" name="label" maxlength="20" value="${promo.saleLabel || ''}" placeholder="예: 겨울 맞이 할인"></label>
              <label class="field"><span class="field-label">종료일</span><input class="input" name="until" type="date" value="${toInput(promo.saleUntil)}"><span class="field-help">비우면 계속</span></label>
            </div>
            <div class="btn-row"><button class="btn btn-primary" type="submit">저장</button><span class="muted small">출시 기념 300 MB 체험은 ‘공지 · 이벤트’에서 게시해 주세요.</span></div>
          </form></section>

        <section class="box"><div class="box-head"><h2>쿠폰 만들기</h2><span class="desc">5 GB 기간권 · 계정당 한 번</span></div>
          <form class="box-body" id="cf" style="display:grid;gap:16px">
            ${fold('쿠폰은 어디에서 쓰나요?', html`<p>웹과 Android 앱(1.4.5부터)의 프로필 › 쿠폰 등록에서 계정당 한 번 쓸 수 있어요. 5 GB 기간권이고, iPhone에서는 웹에서 등록한 뒤 같은 계정으로 써요. 할인 쿠폰은 테스트용이에요.</p>`)}
            <div class="form-row">
              <label class="field"><span class="field-label">종류</span><select class="select" name="kind">
                ${Object.entries(KIND).map(([v, l]) => html`<option value="${v}">${l}</option>`)}</select></label>
              <label class="field" data-for="free"><span class="field-label">무료 기간 (일)</span><input class="input" name="days" type="number" min="1" max="3650" value="30"></label>
              <label class="field" data-for="discount" hidden><span class="field-label">할인율 (%)</span><input class="input" name="pct" type="number" min="1" max="100" value="30"></label>
              <label class="field" data-for="discount" hidden><span class="field-label">대상</span><select class="select" name="plan">
                ${Object.entries(PLAN).map(([v, l]) => html`<option value="${v}">${l}</option>`)}</select></label>
            </div>
            <div class="form-row">
              <label class="field"><span class="field-label">코드</span><input class="input" name="code" maxlength="20" placeholder="비우면 자동 생성" style="text-transform:uppercase"></label>
              <label class="field"><span class="field-label">최대 사용 횟수</span><input class="input" name="max" type="number" min="0" value="1"><span class="field-help">0이면 무제한</span></label>
              <label class="field"><span class="field-label">만료일</span><input class="input" name="exp" type="date"><span class="field-help">비우면 없음</span></label>
              <label class="field grow"><span class="field-label">메모 (관리용)</span><input class="input" name="note" maxlength="60" placeholder="누구에게/무슨 행사"></label>
            </div>
            <div class="btn-row"><button class="btn btn-primary" type="submit">쿠폰 만들기</button></div>
          </form></section>

        <section class="box"><div class="box-head"><h2>쿠폰 목록</h2><span class="desc">${num(coupons.length)}개</span></div>
          <div class="tbl-wrap">${coupons.length ? html`<table class="tbl" style="min-width:820px"><caption class="sr-only">쿠폰 목록</caption>
            <thead><tr><th class="l">코드</th><th class="l">내용</th><th>사용</th><th>만료</th><th>상태</th><th class="l">메모</th><th style="width:290px"></th></tr></thead>
            <tbody>${coupons.map((c) => html`<tr>
              <td class="l"><b style="font-family:ui-monospace,monospace;letter-spacing:.5px;white-space:nowrap">${c.id}</b></td>
              <td class="l">${badge(retired(c) ? '이전 상품' : KIND[c.kind] || c.kind, c.kind === 'discount' ? 'info' : 'success')} ${summary(c)}</td>
              <td class="num">${num(c.used)} / ${c.maxUses ? num(c.maxUses) : '∞'}</td>
              <td class="num">${ms(c.expiresAt) ? date(ms(c.expiresAt)) : '—'}</td>
              <td>${state(c)}</td>
              <td class="l">${c.note || ''}</td>
              <td><div class="btn-row end">
                ${retired(c) ? '' : html`<button class="btn btn-tertiary btn-sm" data-act="copy" data-code="${c.id}" type="button">복사</button>
                <button class="btn btn-tertiary btn-sm" data-act="link" data-code="${c.id}" type="button" title="열면 웹에서 이 코드가 채워진 쿠폰 등록 창이 떠요. 앱에서 코드를 받지 않는 iPhone 사용자에게 보내요.">링크 복사</button>
                <button class="btn btn-tertiary btn-sm" data-act="toggle" data-code="${c.id}" type="button">${c.active ? '중지' : '다시 켜기'}</button>`}
                <button class="btn btn-danger-line btn-sm" data-act="del" data-code="${c.id}" type="button">삭제</button></div></td></tr>`)}</tbody></table>`
            : empty('아직 쿠폰이 없어요', '위에서 만들어 보세요', 'inbox')}</div></section>
      </div>`.s;
      wire();
    };

    function wire() {
      const pf = $('#pf', el);
      pf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const next = { firstPeriodFree: pf.first.checked, salePct: Math.max(0, Math.min(90, Number(pf.pct.value) || 0)),
          saleLabel: pf.label.value.trim(), saleUntil: dayEnd(pf.until.value) };
        try { await ctx.api.savePromo(next); promo = next; toast('저장했어요'); } catch (err) { toast(`저장하지 못했어요: ${err.message || err.code}`, 'err'); }
      });
      const cf = $('#cf', el);
      const sync = () => $$('[data-for]', cf).forEach((n) => { n.hidden = n.dataset.for !== cf.kind.value; });
      cf.kind.addEventListener('change', sync); sync();
      cf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const kind = cf.kind.value;
        if (!Object.hasOwn(KIND, kind) || (kind === 'discount' && !Object.hasOwn(PLAN, cf.plan.value))) return;
        const code = (cf.code.value.trim().toUpperCase() || genCode()).replace(/[^A-Z0-9_-]/g, '');
        if (code.length < 4) { toast('코드는 영문·숫자 4자 이상이어야 해요', 'err'); return; }
        const c = { code, kind, maxUses: Math.max(0, Number(cf.max.value) || 0), expiresAt: dayEnd(cf.exp.value), note: cf.note.value.trim() };
        if (kind === 'free') c.days = Math.max(1, Number(cf.days.value) || 0);
        if (kind === 'discount') { c.pct = Math.max(1, Math.min(100, Number(cf.pct.value) || 0)); c.plan = cf.plan.value; }
        try {
          await ctx.api.createCoupon(c);
          toast(`쿠폰 ${code}을 만들었어요`);
          coupons = await ctx.api.listCoupons(); draw();
        } catch (err) { toast(`만들지 못했어요: ${err.message || err.code}`, 'err'); }
      });
      el.querySelector('table')?.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-act]'); if (!b) return;
        const code = b.dataset.code; const c = coupons.find((x) => x.id === code);
        try {
          if (b.dataset.act === 'copy') { await navigator.clipboard.writeText(code); toast('코드를 복사했어요'); }
          if (b.dataset.act === 'link') { await navigator.clipboard.writeText(couponLink(code)); toast('링크를 복사했어요'); }
          if (b.dataset.act === 'toggle') { await ctx.api.setCouponActive(code, !c.active); c.active = !c.active; draw(); }
          if (b.dataset.act === 'del') {
            if (!(await dialog({ title: '쿠폰을 삭제할까요?', body: html`<b>${code}</b> 코드와 사용 기록이 지워져요. 이미 받은 혜택은 그대로예요.`, ok: '삭제', danger: true }))) return;
            await ctx.api.deleteCoupon(code); coupons = coupons.filter((x) => x.id !== code); draw();
          }
        } catch (err) { toast(`처리하지 못했어요: ${err.message || err.code}`, 'err'); }
      });
    }
    draw();
  })();
  return { cleanup() { alive = false; } };
}
