// 정산: every creator's paid sales, month by month.
//   판매가 − 부가세(1/11) − 결제 수수료 − 플랫폼 수수료 = 정산 대상 → 개인 판매자는 원천징수(3.3%)를 뺀 금액을 지급
//   결제 수수료: 앱(애플·구글) 판매는 스토어 수수료, 웹(coordi.dev, 토스페이먼츠) 판매는 웹 결제 수수료
// A month is paid on the pay day of the next month once the unpaid total reaches the minimum;
// less carries over. "지급 완료 처리" records the payout in settlements/{uid}_{yyyy-mm}.
// The same arithmetic runs in the app (core-d: mobile/lib/services/settlement.dart).
import { html, raw, num, won, dateTime, badge, loading, empty, errorBox, toast, dialog, shortId, $, $$ } from '../ui.js';
import { ms, dropTest } from '../data.js';

const DEFAULTS = { storeFeePct: 15, webFeePct: 3.4, platformFeePct: 10, withholdPct: 3.3, minPayout: 10000, payDay: 15 };
const monthOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

export function compute(sales, records, policy, individual, nowMonth) {
  const by = {};
  for (const s of sales) {
    const m = (by[monthOf(ms(s.at))] ||= { month: monthOf(ms(s.at)), count: 0, gross: 0, grossWeb: 0 });
    m.count++; m.gross += s.price;
    if (s.platform === 'web') m.grossWeb += s.price; // sold on the web: card fee instead of the store's
  }
  by[nowMonth] ||= { month: nowMonth, count: 0, gross: 0, grossWeb: 0 };
  const webPct = policy.webFeePct ?? DEFAULTS.webFeePct;
  const paid = new Map(records.map((r) => [r.month, r]));
  let carry = 0;
  return Object.values(by).sort((a, b) => a.month.localeCompare(b.month)).map((m) => {
    // the same split as the app (settlement.dart): VAT and the payment fee per channel
    const grossApp = m.gross - m.grossWeb;
    const vatApp = Math.round(grossApp / 11), vatWeb = Math.round(m.grossWeb / 11);
    m.vat = vatApp + vatWeb;
    const supply = m.gross - m.vat;
    m.storeFee = Math.round((grossApp - vatApp) * policy.storeFeePct / 100) + Math.round((m.grossWeb - vatWeb) * webPct / 100);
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

// ---------- 정산 구조 안내 (for admins who have never run a store) ----------
function guide(policy) {
  const ex = (price, individual) => compute([{ at: Date.now(), price }], [], policy, individual, monthOf(Date.now()))[0];
  const a = ex(5000, true);
  const b = ex(5000, false);
  const pct = (v) => `${Math.round(v / 5) / 10}%`; // share of 5,000원, one decimal
  const step = (cls, label, amount, note) => html`<li class="sg-step ${cls}"><span class="sg-l">${label}</span><b class="sg-v">${amount}</b>${note ? html`<span class="sg-n">${note}</span>` : ''}</li>`;
  const node = (who, what, sub) => html`<div class="sg-node"><b>${who}</b><span>${what}</span>${sub ? html`<small>${sub}</small>` : ''}</div>`;
  return html`<details class="box sg">
    <summary class="box-head"><h2>정산은 어떻게 돌아가나요?</h2><span class="desc">돈의 흐름 · 수수료 · 일정 · 환불 · 매달 할 일 (펼쳐 보기)</span></summary>
    <div class="box-body sg-body">

      <section><h3>1. 돈이 움직이는 길</h3>
        <p class="muted">구매자가 낸 돈은 판매자에게 바로 가지 않아요. 애플·구글이 먼저 받고, 한 달 단위로 모아 코디에 보내고, 코디가 다시 판매자에게 보내요.</p>
        <div class="sg-flow">
          ${node('구매자', '앱에서 도안 결제', '애플/구글 결제창 · 카드는 스토어가 처리')}
          <span class="sg-arrow" aria-hidden="true">→</span>
          ${node('애플 · 구글 / 토스페이먼츠', '부가세와 결제 수수료를 떼고 보관', `앱 ${policy.storeFeePct}% · 웹 카드 ${policy.webFeePct ?? DEFAULTS.webFeePct}%`)}
          <span class="sg-arrow" aria-hidden="true">→</span>
          ${node('코디 (회사 계좌)', '플랫폼 수수료를 떼고 판매자별로 나눔', `수수료 ${policy.platformFeePct}% · 이 화면에서 계산`)}
          <span class="sg-arrow" aria-hidden="true">→</span>
          ${node('판매자 계좌', '관리자가 직접 이체', `개인은 ${policy.withholdPct}% 원천징수 후 · 매달 ${policy.payDay}일`)}
        </div>
        <p class="small muted">앱이 결제 결과를 서버(media.coordi.dev)로 보내면, 서버가 애플·구글에 진짜 결제인지 직접 물어본 뒤에만 구매 기록을 만들어요. 이 구매 기록이 정산의 출발점이에요.</p>
      </section>

      <section><h3>2. 5,000원짜리 도안 하나가 팔리면</h3>
        <div class="sg-cols">
          <div><p class="sg-cap">개인 판매자</p><ol class="sg-water">
            ${step('', '구매자가 낸 돈', won(5000), '부가세 포함 가격')}
            ${step('minus', '부가세 (판매가 ÷ 11)', `− ${won(a.vat)}`, '나라에 내는 세금, 수수료 계산 전에 먼저 빠져요')}
            ${step('minus', `스토어 수수료 ${policy.storeFeePct}%`, `− ${won(a.storeFee)}`, '부가세를 뺀 금액 기준')}
            ${step('minus', `코디 수수료 ${policy.platformFeePct}%`, `− ${won(a.platformFee)}`, '스토어 수수료를 뺀 금액 기준')}
            ${step('minus', `원천징수 ${policy.withholdPct}%`, `− ${won(a.tax)}`, '판매자 대신 코디가 세무서에 신고·납부')}
            ${step('total', '판매자가 받는 돈', won(a.payout), `판매가의 약 ${pct(a.payout)}`)}
          </ol></div>
          <div><p class="sg-cap">사업자 판매자</p><ol class="sg-water">
            ${step('', '구매자가 낸 돈', won(5000), '')}
            ${step('minus', '부가세', `− ${won(b.vat)}`, '')}
            ${step('minus', `스토어 수수료 ${policy.storeFeePct}%`, `− ${won(b.storeFee)}`, '')}
            ${step('minus', `코디 수수료 ${policy.platformFeePct}%`, `− ${won(b.platformFee)}`, '')}
            ${step('minus', '원천징수 없음', `− ${won(0)}`, '사업자는 세금계산서로 따로 처리')}
            ${step('total', '판매자가 받는 돈', won(b.payout), `판매가의 약 ${pct(b.payout)}`)}
          </ol></div>
        </div>
        <p class="small muted">위 숫자는 아래 '정산 규칙'에 저장된 수수료로 계산돼요. 규칙을 바꾸면 여기와 앱 판매자 센터가 같이 바뀌어요. 계산은 판매 건별이 아니라 한 달 합계로 하기 때문에 원 단위 반올림이 조금 다를 수 있어요.</p>
      </section>

      <section><h3>3. 일정: 판매부터 입금까지</h3>
        <ol class="sg-time">
          <li><b>M월 1일 ~ 말일</b><span>판매가 쌓여요. 판매자 센터와 이 화면에 '이번 달(집계 중)'으로 보여요.</span></li>
          <li><b>M+1월 1일</b><span>M월이 마감돼요. 최소 지급액(${won(policy.minPayout)}) 이상이면 '지급 예정', 모자라면 다음 달로 이월돼요.</span></li>
          <li><b>M+1월 15일경</b><span><b>구글</b>이 M월 판매분을 코디에 보내기 시작해요. 은행 도착까지 영업일 2~3일 더 걸려요.</span></li>
          <li><b>M+1월 ${policy.payDay}일</b><span>코디가 판매자에게 이체하고 '지급 완료 처리'를 눌러요.</span></li>
          <li class="warn"><b>M+1월 중순 ~ M+2월 중순</b><span><b>애플</b>은 애플 회계월(28일 또는 35일 단위)이 끝난 뒤 최대 45일 안에, 보통 33일쯤 뒤에 보내요. 그래서 <b>애플 판매분은 애플에서 돈을 받기 전에 판매자에게 먼저 주게 될 수 있어요.</b></span></li>
          <li><b>M+2월 10일까지</b><span>M+1월에 지급하며 떼어 둔 원천세를 홈택스에 신고·납부해요(지급한 달의 다음 달 10일). 세부는 세무사와 확인하세요.</span></li>
        </ol>
      </section>

      <section><h3>4. 인앱결제에서 생길 수 있는 문제</h3>
        <div class="tbl-wrap"><table class="tbl sg-tbl"><thead><tr><th class="l">상황</th><th class="l">무슨 일이 일어나나</th><th class="l">관리자가 할 일</th></tr></thead><tbody>
          <tr><td class="l">결제됐는데 도안·Pro가 안 열림</td><td class="l">서버 확인이 실패하면 앱은 스토어에 '완료'를 알리지 않아요. 다음에 앱을 열 때 스토어가 다시 넘겨주고 다시 확인해요.</td><td class="l">문의가 오면 사용자 화면에서 구매 기록이 있는지 확인. 없으면 서버 키 설정(구글 서비스 계정, 애플 API 키)을 확인.</td></tr>
          <tr><td class="l">구글: 3일 안에 완료 처리 안 됨</td><td class="l">구글은 3일 안에 승인되지 않은 결제를 자동으로 환불해요. 돈도, 판매 기록도 남지 않아요.</td><td class="l">서버 장애가 길어지면 생겨요. 서버가 살아 있는지 먼저 확인.</td></tr>
          <tr><td class="l">결제 중에 판매자가 가격을 바꿈</td><td class="l">결제한 가격 단계와 현재 가격이 다르면 서버가 거절해요(409). 스토어가 결국 환불해요.</td><td class="l">대개 저절로 정리돼요. 반복되면 판매자에게 가격 변경을 자주 하지 말라고 안내.</td></tr>
          <tr><td class="l">같은 결제를 다른 계정에서 사용</td><td class="l">결제 하나는 처음 확인한 계정에만 묶여요. 다른 계정은 거절돼요.</td><td class="l">계정을 바꾼 사용자 문의라면 원래 계정으로 로그인하도록 안내.</td></tr>
          <tr><td class="l">테스트 결제</td><td class="l">관리자 계정의 테스트 빌드 결제는 돈이 오가지 않아요(구매 기록에 '테스트' 표시).</td><td class="l">정산에는 기본으로 빠져요. 위쪽 '테스트 계정 포함'을 켜면 같이 보여요.</td></tr>
          <tr><td class="l">스토어 알림이 안 옴</td><td class="l">환불·해지가 늦게 반영될 수 있어요. 앱이 열릴 때 구매 복원으로 다시 확인해요.</td><td class="l">월말에 스토어 보고서와 이 화면 합계를 대조.</td></tr>
        </tbody></table></div>
      </section>

      <section><h3>5. 환불은 이렇게 처리돼요</h3>
        <div class="sg-flow sg-flow-sm">
          ${node('구매자', '스토어에 환불 요청', '구글: 48시간 안엔 직접 · 애플: 애플이 심사')}
          <span class="sg-arrow" aria-hidden="true">→</span>
          ${node('애플 · 구글', '환불 결정 후 서버에 알림', '코디가 거절할 수 없어요')}
          <span class="sg-arrow" aria-hidden="true">→</span>
          ${node('코디 서버', "구매 기록에 '환불' 표시", '도안 열람도 막혀요')}
          <span class="sg-arrow" aria-hidden="true">→</span>
          ${node('정산', '그 판매를 계산에서 뺌', '스토어도 코디 입금액에서 빼요')}
        </div>
        <ul class="sg-list">
          <li><b>지급 전에 환불</b>: 자동으로 빠져요. 할 일 없음.</li>
          <li><b>지급한 뒤에 환불</b>: 판매자는 이미 돈을 받았어요. 표에 <span class="badge badge-danger">지급 후 환불</span> 배지가 붙어요. <b>다음 이체 때 그 몫(판매자가 받았던 금액)을 직접 빼고 보내 주세요.</b> 아직 자동 차감은 없어요.</li>
          <li>애플은 몇 달 지난 결제도 환불해 줄 수 있어요. 그래서 지급 후 환불은 언제든 생길 수 있다고 보고, 판매자 약관에 '환불분은 다음 정산에서 차감'을 꼭 넣어 두세요.</li>
        </ul>
      </section>

      <section><h3>6. 매달 ${policy.payDay}일 전에 할 일</h3>
        <ol class="sg-check">
          <li>Play Console '수익 보고서', App Store Connect '지급 및 재무 보고서'의 지난달 금액을 이 화면 합계와 대조해요. 차이가 크면 지급을 멈추고 원인부터 찾아요.</li>
          <li>빨간 <b>지급 후 환불</b> 배지가 있는 판매자는 그만큼 빼고 이체할 금액을 정해요.</li>
          <li>'계좌 보기'로 예금주가 판매자 본인(사업자는 사업자 명의)인지 확인해요.</li>
          <li>이체한 뒤에 '지급 완료 처리'를 눌러요. 누르면 되돌리기 어려우니 꼭 이체 후에 눌러요.</li>
          <li>개인 판매자 원천세는 다음 달 10일까지 신고·납부하고, 지급명세서 제출 일정은 세무사와 확인해요.</li>
        </ol>
      </section>
    </div>
  </details>`;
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
    // Paid pattern sales of one creator. Test payments (method 'test', no money moved) count only
    // when the header checkbox includes test data; refunded sales never count.
    const isSale = (x, uid) => x.kind === 'pattern' && x.creatorUid === uid && x.price > 0 && x.uid !== uid
      && (x.method !== 'test' || ctx.includeTest());
    const salesOf = (uid) => d.purchases.filter((x) => isSale(x, uid) && !x.refunded);
    // refunds of sales in months already paid out: the creator was paid for them
    const refundedAfterPay = (uid, recs) => {
      const paid = new Set(recs.map((r) => r.month));
      return d.purchases.filter((x) => isSale(x, uid) && x.refunded && paid.has(monthOf(ms(x.at))));
    };

    function rowsFor() {
      const creators = d.profiles.filter((p) => p.role === 'creator');
      return creators.map((p) => {
        const sales = salesOf(p.id);
        const recs = records.filter((r) => r.creatorUid === p.id);
        const individual = kind[p.id] !== 'business';
        const months = compute(sales, recs, policy, individual, nowMonth);
        const late = refundedAfterPay(p.id, recs);
        return { p, months, late, lateGross: late.reduce((a, x) => a + x.price, 0), gross: months.reduce((a, m) => a + m.gross, 0), count: months.reduce((a, m) => a + m.count, 0),
          due: months.filter((m) => m.status === 'due').reduce((a, m) => a + m.pool, 0),
          open: months.filter((m) => m.status === 'open').reduce((a, m) => a + m.payout, 0),
          paid: months.reduce((a, m) => a + (m.paidAmount || 0), 0) };
      }).filter((r) => r.gross > 0 || r.late.length || r.months.some((m) => m.status !== 'open')).sort((a, b) => b.due - a.due || b.gross - a.gross);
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
              <td class="l"><b>${r.p.nickname || shortId(r.p.id)}</b>${r.late.length ? html` <span title="이미 지급한 달의 판매가 나중에 환불됐어요. 다음 지급액에서 직접 빼 주세요.">${badge(`지급 후 환불 ${r.late.length}건 · ${won(r.lateGross)}`, 'danger')}</span>` : ''}</td>
              <td class="num">${num(r.count)}건</td><td class="num">${won(r.gross)}</td>
              <td class="num">${r.due ? html`<b>${won(r.due)}</b>` : '—'}</td>
              <td class="num">${won(r.open)}</td><td class="num">${won(r.paid)}</td>
              <td><div class="btn-row end">
                <button class="btn btn-tertiary btn-sm" data-act="acct" data-uid="${r.p.id}" type="button">계좌 보기</button>
                <button class="btn btn-primary btn-sm" data-act="pay" data-uid="${r.p.id}" type="button" ${r.due ? '' : raw('disabled')}>지급 완료 처리</button></div></td></tr>`)}</tbody></table>`
            : empty('아직 정산할 판매가 없어요', '유료 도안이 팔리면 여기에 나타나요', 'inbox')}</div>
          <div class="box-foot">개인 판매자는 원천징수 ${policy.withholdPct}%를 뺀 금액이 지급액이에요. 사업자 판매자는 세금 없이 계산돼요. 판매가에서 부가세(1/11)를 먼저 빼고 결제 수수료(앱 판매는 스토어 ${policy.storeFeePct}%, 웹 판매는 ${policy.webFeePct ?? DEFAULTS.webFeePct}%)와 플랫폼 수수료를 계산해요. 환불된 판매는 빠져요. 이미 지급한 달의 판매가 나중에 환불되면 빨간 배지로 표시돼요(자동 차감은 아직 없어요).${ctx.includeTest() ? ' 지금은 테스트 결제도 포함해 보여요.' : ''}</div></section>

        <section class="box"><div class="box-head"><h2>정산 규칙</h2><span class="desc">바꾸면 앱 판매자 센터의 안내와 계산에 바로 반영돼요.</span></div>
          <form class="box-body" id="pf"><div class="filters" style="background:none;border:0;padding:0">
            <label class="field"><span class="field-label">스토어 수수료 (%)</span><input class="input" name="store" type="number" step="0.1" min="0" max="50" value="${policy.storeFeePct}" style="width:130px"></label>
            <label class="field"><span class="field-label">웹 결제 수수료 (%)</span><input class="input" name="web" type="number" step="0.1" min="0" max="50" value="${policy.webFeePct ?? DEFAULTS.webFeePct}" style="width:130px"></label>
            <label class="field"><span class="field-label">플랫폼 수수료 (%)</span><input class="input" name="plat" type="number" step="0.1" min="0" max="50" value="${policy.platformFeePct}" style="width:130px"></label>
            <label class="field"><span class="field-label">원천징수 (%) 개인</span><input class="input" name="tax" type="number" step="0.1" min="0" max="30" value="${policy.withholdPct}" style="width:130px"></label>
            <label class="field"><span class="field-label">최소 지급액 (원)</span><input class="input" name="min" type="number" min="0" step="1000" value="${policy.minPayout}" style="width:150px"></label>
            <label class="field"><span class="field-label">지급일 (매달)</span><input class="input" name="day" type="number" min="1" max="28" value="${policy.payDay}" style="width:110px"></label>
            <button class="btn btn-primary" type="submit" style="height:44px">저장</button></div></form></section>

        <section class="box"><div class="box-head"><h2>지급 기록</h2><span class="desc">${num(records.length)}건</span></div>
          <div class="tbl-wrap">${records.length ? html`<table class="tbl" style="min-width:640px"><thead><tr><th class="l">지급 처리 시각</th><th class="l">판매자</th><th>대상 월</th><th>지급액</th></tr></thead>
            <tbody>${records.slice(0, 50).map((r) => { const p = data.profiles.find((x) => x.id === r.creatorUid); return html`<tr>
              <td class="l num nowrap">${dateTime(ms(r.paidAt))}</td><td class="l">${p?.nickname || shortId(r.creatorUid)}</td><td class="num">${r.month}</td><td class="num">${won(r.amount)}</td></tr>`; })}</tbody></table>`
            : empty('지급 기록이 없어요', '', 'inbox')}</div></section>
        ${guide(policy)}</div>`.s;
      wire(rows);
    };

    function wire(rows) {
      $('#pf', el).addEventListener('submit', async (e) => {
        e.preventDefault(); const f = e.target;
        const next = { storeFeePct: Number(f.store.value) || 0, webFeePct: Number(f.web.value) || 0, platformFeePct: Number(f.plat.value) || 0, withholdPct: Number(f.tax.value) || 0,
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
            const sales = salesOf(r.p.id);
            const months = compute(sales, records.filter((x) => x.creatorUid === r.p.id), policy, individual, nowMonth);
            // carry months before the last due month were added into its pool; later ones still wait
            const lastDue = months.filter((m) => m.status === 'due').map((m) => m.month).pop() || '';
            const todo = months.filter((m) => m.status === 'due' || (m.status === 'carry' && m.month < lastDue));
            const total = months.filter((m) => m.status === 'due').reduce((a, m) => a + m.pool, 0);
            if (!total) { toast('지급할 금액이 없어요'); return; }
            const late = refundedAfterPay(r.p.id, records.filter((x) => x.creatorUid === r.p.id));
            if (!(await dialog({ title: '지급 완료로 기록할까요?', ok: '기록', body: html`<p><b>${r.p.nickname}</b>님께 <b>${won(total)}</b>을 ${individual ? '(원천징수 후) ' : ''}이체한 뒤에 눌러 주세요.<br>대상: ${todo.map((m) => m.month).join(', ')}</p>${late.length
              ? html`<p class="notice notice-danger" style="margin-top:10px"><strong>지급 후 환불 ${late.length}건 (판매가 ${won(late.reduce((a, x) => a + x.price, 0))})</strong>이미 지급한 달의 판매가 환불됐어요. 그 몫만큼 이번 이체액에서 빼고 보냈는지 확인해 주세요.</p>` : ''}` }))) return;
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
