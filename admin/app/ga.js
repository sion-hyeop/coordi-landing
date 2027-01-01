// Google Analytics 4 through the media Worker: the rows of every device (devices.js makes people and
// numbers of them), sample ones for when GA can't be reached, and plain-language insights from either.
import { GA_PROPERTY } from './config.js';
import { ACTIONS, KEYS, LOCAL_HOST, PLACES, VIRTUAL, buildDevices } from './devices.js';
import { sampleRows } from './ga-sample.js';

export const SCREEN_LABEL = {
  home: '홈 (도안 목록)', viewer: '도안 보기', viewer_count: '도안 보기 · 코/단 세기', viewer_ink: '도안 보기 · 필기',
  viewer_rescan: '도안 보기 · 도안 재인식', viewer_pages: '도안 보기 · 페이지', me: '프로필', login: '로그인',
  pattern_menu: '도안 메뉴', pattern_limit: '무료 도안 개수 안내', knit_notes: '뜨개 노트', ink_color: '필기 색 고르기', color_picker: '색 고르기',
  storage: '구독 · 저장 공간', pro: '구독 안내', purchase: '구매', slot_gate: '도안 자리 열기', buttons: '버튼 충전', inquiry: '문의하기',
  market: '마켓', market_post: '마켓 게시물', creator_profile: '크리에이터 프로필', seller_center: '판매자 센터', upload: '게시물 올리기',
  liked: '좋아요한 도안', profile_setup: '프로필 만들기', notice: '새 소식', storage_manage: '저장 공간 관리', usage_record: '접속 기록 질문(2026년 12월 28일에만)',
};
export const EVENT_LABEL = {
  first_open: '앱 첫 실행', first_visit: '웹 첫 방문', session_start: '접속 시작', user_engagement: '화면을 보고 있음', screen_view: '화면 조회', page_view: '웹 페이지 조회',
  login: '로그인', pattern_add: '도안 추가', pattern_open: '도안 열기', row_done: '단 완료', pattern_complete: '도안 완성',
  tool_open: '도구 열기', ink_stroke: '필기 획', link_open: '링크 열기 (QR)', knit_notes_save: '뜨개 노트 저장', profile_save: '프로필 저장',
  post_view: '게시물 조회', post_like: '게시물 좋아요', post_upload: '게시물 올리기', post_report: '게시물 신고',
  paywall_open: '구독 안내 열기', purchase_start: '구매 시작', purchase_done: '구매 완료', coupon_redeem: '쿠폰 사용',
  slot_unlock: '슬롯 열기', ad_reward: '광고 보상', inquiry_send: '문의 보내기', app_remove: '앱 삭제 (Android)', app_clear_data: '앱 데이터 지우기',
  app_exception: '앱 오류', os_update: 'OS 업데이트', app_update: '앱 업데이트', notification_receive: '알림 수신', scroll: '웹 화면 끝까지 스크롤', click: '웹 외부 링크 클릭',
  form_start: '웹 입력 시작', form_submit: '웹 입력 보내기',
  signed_in: '로그인한 채로 앱 열기', login_fail: '로그인 실패', account_delete: '계정 삭제 시도', sync_fail: '동기화 오류',
  pattern_add_fail: '도안 추가 실패', pattern_no_chart: '차트를 못 찾은 도안', pattern_open_fail: '도안 열기 실패', pattern_delete: '도안 삭제',
  paywall_blocked: '구독 안내 · 결제할 수 없음', purchase_end: '결제 중단', purchase_restore: '구매 복원',
};
export const TOOL_LABEL = { count: '코/단 세기', ink: '필기', pages: '페이지', mini: 'PIP 모드 켜기', pen: '펜', hl: '형광펜' };
export const METHOD_LABEL = { tap: '차트 탭', button: '완료 버튼', slide: '밀어서 완료', mini: 'PIP 모드' };
export const LOGIN_LABEL = { google: 'Google', apple: 'Apple', kakao: '카카오', password: '비밀번호', other: '기타' };
// what an event says beyond its name: where it began, what was to be bought, why it did not work out
export const SOURCE_LABEL = {
  header: '위쪽 왕관 버튼', pattern_limit: '무료 도안 개수 안내', storage: '저장 공간 카드', storage_full: '저장 공간이 부족할 때', market: '마켓', web: '웹 결제에서 돌아온 뒤',
  file: '파일 고르기', share: '다른 앱에서 공유', drop: '끌어다 놓기', sample: '샘플', menu: '도안 메뉴', ...LOGIN_LABEL,
};
export const PLAN_LABEL = { yearly: '1년 구독', monthly: '월 구독', pattern: '마켓 도안' };
export const REASON_LABEL = {
  cancelled: '창을 닫음', pending: '결제 승인을 기다림', unconfirmed: '결제됨 · 서버 확인을 기다림', subscribed: '이미 구독 중', otherAccount: '다른 계정이 구독 중',
  onHold: '결제가 보류된 구독', onHoldInAppStore: '결제가 보류된 구독 (App Store)', signIn: '로그인하지 않음', signedOut: '로그인하지 않음', offline: '서버에 연결 안 됨',
  unavailable: '스토어에서 가격을 못 받음', webClosed: '웹 결제가 닫혀 있음', priceChanged: '가격이 바뀜', tooLarge: '5 GB를 넘음', owned: '이미 산 도안', failed: '오류', ok: '성공', none: '복원할 구매 없음',
  locked: '비밀번호가 걸린 PDF', broken: '읽을 수 없는 PDF', pdf: 'PDF를 열 수 없음', notUploaded: '원본이 백업되지 않음', other: '그 밖의 오류',
};

export const KNIT_FUNNEL = [
  ['session_start', '앱 열기', '앱이나 웹을 연 기기'], ['pattern_add', '도안 추가', 'PDF·공유·샘플로 추가'],
  ['pattern_open', '도안 열기', '뷰어로 도안을 연 기기'], ['row_done', '단 완료', '한 단 이상 체크'],
  ['pattern_complete', '도안 완성', '마지막 단까지 완료하거나 완성으로 표시'],
];
// The name of an event does not say what was bought (its plan does, see details): the purchases belong to the
// subscription, which is what is sold today, and none of them is a sale of the market.
export const PLAN_FUNNEL = [
  ['paywall_open', '구독 안내 열기', '구독 화면을 연 기기'],
  ['purchase_start', '결제 시작', '결제 버튼을 누른 기기'], ['purchase_done', '결제 완료', '결제를 끝낸 기기'],
];
export const MARKET_FUNNEL = [['post_view', '게시물 조회', '마켓 게시물을 연 기기'], ['post_like', '좋아요', '게시물에 좋아요를 누른 기기']];
// event parameters that need a GA custom dimension (event scope) before they can be queried
export const CUSTOM_DIMENSIONS = [
  ['tool', 'tool_open (count/ink/pages/mini), ink_stroke (pen/hl)'], ['method', 'row_done (tap/button/slide/mini), login (apple/google/kakao)'],
  ['source', 'pattern_add (file/share/drop/sample/market), paywall_* · purchase_* (안내를 연 곳), login_fail (로그인 방법)'],
  ['plan', 'purchase_* (yearly/monthly/pattern)'], ['reason', 'purchase_end · paywall_blocked · *_fail (이유)'],
];
/** The events of which GA is asked what they say beyond their name. */
const DETAILED = ['paywall_open', 'paywall_blocked', 'purchase_start', 'purchase_done', 'purchase_end', 'purchase_restore', 'login_fail', 'account_delete',
  'pattern_add', 'pattern_add_fail', 'pattern_no_chart', 'pattern_open_fail', 'pattern_delete', 'sync_fail'];

export class GaError extends Error {
  constructor(status, message, reason) { super(message); this.status = status; this.reason = reason || ''; }
}

// Reports come through the coordi-media Worker, which holds a read-only GA service account and
// checks that the caller is a signed-in admin (Firebase ID token). No Google/GA sign-in needed.
let idTokenFn = null;
export function setGaAuth(fn) { idTokenFn = fn; }

async function runReport(body) {
  let res, json;
  try {
    res = await fetch('https://media.coordi.dev/ga/report', {
      method: 'POST', headers: { Authorization: `Bearer ${await idTokenFn()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000), // one that hangs would keep its place in run() from the others
    });
    json = await res.json().catch((e) => { if (res.ok) throw e; return {}; });
  } catch (e) {
    throw new GaError(0, e.message || 'network error', 'NETWORK');
  }
  if (!res.ok) {
    const err = typeof json.error === 'string' ? { message: json.error } : json.error || {}; // the Worker's own, or Google's
    const reason = (err.details || []).map((d) => d.reason).filter(Boolean).join(',') || err.status;
    throw new GaError(res.status, err.message || res.statusText, reason);
  }
  const rows = (json.rows || []).map((r) => ({
    d: (r.dimensionValues || []).map((v) => v.value),
    m: (r.metricValues || []).map((v) => Number(v.value)),
  }));
  const { dataLossFromOtherRow, subjectToThresholding } = json.metadata || {};
  return { rows, cut: (json.rowCount || 0) > rows.length || !!dataLossFromOtherRow || !!subjectToThresholding };
}

// ---------- the devices ----------
const SINCE = '2026-12-01'; // the first event reached GA on 5 December 2026
export const RANGES = { 28: ['최근 28일', '27daysAgo'], all: ['전체 기간', SINCE] };

const is = (fieldName, value) => ({ filter: { fieldName, stringFilter: { matchType: 'EXACT', value } } });
const oneOf = (fieldName, values) => ({ filter: { fieldName, inListFilter: { values } } });
const like = (fieldName, value) => ({ filter: { fieldName, stringFilter: { matchType: 'PARTIAL_REGEXP', value } } });
const not = (notExpression) => ({ notExpression });
const web = is('platform', 'web'), virtual = like('deviceModel', VIRTUAL), ownHost = like('hostName', LOCAL_HOST);
const FAMILY = { app: [not(web), not(virtual)], virtual: [not(web), virtual], web: [web, not(ownHost)], local: [web, ownHost] };

function limited(n) {
  let busy = 0;
  const queue = [];
  return async (job) => {
    if (busy >= n) await new Promise((go) => queue.push(go)); else busy++;
    try { return await job(); } finally { if (queue.length) queue.shift()(); else busy--; }
  };
}
const run = limited(8); // GA answers at most ten requests of a property at a time, whichever page they come from

const kept = new Map(); // range → {at, answer}
/** Everything the dashboard and the device list show, over the last 28 days or all time ('all').
 *  Kept for five minutes, so both show the same. Rejects with a GaError. */
export function loadGa(range = '28', force = false) {
  const k = kept.get(range);
  if (k && !force && Date.now() - k.at < 300_000) return k.answer;
  const now = { at: Date.now(), answer: read(range) };
  kept.set(range, now);
  now.answer.catch(() => { if (kept.get(range) === now) kept.delete(range); });
  return now.answer;
}

async function read(range) {
  const period = { startDate: RANGES[range][1], endDate: 'today' }, ever = { startDate: SINCE, endDate: 'today' };
  const both = [{ ...period, name: 'period' }, { startDate: '6daysAgo', endDate: 'today', name: 'week' }];
  let cut = false;
  const ask = async (dimensions, metrics, filters, dateRanges) => {
    const r = await run(() => runReport({
      dateRanges, dimensions: dimensions.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })), limit: 100000,
      ...(filters.length ? { dimensionFilter: { andGroup: { expressions: filters } } } : {}),
    }));
    cut ||= r.cut;
    return r.rows;
  };
  // one report for each kind of traffic, with the parts of its key in front
  const per = async (families, dimensions, metrics, dateRanges = [period], ...filters) => Object.fromEntries(await Promise.all(
    families.map(async (f) => [f, await ask([...KEYS[f], ...dimensions], metrics, [...FAMILY[f], ...filters], dateRanges)])));

  const every = Object.keys(KEYS), out = ['app', 'web'];
  let customError = null;
  // a parameter that is not registered as a custom dimension is refused; the rest does without it
  const unregistered = (e) => { if (e.status !== 400) throw e; customError = e; return {}; };
  // plan and reason came last: as long as they are not registered, GA is asked again for source alone
  let detailError = null;
  const detailed = (...fields) => per(every, ['eventName', ...fields.map((f) => `customEvent:${f}`)], ['eventCount'], [period], oneOf('eventName', DETAILED));
  const unknown = (e) => { if (e.status !== 400) throw e; detailError = e; return {}; };
  const withoutPlan = (e) => { unknown(e); return detailed('source').catch(unknown); };
  const [total, base, acted, days, hours, events, screens, births, gone, logins, loginRows, custom, details, names, versions, ...places] = await Promise.all([
    ask([], ['activeUsers'], [], both),
    // GA leaves out a row of nothing but zeros: the events keep a phone in on which the app was only taken off
    per(every, [], ['activeUsers', 'newUsers', 'sessions', 'userEngagementDuration', 'eventCount'], both),
    per(['web'], [], ['totalUsers'], [ever], oneOf('eventName', ACTIONS)),
    per(every, ['date'], ['activeUsers', 'sessions', 'userEngagementDuration']),
    // what happens to an app outside of it is no use of it
    per(every, ['dateHour'], ['eventCount'], [period], not(oneOf('eventName', ['app_remove', 'app_clear_data']))),
    per(every, ['eventName'], ['eventCount', 'totalUsers']),
    per(every, ['unifiedScreenName'], ['screenPageViews', 'activeUsers', 'userEngagementDuration']),
    per(out, ['dateHourMinute'], ['eventCount'], [ever], oneOf('eventName', ['first_open', 'first_visit'])),
    per(['app'], ['dateHourMinute'], ['eventCount'], [period], is('eventName', 'app_remove')),
    per(out, ['customEvent:method'], ['eventCount'], [ever], is('eventName', 'login')).catch(unregistered),
    // A unique login minute and provider can tie one Firebase account's last sign-in to one GA install bucket.
    // Keep firstSessionDate in the key: multiple installs of the same model are separate buckets only when GA can tell.
    per(['app'], ['dateHourMinute', 'customEvent:method'], ['eventCount'], [ever], is('eventName', 'login')).catch(unregistered),
    per(every, ['customEvent:tool', 'customEvent:method'], ['eventCount'], [period], oneOf('eventName', ['tool_open', 'ink_stroke', 'row_done'])).catch(unregistered),
    detailed('source', 'plan', 'reason').catch(withoutPlan),
    per(['app'], ['mobileDeviceBranding', 'mobileDeviceModel', 'mobileDeviceMarketingName'], ['eventCount']),
    // on which version the app was opened on a day: the last version of a phone says nothing of one that was not opened since
    per(['app'], ['date', 'appVersion'], ['activeUsers']),
    ...Object.entries(PLACES).map(([f, attributes]) => per([f], attributes, ['userEngagementDuration', 'eventCount'])),
  ]);
  const devices = buildDevices({ base, acted, days, hours, events, screens, births, gone, logins, custom, details, names, versions, places: Object.assign({}, ...places) });
  return {
    sample: false, range, at: Date.now(), devices, loginRows: loginRows.app || [], cut, customError, detailError,
    total: total.find((r) => r.d[0] === 'period')?.m[0] || 0, until: devices.reduce((h, g) => (g.hour > h ? g.hour : h), ''),
  };
}

// What went wrong and what to do about it, in plain words.
export function explain(e) {
  if (!e) return { title: 'GA가 연결되지 않았어요', steps: ['아래 [GA 다시 연결]을 눌러 Google 계정 창에서 "Google 애널리틱스 데이터 보기"를 허용하세요.'] };
  const msg = `${e.message || ''} ${e.reason || ''}`;
  if (e.status === 401) return { title: '로그인을 확인하지 못했어요', steps: ['로그아웃했다가 다시 로그인해 주세요.'] };
  if (/SCOPE_INSUFFICIENT|insufficient authentication scopes/i.test(msg)) {
    return { title: '애널리틱스 읽기 권한이 허용되지 않았어요', steps: ['[GA 다시 연결]을 누르고 Google 계정 창에서 "Google 애널리틱스 데이터 보기" 체크박스를 켜세요.', '"확인되지 않은 앱" 경고가 나오면 고급 → 이동을 눌러 계속할 수 있어요 (OAuth 동의 화면 검증 전이라 나오는 경고예요).'] };
  }
  if (/SERVICE_DISABLED|has not been used|is disabled/i.test(msg)) {
    return { title: 'Google Analytics Data API가 꺼져 있어요', steps: ['Google Cloud 콘솔 → 프로젝트 core-d-7ef1e → API 및 서비스 → "Google Analytics Data API"를 사용 설정하세요.'] };
  }
  if (e.status === 403) {
    return { title: 'GA를 불러올 권한이 없어요', steps: [`GA 관리 → 속성(${GA_PROPERTY}) → 속성 액세스 관리에서 coordi-ga-reader@core-d-7ef1e.iam.gserviceaccount.com 이 "뷰어"인지 확인하세요.`, '관리자 목록에 없는 계정이면 GA를 볼 수 없어요.'] };
  }
  if (e.reason === 'NETWORK') return { title: 'GA 서버에 연결하지 못했어요', steps: ['네트워크나 광고 차단 확장 프로그램이 media.coordi.dev를 막고 있는지 확인하세요.'] };
  return { title: 'GA 데이터를 불러오지 못했어요', steps: ['잠시 뒤 다시 시도하세요. 계속되면 아래 오류 내용을 확인하세요.'] };
}

/** The same from made-up devices, clearly labelled as such in the UI. */
export function sampleGa(range = '28') {
  const devices = buildDevices(sampleRows());
  return {
    sample: true, range, at: Date.now(), devices, cut: false, customError: null, detailError: null,
    total: devices.reduce((s, g) => s + g.n, 0), until: devices.reduce((h, g) => (g.hour > h ? g.hour : h), ''),
  };
}

// ---------- derived from summarize() ----------
export const PLATFORM_LABEL = { iOS: 'iOS', Android: 'Android', web: '웹' };
export const usersOf = (data, name) => data.events.find((e) => e.name === name)?.users || 0;
export const countOf = (data, name) => data.events.find((e) => e.name === name)?.count || 0;
/** Who knits from a pattern of last month has been through the first steps, too: every step holds whoever got further. */
export const funnelSteps = (data, def) => def.map(([name, label, desc], i) => ({ name, label, desc, value: Math.max(...def.slice(i).map(([n]) => usersOf(data, n))) }));
/** The viewer's tools (tool_open) and the pens (ink_stroke) come in one parameter. */
export const toolsOf = (data, names) => data.tools.filter((t) => names.includes(t.name)).map((t) => ({ label: TOOL_LABEL[t.name] || t.name, value: t.count }));
/** Where people came from when [name] happened, and how often. Up to 1.4.2 the app gave the way to the plans as a reason. */
export const sourcesOf = (data, name) => bars(data, [name], (x) => [word(SOURCE_LABEL, x.source || x.reason)]);
/** Why [names] happened, with what tells them apart in small letters. */
export const reasonsOf = (data, names, small = (x) => word(PLAN_LABEL, x.plan)) => bars(data, names,
  (x) => [/^pdf_\d+$/.test(x.reason) ? `PDF 백업 오류 (${x.reason.slice(4)})` : word(REASON_LABEL, x.reason), small(x)]);
/** Our word for what the app sent; anybody can send GA something else. */
export const word = (labels, name) => (Object.hasOwn(labels, name) ? labels[name] : name);

/** One bar for each label [say] gives. What came without one is from an old version, or from before GA knew the parameter. */
function bars(data, names, say) {
  const by = new Map();
  for (const x of data.details) {
    if (!names.includes(x.name)) continue;
    const [known, sub = ''] = say(x), label = known || '기록 안 됨', key = `${label}|${sub}`;
    if (!by.has(key)) by.set(key, { label, sub, value: 0 });
    by.get(key).value += x.count;
  }
  return [...by.values()].sort((a, b) => b.value - a.value);
}

const STEP_ADVICE = {
  pattern_add: '앱을 열고도 도안을 넣지 않고 떠나요. 첫 화면의 도안 추가 안내와 샘플 도안을 점검해 보세요.',
  pattern_open: '도안을 추가하고도 열지 않아요. 추가 직후 바로 열리는지, 목록에서 눈에 띄는지 확인해 보세요.',
  row_done: '도안을 열고 단 완료까지 가지 않아요. 완료 버튼·밀어서 완료 안내가 충분한지 확인해 보세요.',
  pattern_complete: '완성은 시간이 걸리는 단계라 비율이 낮은 게 자연스러워요. 오래 멈춘 도안에 다시 오게 하는 방법을 생각해 볼 수 있어요.',
};

/** The first version of each store with GA in it, and the day it came out. A phone with an older one is in none of GA's numbers. */
export const GA_SINCE = 'iPhone 1.3.0(2026년 12월 17일)과 Android 1.4.1(12월 23일)';
// The day by which both had it. Until then those who had the app before appeared one by one as they updated: against a
// week before that day, old users would pass for new ones.
const IN_STORES = '2026-12-23';

export function insights(data) {
  const out = [], k = data.kpi;
  const d = data.daily.map((x) => x.value), mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
  const last7 = mean(d.slice(-8, -1)), prev7 = mean(d.slice(-15, -8)), one = (v) => String(Math.round(v * 10) / 10); // today is not over yet
  if (prev7 > 0 && data.daily.at(-15).full > IN_STORES) {
    const ch = Math.round(((last7 - prev7) / prev7) * 100);
    out.push({ tone: ch >= 0 ? 'up' : 'down', title: '활성 기기 추세',
      text: `어제까지 7일 동안 하루 평균 ${one(last7)}대에서 썼어요. 그 전 7일(${one(prev7)}대)${ch ? `보다 ${Math.abs(ch)}% ${ch > 0 ? '늘었어요' : '줄었어요'}` : '과 같아요'}.` });
  } else if (last7 > 0) {
    out.push({ tone: 'info', title: '활성 기기 추세', text: `어제까지 7일 동안 하루 평균 ${one(last7)}대에서 썼어요.` });
  }
  if (k.d28) out.push({ tone: 'info', title: '다시 쓴 기기', text: `28일 동안 쓴 ${k.d28}대 가운데 ${k.back}대(${Math.round((k.back / k.d28) * 100)}%)에서 이틀 이상 썼어요.` });
  const steps = funnelSteps(data, KNIT_FUNNEL);
  let worst = null;
  for (let i = 1; i < steps.length; i++) {
    const prev = steps[i - 1].value; if (!prev) continue;
    const rate = steps[i].value / prev;
    if (!worst || rate < worst.rate) worst = { i, rate, prev, cur: steps[i].value };
  }
  if (worst) {
    out.push({ tone: 'warn', title: '가장 큰 이탈 구간',
      text: `'${steps[worst.i - 1].label}' → '${steps[worst.i].label}' 단계에서 ${worst.prev}대 중 ${worst.cur}대(${Math.round(worst.rate * 100)}%)만 다음으로 넘어가요. ${STEP_ADVICE[steps[worst.i].name] || ''}` });
  }
  if (k.d28) out.push({ tone: 'info', title: '플랫폼', text: data.platform.slice().sort((a, b) => b.users - a.users).map((p) => `${PLATFORM_LABEL[p.name] || p.name} ${Math.round((p.users / k.d28) * 100)}%`).join(' · ') + ' 비율로 쓰고 있어요.' });
  const top = data.screens[0];
  if (top) {
    out.push({ tone: 'info', title: '가장 많이 본 화면',
      text: `'${SCREEN_LABEL[top.name] || top.name}' 화면이 ${top.views.toLocaleString()}회로 가장 많이 열렸고, 1대당 평균 ${Math.round(top.seconds / Math.max(1, top.users) / 60)}분 머물렀어요.` });
  }
  const tool = data.tools.find((t) => TOOL_LABEL[t.name] && !['pen', 'hl'].includes(t.name));
  if (tool) out.push({ tone: 'info', title: '많이 쓰는 도구', text: `뷰어 도구 중 '${TOOL_LABEL[tool.name]}'를 가장 많이 열어요 (${tool.count.toLocaleString()}회).` });
  const checks = data.ways.reduce((s, m) => s + m.count, 0), way = data.ways[0];
  if (way) out.push({ tone: 'info', title: '단 완료 방법', text: `단을 완료할 때 '${METHOD_LABEL[way.name] || way.name}' 방식을 가장 많이 써요 (${Math.round((way.count / checks) * 100)}%).` });
  const paid = usersOf(data, 'purchase_done'), open = Math.max(usersOf(data, 'paywall_open'), paid); // purchase_start is told in the market, too
  if (open) out.push({ tone: 'info', title: '구독 전환', text: `구독 안내를 연 ${open}대 중 ${paid}대(${Math.round((paid / open) * 100)}%)에서 결제까지 했어요. 운영자가 시험 삼아 한 결제도 들어 있어요.` });
  const seen = usersOf(data, 'post_view');
  out.push(seen ? { tone: 'info', title: '마켓', text: `마켓 게시물은 ${seen}대에서 봤어요.` } : { tone: 'muted', title: '마켓', text: '아직 마켓 게시물을 본 기기가 없어요.' });
  return out;
}
