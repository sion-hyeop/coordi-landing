// 대시보드 · GA 인사이트: how many use the app (the same count as in the list of users, people.js), then what Google
// Analytics saw: devices, never people, so everything of GA's is counted in 대. What is looked at every day stands first:
// the numbers, daily use and platforms. Then plain-language insights, the knitting, subscription and market flows, where
// they stop and why, screens, events and viewer tools. What is only looked up is last: which devices are real, and the
// versions of the app. JUMPS leads to each part.
// Falls back to labelled sample data.
import { html, num, pct, date, duration, badge, loading, icon, fold, toast, $ } from '../ui.js';
import { lineChart, barList, splitBar, funnel } from '../charts.js';
import { GA_SINCE, loadGa, sampleGa, explain, insights, funnelSteps, countOf, toolsOf, sourcesOf, reasonsOf, KNIT_FUNNEL, PLAN_FUNNEL, MARKET_FUNNEL, SCREEN_LABEL,
  EVENT_LABEL, METHOD_LABEL, PLATFORM_LABEL, SOURCE_LABEL, CUSTOM_DIMENSIONS, word } from '../ga.js';
import { CLASSES, byClass, hourText, kstDay, lastDays, summarize } from '../devices.js';
import { GA_PROPERTY, FIREBASE_URL, GA_URL } from '../config.js';
import { clearGaToken } from '../fb.js';
import { ASKS_FROM, LOCKS_FROM, NOTICES_FROM, dailyVersions, older, standing, standings, versionsOf, wanted } from '../appver.js';
import { crowd, lately, marked, readUsers, todays } from './people.js';

const VIEWER_MODES = ['viewer', 'viewer_count', 'viewer_ink', 'viewer_pages', 'viewer_rescan', 'pattern_menu', 'knit_notes', 'ink_color', 'color_picker'];
const PLATFORM_COLOR = { android: 'var(--series-a)', ios: 'var(--series-b)', web: 'var(--g40)' };
const FAILURES = ['login_fail', 'pattern_add_fail', 'pattern_no_chart', 'pattern_open_fail', 'sync_fail', 'purchase_restore', 'account_delete'];
// one colour for the people, greys for what is left out
// where a version stands to the server (appver.js)
const STANDING = { silent: ['업데이트 화면 없음', 'gray'], asked: ['업데이트 안내 중', 'warn'], current: ['최신', 'success'], unknown: ['버전 모름', 'gray'] };
const VERSION_DAYS = 14, VERSION_COLUMNS = 7; // the days of the table of versions, and how many versions have a column of their own
const JUMPS = [['ins', '인사이트'], ['flow', '사용 흐름'], ['why', '멈춘 이유'], ['screens', '화면 · 이벤트'], ['tools', '도구'], ['classes', '기기 분류'], ['apps', '앱 버전']];
const CLASS_COLOR = { real: 'var(--primary)', dev: 'var(--g60)', review: 'var(--g40)', glance: 'var(--g20)' };

export function render(el, _params, ctx) {
  let offs = [];
  let showAllEvents = false, turn = 0;
  let state = { ga: null, error: null, why: '', users: null, config: null };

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
      try { next.ga = await marked(ctx, await loadGa('28', force), force); }
      catch (e) { next = { ga: null, error: e, why: 'error' }; }
    }
    if (mine !== turn) return; // an older load that ends late, or another page
    if (next.error?.status === 401) clearGaToken();
    state = { ...next, ga: next.ga || sampleGa(), users: null, config: null };
    draw();
    // what the server wants of the apps; without it the versions are still counted
    const [users, config] = await Promise.all([readUsers(ctx, force), ctx.api.getAppConfig().catch(() => null)]);
    if (mine !== turn) return;
    Object.assign(state, { users, config });
    $('#users', el).innerHTML = usersBox().s;
    $('#apps', el).innerHTML = appsBox().s;
  }

  /** How many use the app. GA alone would say too few: it knows no accounts, and nobody with an old version. */
  function usersBox() {
    if (!state.users) return loading('사용자를 세는 중이에요');
    const { lines, failed, ga } = state.users;
    if (failed.accounts && failed.devices) return html`<div class="notice notice-warn"><p>계정 목록과 GA를 모두 읽지 못해서 사용자를 세지 못했어요.</p></div>`;
    const card = (label, rows) => { const n = crowd(rows); return kpi(label, num(n.all), '명', n.text); };
    return html`${failed.accounts || failed.devices ? html`<div class="notice notice-warn" style="margin-bottom:16px"><p>${failed.accounts ? '계정 목록을 읽지 못해서 로그인하지 않은 기기만 셌어요.' : 'GA를 읽지 못해서 로그인한 계정만 셌어요.'}</p></div>` : ''}
      <div class="kpis">${card('전체 사용자', lines)}${card('28일 활성 사용자', lately(lines, 28))}${card('7일 활성 사용자', lately(lines, 7))}
        ${card('오늘 활성 사용자', todays(lines))}</div>
      ${fold(html`사용자를 세는 방법${ga.sample ? html` ${badge('예시 데이터', 'sample')}` : ''}`, html`<p>로그인한 사람은 계정마다 한 명, 로그인하지 않은 사람은 기기마다 한 명이에요. 스토어의 설치 수에는 앱을 받기만 한 사람도 들어가서 이보다 많아요.</p>`)}`;
  }

  /** On which version the apps are opened, day by day, and with which version each phone was seen last. The days come
   *  first: a phone that was not opened since a release still has its old version here, updated or not, so the last
   *  versions alone look as if nobody updated. Of all time, like the users above. */
  function appsBox() {
    if (!state.users) return loading('앱 버전을 세는 중이에요');
    const { ga, failed, d } = state.users;
    if (failed.devices) return html`<div class="notice notice-warn"><p>GA를 읽지 못해서 앱 버전을 세지 못했어요.</p></div>`;
    const min = wanted(state.config || {}), rows = versionsOf(ga.devices), sum = standings(rows, min), today = kstDay(Date.now());
    const daily = dailyVersions(ga.devices, lastDays(VERSION_DAYS).reverse());
    const tag = ga.sample ? badge('예시 데이터', 'sample') : '', mark = (k) => badge(STANDING[k][0], STANDING[k][1]), name = (p) => PLATFORM_LABEL[p] || p;
    const want = ['iOS', 'Android'].filter((p) => min[p]).map((p) => `${name(p)} ${min[p]}`).join(' · ');
    const week = rows.reduce((s, r) => s + r.week, 0), asking = rows.reduce((s, r) => s + (r.version && !older(r.version, ASKS_FROM) ? r.week : 0), 0);
    const dayText = (s) => `${+s.slice(4, 6)}.${+s.slice(6, 8)}`, none = html`<span class="muted">·</span>`;
    const table = (p) => {
      const cols = p.versions.slice(0, VERSION_COLUMNS), rest = p.versions.slice(VERSION_COLUMNS), before = (r) => rest.reduce((s, v) => s + (r.by[v] || 0), 0);
      return html`<div><h3 class="h-sub">${name(p.platform)} <span class="muted small">실사용 기기 ${num(p.n)}대</span></h3>
        <div class="tbl-wrap"><table class="tbl tbl-days"><caption class="sr-only">${name(p.platform)}: 날짜별로 그날 앱을 연 기기 수와 버전별 기기 수</caption>
          <thead><tr><th scope="col" class="l">날짜</th><th scope="col">연 기기</th>${cols.map((v) => html`<th scope="col">${v}</th>`)}${rest.length ? html`<th scope="col">그 이전</th>` : ''}</tr></thead>
          <tbody>${cols.length ? p.rows.map((r) => html`<tr><td class="l nowrap">${dayText(r.day)}${r.day === today ? html` <span class="muted small">오늘 · 집계 중</span>` : ''}</td>
            <td class="r nowrap">${r.all ? html`<b>${num(r.all)}</b>` : html`<span class="muted">0</span>`}</td>
            ${cols.map((v) => html`<td class="r nowrap">${r.by[v] ? num(r.by[v]) : none}${p.first[v] === r.day ? html`<span class="sub">처음 잡힘</span>` : ''}</td>`)}
            ${rest.length ? html`<td class="r nowrap">${before(r) ? num(before(r)) : none}</td>` : ''}</tr>`)
            : html`<tr><td colspan="2" class="muted">최근 ${VERSION_DAYS}일 동안 앱을 연 기록이 없어요</td></tr>`}</tbody></table></div></div>`;
    };
    return html`<section class="box" aria-labelledby="appT">
      <div class="box-head"><h2 id="appT">앱 버전</h2><span class="desc">그날 앱을 연 실사용 기기가 어느 버전이었는지 · 최근 ${VERSION_DAYS}일</span>
        <div class="right">${tag}<a class="btn btn-tertiary btn-sm" href="#/people/devices">기기별로 보기</a></div></div>
      <div class="box-body stack">
        ${daily.length ? daily.map(table) : html`<p class="muted">GA에 잡힌 실사용 앱 기기가 아직 없어요</p>`}
        ${rows.length ? html`<div><h3 class="h-sub">마지막으로 연 날의 버전 <span class="muted small">전체 기간 · 실사용 앱 기기 ${num(sum.all)}대</span></h3>
        <p class="small" style="margin:0 0 10px">최근 7일에 연 ${num(week)}대 가운데 ${num(asking)}대가 업데이트 화면이 들어 있는 ${ASKS_FROM} 이상이에요. 그 뒤로 앱을 열지 않은 기기는 폰에서 업데이트됐어도 여기서는 옛 버전으로 남아요.</p>
        <div class="tbl-wrap"><table class="tbl"><caption class="sr-only">플랫폼과 앱 버전별 기기 수, 최근 사용, 로그인, 업데이트 안내, 보기 전용</caption>
          <thead><tr><th scope="col" class="l">버전</th><th scope="col">기기</th><th scope="col">최근 7일 사용</th><th scope="col">로그인 · 비로그인</th><th scope="col" class="l">업데이트 안내</th><th scope="col" class="l">보기 전용</th></tr></thead>
          <tbody>${rows.map((r) => html`<tr>
            <td class="l nowrap">${r.version ? html`<a class="title-cell" href="#/people/app/${encodeURIComponent(r.key)}">${name(r.platform)} ${r.version}</a>` : `${name(r.platform)} · 버전 모름`}</td>
            <td class="r nowrap">${num(r.n)}대</td><td class="r nowrap">${num(r.week)}대</td><td class="r nowrap">${num(r.signed)} · ${num(r.guests)}</td>
            <td class="l nowrap">${mark(standing(r.platform, r.version, min))}</td>
            <td class="l nowrap">${!r.version ? html`<span class="muted">—</span>` : older(r.version, LOCKS_FROM) ? badge('적용 안 됨', 'gray') : badge('적용', 'info')}</td></tr>`)}</tbody>
          <tfoot><tr><td class="l">합계</td><td class="r nowrap">${num(sum.all)}대</td><td class="r nowrap">${num(week)}대</td>
            <td class="r nowrap">${num(rows.reduce((s, r) => s + r.signed, 0))} · ${num(rows.reduce((s, r) => s + r.guests, 0))}</td><td class="l" colspan="2"></td></tr></tfoot></table></div></div>` : ''}
      </div>
      <div class="box-foot">${fold(html`앱 버전 표를 보는 방법${want ? html` · 지금 최소 버전 ${want}` : ''}${state.config?.forceUpdate === false ? html` · <b>업데이트 안내 꺼짐</b>` : ''}`, html`<ul class="sg-list">
        <li><b>날짜별 표</b>는 그날 앱을 연 기기만 세요. 새 버전이 처음 잡힌 날부터 숫자가 그쪽으로 옮겨 가면 자동 업데이트가 되고 있는 거예요. 하루에 두 버전으로 연 기기는 새 버전으로 세요.</li>
        <li><b>업데이트 화면 없음</b>은 '새 버전으로 업데이트하기' 화면이 아직 없는 ${ASKS_FROM} 미만이에요. 서버가 최소 버전을 올려도 그대로 열리고, 스토어 업데이트로만 올라와요. <b>업데이트 안내 중</b>은 앱을 열면 그 화면만 보이는 버전이에요. 인앱 공지는 ${NOTICES_FROM}부터, <b>보기 전용</b>(이용권이 없으면 최근 도안 2개만 고칠 수 있음)은 ${LOCKS_FROM}부터 들어 있어요${state.config?.lockFrom ? '' : '. 보기 전용은 아직 켜지 않았어요'}.</li>
        <li>${want ? html`서버가 지금 요구하는 최소 버전은 <b>${want}</b>이에요. ` : state.config ? '서버에 최소 버전이 아직 없어요. ' : '서버의 최소 버전을 읽지 못했어요. '}스토어에 새 버전이 공개되면 3시간쯤 뒤에 저절로 올라가요.${state.config?.forceUpdate === false ? html` <b>지금은 업데이트 안내가 꺼져 있어요(forceUpdate).</b>` : ''}</li>
        <li>GA는 계정을 몰라서 사람이 아니라 기기로 세고, 반영에 몇 시간에서 하루쯤 걸려요. 운영자와 테스터의 휴대폰도 들어 있어서, 스토어에 없는 버전이 한두 대 보이면 그 기기예요. 웹은 늘 최신이라 뺐어요.</li>
        <li>계정별 버전은 ${d.seenFrom ? html`<a href="#/people">사용자별 현황</a>의 '앱 버전' 칸에 나와요(접속 기록을 끈 사람은 빼고).` : d.seenStarts ? `서버가 접속 기록을 남기기 시작하는 ${date(d.seenStarts)}부터 사용자별 현황의 '앱 버전' 칸에 나와요.` : "서버가 접속 기록을 남기기 시작하면 사용자별 현황의 '앱 버전' 칸에 나와요."}</li>
      </ul>`)}</div></section>`;
  }

  function statusBox() {
    const ga = state.ga;
    if (!ga.sample) {
      return html`${ga.cut ? html`<div class="notice notice-warn"><p>GA가 기록 일부를 생략했어요. 아래 숫자가 실제보다 조금 적을 수 있어요.</p></div>` : ''}
        ${fold(html`<b>GA 연결됨</b> 최근 28일(오늘 포함)${ga.until ? ` · ${hourText(ga.until)}대 기록까지 들어왔어요` : ''}`, html`<p>GA4 속성 ${GA_PROPERTY} (Android · iOS · 웹). GA는 집계에 몇 시간에서 하루쯤 걸려서 오늘 숫자는 덜 잡혀 있을 수 있어요.</p>
          <p>스토어 앱은 ${GA_SINCE}부터 GA에 잡혀요. 그보다 앞의 날짜는 실제보다 적게 나오고, 더 오래된 버전을 쓰는 기기는 GA 숫자에 없어요.</p>`)}`;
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
    return html`<section class="box" id="classes" aria-labelledby="clsT">
      <div class="box-head"><h2 id="clsT">기기 분류</h2><span class="desc">GA가 28일 동안 센 ${num(total)}대를 나눴어요</span>
        <div class="right">${tag}<a class="btn btn-tertiary btn-sm" href="#/people/devices">기기별로 보기</a></div></div>
      <div class="box-body">
        ${splitBar(classes.map((c) => ({ label: CLASSES[c.cls].label, value: c.n, color: CLASS_COLOR[c.cls] })), { legend: false })}
        <div class="tbl-wrap"><table class="tbl cls-tbl"><caption class="sr-only">기기 분류별 기준과 기기 수</caption>
          <thead><tr><th scope="col" class="l">분류</th><th scope="col" class="l">기준</th><th scope="col">기기</th></tr></thead>
          <tbody>${classes.map((c) => html`<tr><td class="l nowrap"><span class="swatch" style="background:${CLASS_COLOR[c.cls]}"></span>${c.cls === 'real' ? html`<b>${CLASSES[c.cls].label}</b>` : CLASSES[c.cls].label}</td>
            <td class="l">${CLASSES[c.cls].rule}</td><td class="r nowrap">${c.cls === 'real' ? html`<b>${num(c.n)}대</b>` : `${num(c.n)}대`}</td></tr>`)}</tbody>
          <tfoot><tr><td class="l" colspan="2">합계 (GA 화면의 '활성 사용자')</td><td class="r nowrap">${num(sum)}대</td></tr></tfoot></table></div>
        ${sum === total ? '' : html`<p class="small muted" style="margin-top:10px">GA가 따로 센 전체 숫자는 ${num(total)}대예요. 나누면서 ${num(Math.abs(total - sum))}대 차이가 났어요.</p>`}
        ${again ? fold(html`실사용 기기 ${num(real)}대 가운데 <b>${num(again)}대</b>는 다시 깐 기기로 보여요`, html`<p>같은 휴대폰에 앱을 지웠다 다시 깔아 한 번 더 잡힌 것으로 보여요. 빼면 ${num(real - again)}대예요. iPhone과 웹은 다시 잡혀도 표시할 수 없어서 실제 기기는 이보다 적을 수 있어요.</p>`) : ''}
      </div>
      <div class="box-foot">${fold("왜 '사용자'가 아니라 '기기'로 세나요?", html`<p><b>GA가 말하는 '사용자'는 사람이 아니라 앱 설치 하나, 브라우저 하나예요. 그래서 여기서는 '기기'로 적어요.</b></p>
        <ul class="sg-list">
          <li>같은 기기로 몇 번을 다시 들어와도, 며칠을 이어서 써도 한 대예요. 접속 횟수(세션)만 늘어요. 로그인하지 않아도 마찬가지예요.</li>
          <li>앱을 지웠다 다시 깔거나, 다른 브라우저·시크릿 창으로 열거나, 방문 기록을 지우면 새 기기로 잡혀요. Safari로는 7일 넘게 안 열어도 그래요.</li>
          <li>한 사람이 휴대폰과 웹을 같이 쓰면 두 대로 세요. 계정 번호는 GA에 보내지 않아서 로그인해도 합쳐지지 않고, 운영자와 테스터의 휴대폰도 실사용 기기에 들어가요.</li>
        </ul>`)}</div></section>`;
  }

  /** Where the plans are opened from, why nobody paid in the end, and what does not work. */
  function whyBox(d, tag) {
    const { detailError } = state.ga;
    const part = (title, name, rows, empty) => html`<div><h3 class="h-sub">${title} <span class="muted small">${name}</span></h3>${barList(rows, { unit: '회', empty })}</div>`;
    const bad = { details: d.details.filter((x) => x.reason !== 'ok') }; // purchase_restore and account_delete tell of success, too
    // a PDF without a chart has no reason, only the way it came in
    const failed = FAILURES.flatMap((name) => (name === 'pattern_no_chart' ? sourcesOf(bad, name) : reasonsOf(bad, [name], (x) => (name === 'login_fail' ? word(SOURCE_LABEL, x.source) : '')))
      .map((r) => ({ ...r, label: `${EVENT_LABEL[name]} · ${r.label}` }))).sort((x, y) => y.value - x.value);
    const reasons = detailError ? '' : html`<div class="cols">
          ${part('결제를 시작하고 멈춘 이유', 'purchase_end', reasonsOf(d, ['purchase_end']), '28일 안에 멈춘 결제가 없어요')}
          ${part('안내를 열었지만 결제할 수 없던 이유', 'paywall_blocked', reasonsOf(d, ['paywall_blocked']), '28일 안에는 없어요')}
        </div>
        ${part('되지 않은 일', '로그인 · 도안 · 동기화 · 구매 복원 · 계정 삭제', failed, '28일 안에는 없어요')}`;
    return html`<section class="box" id="why" aria-labelledby="whyT">
      <div class="box-head"><h2 id="whyT">멈춘 곳과 이유</h2><span class="desc">일어난 횟수 (28일)</span><div class="right">${tag}</div></div>
      <div class="box-body stack">
        <div class="cols">
          ${part('구독 안내를 연 곳', 'paywall_open', sourcesOf(d, 'paywall_open'), '아직 어디서 열었는지 기록된 것이 없어요')}
          ${part('도안을 넣은 방법', 'pattern_add', sourcesOf(d, 'pattern_add'), '28일 안에 넣은 도안이 없어요')}
        </div>
        ${reasons}
        ${detailError ? html`<div class="notice notice-warn"><strong>${icon('info')} 멈춘 이유는 아직 볼 수 없어요</strong>
          <p>GA 관리 → 데이터 표시 → 맞춤 정의 → 맞춤 측정기준 만들기 → 범위 "이벤트"로 아래 매개변수를 등록하면, 그 뒤에 들어온 기록부터 보여요.</p>
          <ul>${CUSTOM_DIMENSIONS.filter(([p]) => p === 'plan' || p === 'reason' || detailError.message.includes(`:${p}`)).map(([p, where]) => html`<li><code>${p}</code> — ${where}</li>`)}</ul></div>` : ''}
      </div>
      <div class="box-foot">구독 안내를 연 곳, 멈춘 이유, 되지 않은 일은 앱 1.4.3부터 기록돼요. '기록 안 됨'은 그 전 버전이거나 GA에 등록하기 전의 기록이에요. 누가 결제했는지는 GA에 남지 않아요.</div></section>`;
  }

  function draw() {
    offs.forEach((f) => f()); offs = [];
    const ga = state.ga, everyone = ctx.includeTest();
    const d = summarize(everyone ? ga.devices : ga.devices.filter((g) => g.cls === 'real')), k = d.kpi;
    const whose = everyone ? '개발·심사 기기와 로봇 방문까지 모두' : '실사용 기기만';
    const tag = ga.sample ? badge('예시 데이터', 'sample') : '';
    const [knit, plan, market] = [KNIT_FUNNEL, PLAN_FUNNEL, MARKET_FUNNEL].map((def) => funnelSteps(d, def));
    const events = showAllEvents ? d.events : d.events.slice(0, 12);
    const screensByName = Object.fromEntries(d.screens.map((s) => [s.name, s]));

    el.innerHTML = html`<div class="stack">
      <div class="dash-bar">${statusBox()}
        <nav class="jumps" aria-label="대시보드 바로 가기">${JUMPS.map(([to, label]) => html`<button type="button" data-jump="${to}">${label}</button>`)}</nav></div>

      <section aria-labelledby="usersT">
        <div class="tbl-top"><h2 id="usersT" class="h-sub" style="margin:0">사용자</h2><a class="btn btn-tertiary btn-sm" href="#/people">사용자별 현황</a></div>
        <div id="users">${usersBox()}</div>
      </section>

      <section aria-labelledby="kpiT">
        <div class="tbl-top"><h2 id="kpiT" class="h-sub" style="margin:0">GA로 본 기기 <span class="muted small">최근 28일 · ${whose}</span></h2>${tag}</div>
        <div class="kpis kpis-5">
          ${kpi('28일 활성 기기', num(k.d28), '대', `7일 ${num(k.d7)}대`)}
          ${kpi('다시 쓴 기기', num(k.back), '대', `${pct(k.back, k.d28)} · 28일 안에 이틀 이상`)}
          ${kpi('GA에 처음 잡힌 기기', num(k.fresh), '대', '업데이트한 예전 사용자도 포함')}
          ${kpi('접속 횟수 (세션)', num(k.sessions), '회', `1대당 ${(k.sessions / Math.max(1, k.d28)).toFixed(1)}회`)}
          ${kpi('1대당 사용 시간', duration(k.seconds / Math.max(1, k.d28)), '', `쓴 날은 하루 ${duration(k.seconds / Math.max(1, k.visits))}`)}
        </div>
      </section>

      <div class="cols cols-3-2 cols-even">
        <section class="box" aria-labelledby="dauT">
          <div class="box-head"><h2 id="dauT">날짜별 활성 기기</h2><span class="desc">최근 28일</span><div class="right">${tag}</div></div>
          <div class="box-body">
            <dl class="figures"><div><dt>오늘 <span class="muted">집계 중</span></dt><dd>${num(k.today)}<small>대</small></dd></div><div><dt>어제</dt><dd>${num(k.yesterday)}<small>대</small></dd></div>
              <div><dt>어제까지 7일 하루 평균</dt><dd>${(d.daily.slice(-8, -1).reduce((s, x) => s + x.value, 0) / 7).toFixed(1)}<small>대</small></dd></div></dl>
            <div id="dau"></div></div>
        </section>
        <section class="box" aria-labelledby="pfT">
          <div class="box-head"><h2 id="pfT">플랫폼</h2><span class="desc">활성 기기 기준</span><div class="right">${tag}</div></div>
          <div class="box-body">${splitBar(d.platform.slice().sort((a, b) => b.users - a.users).map((p) => ({
            label: PLATFORM_LABEL[p.name] || p.name, value: p.users, color: PLATFORM_COLOR[p.name.toLowerCase()] || 'var(--g40)' })))}
            <p class="small muted" style="margin-top:14px">합계 ${num(k.d28)}대 · 한 사람이 두 기기를 쓰면 양쪽에 모두 잡혀요.</p></div>
        </section>
      </div>

      <section class="box" id="ins" aria-labelledby="insT">
        <div class="box-head"><h2 id="insT">인사이트</h2><span class="desc">숫자에서 읽은 내용을 짧게 정리했어요</span><div class="right">${tag}</div></div>
        <div class="box-body"><ul class="insights insights-2">${insights(d).map((i) => html`<li class="t-${i.tone}"><span class="k">${i.title}</span><span>${i.text}</span></li>`)}</ul></div>
      </section>

      <section class="box" id="flow" aria-labelledby="flowT">
        <div class="box-head"><h2 id="flowT">앱 사용 흐름</h2><span class="desc">단계별로 이벤트를 보낸 기기 수 (28일)</span><div class="right">${tag}</div></div>
        <div class="box-body stack">
          <div><h3 class="h-sub">뜨개 흐름 · 앱 열기에서 도안 완성까지</h3>${funnel(knit)}</div>
          <div><h3 class="h-sub">구독 흐름 · 안내에서 결제까지</h3>${plan[0].value ? funnel(plan) : html`<div class="notice notice-gray"><p>28일 안에 구독 안내를 연 기기가 없어요.</p></div>`}</div>
          <div><h3 class="h-sub">마켓 흐름 · 게시물 조회에서 좋아요까지</h3>${market[0].value ? funnel(market) : html`<div class="notice notice-gray"><p>28일 안에 마켓 게시물을 연 기기가 없어요.</p></div>`}</div>
        </div>
        <div class="box-foot">각 단계 숫자는 그 이벤트를 한 번 이상 보낸 기기 수예요. 뒤 단계까지 간 기기는 앞 단계에도 넣어요(전에 넣어 둔 도안으로 뜨는 경우). 결제에는 마켓 도안을 사려고 한 것과 운영자가 시험한 것도 들어 있어요. 순서를 지켜 지나간 기기만 센 엄격한 퍼널은 아니라서, 단계 사이 비율은 대략적인 전환율로 보세요.</div>
      </section>

      ${whyBox(d, tag)}

      <div class="cols" id="screens">
        <section class="box" aria-labelledby="scT">
          <div class="box-head"><h2 id="scT">많이 본 화면</h2><div class="right">${tag}</div></div>
          <div class="box-body flush tbl-wrap"><table class="tbl">
            <caption class="sr-only">화면별 조회수, 기기 수, 1대당 평균 시간</caption>
            <thead><tr><th scope="col" class="l">화면</th><th scope="col">조회수</th><th scope="col">기기</th><th scope="col">1대당 시간</th></tr></thead>
            <tbody>${d.screens.length ? d.screens.slice(0, 15).map((s) => html`<tr>
              <td class="l">${SCREEN_LABEL[s.name] || s.name}${SCREEN_LABEL[s.name] ? html`<span class="sub">${s.name}</span>` : html`<span class="sub">웹 페이지 제목</span>`}</td>
              <td class="r">${num(s.views)}</td><td class="r">${num(s.users)}</td><td class="r">${duration(s.seconds / Math.max(1, s.users))}</td></tr>`)
              : html`<tr><td colspan="4" class="muted">화면 조회 데이터가 없어요</td></tr>`}</tbody></table></div>
        </section>
        <section class="box" aria-labelledby="evT">
          <div class="box-head"><h2 id="evT">이벤트</h2><span class="desc">${d.events.length}종</span><div class="right">${tag}</div></div>
          <div class="box-body flush tbl-wrap"><table class="tbl">
            <caption class="sr-only">이벤트별 발생 수와 기기 수</caption>
            <thead><tr><th scope="col" class="l">이벤트</th><th scope="col">발생 수</th><th scope="col">기기</th><th scope="col">1대당</th></tr></thead>
            <tbody>${events.length ? events.map((e) => html`<tr>
              <td class="l">${EVENT_LABEL[e.name] || e.name}<span class="sub">${e.name}</span></td>
              <td class="r">${num(e.count)}</td><td class="r">${num(e.users)}</td><td class="r">${(e.count / Math.max(1, e.users)).toFixed(1)}</td></tr>`)
              : html`<tr><td colspan="4" class="muted">이벤트 데이터가 없어요</td></tr>`}</tbody></table></div>
          ${d.events.length > 12 ? html`<div class="box-foot" style="text-align:center"><button class="btn-text" type="button" id="moreEv">${showAllEvents ? '접기' : `전체 ${d.events.length}개 보기`}</button></div>` : ''}
        </section>
      </div>

      <section class="box" id="tools" aria-labelledby="toolT">
        <div class="box-head"><h2 id="toolT">도안 보기 도구 사용</h2><span class="desc">뷰어 안의 모드와 도구</span><div class="right">${tag}</div></div>
        <div class="box-body stack">
          <div class="cols">
            <div><h3 class="h-sub">모드별 화면 조회</h3>${barList(VIEWER_MODES.filter((n) => screensByName[n]).map((n) => ({
              label: SCREEN_LABEL[n] || n, value: screensByName[n].views, sub: `${num(screensByName[n].users)}대` })), { unit: '회' })}</div>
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

      ${classBox(tag)}

      <div id="apps">${appsBox()}</div>
    </div>`.s;

    offs.push(lineChart($('#dau', el), d.daily));
    const c = el.querySelector('[data-connect]');
    if (c) c.addEventListener('click', async () => { if (await ctx.connectGa()) { toast('GA를 연결했어요'); load(true); } });
    el.querySelectorAll('[data-jump]').forEach((x) => x.addEventListener('click', () => $(`#${x.dataset.jump}`, el).scrollIntoView({ block: 'start' })));
    const more = $('#moreEv', el);
    if (more) more.addEventListener('click', () => { showAllEvents = !showAllEvents; draw(); });
  }

  load();
  return { cleanup: () => { turn = -1; offs.forEach((f) => f()); } };
}

function kpi(label, value, unit, hint) {
  return html`<div class="kpi"><span class="label">${label}</span><span class="value">${value}${unit ? html`<small>${unit}</small>` : ''}</span><span class="hint">${hint}</span></div>`;
}
