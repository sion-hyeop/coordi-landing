// Who is behind the numbers of Google Analytics. What GA calls a "user" is one installation of the app
// or one browser: the app sends no account id. GA has no list of them either, so its rows are asked for
// by things that never change for one of them (KEYS), which keeps every device in exactly one group, and
// nearly every group down to one device. From there: people or not (classify), the same phone installed
// again (markAgain), and the sums the screens show (summarize).
//
// No requests and no page in here: tests/devices.test.mjs runs it as it is.

export const DAY = 86400_000;
const KST = 9 * 3600_000; // the time zone of the GA property

/** What makes a group's key, per kind of traffic. Nothing that can change belongs in here (language, town,
 *  version …): a device would be in two groups and count twice. */
export const KEYS = {
  app: ['firstSessionDate', 'platform', 'deviceModel'],
  virtual: ['firstSessionDate', 'platform', 'deviceModel', 'countryId'], // simulators and emulators, which do not travel
  web: ['firstSessionDate', 'platform', 'hostName', 'browser', 'operatingSystem'],
  local: ['platform'], // the web app on a developer's own computer
};
/** The attributes in a row of `places`, after the key. */
export const PLACES = {
  app: ['countryId', 'city', 'language', 'appVersion', 'operatingSystemVersion'],
  virtual: ['city', 'language', 'appVersion', 'operatingSystemVersion'],
  web: ['countryId', 'city', 'language'],
};
/** What stands where a real phone has its hardware (iPhone17,1 or SM-S921N): Apple's simulator says the
 *  kind of processor, Google's emulator sdk_gphone64_arm64. */
export const VIRTUAL = '^(arm64|x86_64|i386)$|^sdk_|gphone|emulator|generic';
export const LOCAL_HOST = '^(localhost|127\\.|10\\.|192\\.168\\.|0\\.0\\.0\\.0)';

export const CLASSES = {
  real: { label: '실사용 기기', rule: '앱을 열어 본 휴대폰·태블릿과, 웹에서 기능을 하나라도 쓴 브라우저' },
  dev: { label: '개발·테스트', rule: '시뮬레이터, 에뮬레이터, 개발용 주소(localhost)' },
  review: { label: '스토어 심사·점검', rule: 'Apple과 Google이 앱을 심사하거나 자동으로 훑은 기기, 설치만 되고 앱을 연 적이 없는 기기' },
  glance: { label: '웹 방문만', rule: '웹을 열기만 하고 아무 기능도 쓰지 않은 방문. 대부분 검색 로봇' },
};

/** What somebody does in the app, as opposed to what GA notes by itself when a page is opened. */
export const ACTIONS = ['login', 'pattern_add', 'pattern_open', 'row_done', 'pattern_complete', 'tool_open', 'ink_stroke', 'knit_notes_save',
  'link_open', 'post_view', 'post_like', 'post_upload', 'post_report', 'paywall_open', 'purchase_start', 'purchase_done', 'purchase_restore', 'coupon_redeem',
  'slot_unlock', 'profile_save', 'inquiry_send', 'login_fail', 'pattern_add_fail', 'pattern_open_fail', 'pattern_delete', 'account_delete'];

/** What only somebody who is signed in can do: it tells of a login that GA has not seen. */
const SIGNED_IN = ['signed_in', 'login', 'profile_save', 'post_like', 'post_upload', 'post_report', 'purchase_start', 'purchase_done', 'purchase_restore', 'coupon_redeem',
  'inquiry_send', 'account_delete', 'sync_fail'];

// Apple reviews apps from its offices around Cupertino.
const APPLE_TOWNS = new Set(['Cupertino', 'San Jose', 'Santa Clara', 'Sunnyvale', 'Saratoga', 'Palo Alto', 'Mountain View', 'Los Gatos', 'Campbell', 'Milpitas']);

export const clean = (v) => (!v || v === '(not set)' ? '' : v);

// ---------- days ----------
/** 20261227: the day in Korea at a moment. */
export const kstDay = (ms) => new Date(ms + KST).toISOString().slice(0, 10).replace(/-/g, '');
/** The moment of GA's yyyymmdd, yyyymmddhh or yyyymmddhhmm (Korean time), 0 for anything else. */
export function fromKst(s) {
  if (!/^\d{8}(\d{2}){0,2}$/.test(s || '')) return 0;
  return Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +(s.slice(8, 10) || 0), +(s.slice(10, 12) || 0)) - KST;
}
/** The last [n] days, oldest first, today included. */
export const lastDays = (n, now = Date.now()) => Array.from({ length: n }, (_, i) => kstDay(now - (n - 1 - i) * DAY));

/** 12월 27일 0시, for GA's yyyymmddhh */
export const hourText = (s) => `${+s.slice(4, 6)}월 ${+s.slice(6, 8)}일 ${+s.slice(8, 10)}시`;

/** The higher of two version numbers ("1.4.10" over "1.4.2"). */
export function newer(a, b) {
  const x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? a : b;
  return a || b || '';
}

// ---------- GA rows → devices ----------
/** raw: the parts below, each {app: rows, virtual: rows, web: rows, local: rows}; a row is {d: [dimensions],
 *  m: [metrics]} and its dimensions begin with KEYS. A part that is missing leaves its fields empty.
 *    base    'period' | 'week'                                  users, new users, sessions, seconds
 *    acted   (web only, all time)                               users who ever did one of ACTIONS
 *    days    yyyymmdd                                           users, sessions, seconds
 *    hours   yyyymmddhh in which it was used                    events
 *    events  event name                                         count, users
 *    screens screen name                                        views, users, seconds
 *    custom  tool, way of checking a row                        count
 *    details event name, source, plan, reason                   count
 *    logins  apple | google | kakao (all time)                  count
 *    births  yyyymmddhhmm of the first openings (all time)      count
 *    gone    yyyymmddhhmm in which the app was taken off (Android)  count
 *    places  PLACES                                             seconds, events
 *    names   maker, model, name on the market                   events */
export function buildDevices(raw) {
  const all = new Map();
  const id = (fam, d) => [fam, ...d.slice(0, KEYS[fam].length)].join('|');
  for (const [fam, rows] of Object.entries(raw.base)) {
    for (const { d, m } of rows) {
      const key = id(fam, d), part = (name) => clean(d[KEYS[fam].indexOf(name)]);
      if (!all.has(key)) {
        all.set(key, {
          key, fam, platform: part('platform'), model: part('deviceModel'), host: part('hostName'), browser: part('browser'), os: part('operatingSystem'), country: part('countryId'),
          firstDay: part('firstSessionDate'), born: '', starts: [], gone: [], hour: '', n: 0, week: 0, fresh: 0, sessions: 0, seconds: 0, acted: 0, again: 0,
          days: {}, events: {}, screens: {}, tools: {}, ways: {}, details: [], signedIn: false, logins: [], places: [], languages: {}, name: '', app: '', version: '', cls: 'real', why: '',
        });
      }
      const g = all.get(key);
      if (d[KEYS[fam].length] === 'week') g.week = m[0];
      else [g.n, g.fresh, g.sessions, g.seconds] = m;
    }
  }
  const each = (part, f) => {
    for (const [fam, rows] of Object.entries(raw[part] || {})) {
      for (const { d, m } of rows) {
        const g = all.get(id(fam, d));
        if (g) f(g, d.slice(KEYS[fam].length), m);
      }
    }
  };
  const add = (o, k, v) => { o[k] = (Object.hasOwn(o, k) ? o[k] : 0) + v; }; // anybody can send GA a name like "constructor"
  each('acted', (g, _, [users]) => { g.acted = users; });
  each('days', (g, [day], [users, sessions, seconds]) => { if (users) g.days[day] = { users, sessions, seconds }; }); // days of use, no others
  each('hours', (g, [hour]) => { if (hour > g.hour && g.days[hour.slice(0, 8)]) g.hour = hour; });
  each('births', (g, [minute], [count]) => { g.starts.push(...Array(count).fill(minute)); });
  each('gone', (g, [minute], [count]) => { g.gone.push(...Array(count).fill(minute)); });
  each('events', (g, [name], [count, users]) => { if (clean(name)) g.events[name] = { count, users }; });
  each('screens', (g, [name], [views, users, seconds]) => { if (clean(name) && views) g.screens[name] = { views, users, seconds }; });
  each('custom', (g, [tool, way], [count]) => {
    if (clean(tool)) add(g.tools, tool, count);
    if (clean(way)) add(g.ways, way, count);
  });
  // 'unavailable': a store gave no price, but on the web that the checkout is closed there
  each('details', (g, [name, source, plan, reason], [count]) => {
    g.details.push({ name, source: clean(source), plan: clean(plan), reason: g.platform === 'web' && reason === 'unavailable' ? 'webClosed' : clean(reason), count });
  });
  each('logins', (g, [how]) => {
    g.signedIn = true;
    if (clean(how) && !g.logins.includes(how)) g.logins.push(how);
  });
  each('places', (g, values, [seconds, count]) => {
    const v = Object.fromEntries(PLACES[g.fam].map((name, i) => [name, clean(values[i])])), country = v.countryId ?? g.country;
    let p = g.places.find((x) => x.country === country && x.city === v.city);
    if (!p) g.places.push(p = { country, city: v.city, seconds: 0, count: 0 });
    p.seconds += seconds;
    p.count += count;
    if (v.language) add(g.languages, v.language, count);
    g.app = newer(g.app, v.appVersion);
    g.version = newer(g.version, v.operatingSystemVersion);
  });
  each('names', (g, [maker, model, market]) => {
    // Android phones have a number for a model and a name to be sold by; Apple's model is that name
    const name = clean(market) || (g.platform === 'iOS' && !/^i(Phone|Pad)$/.test(model) ? clean(model) : '');
    if (name) g.name = /^(Apple|Samsung)?$/.test(clean(maker)) || name.startsWith(maker) ? name : `${maker} ${name}`;
  });

  const out = [];
  for (const g of all.values()) {
    g.places.sort((a, b) => b.seconds - a.seconds || b.count - a.count);
    if (SIGNED_IN.some((e) => g.events[e])) g.signedIn = true;
    g.born = g.starts.sort()[0] || '';
    [g.cls, g.why] = classify(g);
    out.push(...parted(g));
  }
  markAgain(out);
  return out;
}

/** People, or one of the kinds that only look like them, and how it shows. */
export function classify(g) {
  if (g.fam === 'local') return ['dev', '개발용 주소(localhost)에서 연 화면이에요'];
  if (g.fam === 'web') return g.acted ? ['real', ''] : ['glance', '웹을 열기만 하고 아무 기능도 쓰지 않았어요'];
  const n = Math.max(1, g.n), brief = g.sessions <= 3 * n && g.seconds < 1800 * n;
  if (g.fam === 'virtual') {
    const what = g.platform === 'iOS' ? '시뮬레이터' : '에뮬레이터';
    return g.country === 'US' && brief ? ['review', `미국에서 잠깐 켜진 ${what}예요 (스토어 심사·자동 점검)`] : ['dev', `실제 기기가 아니라 컴퓨터에서 켠 ${what}예요`];
  }
  if (!g.n) return ['real', '']; // nobody in the period, only the note that the app was taken off
  const places = g.places.filter((p) => p.country), inUs = places.length > 0 && places.every((p) => p.country === 'US');
  if (!g.sessions && !g.seconds) return ['review', '설치 신호만 있고 화면을 연 적이 없어요'];
  if (g.platform === 'Android' && !places.length && brief) return ['review', '지역을 숨긴 자동 점검 기기예요 (Google Play)'];
  if (g.platform === 'iOS' && brief && inUs && places.every((p) => APPLE_TOWNS.has(p.city))) return ['review', 'Apple 본사 근처에서 잠깐 열어 본 기기예요 (App Store 심사)'];
  return ['real', ''];
}

/** Several browsers in one group, of which only some did anything: those, and the mere visits. What was
 *  done and the time belong to the first, but for what GA notes once for everybody who opens a page. Of the
 *  others it tells no more than that and the days they were there. */
function parted(g) {
  if (g.fam !== 'web' || !g.acted || g.acted >= g.n) return [g];
  const n = g.n - g.acted, visits = Math.max(0, Math.min(n, g.sessions - g.acted));
  const first = { ...g, n: g.acted, week: Math.min(g.week, g.acted), fresh: Math.min(g.fresh, g.acted), sessions: g.sessions - visits, born: '' };
  const rest = { ...g, key: `${g.key}|-`, n, week: Math.max(0, g.week - g.acted), fresh: Math.max(0, g.fresh - g.acted), sessions: visits, seconds: 0, born: '',
    acted: 0, tools: {}, ways: {}, details: [], signedIn: false, logins: [], places: [], languages: {} };
  for (const [field, times] of [['days', 'sessions'], ['events', 'count'], ['screens', 'views']]) {
    first[field] = {};
    rest[field] = {};
    for (const [name, v] of Object.entries(g[field])) {
      const users = Math.min(v.users, g.acted), others = v.users - users, theirs = Math.max(0, Math.min(others, v[times] - users));
      first[field][name] = { ...v, users, [times]: v[times] - theirs };
      if (others) rest[field][name] = { ...Object.fromEntries(Object.keys(v).map((k) => [k, 0])), users: others, [times]: theirs };
    }
  }
  rest.hour = Object.keys(rest.days).sort().pop() || ''; // no more than the day
  [rest.cls, rest.why] = classify(rest);
  return [first, rest];
}

/** Android tells GA when the app is taken off a phone (iOS does not). The same model turning up as new
 *  within three days of that, in the same town, is the same phone: GA counts it once more. Each removal
 *  stands for one new installation at most, the first that fits. */
function markAgain(devices) {
  const phones = devices.filter((g) => g.n && g.fam === 'app' && g.platform === 'Android' && g.model && g.cls === 'real');
  const all = (field) => phones.flatMap((g) => g[field].map((at) => ({ g, at }))).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const sameTown = (a, b) => a.places.some((p) => p.city && b.places.some((q) => q.city === p.city));
  const starts = all('starts');
  for (const gone of all('gone')) {
    const i = starts.findIndex(({ g, at }) => at >= gone.at && fromKst(at) - fromKst(gone.at) <= 3 * DAY && g.again < g.n
      && (g === gone.g ? at > g.born : g.model === gone.g.model && sameTown(g, gone.g)));
    if (i >= 0) starts.splice(i, 1)[0].g.again++;
  }
}

// ---------- sums ----------
/** How many devices there are of each class. Together they are GA's own number of active users. */
export const byClass = (devices) => Object.keys(CLASSES).map((cls) => ({ cls, n: devices.reduce((s, g) => s + (g.cls === cls ? g.n : 0), 0) }));

/** On how many devices of a group nobody is known to have signed in. */
export const unsigned = (g) => (g.signedIn ? g.n - Math.min(g.n, Math.max(1, ...SIGNED_IN.map((e) => g.events[e]?.users || 0))) : g.n);

/** The days somebody was there, one for each device and day. */
export const visits = (g) => Object.values(g.days).reduce((s, d) => s + d.users, 0);

/** How many of a group were there on more than one day; of several devices, the least it can be: with k of them
 *  coming back, a day has at most k of these and each of the others is there once. */
export function cameBack(g) {
  const v = visits(g), days = Object.values(g.days);
  let k = 0;
  while (k < g.n && g.n - k + days.reduce((s, d) => s + Math.min(k, d.users), 0) < v) k++;
  return k;
}

/** The dashboard's numbers over [devices], for the 28 days up to [now]. */
export function summarize(devices, now = Date.now()) {
  const sum = (f) => devices.reduce((s, g) => s + (f(g) || 0), 0);
  const days = lastDays(28, now), on = (day) => sum((g) => g.days[day]?.users);
  const tally = (field, parts) => {
    const by = new Map();
    for (const g of devices) {
      for (const [name, v] of Object.entries(g[field])) {
        const t = by.get(name) || Object.assign({ name }, ...parts.map((p) => ({ [p]: 0 })));
        for (const p of parts) t[p] += typeof v === 'number' ? v : v[p];
        by.set(name, t);
      }
    }
    return [...by.values()].sort((a, b) => b[parts[0]] - a[parts[0]]);
  };
  return {
    kpi: {
      today: on(days[27]), yesterday: on(days[26]), d7: sum((g) => g.week), d28: sum((g) => g.n), fresh: sum((g) => g.fresh), again: sum((g) => g.again),
      back: sum(cameBack), sessions: sum((g) => g.sessions), seconds: sum((g) => g.seconds), visits: sum(visits),
    },
    daily: days.map((s) => ({ label: `${+s.slice(4, 6)}.${+s.slice(6, 8)}`, full: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`, value: on(s) })),
    platform: ['iOS', 'Android', 'web'].map((name) => ({ name, users: sum((g) => (g.platform === name ? g.n : 0)) })).filter((p) => p.users),
    screens: tally('screens', ['views', 'users', 'seconds']),
    events: tally('events', ['count', 'users']),
    tools: tally('tools', ['count']),
    ways: tally('ways', ['count']),
    details: devices.flatMap((g) => g.details),
  };
}

// ---------- words ----------
const OS = { Macintosh: 'Mac' };
/** Galaxy S24 · iPad Air 4세대 · Chrome (Mac) */
export function deviceName(g) {
  if (g.fam === 'local') return '개발용 브라우저 (localhost)';
  if (g.fam === 'virtual') return g.platform === 'iOS' ? 'iOS 시뮬레이터' : 'Android 에뮬레이터';
  if (g.fam === 'web') return `${g.browser || '브라우저'}${g.os ? ` (${OS[g.os] || g.os})` : ''}`;
  return (g.name || g.model || `${g.platform} 기기`).replace(/\s*\(?(\d+(?:\.\d+)?)[- ]inch\)?/g, ' $1인치').replace(/\s*\(?(\d+)(?:st|nd|rd|th) gen(?:eration)?\)?/g, ' $1세대').trim();
}

// GA writes Korean towns in English; those that are not in here stay as GA has them.
const TOWNS = Object.fromEntries(('Seoul 서울,Busan 부산,Incheon 인천,Daegu 대구,Daejeon 대전,Gwangju 광주,Ulsan 울산,Sejong 세종,Suwon 수원,Yongin 용인,Goyang 고양,Seongnam 성남,'
  + 'Hwaseong 화성,Bucheon 부천,Namyangju 남양주,Ansan 안산,Pyeongtaek 평택,Anyang 안양,Siheung 시흥,Paju 파주,Gimpo 김포,Uijeongbu 의정부,Gwangmyeong 광명,'
  + 'Hanam 하남,Gunpo 군포,Osan 오산,Icheon 이천,Yangju 양주,Guri 구리,Anseong 안성,Pocheon 포천,Uiwang 의왕,Yeoju 여주,Dongducheon 동두천,Gwacheon 과천,'
  + 'Chuncheon 춘천,Wonju 원주,Gangneung 강릉,Donghae 동해,Sokcho 속초,Samcheok 삼척,Taebaek 태백,Cheongju 청주,Chungju 충주,Jecheon 제천,Cheonan 천안,'
  + 'Asan 아산,Seosan 서산,Dangjin 당진,Gongju 공주,Boryeong 보령,Nonsan 논산,Gyeryong 계룡,Jeonju 전주,Iksan 익산,Gunsan 군산,Jeongeup 정읍,Namwon 남원,'
  + 'Gimje 김제,Mokpo 목포,Yeosu 여수,Suncheon 순천,Naju 나주,Gwangyang 광양,Pohang 포항,Gumi 구미,Gyeongju 경주,Gyeongsan 경산,Andong 안동,Gimcheon 김천,'
  + 'Yeongju 영주,Yeongcheon 영천,Sangju 상주,Mungyeong 문경,Changwon 창원,Gimhae 김해,Yangsan 양산,Jinju 진주,Geoje 거제,Tongyeong 통영,Sacheon 사천,'
  + 'Miryang 밀양,Jeju 제주,Seogwipo 서귀포').split(',').map((x) => x.split(' ')));
const REGIONS = new Intl.DisplayNames(['ko'], { type: 'region' });
/** 서울 · 미국 Cupertino · 알 수 없음 */
export function placeName(p) {
  if (!p || !(p.country || p.city)) return '알 수 없음';
  if (p.country === 'KR') return p.city ? TOWNS[p.city.replace(/-(si|do)$/, '')] || p.city : '한국';
  let country = p.country;
  try { country = REGIONS.of(p.country); } catch (e) { /* not a code */ }
  return [country, p.city].filter(Boolean).join(' ');
}

const LANGUAGES = { Korean: '한국어', English: '영어', Japanese: '일본어', Chinese: '중국어', German: '독일어', French: '프랑스어', Spanish: '스페인어', Portuguese: '포르투갈어',
  Vietnamese: '베트남어', Italian: '이탈리아어', Russian: '러시아어', Thai: '태국어', Indonesian: '인도네시아어' };
/** The languages the device was set to, the usual one first. */
export const languageNames = (g) => Object.entries(g.languages).sort((a, b) => b[1] - a[1]).map(([l]) => LANGUAGES[l] || l);
