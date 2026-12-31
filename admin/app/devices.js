// Who is behind the numbers of Google Analytics. What GA calls a "user" is one installation of the app
// or one browser: the app sends no account id. GA has no list of them either, so its rows are asked for
// by things that never change for one of them (KEYS), which keeps every device in exactly one group, and
// nearly every group down to one device. From there: people or not (classify), the same phone installed
// again (markAgain), and the sums the screens show (summarize).
//
// What the server records of an account's devices (GET /admin/people) is put into the same words (recordedAs). The
// people view can also link a single GA install when its unique login event matches the account's last sign-in.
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
  dev: { label: '개발·테스트', rule: '시뮬레이터, 에뮬레이터, 개발용 주소(localhost), 관리자가 테스트 기기로 표시한 기기' },
  review: { label: '스토어 심사·점검', rule: 'Apple과 Google이 앱을 심사하거나 자동으로 훑은 기기, 설치만 되고 앱을 연 적이 없는 기기' },
  glance: { label: '웹 방문만', rule: '웹을 열기만 하고 아무 기능도 쓰지 않은 방문. 대부분 검색 로봇' },
};

/** Why a device that an admin has marked is no user's. */
export const MARKED = '관리자가 테스트 기기로 표시했어요';
/** The devices, with those an admin has marked as their own or a tester's (keys, config/testDevices) among 개발·테스트:
 *  GA cannot know whose a phone is, and a few phones that try everything are most of what a small count tells. A marked
 *  one says so (marked), whatever it was before. Without marks the same list comes back. */
export function withMarks(devices, keys) {
  const marks = new Set(keys);
  return marks.size ? devices.map((g) => (marks.has(g.key) ? { ...g, marked: true, ...(g.cls === 'real' ? { cls: 'dev', why: MARKED } : {}) } : g)) : devices;
}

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

/** A day (yyyymmdd) of the chart of the days (charts.js lineChart). */
export const dayPoint = (s, value) => ({ label: `${+s.slice(4, 6)}.${+s.slice(6, 8)}`, full: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`, value });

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
 *    names   maker, model, name on the market                   events
 *    versions  yyyymmdd, version of the app (apps only)         users */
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
          days: {}, apps: {}, events: {}, screens: {}, tools: {}, ways: {}, details: [], signedIn: false, logins: [], places: [], languages: {}, name: '', number: '', app: '', version: '', cls: 'real', why: '',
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
  each('versions', (g, [day, app], [users]) => { if (clean(app) && users && /^\d{8}$/.test(day)) add(g.apps[day] ||= {}, app, users); });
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
    g.number = clean(model); // as the phone itself says it; deviceModel is not always that (OnePlus8Pro for an IN2025)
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
    daily: days.map((s) => dayPoint(s, on(s))),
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

const pairs = (list) => list.split(',').map((x) => x.split(' '));
// GA, and Cloudflare for the accounts, write Korean towns in English; those that are not in here stay as they are.
const TOWNS = new Map(pairs('Seoul 서울,Busan 부산,Incheon 인천,Daegu 대구,Daejeon 대전,Gwangju 광주,Ulsan 울산,Sejong 세종,Suwon 수원,Yongin 용인,Goyang 고양,Seongnam 성남,'
  + 'Hwaseong 화성,Bucheon 부천,Namyangju 남양주,Ansan 안산,Pyeongtaek 평택,Anyang 안양,Siheung 시흥,Paju 파주,Gimpo 김포,Uijeongbu 의정부,Gwangmyeong 광명,'
  + 'Hanam 하남,Gunpo 군포,Osan 오산,Icheon 이천,Yangju 양주,Guri 구리,Anseong 안성,Pocheon 포천,Uiwang 의왕,Yeoju 여주,Dongducheon 동두천,Gwacheon 과천,'
  + 'Chuncheon 춘천,Wonju 원주,Gangneung 강릉,Donghae 동해,Sokcho 속초,Samcheok 삼척,Taebaek 태백,Cheongju 청주,Chungju 충주,Jecheon 제천,Cheonan 천안,'
  + 'Asan 아산,Seosan 서산,Dangjin 당진,Gongju 공주,Boryeong 보령,Nonsan 논산,Gyeryong 계룡,Jeonju 전주,Iksan 익산,Gunsan 군산,Jeongeup 정읍,Namwon 남원,'
  + 'Gimje 김제,Mokpo 목포,Yeosu 여수,Suncheon 순천,Naju 나주,Gwangyang 광양,Pohang 포항,Gumi 구미,Gyeongju 경주,Gyeongsan 경산,Andong 안동,Gimcheon 김천,'
  + 'Yeongju 영주,Yeongcheon 영천,Sangju 상주,Mungyeong 문경,Changwon 창원,Gimhae 김해,Yangsan 양산,Jinju 진주,Geoje 거제,Tongyeong 통영,Sacheon 사천,'
  + 'Miryang 밀양,Jeju 제주,Seogwipo 서귀포,'
  // counties
  + 'Gapyeong 가평,Yangpyeong 양평,Yeoncheon 연천,Hongcheon 홍천,Hoengseong 횡성,Yeongwol 영월,Pyeongchang 평창,Jeongseon 정선,Cheorwon 철원,Hwacheon 화천,Yanggu 양구,Inje 인제,'
  + 'Goseong 고성,Yangyang 양양,Boeun 보은,Okcheon 옥천,Yeongdong 영동,Jeungpyeong 증평,Jincheon 진천,Goesan 괴산,Eumseong 음성,Danyang 단양,Geumsan 금산,Buyeo 부여,Seocheon 서천,'
  + 'Cheongyang 청양,Hongseong 홍성,Yesan 예산,Taean 태안,Wanju 완주,Jinan 진안,Muju 무주,Jangsu 장수,Imsil 임실,Sunchang 순창,Gochang 고창,Buan 부안,Damyang 담양,Gokseong 곡성,'
  + 'Gurye 구례,Goheung 고흥,Boseong 보성,Hwasun 화순,Jangheung 장흥,Gangjin 강진,Haenam 해남,Yeongam 영암,Muan 무안,Hampyeong 함평,Yeonggwang 영광,Jangseong 장성,Wando 완도,'
  + 'Jindo 진도,Sinan 신안,Uiseong 의성,Cheongsong 청송,Yeongyang 영양,Yeongdeok 영덕,Cheongdo 청도,Goryeong 고령,Seongju 성주,Chilgok 칠곡,Yecheon 예천,Bonghwa 봉화,Uljin 울진,'
  + 'Ulleung 울릉,Gunwi 군위,Uiryeong 의령,Haman 함안,Changnyeong 창녕,Namhae 남해,Hadong 하동,Sancheong 산청,Hamyang 함양,Geochang 거창,Hapcheon 합천,Gijang 기장,Dalseong 달성,'
  + 'Ganghwa 강화,Ongjin 옹진,Ulju 울주,'
  // Cloudflare has its towns from IPinfo, and that some by the older names of GeoNames: from before the spelling of 2000, in
  // Japanese, or of a part of the town. "Koch'ang" is not in here: it can be 고창 and 거창.
  + 'Kwangmyong 광명,Yangpyong 양평,Hongchon 홍천,Tonghae 동해,Chinchon 진천,Koesan 괴산,Yong-dong 영동,Tangjin 당진,Kimje 김제,Puan 부안,Changsu 장수,Kwangyang 광양,Kurye 구례,'
  + 'Kunwi 군위,Chinju 진주,Kimhae 김해,Koje 거제,Kosong 고성,Santyoku 삼척,Neietsu 영월,Taisen-ri 보령,Nangen 남원,Kinzan 금산,Eisen 영천,Jenzan 구미,Kyosai 거제,Sinhyeon 거제,'
  + 'Munsan 파주,Hwado 남양주,Wabu 남양주,Pubal 이천,Seonghwan 천안,Sintansin 대전,Heunghae 포항,Hayang 경산,Waegwan 칠곡,Ungsang 양산,Gaigeturi 제주'));
/** Jeju of "Jeju-si", "Jeju-do" and "Jeju City", Kwangmyong of "Kwangmyŏng" */
const plain = (town) => town.normalize('NFD').replace(/[\u0300-\u036f'\u2018\u2019]/g, '').replace(/[- ](si|gun|do|city)$/i, '');
// The districts of the large cities, only by their whole name ("Gangnam-gu"): without its end one may be a village
// elsewhere. The last ones are in more than one city.
const DISTRICTS = new Map(Object.entries({
  서울: 'Gangnam 강남,Gangdong 강동,Gangbuk 강북,Gwanak 관악,Gwangjin 광진,Guro 구로,Geumcheon 금천,Nowon 노원,Dobong 도봉,Dongdaemun 동대문,Dongjak 동작,'
    + 'Mapo 마포,Seodaemun 서대문,Seocho 서초,Seongdong 성동,Seongbuk 성북,Songpa 송파,Yangcheon 양천,Yeongdeungpo 영등포,Yongsan 용산,Eunpyeong 은평,Jongno 종로,Jungnang 중랑',
  부산: 'Geumjeong 금정,Dongnae 동래,Busanjin 부산진,Sasang 사상,Saha 사하,Suyeong 수영,Yeonje 연제,Yeongdo 영도,Haeundae 해운대', 대구: 'Suseong 수성,Dalseo 달서',
  인천: 'Michuhol 미추홀,Yeonsu 연수,Namdong 남동,Bupyeong 부평,Gyeyang 계양', 광주: 'Gwangsan 광산', 대전: 'Yuseong 유성,Daedeok 대덕', 수원: 'Jangan 장안,Gwonseon 권선,Paldal 팔달,Yeongtong 영통',
  성남: 'Sujeong 수정,Jungwon 중원,Bundang 분당', 용인: 'Cheoin 처인,Giheung 기흥,Suji 수지', 고양: 'Deogyang 덕양,Ilsandong 일산동,Ilsanseo 일산서', 안양: 'Manan 만안,Dongan 동안',
  안산: 'Sangnok 상록,Danwon 단원', 부천: 'Wonmi 원미,Sosa 소사,Ojeong 오정', 청주: 'Sangdang 상당,Seowon 서원,Heungdeok 흥덕,Cheongwon 청원', 천안: 'Dongnam 동남,Seobuk 서북',
  전주: 'Wansan 완산,Deokjin 덕진', 창원: 'Uichang 의창,Seongsan 성산,Masanhappo 마산합포,Masanhoewon 마산회원,Jinhae 진해', '': 'Jung 중,Dong 동,Seo 서,Nam 남,Buk 북,Gangseo 강서',
}).flatMap(([city, list]) => pairs(list).map(([name, ko]) => [`${name}-gu`, `${city} ${ko}구`.trim()])));
DISTRICTS.set('Dongnae', DISTRICTS.get('Dongnae-gu')); // the one that Cloudflare's source of towns (IPinfo) has without it
const REGIONS = new Intl.DisplayNames(['ko'], { type: 'region' });
/** 서울 · 서울 강남구 · 미국 Cupertino · 알 수 없음 */
export function placeName(p) {
  if (!p || !(p.country || p.city)) return '알 수 없음';
  if (p.country === 'KR') return p.city ? DISTRICTS.get(p.city) || TOWNS.get(plain(p.city)) || p.city : '한국';
  let country = p.country;
  try { country = REGIONS.of(p.country); } catch (e) { /* not a code */ }
  return [country, p.city].filter(Boolean).join(' ');
}

const LANGUAGES = { Korean: '한국어', English: '영어', Japanese: '일본어', Chinese: '중국어', German: '독일어', French: '프랑스어', Spanish: '스페인어', Portuguese: '포르투갈어',
  Vietnamese: '베트남어', Italian: '이탈리아어', Russian: '러시아어', Thai: '태국어', Indonesian: '인도네시아어' };
/** The languages the device was set to, the usual one first. */
export const languageNames = (g) => Object.entries(g.languages).sort((a, b) => b[1] - a[1]).map(([l]) => LANGUAGES[l] || l);
const SPEECH = new Intl.DisplayNames(['ko'], { type: 'language' });

// ---------- the words for what the server records of an account's devices ----------
// Apple's and Samsung's numbers, for a model that GA has not named yet. Samsung's end in letters for the country.
const APPLE = new Map(Object.entries({
  iPhone: '12,1 11|12,3 11 Pro|12,5 11 Pro Max|12,8 SE 2세대|13,1 12 mini|13,2 12|13,3 12 Pro|13,4 12 Pro Max|14,2 13 Pro|14,3 13 Pro Max|14,4 13 mini|14,5 13|14,6 SE 3세대|14,7 14|'
    + '14,8 14 Plus|15,2 14 Pro|15,3 14 Pro Max|15,4 15|15,5 15 Plus|16,1 15 Pro|16,2 15 Pro Max|17,1 16 Pro|17,2 16 Pro Max|17,3 16|17,4 16 Plus|17,5 16e|18,1 17 Pro|18,2 17 Pro Max|'
    + '18,3 17|18,4 Air|18,5 17e|19,2 18 Pro|19,3 18 Pro Max|19,7 18 Pro Max|19,4 Duo',
  iPad: '11,1-2 mini 5세대|11,3-4 Air 3세대|11,6-7 8세대|12,1-2 9세대|13,1-2 Air 4세대|13,4-7 Pro 11인치 3세대|13,8-11 Pro 12.9인치 5세대|13,16-17 Air 5세대|13,18-19 10세대|14,1-2 mini 6세대|'
    + '14,3-4 Pro 11인치 4세대|14,5-6 Pro 12.9인치 6세대|14,8-9 Air 11인치 (M2)|14,10-11 Air 13인치 (M2)|15,3-4 Air 11인치 (M3)|15,5-6 Air 13인치 (M3)|15,7-8 (A16)|16,1-2 mini 7세대|'
    + '16,3-4 Pro 11인치 (M4)|16,5-6 Pro 13인치 (M4)|16,8-9 Air 11인치 (M4)|16,10-11 Air 13인치 (M4)|17,1-2 Pro 11인치 (M5)|17,3-4 Pro 13인치 (M5)|19,1-2 mini (A20 Pro)',
}).flatMap(([kind, list]) => list.split('|').flatMap((x) => {
  const [, made, from, to = from, name] = /^(\d+),(\d+)(?:-(\d+))? (.+)$/.exec(x);
  return Array.from({ length: to - from + 1 }, (_, i) => [`${kind}${made},${+from + i}`, `${kind} ${name}`]);
})));
const GALAXY = new Map(('G981 S20|G986 S20+|G988 S20 Ultra|G991 S21|G996 S21+|G998 S21 Ultra|S901 S22|S906 S22+|S908 S22 Ultra|S911 S23|S916 S23+|S918 S23 Ultra|S711 S23 FE|S921 S24|S926 S24+|S928 S24 Ultra|'
  + 'S721 S24 FE|S931 S25|S936 S25+|S937 S25 Edge|S938 S25 Ultra|S942 S26|S947 S26+|S948 S26 Ultra|N981 Note20|N986 Note20 Ultra|F711 Z Flip3|F721 Z Flip4|F731 Z Flip5|F741 Z Flip6|F766 Z Flip7|F776 Z Flip8|'
  + 'F926 Z Fold3|F936 Z Fold4|F946 Z Fold5|F956 Z Fold6|F966 Z Fold7|F971 Z Fold8|F976 Z Fold8 Ultra|A165 A16|A256 A25|A356 A35|A366 A36|A536 A53|A546 A54|A556 A55|A566 A56').split('|').map((x) => [x.slice(0, 4), `Galaxy ${x.slice(5)}`]));

/** What the numbers of models are sold as, from the pairs of both that GA has. */
export const soldAs = (devices) => new Map(devices.filter((g) => g.fam === 'app' && g.name).flatMap((g) => [g.model, g.number].filter(Boolean).map((number) => [number, deviceName(g)])));

/** iPhone 17 Pro of "iPhone18,1", Galaxy S24 of "samsung SM-S921N": Android's begin with the maker, which GA keeps
 *  apart. By GA's names first, then by the tables; else as it came. */
function modelName(model, names) {
  const words = model.split(' ');
  for (let i = 0; i < words.length; i++) {
    const number = words.slice(i).join(' '), name = names.get(number) || APPLE.get(number) || GALAXY.get(/^SM-([A-Z]\d{3})/.exec(number)?.[1]);
    if (name) return name;
  }
  return words.length > 1 ? model[0].toUpperCase() + model.slice(1) : model;
}

/** A device the server has recorded of an account, {platform, model, os}, with the fields that deviceName reads of
 *  one of GA's. null for "a phone or tablet", which is all that the apps up to 1.4.2 tell. */
export function recordedAs({ platform: kind, model, os }, names = new Map()) {
  if (kind === 'web') return { fam: 'web', platform: 'web', browser: model, os: '', model: '', version: '' };
  const platform = { ios: 'iOS', android: 'Android' }[kind];
  if (!platform) return null;
  const virtual = kind === 'ios' ? model.startsWith('Simulator') : new RegExp(VIRTUAL).test(model.replace(/^\S+ /, ''));
  return { fam: virtual ? 'virtual' : 'app', platform, model, name: modelName(model, names), version: os };
}
/** 한국어 of "ko-KR", as languageNames calls GA's "Korean" */
export function languageName(tag) {
  try { return SPEECH.of(tag.split('-')[0]); } catch (e) { return tag; /* not a language */ }
}
