// 정산: every creator's paid sales, month by month.
//   판매가 − 부가세(1/11) − 스토어 수수료 − 플랫폼 수수료 = 정산 대상 → 개인 판매자는 원천징수(3.3%)를 뺀 금액을 지급
// A month is paid on the pay day of the next month once the unpaid total reaches the minimum;
// less carries over. "지급 완료 처리" records the payout in settlements/{uid}_{yyyy-mm}.
// The same arithmetic runs in the app (core-d: mobile/lib/services/settlement.dart).
import { html, raw, num, won, dateTime, badge, loading, empty, errorBox, toast, dialog, shortId, $, $$ } from '../ui.js';
import { ms, dropTest } from '../data.js';

const DEFAULTS = { storeFeePct: 15, platformFeePct: 10, withholdPct: 3.3, minPayout: 10000, payDay: 15 };
const monthOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

export function compute(sales, records, policy, individual, nowMonth) {
  const by = {};
  for (const s of sales) { const m = (by[monthOf(ms(s.at))] ||= { month: monthOf(ms(s.at)), count: 0, gross: 0 }); m.count++; m.gross += s.price; }
  by[nowMonth] ||= { month: nowMonth, count: 0, gross: 0 };
  const paid = new Map(records.map((r) => [r.month, r]));
  let carry = 0;
  return Object.values(by).sort((a, b) => a.month.localeCompare(b.month)).map((m) => {
    m.vat = Math.round(m.gross / 11);
    const supply = m.gross - m.vat;
    m.storeFee = Math.round(supply * policy.storeFeePct / 100);
    const afterStore = supply - m.storeFee;
    m.platformFee = Math.round(afterStore * policy.platformFeePct / 100);
    m.fee = m.vat + m.storeFee + m.platformFee;
    const base = afterStore - m.platformFee;
    m.tax = individual ? Math.floor(base * policy.withholdPct / 100) : 0;
    m.payout = base - m.tax;
    const rec = paid.get(m.month);
    if (rec) { m.status = 'paid'; m.paidAmount = rec.amount; carry = 0; }
    else if (m.month === nowMonth) m.status = 'open';
    else {
      const pool = carry + m.payout;
      if (m.payout === 0 && carry === 0) m.status = 'paid', m.paidAmount = 0;
      else if (pool >= policy.minPayout) { m.status = 'due'; m.pool = pool; carry = 0; }
      else { m.status = 'carry'; carry = pool; }
    }
    return m;
  });
}

export function render(el, params, ctx) {
  let alive = true;
  ctx.setHead({ title: '정산', desc: ctx.route.desc, crumbs: [['정산']] });
  (async () => {
    el.innerHTML = loading().s;
    let data, records, policy;
    try {
      [data, records, policy] = await Promise.all([ctx.api.listAll(), ctx.api.listSettlements(), ctx.api.getSettlementPolicy()]);
    } catch (e) { if (alive) el.innerHTML = errorBox(e).s; return; }
    if (!alive) return;
    policy = { ...DEFAULTS, ...policy };
    const d = dropTest(data, ctx.includeTest());
    // seller type (개인/사업자) decides the withholding; it sits in each creator's private profile
    const kind = {};
    await Promise.all(d.profiles.filter((p) => p.role === 'creator').map(async (p) => {
      try { kind[p.id] = (await ctx.api.getPrivate(p.id))?.sellerType === 'business' ? 'business' : 'individual'; } catch (e) { kind[p.id] = 'individual'; }
    }));
    const nowMonth = monthOf(Date.now());

    function rowsFor() {
      const creators = d.profiles.filter((p) => p.role === 'creator');
      return creators.map((p) => {
        const sales = d.purchases.filter((x) => x.kind === 'pattern' && x.creatorUid === p.id && x.price > 0 && x.uid !== p.id && !x.refunded);
        const recs = records.filter((r) => r.creatorUid === p.id);
        const individual = kind[p.id] !== 'business';
        const months = compute(sales, recs, policy, individual, nowMonth);
        return { p, months, gross: months.reduce((a, m) => a + m.gross, 0), count: months.reduce((a, m) => a + m.count, 0),
          due: months.filter((m) => m.status === 'due').reduce((a, m) => a + m.pool, 0),
          open: months.filter((m) => m.status === 'open').reduce((a, m) => a + m.payout, 0),
          paid: months.reduce((a, m) => a + (m.paidAmount || 0), 0) };
      }).filter((r) => r.gross > 0 || r.months.some((m) => m.status !== 'open')).sort((a, b) => b.due - a.due || b.gross - a.gross);
    }

    const draw = () => {
      const rows = rowsFor();
      const totalDue = rows.reduce((a, r) => a + r.due, 0);
      el.innerHTML = html`<div class="stack">
        <section class="kpis">
          <div class="kpi"><span class="label">지급 예정 합계</span><b class="value">${won(totalDue)}</b></div>
          <div class="kpi"><span class="label">이번 달 집계 중</span><b class="value">${won(rows.reduce((a, r) => a + r.open, 0))}</b></div>
          <div class="kpi"><span class="label">지급 완료 누적</span><b class="value">${won(rows.reduce((a, r) => a + r.paid, 0))}</b></div>
        </section>

        <section class="box"><div class="box-head"><h2>판매자별 정산</h2><span class="desc">지급 예정 = 지난달까지의 금액 중 최소 지급액을 넘은 것 (이월분 포함)</span></div>
          <div class="tbl-wrap">${rows.length ? html`<table class="tbl" style="min-width:860px"><caption class="sr-only">판매자별 정산</caption>
            <thead><tr><th class="l">판매자</th><th>판매</th><th>총 매출</th><th>지급 예정</th><th>이번 달(집계 중)</th><th>지급 완료</th><th style="width:230px"></th></tr></thead>
            <tbody>${rows.map((r) => html`<tr>
              <td class="l"><b>${r.p.nickname || shortId(r.p.id)}</b></td>
              <td class="num">${num(r.count)}건</td><td class="num">${won(r.gross)}</td>
              <td class="num">${r.due ? html`<b>${won(r.due)}</b>` : '—'}</td>
              <td class="num">${won(r.open)}</td><td class="num">${won(r.paid)}</td>
              <td><div class="btn-row end">
                <button class="btn btn-tertiary btn-sm" data-act="acct" data-uid="${r.p.id}" type="button">계좌 보기</button>
                <button class="btn btn-primary btn-sm" data-act="pay" data-uid="${r.p.id}" type="button" ${r.due ? '' : raw('disabled')}>지급 완료 처리</button></div></td></tr>`)}</tbody></table>`
            : empty('아직 정산할 판매가 없어요', '유료 도안이 팔리면 여기에 나타나요', 'inbox')}</div>
          <div class="box-foot">개인 판매자는 원천징수 ${policy.withholdPct}%를 뺀 금액이 지급액이에요. 사업자 판매자는 세금 없이 계산돼요. 판매가에서 부가세(1/11)를 먼저 빼고 스토어·플랫폼 수수료를 계산해요. 환불은 아직 반영하지 않아요.</div></section>

        <section class="box"><div class="box-head"><h2>정산 규칙</h2><span class="desc">바꾸면 앱 판매자 센터의 안내와 계산에 바로 반영돼요.</span></div>
          <form class="box-body" id="pf"><div class="filters" style="background:none;border:0;padding:0">
            <label class="field"><span class="field-label">스토어 수수료 (%)</span><input class="input" name="store" type="number" step="0.1" min="0" max="50" value="${policy.storeFeePct}" style="width:130px"></label>
            <label class="field"><span class="field-label">플랫폼 수수료 (%)</span><input class="input" name="plat" type="number" step="0.1" min="0" max="50" value="${policy.platformFeePct}" style="width:130px"></label>
            <label class="field"><span class="field-label">원천징수 (%) 개인</span><input class="input" name="tax" type="number" step="0.1" min="0" max="30" value="${policy.withholdPct}" style="width:130px"></label>
            <label class="field"><span class="field-label">최소 지급액 (원)</span><input class="input" name="min" type="number" min="0" step="1000" value="${policy.minPayout}" style="width:150px"></label>
            <label class="field"><span class="field-label">지급일 (매달)</span><input class="input" name="day" type="number" min="1" max="28" value="${policy.payDay}" style="width:110px"></label>
            <button class="btn btn-primary" type="submit" style="height:44px">저장</button></div></form></section>

        <section class="box"><div class="box-head"><h2>지급 기록</h2><span class="desc">${num(records.length)}건</span></div>
          <div class="tbl-wrap">${records.length ? html`<table class="tbl" style="min-width:640px"><thead><tr><th class="l">지급 처리 시각</th><th class="l">판매자</th><th>대상 월</th><th>지급액</th></tr></thead>
            <tbody>${records.slice(0, 50).map((r) => { const p = data.profiles.find((x) => x.id === r.creatorUid); return html`<tr>
              <td class="l num nowrap">${dateTime(ms(r.paidAt))}</td><td class="l">${p?.nickname || shortId(r.creatorUid)}</td><td class="num">${r.month}</td><td class="num">${won(r.amount)}</td></tr>`; })}</tbody></table>`
            : empty('지급 기록이 없어요', '', 'inbox')}</div></section></div>`.s;
      wire(rows);
    };

    function wire(rows) {
      $('#pf', el).addEventListener('submit', async (e) => {
        e.preventDefault(); const f = e.target;
        const next = { storeFeePct: Number(f.store.value) || 0, platformFeePct: Number(f.plat.value) || 0, withholdPct: Number(f.tax.value) || 0,
          minPayout: Math.max(0, Number(f.min.value) || 0), payDay: Math.min(28, Math.max(1, Number(f.day.value) || 15)) };
        try { await ctx.api.saveSettlementPolicy(next); policy = next; toast('저장했어요'); draw(); } catch (err) { toast(`저장하지 못했어요: ${err.message || err.code}`, 'err'); }
      });
      el.querySelector('table')?.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-act]'); if (!b) return;
        const r = rows.find((x) => x.p.id === b.dataset.uid);
        try {
          if (b.dataset.act === 'acct') {
            const [acct, info] = await Promise.all([ctx.api.getPayout(r.p.id), ctx.api.getPrivate(r.p.id)]);
            await dialog({ title: `${r.p.nickname || r.p.id} 정산 계좌`, ok: '닫기', cancel: '복사', body: acct
              ? html`<p><b>${acct.bank}</b> ${acct.account}<br>예금주 ${acct.holder}</p><p class="muted small">${info?.sellerType === 'business' ? `사업자 · ${info.businessName || ''}` : '개인 판매자'} · ${info?.contactEmail || ''}</p>`
              : '아직 계좌를 등록하지 않았어요.' });
          } else {
            const info = await ctx.api.getPrivate(r.p.id);
            const individual = info?.sellerType !== 'business';
            const sales = d.purchases.filter((x) => x.kind === 'pattern' && x.creatorUid === r.p.id && x.price > 0 && x.uid !== r.p.id && !x.refunded);
            const months = compute(sales, records.filter((x) => x.creatorUid === r.p.id), policy, individual, nowMonth);
            const todo = months.filter((m) => m.status === 'due' || m.status === 'carry');
            const total = months.filter((m) => m.status === 'due').reduce((a, m) => a + m.pool, 0);
            if (!total) { toast('지급할 금액이 없어요'); return; }
            if (!(await dialog({ title: '지급 완료로 기록할까요?', ok: '기록', body: html`<p><b>${r.p.nickname}</b>님께 <b>${won(total)}</b>을 ${individual ? '(원천징수 후) ' : ''}이체한 뒤에 눌러 주세요.<br>대상: ${todo.map((m) => m.month).join(', ')}</p>` }))) return;
            await ctx.api.markPaid(r.p.id, todo.map((m) => ({ month: m.month, amount: m.status === 'due' ? m.pool : 0, count: m.count, gross: m.gross, note: individual ? '개인' : '사업자' })));
            toast('지급 완료로 기록했어요');
            records = await ctx.api.listSettlements(); draw();
          }
        } catch (err) { toast(`처리하지 못했어요: ${err.message || err.code}`, 'err'); }
      });
    }
    draw();
  })();
  return { cleanup() { alive = false; } };
}
