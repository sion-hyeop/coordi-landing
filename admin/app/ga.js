// Google Analytics 4 Data API (runReport) straight from the browser with the admin's OAuth token,
// plus sample numbers for when GA can't be reached, and plain-language insights from either.
import { GA_PROPERTY } from './config.js';

export const SCREEN_LABEL = {
  home: '홈 (도안 목록)', viewer: '도안 보기', viewer_count: '도안 보기 · 코/단 세기', viewer_ink: '도안 보기 · 필기',
  viewer_rescan: '도안 보기 · 도안 재인식', viewer_pages: '도안 보기 · 페이지', me: '내 정보', login: '로그인',
  pattern_menu: '도안 메뉴', knit_notes: '뜨개 노트', ink_color: '필기 색 고르기', market: '마켓',
  market_post: '마켓 게시물', creator_profile: '크리에이터 프로필', upload: '게시물 올리기', inquiry: '문의하기', buttons: '버튼 충전',
};
export const EVENT_LABEL = {
  first_open: '첫 실행', session_start: '세션 시작', user_engagement: '사용자 참여', screen_view: '화면 조회',
  login: '로그인', pattern_add: '도안 추가', pattern_open: '도안 열기', row_done: '단 완료', pattern_complete: '도안 완성',
  tool_open: '도구 열기', ink_stroke: '필기 획', link_open: '링크 열기 (QR)', knit_notes_save: '뜨개 노트 저장',
  post_view: '게시물 조회', post_like: '게시물 좋아요', purchase_start: '구매 시작', purchase_done: '구매 완료',
  slot_unlock: '슬롯 열기', ad_reward: '광고 보상', inquiry_send: '문의 보내기', app_remove: '앱 삭제',
  os_update: 'OS 업데이트', app_update: '앱 업데이트', notification_receive: '알림 수신',
};
export const TOOL_LABEL = { count: '코/단 세기', ink: '필기', pages: '페이지', pen: '펜', hl: '형광펜' };
export const METHOD_LABEL = { tap: '차트 탭', button: '완료 버튼', slide: '밀어서 완료' };

export const KNIT_FUNNEL = [
  ['first_open', '첫 실행', '앱을 처음 연 사용자'], ['pattern_add', '도안 추가', 'PDF·공유·샘플로 추가'],
  ['pattern_open', '도안 열기', '뷰어로 도안을 연 사용자'], ['row_done', '단 완료', '한 단 이상 체크'],
  ['pattern_complete', '도안 완성', '마지막 단까지 완료'],
];
export const MARKET_FUNNEL = [
  ['post_view', '게시물 조회', '마켓 게시물을 연 사용자'],
  ['purchase_start', '구매 시작', '구매 버튼을 누른 사용자'], ['purchase_done', '구매 완료', '도안·버튼 구매 완료'],
];
// event parameters that need a GA custom dimension (event scope) before they can be queried
export const CUSTOM_DIMENSIONS = [
  ['tool', 'tool_open (count/ink/pages), ink_stroke (pen/hl)'], ['method', 'row_done (tap/button/slide), login (apple/google/kakao)'],
  ['source', 'pattern_add (file/share/sample)'], ['kind', 'purchase_done (pattern/buttons)'],
];

export class GaError extends Error {
  constructor(status, message, reason) { super(message); this.status = status; this.reason = reason || ''; }
}

// Reports come through the coordi-media Worker, which holds a read-only GA service account and
// checks that the caller is a signed-in admin (Firebase ID token). No Google/GA sign-in needed.
let idTokenFn = null;
export function setGaAuth(fn) { idTokenFn = fn; }

async function runReport(_token, body) {
  let res;
  try {
    res = await fetch('https://media.coordi.dev/ga/report', {
      method: 'POST', headers: { Authorization: `Bearer ${await idTokenFn()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
  } catch (e) {
    throw new GaError(0, e.message || 'network error', 'NETWORK');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = json.error || {};
    const reason = (err.details || []).map((d) => d.reason).filter(Boolean).join(',') || err.status;
    throw new GaError(res.status, err.message || res.statusText, reason);
  }
  return (json.rows || []).map((r) => ({
    d: (r.dimensionValues || []).map((v) => v.value),
    m: (r.metricValues || []).map((v) => Number(v.value)),
  }));
}

const RANGE = [{ startDate: '27daysAgo', endDate: 'today' }];
const eventIn = (names) => ({ filter: { fieldName: 'eventName', inListFilter: { values: names } } });

function ymd(s) { return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`; }
function last28() {
  const out = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    out.push(`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`);
  }
  return out;
}
const dayLabel = (s) => `${Number(s.slice(4, 6))}.${Number(s.slice(6, 8))}`;

// Everything the dashboard shows. Core reports must work (or the whole thing throws GaError);
// the custom-dimension reports may fail on their own and are reported in `custom.error`.
export async function loadGa(token) {
  const R = (body) => runReport(token, { dateRanges: RANGE, ...body });
  const [act, totals, daily, platform, screens, events] = await Promise.all([
    R({ metrics: [{ name: 'active1DayUsers' }, { name: 'active7DayUsers' }, { name: 'active28DayUsers' }] }),
    R({ metrics: [{ name: 'activeUsers' }, { name: 'newUsers' }, { name: 'sessions' }, { name: 'userEngagementDuration' }] }),
    R({ dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }] }),
    R({ dimensions: [{ name: 'platform' }], metrics: [{ name: 'activeUsers' }] }),
    R({ dimensions: [{ name: 'unifiedScreenName' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }, { name: 'userEngagementDuration' }],
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 20 }),
    R({ dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 60 }),
  ]);
  const a = act[0]?.m || [0, 0, 0], t = totals[0]?.m || [0, 0, 0, 0];
  const byDay = Object.fromEntries(daily.map((r) => [r.d[0], r.m[0]]));
  const data = {
    kpi: { d1: a[0], d7: a[1], d28: a[2], active: t[0], newUsers: t[1], sessions: t[2], engagement: t[3] },
    daily: last28().map((s) => ({ label: dayLabel(s), full: ymd(s), value: byDay[s] || 0 })),
    platform: platform.map((r) => ({ name: r.d[0], users: r.m[0] })),
    screens: screens.map((r) => ({ name: r.d[0], views: r.m[0], users: r.m[1], engagement: r.m[2] })),
    events: events.map((r) => ({ name: r.d[0], count: r.m[0], users: r.m[1] })),
    custom: { tool: null, method: null, error: null },
  };
  try {
    const [tool, method] = await Promise.all([
      R({ dimensions: [{ name: 'eventName' }, { name: 'customEvent:tool' }], metrics: [{ name: 'eventCount' }], dimensionFilter: eventIn(['tool_open', 'ink_stroke']) }),
      R({ dimensions: [{ name: 'customEvent:method' }], metrics: [{ name: 'eventCount' }], dimensionFilter: eventIn(['row_done']) }),
    ]);
    data.custom.tool = tool.map((r) => ({ event: r.d[0], value: r.d[1], count: r.m[0] }));
    data.custom.method = method.map((r) => ({ value: r.d[0], count: r.m[0] }));
  } catch (e) {
    data.custom.error = e;
  }
  return data;
}

// What went wrong and what to do about it, in plain words.
export function explain(e) {
  if (!e) return { title: 'GA가 연결되지 않았어요', steps: ['아래 [GA 다시 연결]을 눌러 Google 계정 창에서 "Google 애널리틱스 데이터 보기"를 허용하세요.'] };
  const msg = `${e.message || ''} ${e.reason || ''}`;
  if (e.status === 401) return { title: 'GA 연결이 만료됐어요', steps: ['GA 접근 토큰은 약 1시간 동안만 유효해요. [GA 다시 연결]을 누르세요.'] };
  if (/SCOPE_INSUFFICIENT|insufficient authentication scopes/i.test(msg)) {
    return { title: '애널리틱스 읽기 권한이 허용되지 않았어요', steps: ['[GA 다시 연결]을 누르고 Google 계정 창에서 "Google 애널리틱스 데이터 보기" 체크박스를 켜세요.', '"확인되지 않은 앱" 경고가 나오면 고급 → 이동을 눌러 계속할 수 있어요 (OAuth 동의 화면 검증 전이라 나오는 경고예요).'] };
  }
  if (/SERVICE_DISABLED|has not been used|is disabled/i.test(msg)) {
    return { title: 'Google Analytics Data API가 꺼져 있어요', steps: ['Google Cloud 콘솔 → 프로젝트 core-d-7ef1e → API 및 서비스 → "Google Analytics Data API"를 사용 설정하세요.'] };
  }
  if (e.status === 403) {
    return { title: 'GA를 불러올 권한이 없어요', steps: [`GA 관리 → 속성(${GA_PROPERTY}) → 속성 액세스 관리에서 coordi-ga-reader@core-d-7ef1e.iam.gserviceaccount.com 이 "뷰어"인지 확인하세요.`, '관리자 목록에 없는 계정이면 GA를 볼 수 없어요.'] };
  }
  if (e.reason === 'NETWORK') return { title: 'GA 서버에 연결하지 못했어요', steps: ['네트워크나 광고 차단 확장 프로그램이 analyticsdata.googleapis.com을 막고 있는지 확인하세요.'] };
  return { title: 'GA 데이터를 불러오지 못했어요', steps: ['잠시 뒤 다시 시도하세요. 계속되면 아래 오류 내용을 확인하세요.'] };
}

// ---------- sample data (clearly labelled as such in the UI) ----------
export function sampleGa() {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const daily = last28().map((s, i) => {
    const wd = new Date(ymd(s)).getDay();
    return { label: dayLabel(s), full: ymd(s), value: Math.round(18 + i * 0.9 + (wd === 0 || wd === 6 ? 14 : 0) + rnd() * 8) };
  });
  const ev = { first_open: [260, 260], session_start: [2400, 410], user_engagement: [5200, 405], screen_view: [9800, 405], login: [180, 150],
    pattern_add: [520, 214], pattern_open: [3100, 171], row_done: [14200, 120], pattern_complete: [46, 31], tool_open: [1650, 98],
    ink_stroke: [2300, 54], link_open: [64, 40], knit_notes_save: [210, 47], post_view: [880, 132], post_like: [140, 61],
    purchase_start: [72, 48], purchase_done: [39, 29], slot_unlock: [18, 14], ad_reward: [95, 33], inquiry_send: [11, 9] };
  const sc = { viewer: [3900, 171, 52000], home: [2600, 390, 21000], viewer_count: [900, 74, 15000], market: [760, 140, 9000],
    viewer_ink: [610, 54, 8000], market_post: [880, 132, 7400], pattern_menu: [420, 96, 1800], me: [300, 120, 1500],
    viewer_pages: [280, 61, 900], knit_notes: [240, 47, 2600], login: [210, 180, 600], viewer_rescan: [90, 35, 700], inquiry: [20, 12, 300] };
  return {
    kpi: { d1: daily[27].value, d7: 168, d28: 412, active: 412, newUsers: 260, sessions: 2400, engagement: 412 * 286 },
    daily,
    platform: [{ name: 'Android', users: 251 }, { name: 'iOS', users: 161 }],
    screens: Object.entries(sc).map(([name, [views, users, engagement]]) => ({ name, views, users, engagement })).sort((a, b) => b.views - a.views),
    events: Object.entries(ev).map(([name, [count, users]]) => ({ name, count, users })).sort((a, b) => b.count - a.count),
    custom: {
      tool: [{ event: 'tool_open', value: 'count', count: 900 }, { event: 'tool_open', value: 'ink', count: 610 }, { event: 'tool_open', value: 'pages', count: 140 },
        { event: 'ink_stroke', value: 'pen', count: 1500 }, { event: 'ink_stroke', value: 'hl', count: 800 }],
      method: [{ value: 'button', count: 8400 }, { value: 'slide', count: 3600 }, { value: 'tap', count: 2200 }],
      error: null,
    },
  };
}

// ---------- derived ----------
export const usersOf = (data, name) => data.events.find((e) => e.name === name)?.users || 0;
export const countOf = (data, name) => data.events.find((e) => e.name === name)?.count || 0;
export const funnelSteps = (data, def) => def.map(([name, label, desc]) => ({ name, label, desc, value: usersOf(data, name) }));

const STEP_ADVICE = {
  pattern_add: '처음 연 뒤 도안을 넣지 않고 떠나요. 첫 화면의 도안 추가 안내와 샘플 도안을 점검해 보세요.',
  pattern_open: '도안을 추가하고도 열지 않아요. 추가 직후 바로 열리는지, 목록에서 눈에 띄는지 확인해 보세요.',
  row_done: '도안을 열고 단 완료까지 가지 않아요. 완료 버튼·밀어서 완료 안내가 충분한지 확인해 보세요.',
  pattern_complete: '완성은 시간이 걸리는 단계라 비율이 낮은 게 자연스러워요. 오래 멈춘 도안에 다시 오게 하는 방법을 생각해 볼 수 있어요.',
  post_like: '게시물을 보고 좋아요까지는 잘 가지 않아요.',
  purchase_start: '게시물을 보고 구매 버튼까지 가지 않아요. 가격·미리보기 이미지·설명을 점검해 보세요.',
  purchase_done: '구매를 시작하고 끝내지 않아요. 결제 단계에서 막히는 곳이 없는지 확인해 보세요.',
};

export function insights(data) {
  const out = [];
  const d = data.daily.map((x) => x.value);
  const last7 = d.slice(-7).reduce((s, v) => s + v, 0) / 7, prev7 = d.slice(-14, -7).reduce((s, v) => s + v, 0) / 7;
  if (prev7 > 0) {
    const ch = Math.round(((last7 - prev7) / prev7) * 100);
    out.push({ tone: ch >= 0 ? 'up' : 'down', title: '활성 사용자 추세',
      text: `최근 7일 하루 평균 ${Math.round(last7)}명이 앱을 썼어요. 그 전 7일(${Math.round(prev7)}명)보다 ${Math.abs(ch)}% ${ch >= 0 ? '늘었어요' : '줄었어요'}.` });
  } else if (last7 > 0) {
    out.push({ tone: 'up', title: '활성 사용자 추세', text: `최근 7일 하루 평균 ${Math.round(last7)}명이 앱을 썼어요.` });
  }
  const steps = funnelSteps(data, KNIT_FUNNEL);
  let worst = null;
  for (let i = 1; i < steps.length; i++) {
    const prev = steps[i - 1].value; if (!prev) continue;
    const rate = steps[i].value / prev;
    if (!worst || rate < worst.rate) worst = { i, rate, prev, cur: steps[i].value };
  }
  if (worst) {
    out.push({ tone: 'warn', title: '가장 큰 이탈 구간',
      text: `'${steps[worst.i - 1].label}' → '${steps[worst.i].label}' 단계에서 ${worst.prev}명 중 ${worst.cur}명(${Math.round(worst.rate * 100)}%)만 다음으로 넘어가요. ${STEP_ADVICE[steps[worst.i].name] || ''}` });
  }
  const pf = data.platform.reduce((s, p) => s + p.users, 0);
  if (pf) out.push({ tone: 'info', title: '플랫폼', text: data.platform.slice().sort((a, b) => b.users - a.users).map((p) => `${p.name} ${Math.round((p.users / pf) * 100)}%`).join(' · ') + ' 비율로 쓰고 있어요.' });
  const top = data.screens[0];
  if (top) {
    out.push({ tone: 'info', title: '가장 많이 본 화면',
      text: `'${SCREEN_LABEL[top.name] || top.name}' 화면이 ${top.views.toLocaleString()}회로 가장 많이 열렸고, 1인당 평균 ${Math.round(top.engagement / Math.max(1, top.users) / 60)}분 머물렀어요.` });
  }
  const tools = (data.custom.tool || []).filter((x) => x.event === 'tool_open').sort((a, b) => b.count - a.count);
  if (tools[0]) out.push({ tone: 'info', title: '많이 쓰는 도구', text: `뷰어 도구 중 '${TOOL_LABEL[tools[0].value] || tools[0].value}'을(를) 가장 많이 열어요 (${tools[0].count.toLocaleString()}회).` });
  const methods = (data.custom.method || []).slice().sort((a, b) => b.count - a.count);
  const mTotal = methods.reduce((s, m) => s + m.count, 0);
  if (methods[0] && mTotal) out.push({ tone: 'info', title: '단 완료 방법', text: `단 완료의 ${Math.round((methods[0].count / mTotal) * 100)}%는 '${METHOD_LABEL[methods[0].value] || methods[0].value}'로 해요.` });
  const pv = usersOf(data, 'post_view'), pd = usersOf(data, 'purchase_done');
  if (pv) out.push({ tone: 'info', title: '마켓 전환', text: `마켓 게시물을 본 ${pv}명 중 ${pd}명(${Math.round((pd / pv) * 100)}%)이 구매까지 했어요.` });
  else out.push({ tone: 'muted', title: '마켓', text: '아직 마켓 이벤트(post_view, purchase_done)가 없어요. 앱에 마켓이 나오면 여기서 전환율을 볼 수 있어요.' });
  return out;
}
