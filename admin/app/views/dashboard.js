// 대시보드 · GA 인사이트: KPIs, daily active users, platforms, the knitting and market flows,
// screens, events, viewer tools, and plain-language insights. Falls back to labelled sample data.
import { html, raw, num, duration, pct, badge, loading, icon, toast, $ } from '../ui.js';
import { lineChart, barList, splitBar, funnel } from '../charts.js';
import { loadGa, sampleGa, explain, insights, funnelSteps, countOf, KNIT_FUNNEL, MARKET_FUNNEL, SCREEN_LABEL, EVENT_LABEL,
  TOOL_LABEL, METHOD_LABEL, CUSTOM_DIMENSIONS } from '../ga.js';
import { GA_PROPERTY, FIREBASE_URL, GA_URL } from '../config.js';
import { clearGaToken } from '../fb.js';

const VIEWER_MODES = ['viewer', 'viewer_count', 'viewer_ink', 'viewer_pages', 'viewer_rescan', 'pattern_menu', 'knit_notes', 'ink_color'];
const PLATFORM_COLOR = { android: 'var(--series-a)', ios: 'var(--series-b)' };

export function render(el, _params, ctx) {
  let offs = [];
  let showAllEvents = false;
  const state = { data: null, sample: true, error: null, why: '' };

  ctx.setHead({
    title: '대시보드 · GA 인사이트', desc: ctx.route.desc, crumbs: [['대시보드 · GA 인사이트']],
    actions: html`<a class="btn btn-tertiary" href="${GA_URL}" target="_blank" rel="noopener">Google 애널리틱스 ${icon('external')}</a>
      <a class="btn btn-tertiary" href="${FIREBASE_URL}" target="_blank" rel="noopener">Firebase 콘솔 ${icon('external')}</a>
      <button class="btn btn-tertiary" type="button" id="gaReload">새로고침</button>`,
  });
  $('#gaReload').addEventListener('click', () => load());

  async function load() {
    el.innerHTML = loading('GA 데이터를 불러오는 중이에요').s;
    const token = ctx.gaToken();
    state.error = null;
    if (ctx.preview) { Object.assign(state, { data: sampleGa(), sample: true, why: 'preview' }); }
    else if (!token) { Object.assign(state, { data: sampleGa(), sample: true, why: 'no-token' }); }
    else {
      try { Object.assign(state, { data: await loadGa(token), sample: false, why: '' }); }
      catch (e) {
        if (e.status === 401) clearGaToken();
        Object.assign(state, { data: sampleGa(), sample: true, why: 'error', error: e });
      }
    }
    draw();
  }

  function statusBox() {
    if (!state.sample) {
      return html`<div class="notice"><strong>${icon('info')} GA 연결됨</strong>
        <p>GA4 속성 ${GA_PROPERTY} (Android · iOS) · 최근 28일(오늘 포함). GA는 집계에 보통 하루 정도 걸려서 오늘 숫자는 덜 잡혀 있을 수 있어요.</p></div>`;
    }
    if (state.why === 'preview') {
      return html`<div class="notice notice-warn"><strong>${icon('info')} 미리보기: 아래 숫자는 모두 예시 데이터예요</strong>
        <p>localhost 미리보기에서는 GA에 연결하지 않아요. 실제 화면에서는 로그인한 계정의 GA 권한으로 숫자를 불러와요.</p></div>`;
    }
    const ex = explain(state.error);
    return html`<div class="notice ${state.error ? 'notice-danger' : 'notice-warn'}" role="${state.error ? 'alert' : 'status'}">
      <div class="notice-row"><div><strong>${icon('info')} ${ex.title}</strong>
        <ol>${ex.steps.map((s) => html`<li>${s}</li>`)}</ol>
        ${state.error ? html`<p class="small muted">오류 내용 (HTTP ${state.error.status || '—'}): ${state.error.message}</p>` : ''}
        <p class="small"><b>아래 패널은 화면 구성을 보여 주는 예시 데이터예요.</b></p></div>
        <button class="btn btn-primary" type="button" data-connect>GA 다시 연결</button></div></div>`;
  }

  function draw() {
    offs.forEach((f) => f()); offs = [];
    const d = state.data, k = d.kpi;
    const tag = state.sample ? badge('예시 데이터', 'sample') : '';
    const knit = funnelSteps(d, KNIT_FUNNEL), market = funnelSteps(d, MARKET_FUNNEL);
    const pTotal = d.platform.reduce((s, p) => s + p.users, 0);
    const events = showAllEvents ? d.events : d.events.slice(0, 12);
    const screensByName = Object.fromEntries(d.screens.map((s) => [s.name, s]));
    const custom = d.custom;
    const customOk = !custom.error && custom.tool;

    el.innerHTML = html`<div class="stack">
      ${statusBox()}

      <section aria-labelledby="kpiT">
        <div class="tbl-top"><h2 id="kpiT" class="h-sub" style="margin:0">핵심 지표 <span class="muted small">최근 28일</span></h2>${tag}</div>
        <div class="kpis">
          ${kpi('1일 활성 사용자', k.d1, '명', '오늘 앱을 쓴 사용자')}
          ${kpi('7일 활성 사용자', k.d7, '명', '최근 7일 동안')}
          ${kpi('28일 활성 사용자', k.d28, '명', '최근 28일 동안')}
          ${kpi('신규 사용자', k.newUsers, '명', '처음 앱을 연 사용자')}
          ${kpi('세션', k.sessions, '회', `1인당 ${(k.sessions / Math.max(1, k.active)).toFixed(1)}회`)}
          <div class="kpi"><span class="label">평균 참여 시간</span><span class="value">${duration(k.engagement / Math.max(1, k.active))}</span><span class="hint">활성 사용자 1인당 (28일)</span></div>
        </div>
      </section>

      <section class="box" aria-labelledby="insT">
        <div class="box-head"><h2 id="insT">인사이트</h2><span class="desc">숫자에서 읽은 내용을 짧게 정리했어요</span><div class="right">${tag}</div></div>
        <div class="box-body"><ul class="insights">${insights(d).map((i) => html`<li class="t-${i.tone}"><span class="k">${i.title}</span><span>${i.text}</span></li>`)}</ul></div>
      </section>

      <div class="cols cols-3-2">
        <section class="box" aria-labelledby="dauT">
          <div class="box-head"><h2 id="dauT">날짜별 활성 사용자</h2><span class="desc">최근 28일</span><div class="right">${tag}</div></div>
          <div class="box-body"><div id="dau"></div></div>
        </section>
        <section class="box" aria-labelledby="pfT">
          <div class="box-head"><h2 id="pfT">플랫폼</h2><span class="desc">활성 사용자 기준</span><div class="right">${tag}</div></div>
          <div class="box-body">${splitBar(d.platform.slice().sort((a, b) => b.users - a.users).map((p) => ({
            label: p.name, value: p.users, color: PLATFORM_COLOR[p.name.toLowerCase()] || 'var(--g40)' })))}
            <p class="small muted" style="margin-top:14px">합계 ${num(pTotal)}명 · 한 사람이 두 기기를 쓰면 양쪽에 모두 잡혀요.</p></div>
        </section>
      </div>

      <section class="box" aria-labelledby="flowT">
        <div class="box-head"><h2 id="flowT">앱 사용 흐름</h2><span class="desc">단계별로 이벤트를 보낸 사용자 수 (28일)</span><div class="right">${tag}</div></div>
        <div class="box-body stack">
          <div><h3 class="h-sub">뜨개 흐름 · 첫 실행에서 도안 완성까지</h3>${funnel(knit)}</div>
          <div><h3 class="h-sub">마켓 흐름 · 게시물 조회에서 구매까지</h3>${market[0].value ? funnel(market)
            : html`<div class="notice notice-gray"><p>아직 마켓 이벤트가 없어요. 앱에 마켓(post_view · post_like · purchase_start · purchase_done)이 나오면 여기에 단계가 채워져요.</p></div>`}</div>
        </div>
        <div class="box-foot">각 단계 숫자는 그 이벤트를 한 번 이상 보낸 사용자 수예요. 순서를 지켜 지나간 사람만 센 엄격한 퍼널은 아니라서, 단계 사이 비율은 대략적인 전환율로 보세요.</div>
      </section>

      <div class="cols">
        <section class="box" aria-labelledby="scT">
          <div class="box-head"><h2 id="scT">많이 본 화면</h2><div class="right">${tag}</div></div>
          <div class="box-body flush tbl-wrap"><table class="tbl">
            <caption class="sr-only">화면별 조회수, 사용자 수, 1인당 평균 시간</caption>
            <thead><tr><th scope="col" class="l">화면</th><th scope="col">조회수</th><th scope="col">사용자</th><th scope="col">1인당 시간</th></tr></thead>
            <tbody>${d.screens.length ? d.screens.slice(0, 15).map((s) => html`<tr>
              <td class="l">${SCREEN_LABEL[s.name] || s.name}<span class="sub">${s.name}</span></td>
              <td class="r">${num(s.views)}</td><td class="r">${num(s.users)}</td><td class="r">${duration(s.engagement / Math.max(1, s.users))}</td></tr>`)
              : html`<tr><td colspan="4" class="muted">화면 조회 데이터가 없어요</td></tr>`}</tbody></table></div>
        </section>
        <section class="box" aria-labelledby="evT">
          <div class="box-head"><h2 id="evT">이벤트</h2><span class="desc">${d.events.length}종</span><div class="right">${tag}</div></div>
          <div class="box-body flush tbl-wrap"><table class="tbl">
            <caption class="sr-only">이벤트별 발생 수와 사용자 수</caption>
            <thead><tr><th scope="col" class="l">이벤트</th><th scope="col">발생 수</th><th scope="col">사용자</th><th scope="col">1인당</th></tr></thead>
            <tbody>${events.length ? events.map((e) => html`<tr>
              <td class="l">${EVENT_LABEL[e.name] || e.name}<span class="sub">${e.name}</span></td>
              <td class="r">${num(e.count)}</td><td class="r">${num(e.users)}</td><td class="r">${(e.count / Math.max(1, e.users)).toFixed(1)}</td></tr>`)
              : html`<tr><td colspan="4" class="muted">이벤트 데이터가 없어요</td></tr>`}</tbody></table></div>
          ${d.events.length > 12 ? html`<div class="box-foot" style="text-align:center"><button class="btn-text" type="button" id="moreEv">${showAllEvents ? '접기' : `전체 ${d.events.length}개 보기`}</button></div>` : ''}
        </section>
      </div>

      <section class="box" aria-labelledby="toolT">
        <div class="box-head"><h2 id="toolT">도안 보기 도구 사용</h2><span class="desc">뷰어 안의 모드와 도구</span><div class="right">${tag}</div></div>
        <div class="box-body stack">
          <div class="cols">
            <div><h3 class="h-sub">모드별 화면 조회</h3>${barList(VIEWER_MODES.filter((n) => screensByName[n]).map((n) => ({
              label: SCREEN_LABEL[n] || n, value: screensByName[n].views, sub: `${num(screensByName[n].users)}명` })), { unit: '회' })}</div>
            <div><h3 class="h-sub">도구 관련 이벤트</h3>${barList(['row_done', 'tool_open', 'ink_stroke', 'knit_notes_save', 'link_open']
              .map((n) => ({ label: EVENT_LABEL[n], value: countOf(d, n) })).filter((r) => r.value), { unit: '회' })}</div>
          </div>
          ${customOk ? html`<div class="cols">
              <div><h3 class="h-sub">열어 본 도구 <span class="muted small">tool_open · tool</span></h3>${barList(custom.tool.filter((t) => t.event === 'tool_open')
                .map((t) => ({ label: TOOL_LABEL[t.value] || t.value, value: t.count })), { unit: '회' })}
                <h3 class="h-sub" style="margin-top:20px">필기 도구 <span class="muted small">ink_stroke · tool</span></h3>${barList(custom.tool.filter((t) => t.event === 'ink_stroke')
                .map((t) => ({ label: TOOL_LABEL[t.value] || t.value, value: t.count })), { unit: '획' })}</div>
              <div><h3 class="h-sub">단 완료 방법 <span class="muted small">row_done · method</span></h3>${barList((custom.method || [])
                .map((t) => ({ label: METHOD_LABEL[t.value] || t.value, value: t.count })), { unit: '회' })}</div>
            </div>`
          : html`<div class="notice notice-warn"><strong>${icon('info')} 이벤트 매개변수(도구 종류, 완료 방법 등)는 아직 볼 수 없어요</strong>
              <p>GA에서 맞춤 측정기준으로 등록해야 조회돼요. GA 관리 → 데이터 표시 → 맞춤 정의 → 맞춤 측정기준 만들기 → 범위 "이벤트"로 아래 매개변수를 등록하세요. 등록 뒤 들어온 데이터부터 집계돼요.</p>
              <ul>${CUSTOM_DIMENSIONS.map(([p, where]) => html`<li><code>${p}</code> — ${where}</li>`)}</ul>
              ${custom.error ? html`<p class="small muted">GA 응답: ${custom.error.message}</p>` : ''}</div>`}
        </div>
      </section>
    </div>`.s;

    offs.push(lineChart($('#dau', el), d.daily));
    const c = el.querySelector('[data-connect]');
    if (c) c.addEventListener('click', async () => { if (await ctx.connectGa()) { toast('GA를 연결했어요'); load(); } });
    const more = $('#moreEv', el);
    if (more) more.addEventListener('click', () => { showAllEvents = !showAllEvents; draw(); });
  }

  load();
  return { cleanup: () => offs.forEach((f) => f()) };
}

function kpi(label, value, unit, hint) {
  return html`<div class="kpi"><span class="label">${label}</span><span class="value">${num(value)}<small>${unit}</small></span><span class="hint">${hint}</span></div>`;
}
