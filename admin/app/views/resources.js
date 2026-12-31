// 리소스 사용량 (for developers): how much of each free allowance Coordi uses today and this week —
// Firestore (Firebase, Blaze plan since 30 December 2026: past the daily free allowance it goes on and costs), Cloudflare (Workers, Workers AI, R2) and the GA Data API quota.
// Numbers come from the media Worker (GET /admin/usage; core-d mobile/server/media-worker/src/usage.js).
import { html, num, bytes, dateTime, ago, badge, loading, errorBox, fold, icon, $ } from '../ui.js';

const FB_USAGE = 'https://console.firebase.google.com/project/core-d-7ef1e/firestore/databases/-default-/usage';
const CF_DASH = 'https://dash.cloudflare.com/94f8aa917eca4f7e634ae0f00f0210c2';
const CF_TOKENS = 'https://dash.cloudflare.com/profile/api-tokens';
const GA_URL = 'https://analytics.google.com/analytics/web/#/p563224271/reports/intelligenthome';

const pctOf = (v, max) => (max ? Math.min(100, (v / max) * 100) : 0);
const tone = (p) => (p >= 90 ? 'danger' : p >= 70 ? 'warn' : 'ok');

/** One allowance: label, used / limit, a bar that turns amber at 70% and red at 90%. */
function meter(label, used, limit, fmt = num, note = '') {
  const p = pctOf(used, limit);
  return html`<div class="rmeter rmeter-${tone(p)}">
    <div class="rmeter-top"><span class="rmeter-l">${label}</span><span class="rmeter-v"><b>${fmt(used)}</b> / ${fmt(limit)} <span class="muted">(${p < 1 && used > 0 ? '<1' : Math.round(p)}%)</span></span></div>
    <div class="rmeter-bar" role="meter" aria-valuemin="0" aria-valuemax="${limit}" aria-valuenow="${used}" aria-label="${label}"><span style="width:${p}%"></span></div>
    ${note ? html`<p class="rmeter-n">${note}</p>` : ''}</div>`;
}

/** Last 7 days as small bars per series. rows: [{day, a, b, …}] */
function week(rows, cols) {
  const max = Object.fromEntries(cols.map(([k]) => [k, Math.max(1, ...rows.map((r) => r[k] || 0))]));
  return html`<div class="tbl-wrap"><table class="tbl rweek"><thead><tr><th class="l">날짜</th>${cols.map(([, l]) => html`<th class="l">${l}</th>`)}</tr></thead>
    <tbody>${rows.map((r) => html`<tr><td class="l num nowrap">${r.day.slice(5).replace('-', '.')}</td>${cols.map(([k, , limit]) => html`<td class="l">
      <span class="rmini"><span style="width:${pctOf(r[k] || 0, limit || max[k])}%" class="${limit && pctOf(r[k] || 0, limit) >= 70 ? 'hot' : ''}"></span></span> <span class="num">${num(Math.round(r[k] || 0))}</span></td>`)}</tr>`)}</tbody></table></div>`;
}

export function render(el, params, ctx) {
  let alive = true;
  (async () => {
    el.innerHTML = loading('사용량을 불러오는 중이에요').s;
    let u;
    try { u = await ctx.api.getUsage(); } catch (e) { if (alive) el.innerHTML = errorBox(e, '사용량을 불러오지 못했어요').s; return; }
    if (!alive) return;
    const L = u.limits;
    const fs = u.firestore || {};
    const cf = u.cloudflare || {};
    const ga = u.ga || {};
    const live = u.r2 || {}; // counted live from the bucket by the Worker

    // ---- R2 (live) ----
    const FOLDERS = [['videos', '마켓 영상'], ['images', '마켓 사진'], ['patterns', '판매 도안 PDF'], ['library', '내 도안 PDF 백업']];
    const r2Box = live.error ? errorBox({ message: live.error }, 'R2 사용량을 읽지 못했어요') : live.bytes == null ? '' : (() => {
      const by = live.byFolder || {};
      const known = FOLDERS.map(([k]) => k);
      const other = Object.entries(by).filter(([k]) => !known.includes(k)).reduce((a, [, v]) => ({ bytes: a.bytes + v.bytes, objects: a.objects + v.objects }), { bytes: 0, objects: 0 });
      const rows = [...FOLDERS.map(([k, l]) => [l, by[k] || { bytes: 0, objects: 0 }]), ...(other.objects ? [['기타', other]] : [])];
      const left = Math.max(0, L.r2.storageBytes - live.bytes);
      return html`
        ${meter('저장 용량 (지금)', live.bytes, L.r2.storageBytes, (b) => bytes(b, 1000), html`파일 ${num(live.objects)}개 · 남은 무료 용량 <b>${bytes(left, 1000)}</b>${live.partial ? ' · 파일이 많아 일부만 셌어요' : ''}`)}
        <h3 class="rsub">종류별</h3>
        <div class="tbl-wrap"><table class="tbl rweek"><thead><tr><th class="l">종류</th><th class="l">용량</th><th class="l">파일 수</th></tr></thead>
          <tbody>${rows.map(([l, v]) => html`<tr><td class="l nowrap">${l}</td><td class="l"><span class="rmini"><span style="width:${pctOf(v.bytes, live.bytes || 1)}%"></span></span> <span class="num">${bytes(v.bytes, 1000)}</span></td><td class="l num">${num(v.objects)}</td></tr>`)}</tbody></table></div>`;
    })();

    // ---- Firestore ----
    const today = (fs.days || []).find((d) => d.day === fs.today) || { reads: 0, writes: 0, deletes: 0 };
    // on the free plan the numbers are a copy made from a developer's PC (tool/usage_snapshot.py)
    const snap = fs.snapshotAt ? Number(fs.snapshotAt) : 0;
    // collection time in the viewer's clock (the day buckets themselves are Pacific days)
    const d0 = new Date(snap);
    const when = snap ? `${String(d0.getMonth() + 1).padStart(2, '0')}.${String(d0.getDate()).padStart(2, '0')} ${d0.toTimeString().slice(0, 5)} 수집` : '오늘';
    const fsBox = fs.error ? errorBox({ message: fs.error }, 'Firestore 사용량을 읽지 못했어요') : html`
      ${meter(`문서 읽기 (${when})`, today.reads, L.firestore.reads)}
      ${meter(`문서 쓰기 (${when})`, today.writes, L.firestore.writes)}
      ${meter(`문서 삭제 (${when})`, today.deletes, L.firestore.deletes)}
      ${meter('저장 용량', fs.storageBytes || 0, L.firestore.storageBytes, bytes, '데이터 + 색인. PDF 원본은 저장하지 않아요(기기에만 있어요).')}
      <h3 class="rsub">최근 7일 (태평양 시간 기준 하루)</h3>
      ${week(fs.days || [], [['reads', '읽기', L.firestore.reads], ['writes', '쓰기', L.firestore.writes], ['deletes', '삭제', L.firestore.deletes]])}`;

    // ---- Cloudflare ----
    let cfBox;
    if (cf.missing) {
      cfBox = html`<div class="notice"><strong>${icon('info')} Cloudflare API 토큰을 넣으면 보여요</strong>
        <ol><li><a href="${CF_TOKENS}" target="_blank" rel="noopener">Cloudflare › 내 프로필 › API 토큰</a>에서 <b>토큰 생성 → 사용자 지정 토큰</b>을 고르세요.</li>
          <li>권한: <b>계정 · Account Analytics · 읽기</b> 하나만 넣고, 계정은 coordi.dev가 있는 계정(L50227697…)을 고르세요.</li>
          <li>만든 토큰을 이 세션에 알려 주시거나 직접 <code>npx wrangler secret put CF_API_TOKEN</code> (mobile/server/media-worker 폴더)로 넣어 주세요.</li></ol>
        <p class="small">읽기 전용 토큰이라 설정이나 요금은 바꿀 수 없어요.</p></div>`;
    } else if (cf.error) {
      cfBox = errorBox({ message: cf.error }, 'Cloudflare 사용량을 읽지 못했어요');
    } else {
      const day = new Date().toISOString().slice(0, 10); // Cloudflare counts in UTC days
      const wToday = (cf.workers || []).filter((x) => x.date === day);
      const allReq = wToday.reduce((a, x) => a + x.requests, 0);
      const ours = wToday.filter((x) => x.script === 'coordi-media').reduce((a, x) => a + x.requests, 0);
      const neurons = (cf.ai || []).filter((x) => x.date === day).reduce((a, x) => a + x.neurons, 0);
      const r2 = (cf.r2 || []).filter((x) => x.bucket === 'coordi-media').sort((a, b) => a.date.localeCompare(b.date)).pop();
      const days = [...new Set([...(cf.workers || []).map((x) => x.date), ...(cf.ai || []).map((x) => x.date)])].sort().slice(-7)
        .map((d) => ({ day: d, all: (cf.workers || []).filter((x) => x.date === d).reduce((a, x) => a + x.requests, 0),
          ours: (cf.workers || []).filter((x) => x.date === d && x.script === 'coordi-media').reduce((a, x) => a + x.requests, 0),
          ai: (cf.ai || []).filter((x) => x.date === d).reduce((a, x) => a + x.neurons, 0) }));
      const others = [...new Set(wToday.map((x) => x.script).filter((s) => s !== 'coordi-media'))];
      cfBox = html`
        ${meter('Workers 요청 (오늘, 계정 전체)', allReq, L.workers.requests, num, html`그중 보관함·마켓(coordi-media) <b>${num(ours)}</b>건${others.length ? html` · 같은 계정의 다른 Worker: ${others.join(', ')}` : ''}`)}
        ${meter('Workers AI (오늘)', Math.round(neurons), L.ai.neurons, num, '버전 기록 한글 요약에 써요. 커밋 1건에 약 15 neuron.')}
        ${live.bytes == null ? meter('R2 저장 용량 (coordi-media)', r2?.bytes || 0, L.r2.storageBytes, (b) => bytes(b, 1000), `파일 ${num(r2?.objects || 0)}개 · 마켓 영상·사진·도안 PDF. 내려받기 트래픽은 무료예요.`) : html`<p class="muted small">R2 저장 용량은 위 <b>R2 파일 저장소</b> 칸에 실시간으로 나와요.</p>`}
        <h3 class="rsub">최근 7일 (UTC 기준 하루)</h3>
        ${week(days, [['all', 'Workers 요청 (계정 전체)', L.workers.requests], ['ours', '그중 보관함·마켓'], ['ai', 'AI neuron', L.ai.neurons]])}`;
    }

    // ---- GA ----
    const q = ga.quota || {};
    const gaBox = ga.error ? errorBox({ message: ga.error }, 'GA 할당량을 읽지 못했어요') : html`
      ${q.tokensPerDay ? meter('GA Data API 토큰 (오늘)', q.tokensPerDay.consumed + 0, q.tokensPerDay.consumed + q.tokensPerDay.remaining, num, '대시보드의 GA 차트를 그릴 때 써요. 넘으면 그날은 차트가 비어요.') : ''}
      ${q.tokensPerHour ? meter('GA Data API 토큰 (이번 시간)', q.tokensPerHour.consumed + 0, q.tokensPerHour.consumed + q.tokensPerHour.remaining) : ''}
      <p class="muted small">GA가 오늘 센 기기 ${num(ga.activeUsersToday)}대 (개발·심사 기기와 로봇 방문 포함) · GA 자체 수집은 무료이고 한도가 사실상 없어요.</p>`;

    const warn = [];
    if (!fs.error) {
      for (const [k, l] of [['reads', '읽기'], ['writes', '쓰기'], ['deletes', '삭제']]) {
        if (today[k] > L.firestore[k]) warn.push(`Firestore ${l}가 오늘 무료 한도를 넘었어요. 넘은 ${num(today[k] - L.firestore[k])}건은 요금으로 계산돼요`);
        else if (pctOf(today[k], L.firestore[k]) >= 70) warn.push(`Firestore ${l}가 오늘 무료 한도의 ${Math.round(pctOf(today[k], L.firestore[k]))}%예요`);
      }
    }
    if (live.bytes != null && pctOf(live.bytes, L.r2.storageBytes) >= 70) warn.push(`R2 저장 용량이 무료 10GB의 ${Math.round(pctOf(live.bytes, L.r2.storageBytes))}%예요`);
    el.innerHTML = html`<div class="stack">
      <div class="notice ${warn.length ? 'notice-danger' : ''}"><strong>${warn.length ? '무료 한도를 확인해 주세요' : '무료 한도 안에서 쓰고 있어요'}</strong>
        ${warn.length ? html`<ul>${warn.map((w) => html`<li>${w}</li>`)}</ul>` : ''}
        <p class="small muted">${dateTime(Date.parse(u.at))} 기준 (${ago(Date.parse(u.at))})</p>
        ${fold('요금제와 무료 한도 안내', html`<p>Firebase는 <b>Blaze 요금제(사용한 만큼 지불)</b>예요. 하루 무료 한도를 넘어도 앱은 멈추지 않고, 넘은 만큼만 요금으로 계산돼요. 무료 한도는 <b>태평양 시간 자정</b>(한국 오후 5시, 서머타임 기간엔 오후 4시)에 다시 채워져요.</p>
        <p>2026년 12월 30일부터 90일은 무료 체험이라 요금이 <b>$300 크레딧</b>에서 빠져요. 체험이 끝나는 <b>2027년 3월 30일쯤</b> 전에 일반 결제 계정으로 바꿀지 정해야 해요.</p>
        <p>숫자는 몇 분 늦게 반영될 수 있어요. 막대는 70%부터 주황, 90%부터 빨강이에요.</p>`)}</div>

      ${r2Box ? html`<section class="box"><div class="box-head"><h2>R2 파일 저장소</h2><span class="desc">영상·사진·PDF가 저장되는 곳 · 무료 10GB</span>
        <div class="right"><a class="btn btn-tertiary btn-sm" href="${CF_DASH}/r2/default/buckets/coordi-media" target="_blank" rel="noopener">R2 ${icon('external')}</a></div></div>
        <div class="box-body rbody">${r2Box}${fold('무엇이 저장되고, 넘으면 얼마인가요?', html`<p>마켓 영상·사진, 판매 도안 PDF, 사용자 도안 PDF 백업이 저장되는 곳(coordi-media)이에요. 무료 10GB를 넘으면 1GB당 월 약 $0.015이고, 내려받기 트래픽은 무료예요.</p>`)}</div></section>` : ''}

      <div class="rcols">
      <section class="box"><div class="box-head"><h2>Firestore (Firebase)</h2><span class="desc">사용자·마켓·구매·정산 데이터</span>
        <div class="right"><a class="btn btn-tertiary btn-sm" href="${FB_USAGE}" target="_blank" rel="noopener">Firebase 사용량 ${icon('external')}</a></div></div>
        <div class="box-body rbody">${fsBox}${fold('무료 한도', html`<p>하루 읽기 ${num(L.firestore.reads)} · 쓰기 ${num(L.firestore.writes)} · 삭제 ${num(L.firestore.deletes)}, 저장 1GB예요. 넘은 만큼 요금이 나와요.</p>`)}</div></section>

      <section class="box"><div class="box-head"><h2>Cloudflare</h2><span class="desc">서버와 파일 저장</span>
        <div class="right"><a class="btn btn-tertiary btn-sm" href="${CF_DASH}" target="_blank" rel="noopener">Cloudflare ${icon('external')}</a></div></div>
        <div class="box-body rbody">${cfBox}${fold('무료 한도', html`<p>media.coordi.dev 서버(결제 검증·파일·AI)와 R2 파일 저장이에요. Workers 하루 ${num(L.workers.requests)}요청(계정 전체 공유) · AI 하루 ${num(L.ai.neurons)} neuron · R2 10GB예요.</p>`)}</div></section>
      </div>

      <div class="rcols">
      <section class="box"><div class="box-head"><h2>Google 애널리틱스</h2><span class="desc">관리자 대시보드가 GA 숫자를 가져올 때 쓰는 할당량</span>
        <div class="right"><a class="btn btn-tertiary btn-sm" href="${GA_URL}" target="_blank" rel="noopener">GA ${icon('external')}</a></div></div>
        <div class="box-body rbody">${gaBox}</div></section>

      <section class="box"><div class="box-body">${fold('한도를 넘으면 어떻게 되나요?', html`<ul class="sg-list">
          <li><b>Firestore</b>: 앱은 그대로 돌아가고, 넘은 만큼 요금으로 계산돼요. 예산 알림은 메일로 알려 주기만 하고 요금을 막지는 않아요. 자주 넘으면 어디에서 많이 읽는지 먼저 확인하세요.</li>
          <li><b>Cloudflare Workers</b>: 결제 검증·파일 내려받기가 그날 막혀요. 같은 계정의 다른 Worker도 한도를 같이 써요. 계속 넘으면 Workers 유료(월 5달러부터)를 검토하세요.</li>
          <li><b>Workers AI</b>: 버전 기록 요약만 다음 날로 미뤄져요. 다른 기능에는 영향 없어요.</li>
          <li><b>GA 할당량</b>: 대시보드 GA 차트만 그날 비어요.</li>
        </ul>`)}</div></section>
      </div>
    </div>`.s;
  })();
  return { cleanup() { alive = false; } };
}
