// 대시보드 · GA 인사이트: who is behind GA's number of users, KPIs of the real ones, daily active users,
// platforms, the knitting and market flows, screens, events, viewer tools, and plain-language insights.
// Falls back to labelled sample data.
import { html, num, duration, badge, loading, icon, toast, $ } from '../ui.js';
import { lineChart, barList, splitBar, funnel } from '../charts.js';
import { loadGa, sampleGa, explain, insights, funnelSteps, knitSteps, countOf, toolsOf, MARKET_FUNNEL, SCREEN_LABEL, EVENT_LABEL,
  METHOD_LABEL, PLATFORM_LABEL, CUSTOM_DIMENSIONS } from '../ga.js';
import { CLASSES, byClass, hourText, summarize } from '../devices.js';
import { GA_PROPERTY, FIREBASE_URL, GA_URL } from '../config.js';
import { clearGaToken } from '../fb.js';

const VIEWER_MODES = ['viewer', 'viewer_count', 'viewer_ink', 'viewer_pages', 'viewer_rescan', 'pattern_menu', 'knit_notes', 'ink_color', 'color_picker'];
const PLATFORM_COLOR = { android: 'var(--series-a)', ios: 'var(--series-b)', web: 'var(--g40)' };
// one colour for the people, greys for what is left out
const CLASS_COLOR = { real: 'var(--primary)', dev: 'var(--g60)', review: 'var(--g40)', glance: 'var(--g20)' };

export function render(el, _params, ctx) {
  let offs = [];
  let showAllEvents = false, turn = 0;
  let state = { ga: null, error: null, why: '' };

  ctx.setHead({
    title: '대시보드 · GA 인사이트', desc: ctx.route.desc, crumbs: [['대시보드 · GA 인사이트']],
    actions: html`<a class="btn btn-tertiary" href="${GA_URL}" target="_blank" rel="noopener">Google 애널리틱스 ${icon('external')}</a>
      <a class="btn btn-tertiary" href="${FIREBASE_URL}" target="_blank" rel="noopener">Firebase 콘솔 ${icon('external')}</a>
      <button class="btn btn-tertiary" type="button" id="gaReload">새로고침</button>`,
  });
  $('#gaReload').addEventListener('click', () => load(true));

  async function load(force = false) {
    const mine = ++turn;
    el.innerHTML = loading('GA 데이터를 불러오는 중이에요').s;
    let next = { ga: null, error: null, why: ctx.preview ? 'preview' : ctx.gaToken() ? '' : 'no-token' };
    if (!next.why) {
      try { next.ga = await loadGa('28', force); }
      catch (e) { next = { ga: null, error: e, why: 'error' }; }
    }
    if (mine !== turn) return; // an older load that ends late, or another page
    if (next.error?.status === 401) clearGaToken();
    state = { ...next, ga: next.ga || sampleGa() };
    draw();
  }

  function statusBox() {
    const ga = state.ga;
    if (!ga.sample) {
      return html`<div class="notice"><strong>${icon('info')} GA 연결됨</strong>
        <p>GA4 속성 ${GA_PROPERTY} (Android · iOS · 웹) · 최근 28일(오늘 포함) · ${ga.until ? `${hourText(ga.until)}대 기록까지 들어왔어요. ` : ''}GA는 집계에 몇 시간에서 하루쯤 걸려서 오늘 숫자는 덜 잡혀 있을 수 있어요.</p>
        ${ga.cut ? html`<p>GA가 기록 일부를 생략했어요. 아래 숫자가 실제보다 조금 적을 수 있어요.</p>` : ''}</div>`;
    }
    if (state.why === 'preview') {
      return html`<div class="notice notice-warn"><strong>${icon('info')} 미리보기: 아래 숫자는 모두 예시 데이터예요</strong>
        <p>localhost 미리보기에서는 GA에 연결하지 않아요. 실제 화면에서는 관리자로 로그인하면 서버가 GA에서 숫자를 받아 와요.</p></div>`;
    }
    const ex = explain(state.error);
    return html`<div class="notice ${state.error ? 'notice-danger' : 'notice-warn'}" role="${state.error ? 'alert' : 'status'}">
      <div class="notice-row"><div><strong>${icon('info')} ${ex.title}</strong>
        <ol>${ex.steps.map((s) => html`<li>${s}</li>`)}</ol>
        ${state.error ? html`<p class="small muted">오류 내용 (HTTP ${state.error.status || '—'}): ${state.error.message}</p>` : ''}
        <p class="small"><b>아래 패널은 화면 구성을 보여 주는 예시 데이터예요.</b></p></div>
        <button class="btn btn-primary" type="button" data-connect>GA 다시 연결</button></div></div>`;
  }

  /** Who GA counted: every device in one of four classes, and what makes GA count somebody twice. */
  function classBox(tag) {
    const { devices, total } = state.ga;
    const classes = byClass(devices), sum = classes.reduce((s, c) => s + c.n, 0), again = devices.reduce((s, g) => s + (g.cls === 'real' ? g.again : 0), 0), real = classes[0].n;
    return html`<section class="box" aria-labelledby="clsT">
      <div class="box-head"><h2 id="clsT">사용자 분류</h2><span class="desc">GA가 28일 동안 센 ${num(total)}명을 기기별로 나눴어요</span>
        <div class="right">${tag}<a class="btn btn-tertiary btn-sm" href="#/people/devices">기기별로 보기</a></div></div>
      <div class="box-body">
        ${splitBar(classes.map((c) => ({ label: CLASSES[c.cls].label, value: c.n, color: CLASS_COLOR[c.cls] })), { legend: false })}
        <div class="tbl-wrap"><table class="tbl cls-tbl"><caption class="sr-only">사용자 분류별 기준과 사용자 수</caption>
          <thead><tr><th scope="col" class="l">분류</th><th scope="col" class="l">기준</th><th scope="col">사용자</th></tr></thead>
          <tbody>${classes.map((c) => html`<tr><td class="l nowrap"><span class="swatch" style="background:${CLASS_COLOR[c.cls]}"></span>${c.cls === 'real' ? html`<b>${CLASSES[c.cls].label}</b>` : CLASSES[c.cls].label}</td>
            <td class="l">${CLASSES[c.cls].rule}</td><td class="r">${c.cls === 'real' ? html`<b>${num(c.n)}명</b>` : `${num(c.n)}명`}</td></tr>`)}</tbody>
          <tfoot><tr><td class="l" colspan="2">합계 (GA의 활성 사용자)</td><td class="r">${num(sum)}명</td></tr></tfoot></table></div>
        ${sum === total ? '' : html`<p class="small muted" style="margin-top:10px">GA가 따로 센 전체 숫자는 ${num(total)}명이에요. 기기로 나누면서 ${num(Math.abs(total - sum))}명 차이가 났어요.</p>`}
        ${again ? html`<p style="margin-top:14px">실사용자 ${num(real)}명 가운데 <b>${num(again)}명</b>은 같은 휴대폰에 앱을 지웠다 다시 깔아 한 번 더 잡힌 것으로 보여요. 빼면 ${num(real - again)}대예요. iPhone과 웹은 다시 잡혀도 표시할 수 없어서 실제 기기는 이보다 적을 수 있어요.</p>` : ''}
      </div>
      <div class="box-foot"><b>GA가 말하는 '사용자'는 사람이 아니라 앱 설치 하나, 브라우저 하나예요.</b>
        <ul class="sg-list">
          <li>같은 기기로 몇 번을 다시 들어와도, 며칠을 이어서 써도 한 명이에요. 접속 횟수(세션)만 늘어요. 로그인하지 않아도 마찬가지예요.</li>
          <li>앱을 지웠다 다시 깔거나, 다른 브라우저·시크릿 창으로 열거나, 방문 기록을 지우면 새 사용자로 잡혀요. Safari로는 7일 넘게 안 열어도 그래요.</li>
          <li>한 사람이 휴대폰과 웹을 같이 쓰면 두 명으로 세요. 계정 번호는 GA에 보내지 않아서 로그인해도 합쳐지지 않고, 운영자와 테스터의 휴대폰도 실사용자에 들어가요.</li>
        </ul></div></section>`;
  }

  function draw() {
    offs.forEach((f) => f()); offs = [];
    const ga = state.ga, everyone = ctx.includeTest();
    const d = summarize(everyone ? ga.devices : ga.devices.filter((g) => g.cls === 'real')), k = d.kpi;
    const whose = everyone ? '개발·심사 기기와 로봇 방문까지 모두' : '실사용자만';
    const tag = ga.sample ? badge('예시 데이터', 'sample') : '';
    const knit = knitSteps(d), market = funnelSteps(d, MARKET_FUNNEL);
    const events = showAllEvents ? d.events : d.events.slice(0, 12);
    const screensByName = Object.fromEntries(d.screens.map((s) => [s.name, s]));

    el.innerHTML = html`<div class="stack">
      ${statusBox()}

      <section aria-labelledby="kpiT">
        <div class="tbl-top"><h2 id="kpiT" class="h-sub" style="margin:0">핵심 지표 <span class="muted small">최근 28일 · ${whose}</span></h2>${tag}</div>
        <div class="kpis kpis-6">
          ${kpi('오늘 활성 사용자', num(k.today), '명', `어제는 ${num(k.yesterday)}명`)}
          ${kpi('7일 활성 사용자', num(k.d7), '명', '7일 안에 한 번이라도 쓴 사용자')}
          ${kpi('28일 활성 사용자', num(k.d28), '명', '28일 안에 한 번이라도 쓴 사용자')}
          ${kpi('신규 사용자', num(k.fresh), '명', '28일 안에 GA에 처음 잡힌 사용자')}
          ${kpi('접속 횟수 (세션)', num(k.sessions), '회', `1인당 ${(k.sessions / Math.max(1, k.d28)).toFixed(1)}회`)}
          ${kpi('1인당 사용 시간', duration(k.seconds / Math.max(1, k.d28)), '', `28일 합계 · 쓴 날은 하루 ${duration(k.seconds / Math.max(1, k.visits))}`)}
        </div>
      </section>

      ${classBox(tag)}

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
            label: PLATFORM_LABEL[p.name] || p.name, value: p.users, color: PLATFORM_COLOR[p.name.toLowerCase()] || 'var(--g40)' })))}
            <p class="small muted" style="margin-top:14px">합계 ${num(k.d28)}명 · 한 사람이 두 기기를 쓰면 양쪽에 모두 잡혀요.</p></div>
        </section>
      </div>

      <section class="box" aria-labelledby="flowT">
        <div class="box-head"><h2 id="flowT">앱 사용 흐름</h2><span class="desc">단계별로 이벤트를 보낸 사용자 수 (28일)</span><div class="right">${tag}</div></div>
        <div class="box-body stack">
          <div><h3 class="h-sub">뜨개 흐름 · 앱 열기에서 도안 완성까지</h3>${funnel(knit)}</div>
          <div><h3 class="h-sub">마켓 흐름 · 게시물 조회에서 구매까지</h3>${market[0].value ? funnel(market)
            : html`<div class="notice notice-gray"><p>아직 마켓 이벤트가 없어요. 앱에 마켓(post_view · post_like · purchase_start · purchase_done)이 나오면 여기에 단계가 채워져요.</p></div>`}</div>
        </div>
        <div class="box-foot">각 단계 숫자는 그 이벤트를 한 번 이상 보낸 사용자 수예요. 뜨개 흐름은 뒤 단계까지 간 사용자를 앞 단계에도 넣어요(전에 넣어 둔 도안으로 뜨는 사용자). 순서를 지켜 지나간 사람만 센 엄격한 퍼널은 아니라서, 단계 사이 비율은 대략적인 전환율로 보세요.</div>
      </section>

      <div class="cols">
        <section class="box" aria-labelledby="scT">
          <div class="box-head"><h2 id="scT">많이 본 화면</h2><div class="right">${tag}</div></div>
          <div class="box-body flush tbl-wrap"><table class="tbl">
            <caption class="sr-only">화면별 조회수, 사용자 수, 1인당 평균 시간</caption>
            <thead><tr><th scope="col" class="l">화면</th><th scope="col">조회수</th><th scope="col">사용자</th><th scope="col">1인당 시간</th></tr></thead>
            <tbody>${d.screens.length ? d.screens.slice(0, 15).map((s) => html`<tr>
              <td class="l">${SCREEN_LABEL[s.name] || s.name}${SCREEN_LABEL[s.name] ? html`<span class="sub">${s.name}</span>` : html`<span class="sub">웹 페이지 제목</span>`}</td>
              <td class="r">${num(s.views)}</td><td class="r">${num(s.users)}</td><td class="r">${duration(s.seconds / Math.max(1, s.users))}</td></tr>`)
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
          ${ga.customError ? html`<div class="notice notice-warn"><strong>${icon('info')} 이벤트 매개변수(도구 종류, 완료 방법 등)는 아직 볼 수 없어요</strong>
              <p>GA에서 맞춤 측정기준으로 등록해야 조회돼요. GA 관리 → 데이터 표시 → 맞춤 정의 → 맞춤 측정기준 만들기 → 범위 "이벤트"로 아래 매개변수를 등록하세요. 등록 뒤 들어온 데이터부터 집계돼요.</p>
              <ul>${CUSTOM_DIMENSIONS.map(([p, where]) => html`<li><code>${p}</code> — ${where}</li>`)}</ul>
              <p class="small muted">GA 응답: ${ga.customError.message}</p></div>`
          : html`<div class="cols">
              <div><h3 class="h-sub">열어 본 도구 <span class="muted small">tool_open · tool</span></h3>${barList(toolsOf(d, ['count', 'ink', 'pages']), { unit: '회' })}
                <h3 class="h-sub" style="margin-top:20px">필기 도구 <span class="muted small">ink_stroke · tool</span></h3>${barList(toolsOf(d, ['pen', 'hl']), { unit: '획' })}</div>
              <div><h3 class="h-sub">단 완료 방법 <span class="muted small">row_done · method</span></h3>${barList(d.ways
                .map((t) => ({ label: METHOD_LABEL[t.name] || t.name, value: t.count })), { unit: '회' })}</div>
            </div>`}
        </div>
      </section>
    </div>`.s;

    offs.push(lineChart($('#dau', el), d.daily, { label: '날짜별 활성 사용자' }));
    const c = el.querySelector('[data-connect]');
    if (c) c.addEventListener('click', async () => { if (await ctx.connectGa()) { toast('GA를 연결했어요'); load(true); } });
    const more = $('#moreEv', el);
    if (more) more.addEventListener('click', () => { showAllEvents = !showAllEvents; draw(); });
  }

  load();
  return { cleanup: () => { turn = -1; offs.forEach((f) => f()); } };
}

function kpi(label, value, unit, hint) {
  return html`<div class="kpi"><span class="label">${label}</span><span class="value">${value}${unit ? html`<small>${unit}</small>` : ''}</span><span class="hint">${hint}</span></div>`;
}
