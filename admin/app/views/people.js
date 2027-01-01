// 사용자별 현황 (개요): the users of the app in one list. Whoever signs in has one line for the account (media
// Worker, GET /admin/people); whoever does not, one for the phone or browser (Google Analytics). GA is not
// sent an account ID. A single-install device can be linked to the account when its unique login event matches
// the account's last Firebase sign-in minute and provider. Other devices keep their own lines. Town, device, time and version of an account are
// what our own server records of it, unless its owner has switched that off (seenFrom: since when, seenStarts: from
// when on, before that day; core-d media-worker/src/seen.js). Of whoever has, or has not come back since, they are
// known of devices only.
// A line begins with who it is, and under it, small, on what device. Choosing a kind of login takes the devices of it
// along, with their towns and times.
// Every column can be taken out at the top of the list; what doesn't fit is reached by scrolling sideways.
//
//   #/people · #/people/a/{uid} · #/people/d/{device key} · #/people/devices (the devices, chosen in the list)
import { html, raw, num, won, bytes, date, dateTime, ago, duration, badge, statusBadge, loading, empty, errorBox, pager, bindSort, sideways, icon, fold, drop, bindDrops, shortId, toast, $, $$ } from '../ui.js';
import { dayFigures, lineChart } from '../charts.js';
import { ms } from '../data.js?v=20270107-quiet-hide-patterns';
import { engineAside, pdfiumAt } from '../recognition.js';
import { CLASSES, DAY, dayPoint, deviceName, fromKst, kstDay, languageName, languageNames, lastDays, placeName, recordedAs, soldAs, unsigned, withMarks } from '../devices.js';
import { ASKS_FROM, LOCKS_FROM, NOTICES_FROM, chosen, older } from '../appver.js';
import { GA_SINCE, loadGa, sampleGa, explain, EVENT_LABEL, LOGIN_LABEL, PLATFORM_LABEL, SCREEN_LABEL } from '../ga.js';

const PAGE = 20;
const TIER = { free: '무료', welcome: '300 MB 체험', lifetime: '1 GB 평생권', plus: '5 GB 이용권' };
// what GA notes by itself while a page is open; the rest is what somebody did
const AUTOMATIC = new Set(['session_start', 'user_engagement', 'screen_view', 'page_view', 'scroll', 'first_visit']);
const patternThumbs = new Map();
let thumbnailEngine;
let thumbnailQueue = Promise.resolve();

async function automaticPatternThumb(api, uid, id) {
  const key = `${uid}/${id}`;
  if (patternThumbs.has(key)) return patternThumbs.get(key);
  const job = thumbnailQueue.then(async () => {
    let blob;
    try { blob = await api.getUserPatternThumbnail(uid, id); }
    catch {
      const pdf = await api.getUserPatternPdf(uid, id);
      thumbnailEngine ||= engineAside();
      const doc = await thumbnailEngine.open(new Uint8Array(await pdf.arrayBuffer()), pdfiumAt());
      let picture;
      try { picture = await doc.picture(0, 160); }
      finally { await doc.close(); }
      const canvas = document.createElement('canvas');
      canvas.width = picture.width; canvas.height = picture.height;
      const context = canvas.getContext('2d');
      if (picture instanceof ImageData) context.putImageData(picture, 0, 0); else context.drawImage(picture, 0, 0);
      blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.68));
      if (!blob) throw new Error('미리보기 이미지를 만들지 못했어요');
      await api.uploadUserPatternThumbnail(uid, id, blob);
    }
    if (blob.type !== 'image/webp' || blob.size > 32 * 1024) {
      try {
        const bitmap = await createImageBitmap(blob);
        const scale = Math.min(1, 160 / bitmap.width, 220 / bitmap.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        const smaller = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.76));
        if (smaller && smaller.size < blob.size * 0.92) {
          await api.uploadUserPatternThumbnail(uid, id, smaller);
          blob = smaller;
        }
      } catch { /* Keep the already stored image if this browser cannot re-encode it. */ }
    }
    return URL.createObjectURL(blob);
  }).catch((error) => { patternThumbs.delete(key); throw error; });
  thumbnailQueue = job.catch(() => {});
  patternThumbs.set(key, job);
  return job;
}

function showAutomaticPatternThumb(el, api, uid, id) {
  const key = `${uid}/${id}`;
  automaticPatternThumb(api, uid, id).then((url) => {
    const node = [...$$('[data-list-pattern-thumb]', el)].find((x) => x.dataset.listPatternThumb === key);
    if (node && !node.querySelector('img')) node.replaceChildren(Object.assign(document.createElement('img'), { src: url, alt: '도안 미리보기' }));
  }).catch(() => {});
}

const real = (x) => (x.g?.cls === 'real' ? x.g.n : 0), signed = (x) => real(x) && x.g.n - x.guests, ofClass = (c) => (x) => (x.g?.cls === c ? x.g.n : 0);
const loginBy = (l) => [(x) => (x.p?.logins.includes(l) ? 1 : 0), (x) => signed(x) && x.g.logins.includes(l)];
/** What can be listed: how many a line counts for in it, and which devices of signed-in users belong beside it (their
 *  users are counted by their accounts already). The users first, then GA's devices. */
export const WHO = {
  all: ['전체', (x) => (x.p ? 1 : real(x) && x.guests), signed],
  account: ['로그인', (x) => (x.p ? 1 : 0), signed],
  google: ['로그인 · Google', ...loginBy('google')], apple: ['로그인 · Apple', ...loginBy('apple')], kakao: ['로그인 · 카카오', ...loginBy('kakao')],
  guest: ['비로그인', (x) => real(x) && x.guests],
  devices: ['실사용 기기 모두', real],
  signed: ['로그인한 기기', signed],
  dev: [CLASSES.dev.label, ofClass('dev')], review: [CLASSES.review.label, ofClass('review')], glance: [CLASSES.glance.label, ofClass('glance')],
};
const DEVICES = Object.keys(WHO).slice(6);
const SEEN = { all: '전체', 7: '7일 안', 28: '28일 안', gone: '28일 넘게 없음' };

const f = { q: '', who: 'all', seen: 'all', app: '', page: 1, sort: { key: null, dir: -1 } }; // as the list was left; no key: the latest use first
// What was taken out of the list with the checks at its top: columns, and the devices whose user is in it with an
// account. This browser remembers it.
const VIEW_KEY = 'coordi-admin-people-view', view = { off: [], signed: true, hidePatterns: true };
try { Object.assign(view, JSON.parse(localStorage.getItem(VIEW_KEY) || '{}')); } catch (e) { /* storage blocked */ }
const keepView = () => { try { localStorage.setItem(VIEW_KEY, JSON.stringify(view)); } catch (e) { /* storage blocked */ } };
let kept = null; // the accounts: {at, data}
/** To read them again after a change elsewhere (an account marked as a test account in the market's user page). */
export function forgetPeople() { kept = null; }

async function getPeople(api, force) {
  if (!force && kept && Date.now() - kept.at < 300_000) return kept.data;
  const d = await api.listPeople(), now = Date.now();
  // Rows are checked by the phone's own clock: a little ahead is now, far ahead says nothing.
  const past = (t) => (t < now + DAY ? Math.min(t, now) : 0);
  const people = d.people.map((p) => {
    const list = p.list.map((x) => ({ ...x, knitted: past(x.knitted) }));
    // The login is renewed about once an hour while the app is open, so a pattern synced since then is later news.
    return { ...p, list, knitted: Math.max(0, ...list.map((x) => x.knitted)), last: Math.max(p.seen, p.synced), title: p.name || p.nickname || p.email || '이름 없음' };
  });
  kept = { at: now, data: { ...d, people } };
  return kept.data;
}
let keptMarks = null; // the keys of the devices marked as test devices: {at, keys}
/** Which devices the admins have marked as their own. Asked for again after five minutes; when it cannot be read nothing
 *  is marked, and the next time asks again. */
async function testDevices(api, force) {
  if (!force && keptMarks && Date.now() - keptMarks.at < 300_000) return keptMarks.keys;
  try { keptMarks = { at: Date.now(), keys: await api.getTestDevices() }; } catch (e) { return []; }
  return keptMarks.keys;
}
/** GA's answer with the marked devices among 개발·테스트 (devices.js withMarks): the dashboard and the list count the same. */
export async function marked(ctx, ga, force) { return { ...ga, devices: withMarks(ga.devices, await testDevices(ctx.api, force)) }; }
const getDevices = async (ctx, force) => marked(ctx, await (ctx.preview ? sampleGa('all') : loadGa('all', force)), force);

/** Who uses the app, for this list and for the dashboard, so that both say the same number: a line for every account
 *  and for every device of GA's. What can't be read is left out and told (failed). */
export async function readUsers(ctx, force) {
  const [accounts, devices] = await Promise.allSettled([getPeople(ctx.api, force), getDevices(ctx, force)]);
  const d = accounts.value || { people: [], accounts: 'ok' }, ga = devices.value || { devices: [] };
  const own = (p) => p.admin || p.test, everyone = ctx.includeTest(), names = soldAs(ga.devices);
  const history = connectHistory(d.people, ga, d.seenFrom || null);
  return { d, ga, failed: { accounts: accounts.reason, devices: devices.reason }, hidden: d.people.filter(own).length,
    history, lines: [...d.people.filter((p) => everyone || !own(p)).map((p) => lineOf(p, names, history.get(p.uid))), ...ga.devices.filter((g) => g.n).map(lineFor)] };
}
/** Link only an unambiguous GA install whose single login event matches this account's last Firebase sign-in minute
 *  and provider. GA does not receive the account ID; this joins the two existing records in the admin view. */
export function connectHistory(people, ga, serverStarts = null) {
  const devices = new Map((ga.devices || []).filter((g) => g.fam === 'app' && g.n === 1)
    .map((g) => [`${g.firstDay}|${g.platform}|${g.model}`, g]));
  const events = (ga.loginRows || []).flatMap((r) => {
    const [first, platform, model, minute, method] = r.d || [], count = r.m?.[0] || 0;
    const device = devices.get(`${first}|${platform}|${model}`), at = fromKst(minute);
    return count === 1 && device?.logins.includes(method) && at ? [{ at, method, device }] : [];
  });
  const pairs = [];
  for (const p of people) {
    if (!p.signedIn || !p.logins?.length) continue;
    const candidates = events.filter((e) => Math.abs(e.at - p.signedIn) < 60_000 && p.logins.includes(e.method));
    if (candidates.length === 1) pairs.push({ uid: p.uid, ...candidates[0] });
  }
  const uses = new Map();
  for (const pair of pairs) uses.set(pair.device.key, (uses.get(pair.device.key) || 0) + 1);
  const usageOf = (device) => {
    const cutoff = serverStarts ? kstDay(serverStarts) : null;
    const days = Object.entries(device.days || {}).filter(([day]) => !cutoff || day < cutoff);
    return { preStartSeconds: days.reduce((sum, [, day]) => sum + (day.seconds || 0), 0), preStartDays: days.length, preStartRecent: lastDay(Object.fromEntries(days)), recent: lastDay(device.days) };
  };
  const linked = new Map(pairs.filter((pair) => uses.get(pair.device.key) === 1)
    .map(({ uid, method, device }) => [uid, { method, device, seconds: device.seconds, days: Object.keys(device.days).length, ...usageOf(device), confidence: 'matched' }]));

  // A weaker estimate is possible when the exact GA login minute is missing: compare the account's last activity
  // with the last active hour of a single-install bucket, requiring one unique provider/device candidate.
  const knownDevices = new Set([...linked.values()].map((x) => x.device.key));
  const candidates = [];
  for (const p of people) {
    if (linked.has(p.uid) || !p.last || !p.logins?.length) continue;
    const found = (ga.devices || []).filter((g) => ['app', 'web'].includes(g.fam) && g.n === 1 && g.hour && g.logins?.length
      && p.logins.some((method) => g.logins.includes(method)) && Math.abs(fromKst(g.hour) - p.last) < 60 * 60_000);
    if (found.length === 1 && !knownDevices.has(found[0].key)) candidates.push({ uid: p.uid, device: found[0] });
  }
  const candidateUses = new Map();
  for (const candidate of candidates) candidateUses.set(candidate.device.key, (candidateUses.get(candidate.device.key) || 0) + 1);
  for (const { uid, device } of candidates) {
    if (candidateUses.get(device.key) === 1) linked.set(uid, {
      method: people.find((p) => p.uid === uid).logins.find((method) => device.logins.includes(method)),
      device, seconds: device.seconds, days: Object.keys(device.days).length, ...usageOf(device), confidence: 'estimated',
    });
  }
  return linked;
}
/** The last day with a time of use, and how long it was: {day: '20270101', seconds}, null without one. [days]: GA's, by yyyymmdd. */
export function lastDay(days = {}) {
  const day = Object.keys(days).filter((d) => days[d].seconds >= 1).sort().pop();
  return day ? { day, seconds: days[day].seconds } : null;
}
/** The same of an account, always of what its whole time (seconds) is made of: from the server's record or, as long as that has no
 *  time, from the device of GA's. A server that does not tell the day yet leaves it out. */
export const recentOf = (p, history) => p.recent || (p.seconds ? null : p.seconds != null ? history?.preStartRecent : history?.recent) || null;
/** 오늘 +12분, under a whole time: what that day has added to it, in blue, and the day in grey. more: at least so much. */
const added = (r) => (r ? html`<span class="added">${hourAgo(r.day)} <b>+${duration(r.seconds)}${r.more ? ' 이상' : ''}</b></span>` : '');
/** How many users are in the lines: who signs in counts by the account, who doesn't by the device. */
export function crowd(lines) {
  const [all, account, guest] = ['all', 'account', 'guest'].map((who) => lines.reduce((s, x) => s + WHO[who][1](x), 0));
  return { all, account, guest, text: `로그인 ${num(account)}명 · 비로그인 ${num(guest)}대` };
}
/** How long the app was used in all (seconds), as GA has measured it on every real device: also of those who have signed in,
 *  whose names GA does not know. A line of devices of both kinds is one of signed-in users, as in the list. */
export function timeSpent(lines) {
  const of = (which) => lines.filter((x) => real(x) && which(x)).reduce((s, x) => s + x.seconds, 0);
  const days = {};
  for (const x of lines.filter(real)) for (const [day, { seconds }] of Object.entries(x.g.days)) days[day] = { seconds: (days[day]?.seconds || 0) + seconds };
  return { all: of(() => true), signed: of(signed), guest: of((x) => !signed(x)), recent: lastDay(days) };
}
const hours = (s) => num(Math.round(s / 3600));
/** The lines used in the last [days] days. */
export const lately = (lines, days, now = Date.now()) => lines.filter((x) => x.last && now - x.last < days * DAY);
/** The lines used today, a day in Korea: its crowd are the DAU, here and on the dashboard. */
export const todays = (lines, now = Date.now()) => lines.filter((x) => x.last && kstDay(x.last) === kstDay(now));
/** How many users there were on each of the last 28 days (DAU), today last. Today is todays(): our own server tells of an account
 *  within moments, while GA takes hours. The accounts of a day before are the number that the server has written down when it ended
 *  ([counted]: {'20270101': {n, all}}, core-d media-worker/src/dau.js; all: [everyone], with the test accounts). Without one it is an
 *  estimate: those of whom something still says that they were there (the last visit, signing up or in, a row, a time of use) or,
 *  when that is more, the devices of GA's that are signed in. Whoever does not sign in is known from GA alone, on every day.
 *  `also`: how many accounts were made that day. Firebase keeps the day, but not of an account that was deleted since. */
export function dau(lines, now = Date.now(), counted = {}, everyone = false) {
  const known = new Map(), made = new Map(), today = kstDay(now), devices = lines.filter(real);
  for (const { p, last } of lines) {
    if (!p) continue;
    if (p.joined) made.set(kstDay(p.joined), (made.get(kstDay(p.joined)) || 0) + 1);
    const days = [last, p.joined, p.signedIn, ...(p.list || []).map((x) => x.knitted)].filter(Boolean).map(kstDay);
    for (const day of new Set([...days, p.recent?.day])) known.set(day, (known.get(day) || 0) + 1);
  }
  const point = (day, value) => ({ ...dayPoint(day, value), also: made.get(day) || 0 });
  return lastDays(28, now).map((day) => {
    if (day === today) return point(day, crowd(todays(lines, now)).all);
    let accounts = 0, guests = 0;
    for (const x of devices) {
      const n = x.g.days[day]?.users || 0, of = Math.min(n, x.g.n - x.guests);
      accounts += of;
      guests += n - of;
    }
    return point(day, Math.max(counted[day]?.[everyone ? 'all' : 'n'] ?? accounts, known.get(day) || 0) + guests);
  });
}
/** What the list is narrowed to, in words: the search is out of sight in its panel. */
export const narrowed = ({ q, who, seen, app }) => [who !== 'all' && WHO[who][0], seen !== 'all' && `최근 접속 ${SEEN[seen]}`, app && `앱 ${app.startsWith('<') ? `${app.slice(1)}보다 오래된 버전` : app}`, q && `'${q}'`].filter(Boolean);

export function render(el, params, ctx) {
  Object.assign(f.sort, { key: null, dir: -1 }); // from another entry of the menu it is always the latest use first; back from a user as it was left
  let turn = 0, offs = [];
  const stop = () => { offs.forEach((f) => f()); offs = []; };
  const show = ([what, id], force = false) => {
    stop();
    if (!force) window.scrollTo(0, 0); // the console does so only between the entries of its menu
    const mine = ++turn;
    const page = { el, ctx, force, on: () => mine === turn, again: (anew = false) => show([what, id], anew), off: (f) => offs.push(f) };
    if (what === 'a' && id) account(page, id);
    else if (what === 'd' && id) device(page, id);
    else {
      if (what === 'devices') { // from the dashboard, which counts devices; coming back finds the list as it was left
        Object.assign(f, { q: '', who: 'devices', seen: 'all', app: '', page: 1 });
        history.replaceState(null, '', '#/people');
      } else if (what === 'app') { // from the dashboard's versions: the devices on that version, or older than it
        Object.assign(f, { q: '', who: 'devices', seen: 'all', app: id || '', page: 1 });
        history.replaceState(null, '', '#/people');
      }
      list(page);
    }
  };
  show(params);
  return { update: show, cleanup: () => { turn = -1; stop(); } };
}

const kpi = (label, value, unit, hint, more = '') => html`<div class="kpi"><span class="label">${label}</span><span class="value">${value}<small>${unit}</small></span>${more}<span class="hint">${hint}</span></div>`;
const select = (name, label, now, options) => html`<label class="field"><span class="field-label">${label}</span><select class="select" name="${name}">
  ${options.map(([v, l]) => html`<option value="${v}" ${v === now ? raw('selected') : ''}>${l}</option>`)}</select></label>`;
const muted = (text) => html`<span class="muted">${text}</span>`;
/** 2026.12.01: a day of GA's, which is a Korean day wherever the browser is. */
const gaDay = (s) => (s ? `${s.slice(0, 4)}.${s.slice(4, 6)}.${s.slice(6, 8)}` : '—');
/** 2시간 전, and for something older than a week no more than its date. */
const since = (t) => { const s = ago(t); return s === date(t) ? '' : s; };
const logins = (list) => list.map((l) => html`${badge(LOGIN_LABEL[l] || l, 'gray')} `);

// ---------- the list ----------
/** Galaxy S24 · Android 16 */
const deviceLine = (g) => [deviceName(g), g.fam === 'virtual' || g.fam === 'local' ? '' : systemOf(g)].filter(Boolean).join(' · ');
const PHONE = '휴대폰·태블릿'; // what the apps up to 1.4.3 tell the server
/** What an account is used on: the device it was used on last, and how many others the server has recorded. Of one that
 *  does not say what it is (null), or without a record, as far as the login tells. */
const deviceOf = (p, [last, ...others]) => `${last ? deviceLine(last) : byLogin(p) || (last === null ? PHONE : '')}${others.length ? ` 외 ${num(others.length)}대` : ''}`;
/** Apple's login is offered on iPhones and iPads only, and so was Kakao's until version 1.4.1 brought it to Android. */
const KAKAO_ON_ANDROID = Date.UTC(2026, 11, 23, 9);
const byLogin = ({ logins: by, joined }) => (by.includes('apple') || (by.includes('kakao') && joined && joined < KAKAO_ON_ANDROID) ? 'iPhone·iPad' : by.includes('kakao') ? 'iPhone·iPad 또는 Android' : '');
/** Who uses a device: GA knows no names. */
const userOf = (g) => (g.cls !== 'real' ? CLASSES[g.cls].label : unsigned(g) === g.n ? '비로그인 사용자' : unsigned(g) ? '로그인·비로그인 사용자' : '로그인한 사용자');
/** A line of the list: an account (p) or a device (g). It begins with who it is (title), then on what (device). null:
 *  nothing is known. An account is first used when it is made. System, version and language are those of the device it
 *  was used on last or, where that one does not tell, of the one before (used: all of them, names: soldAs of GA's).
 *  How long somebody was there is told with the next visit: after the first one the time is not nothing but not known. */
export function lineOf(p, names, history = null) {
  const devices = p.devices || [], used = devices.map((d) => recordedAs(d, names)), told = (list, f) => list.map(f).find(Boolean) || null;
  const gaPlace = history?.device?.places?.find((x) => x.country || x.city) || null;
  const currentPlace = p.place || gaPlace;
  const seconds = p.seconds != null && history ? p.seconds + history.preStartSeconds : history?.seconds ?? p.seconds ?? null;
  const days = p.days != null && history ? p.days + history.preStartDays : history?.days ?? p.days ?? null;
  return {
    p, used, title: p.title, device: deviceOf(p, used), uid: p.uid, joined: p.joined || null, first: p.joined || null, last: p.last || null, patterns: p.patterns, finished: p.finished, done: p.done, knitted: p.knitted || null,
    tier: Object.keys(TIER).indexOf(p.tier), bytes: p.files ? p.bytes : null, email: p.email || null, place: currentPlace ? placeName(currentPlace) : null, placeSource: p.place ? '서버 IP 추정' : gaPlace ? 'GA 연결 기기 추정' : '', seconds, recent: recentOf(p, history), historical: !!history, historyConfidence: history?.confidence, historyCombined: p.seconds != null && !!history, days, daily: days ? seconds / days : null, sessions: p.opens ?? null,
    system: told(used, (g) => g && systemOf(g)), app: told(devices, (d) => d.app), on: used[devices.findIndex((d) => d.app)]?.platform || null, language: told(devices, (d) => d.lang && languageName(d.lang)),
  };
}
export const lineFor = (g) => ({
  g, guests: unsigned(g), title: userOf(g), device: deviceLine(g), uid: null, place: g.places.some((x) => x.country || x.city) ? placeName(g.places.find((x) => x.country || x.city)) : null, placeSource: g.places.some((x) => x.country || x.city) ? 'GA IP 추정' : '', first: fromKst(g.born || g.firstDay) || null, last: fromKst(g.hour) || null,
  seconds: g.seconds, recent: lastDay(g.days), daily: g.seconds / Math.max(1, Object.keys(g.days).length), sessions: g.sessions, patterns: g.events.pattern_add?.count || 0, finished: g.events.pattern_complete?.count || 0, done: g.events.row_done?.count || 0,
  system: systemOf(g), app: g.app || null, on: g.platform, language: languageNames(g).join(', ') || null, joined: null, knitted: null, tier: null, bytes: null, email: null,
});
const hrefOf = (x) => (x.p ? `#/people/a/${encodeURIComponent(x.p.uid)}` : `#/people/d/${encodeURIComponent(x.g.key)}`);
const WORDS = new Intl.Collator('ko', { numeric: true }); // 1.4.10 comes after 1.4.9
/** By a column, and nothing but the order changes: what has a word on it in order, then what has none, whichever way it
 *  is sorted. Among equals, and without a column (key: null), the latest use first. */
export function sortLines(rows, { key, dir }) {
  rows.sort((a, b) => (b.last || 0) - (a.last || 0));
  if (!key) return rows;
  const by = (a, b) => (typeof a === 'string' ? WORDS.compare(a, b) : a - b);
  return rows.sort((a, b) => (a[key] === null) - (b[key] === null) || (a[key] !== null && by(a[key], b[key]) * dir) || (key === 'title' && by(a.device, b.device) * dir) || 0);
}

const NONE = html`<span class="none">—</span>`, sub = (text) => (text ? html`<span class="sub">${text}</span>` : '');
const clock = (t) => dateTime(t).slice(11);
/** The columns after the name, first when somebody was here last and for how long in all. k: the field of a line it is about; p, g: the cell of an account and of a device
 *  ('—' without one); recorded: known of every device by GA, and of an account what our server or a unique login match has recorded; r: numbers,
 *  to the right; sum: how the sum under it is written, only of the lines that count for a user, or what is on the server
 *  and on a phone would be added up twice; all: of every line, as long as no account has any of it (summed). */
export const COLUMNS = [
  { k: 'last', label: '최근 접속', p: ({ last }) => html`${since(last) || date(last)}${sub(since(last) && dateTime(last))}`,
    g: ({ g, last }) => html`${(g.hour.length > 8 && since(last)) || gaDay(g.hour)}${sub(g.hour.length > 8 && `${gaDay(g.hour)} ${g.hour.slice(8, 10)}시대`)}` },
  { k: 'seconds', label: '누적 사용 시간', recorded: true, r: true, p: ({ seconds, recent, historical, historyConfidence, historyCombined }) => (seconds === null ? NONE : html`${duration(seconds)}${added(recent)}${historical ? sub(historyCombined ? '과거 GA + 서버' : historyConfidence === 'estimated' ? 'GA 추정 연결' : '로그인 기기 연결') : ''}`), g: ({ seconds, recent }) => html`${duration(seconds)}${added(recent)}`, all: true, sum: duration },
  { k: 'daily', label: '하루 평균', recorded: true, r: true, p: ({ daily }) => (daily === null ? NONE : duration(daily)), g: ({ daily }) => duration(daily) },
  { k: 'sessions', label: '접속 횟수', recorded: true, r: true, p: ({ p, sessions }) => (sessions === null ? NONE : html`${num(sessions)}회${sub(`${num(p.days)}일 동안`)}`), g: ({ g }) => html`${num(g.sessions)}회${sub(`${num(Object.keys(g.days).length)}일 동안`)}`, all: true, sum: (n) => `${num(n)}회` },
  { k: 'logins', label: '로그인', still: true, p: ({ p }) => (p.logins.length ? logins(p.logins) : NONE),
    g: ({ g }) => signedIn(g) },
  { k: 'place', label: '지역', recorded: true, p: ({ place, placeSource }) => place ? html`${place}${sub(placeSource)}` : NONE, g: ({ g, place, placeSource }) => html`${place || muted('알 수 없음')}${sub(`${placeSource}${g.places.length > 1 ? ` · 외 ${num(g.places.length - 1)}곳` : ''}`)}` },
  { k: 'joined', label: '가입일', p: ({ joined }) => (joined ? html`${date(joined)}${sub(clock(joined))}` : NONE) },
  { k: 'first', label: '처음 접속', p: ({ first }) => (first ? html`${date(first)}${sub('가입한 날')}` : NONE), g: ({ g }) => html`${gaDay(g.born || g.firstDay)}${sub(g.born && g.n === 1 && g.starts.length === 1 && `${g.born.slice(8, 10)}:${g.born.slice(10)}`)}` },
  { k: 'patterns', label: '도안', r: true, p: ({ p, patterns, finished }) => {
    const names = (p.list || []).map((x) => x.name).filter(Boolean);
    const backed = (p.list || []).find((x) => x.backedUp);
    return html`<span class="pattern-list-cell">${backed ? html`<span class="pattern-list-thumb" data-list-pattern-thumb="${p.uid}/${backed.id}"></span>` : ''}<span class="pattern-list-copy">${num(patterns)}${sub(`완성 ${num(finished)}`)}${names.length ? html`<span class="sub pattern-names">${names.slice(0, 2).join(' · ')}${names.length > 2 ? ` 외 ${names.length - 2}개` : ''}</span>` : ''}</span></span>`;
  }, g: ({ patterns, finished }) => html`${num(patterns)}${sub(`완성 ${num(finished)}`)}`, sum: num },
  { k: 'done', label: '뜬 단', r: true, p: ({ p, done }) => html`${num(done)}${sub(`${num(p.rows)}단 중`)}`, g: ({ done }) => num(done), sum: num },
  { k: 'knitted', label: '마지막 뜨개', p: ({ knitted }) => (knitted ? html`${since(knitted) || date(knitted)}${sub(since(knitted) && dateTime(knitted))}` : NONE) },
  { k: 'tier', label: '이용권', p: ({ p }) => html`${p.tier === 'free' ? muted(TIER.free) : badge(TIER[p.tier] || p.tier, 'info')}${sub(p.until && `${date(p.until)}까지`)}` },
  { k: 'bytes', label: 'PDF 백업', r: true, p: ({ p }) => (p.files ? html`${bytes(p.bytes)}${sub(`${num(p.files)}개`)}` : NONE), sum: bytes },
  { k: 'system', label: '운영체제', recorded: true, p: ({ system }) => system || NONE, g: ({ system }) => system },
  { k: 'app', label: '앱 버전', recorded: true, p: ({ app }) => app || NONE, g: ({ app }) => app || NONE },
  { k: 'language', label: '언어', recorded: true, p: ({ language }) => language || NONE, g: ({ language }) => language || NONE },
  { k: 'email', label: '이메일', p: ({ email }) => email || NONE },
  { k: 'uid', label: 'UID', p: ({ p, uid }) => html`<span title="${uid}">${shortId(uid)}</span>${sub(p.nickname && `닉네임 ${p.nickname}`)}` },
];

/** The columns in their order. While the time of the accounts is still to come ([starts]), what is known by name of how much
 *  somebody knits stands right beside it: rows, patterns and the last knitting. */
export function columnsFor(starts) {
  if (!starts) return COLUMNS;
  const now = ['last', 'seconds', 'done', 'patterns', 'knitted'];
  return [...now.map((k) => COLUMNS.find((c) => c.k === k)), ...COLUMNS.filter((c) => !now.includes(c.k))];
}
/** What stands in a cell. [starts]: from when on the server records the accounts, while that is still to come. Then the time of
 *  somebody with a name says so by itself. */
export const cellOf = (c, x, starts) => (starts && c.k === 'seconds' && x.p && x.seconds === null ? html`${badge('측정 전', 'gray')}${sub(`${kstMonthDay(starts)}부터`)}` : (x.p ? c.p : c.g)?.(x) ?? NONE);
const kstMonthDay = (t) => { const [, m, d] = new Date(t + 9 * 3600_000).toISOString().slice(0, 10).split('-').map(Number); return `${m}월 ${d}일`; };

/** What is empty in the lines with a name, and why; once the server records it (from), since when and of whom that is, and
 *  before that day (starts), from when on. Sorted by such a column (key), how many of them come last. */
export function emptyCells(rows, cols, from, key, starts) {
  const people = rows.filter((x) => x.p), of = cols.filter((c) => c.recorded), without = (c) => people.filter((x) => x[c.k] === null).length;
  const blank = of.filter(without), by = blank.find((c) => c.k === key), named = (list) => html`이름이 있는 줄의 <b>${list.map((c) => c.label).join(' · ')}</b>`;
  if (!from) return blank.length ? html`${named(blank)} 칸은 비어 있어요. 구글 애널리틱스는 기기만 알고 이름은 몰라서, 그 사람의 기기가 '로그인한 사용자'로 따로 나와요.${by ? html` 그래서 지금처럼 <b>${by.label}</b>순으로 보면 이름이 있는 ${num(without(by))}명은 맨 뒤에 나와요.` : ''}${starts ? html` 지역·사용 시간·기기는 <b>${date(starts)}</b>부터 나와요.` : ''}` : '';
  if (!people.length || !of.length) return '';
  return html`계정별 서버 사용 시간은 <b>${date(from)}</b>부터 측정해요. 그날 이후 접속해 서버에 전송된 시간부터 쌓이고, 그 전 시간은 GA 기기가 계정에 연결될 때만 과거 추정치로 보여요.${blank.length ? ' 서버 기록 칸이 비어 있으면 접속 기록이 꺼졌거나, 시작일 뒤로 아직 접속하지 않았거나, 앱이 1.4.3까지인 사람이에요.' : ''}${by ? html` <b>${by.label}</b> 칸이 빈 ${num(without(by))}명은 맨 뒤에 나와요.` : ''}`;
}

/** What the list can be narrowed to by the app: older than the version that first shows notices, than the one that first
 *  asks for an update, than the one that first keeps to 보기 전용, and every version somebody is on, the newest first. `now` stays in it when nobody is. */
export function appChoices(lines, now = '') {
  const apps = [...new Map(lines.filter((x) => x.app && x.on && x.on !== 'web').map((x) => [`${x.on} ${x.app}`, x])).values()]
    .sort((a, b) => a.on.localeCompare(b.on) || (older(a.app, b.app) ? 1 : older(b.app, a.app) ? -1 : 0)).map((x) => `${x.on} ${x.app}`);
  const fixed = [['', '전체'], [`<${NOTICES_FROM}`, `${NOTICES_FROM}보다 오래된 버전 (인앱 공지 없음)`], [`<${ASKS_FROM}`, `${ASKS_FROM}보다 오래된 버전 (업데이트 안내 없음)`], [`<${LOCKS_FROM}`, `${LOCKS_FROM}보다 오래된 버전 (보기 전용 없음)`]];
  return [...fixed, ...[...new Set([...apps, ...(now && !fixed.some(([v]) => v === now) ? [now] : [])])].map((v) => [v, v])];
}

/** The lines a sum under the table is made of (COLUMNS). */
export const summed = (rows, c, who, from) => (c.all && !from ? rows : rows.filter(WHO[who][1]));

async function list(page) {
  const { el, ctx, on, force, again } = page;
  ctx.setHead({ title: '사용자별 현황', crumbs: [['사용자별 현황']],
    actions: html`<button class="btn btn-tertiary" type="button" id="refresh">새로고침</button>` });
  $('#refresh').addEventListener('click', () => again(true));
  el.innerHTML = loading().s;
  const { d, ga, lines, hidden, failed } = await readUsers(ctx, force);
  if (!on()) return;
  const everyone = ctx.includeTest(), now = Date.now(), from = d.seenFrom, users = lines.filter(WHO.all[1]), spent = timeSpent(lines), columns = columnsFor(from ? 0 : d.seenStarts); // from: since when the server records what the accounts are used on, if it does
  const heads = (rows, who = f.who) => rows.reduce((s, x) => s + WHO[who][1](x), 0), sum = (rows, k) => rows.reduce((s, x) => s + (x[k] || 0), 0);
  const people = (rows) => num(crowd(rows).all), joined = (days) => num(users.filter((x) => x.joined && now - x.joined < days * DAY).length);

  const byDay = failed.accounts || failed.devices ? null : dau(lines, now, d.dau, everyone), counted = Object.keys(d.dau || {}).sort()[0];

  el.innerHTML = html`<div class="stack">
    ${failed.accounts ? errorBox(failed.accounts) : ''}${failed.devices ? gaError(failed.devices) : ''}
    ${d.accounts === 'ok' ? '' : html`<div class="notice notice-warn"><strong>${icon('info')} 가입일과 최근 로그인을 아직 읽을 수 없어요</strong>
      <p>서버 계정(coordi-billing)에 Firebase 계정 목록을 읽는 권한이 없어요. Google Cloud 콘솔 → IAM에서 이 계정에 <b>Firebase 인증 뷰어</b>(roles/firebaseauth.viewer) 역할을 더하면 채워져요. 그전까지 로그인한 사용자는 도안이나 프로필을 서버에 둔 사람만 나와요.</p></div>`}
    ${d.partial ? html`<div class="notice notice-warn"><strong>${icon('info')} 일부만 불러왔어요</strong><p>한 번에 읽을 수 있는 양을 넘어서 빠진 사용자나 도안이 있어요.</p></div>` : ''}
    <div class="dau">
      ${kpi('전체 사용자', people(users), '명', crowd(users).text)}
      ${byDay ? html`<div class="dau-head"><h2>DAU <span>날짜별 사용자 · 최근 28일</span></h2>${dayFigures(byDay, { unit: '명', today: '지금까지' })}</div>
        <div class="dau-chart"><ul class="keys"><li>사용자</li><li class="also">신규 가입 <span>오늘 ${num(byDay.at(-1).also)}명</span></li></ul><div id="dau"></div></div>` : ''}
    </div>
    <div class="kpis kpis-more" id="more">
      ${failed.devices ? kpi('누적 사용 시간', '—', '', '') : kpi('누적 사용 시간', hours(spent.all), '시간', `로그인 ${hours(spent.signed)}시간 · 비로그인 ${hours(spent.guest)}시간`, added(spent.recent))}
      ${view.hidePatterns ? '' : failed.accounts ? kpi('업로드된 도안', '—', '', '') : kpi('업로드된 도안', ...bytes(sum(users, 'bytes')).split(' '), `PDF ${num(users.reduce((s, x) => s + (x.p?.files || 0), 0))}개 · ${num(users.filter((x) => x.p?.files).length)}명`)}
      ${kpi('최근 7일 가입', joined(7), '명', `28일 안에는 ${joined(28)}명`)}
      ${view.hidePatterns ? '' : kpi('도안을 넣은 사용자', people(users.filter((x) => x.patterns)), '명', `완성한 도안 ${num(sum(users, 'finished'))}개`)}
      ${view.hidePatterns ? '' : kpi('뜬 단', num(sum(users, 'done')), '단', crowd(users.filter((x) => x.done)).text)}
      <button class="btn btn-tertiary btn-sm" type="button" id="rest" aria-expanded="false">더 보기</button>
    </div>
    ${from ? html`<div class="notice notice-gray"><p>해외 기기의 GA 대략적 지역과 기종은 구분에서 <b>실사용 기기 모두</b>를 선택해 기기 행에서 확인할 수 있어요. 이는 이미 GA에 기록된 기기 정보예요. 계정별 서버 지역·기기 기록은 해외에서 사용자가 접속 기록을 켠 경우에만 들어와요.</p></div>` : ''}
    <section>
      <div class="tbl-bar"><div id="top"></div><div class="drops" id="drops">
        ${drop('find', html`${icon('search')} 검색 <b class="count" id="on" hidden></b>`, html`<form class="filters" id="f" role="search">
          <label class="field grow"><span class="field-label">검색어</span><input class="input" name="q" value="${f.q}" placeholder="이름, 닉네임, UID, 이메일 앞 두 글자, 기종 또는 지역"></label>
          <label class="field"><span class="field-label">구분</span><select class="select" name="who">
            ${[['사용자', Object.keys(WHO).slice(0, 6)], ['기기 (GA)', DEVICES]].map(([label, keys]) => html`<optgroup label="${label}">${keys.map((k) => html`<option value="${k}" ${k === f.who ? raw('selected') : ''}>${WHO[k][0]} (${num(heads(lines, k))})</option>`)}</optgroup>`)}</select></label>
          ${select('seen', '최근 접속', f.seen, ['all', '7', '28', 'gone'].map((k) => [k, SEEN[k]]))}
          ${select('app', '앱 버전', f.app, appChoices(lines, f.app))}
          <div class="btn-row end"><button class="btn btn-tertiary" type="reset">조건 지우기</button><button class="btn btn-primary">검색</button></div>
        </form>`)}
        ${drop('cols', '표시 항목', html`<div id="beside"></div><fieldset class="picks" id="picks"><legend>표에 보일 항목</legend>
          ${columns.filter((c) => !view.hidePatterns || !['patterns', 'done', 'knitted', 'bytes'].includes(c.k)).map((c) => html`<label class="check"><input type="checkbox" name="${c.k}">${c.label}</label>`)}</fieldset>
          <button class="btn btn-tertiary btn-sm" type="button" id="every">모두 보기</button>`)}
        ${drop('about', '안내', html`<div class="help"><p id="why"></p>
          <p><b>DAU는 하루 동안 앱이나 웹을 쓴 사용자예요.</b> 오늘 로그인한 사용자는 우리 서버 기록으로 세서 접속하면 바로 더해지고(새로고침을 누르면 보여요), 비로그인 사용자는 GA로만 알 수 있어서 2~6시간 늦게 더해져요.</p>
          <p>${counted ? html`<b>${gaDay(counted)}부터</b>는 하루가 끝날 때 서버가 저장한 로그인 사용자 수에 비로그인 기기를 더해요. 그 전 날짜는` : '지난 날은'} 서버에 그날 쓴 흔적이 남은 계정 수와 GA의 로그인한 기기 수 가운데 큰 쪽에 비로그인 기기를 더한 추정치예요.</p>
          <p><b>주황색 선은 그날 새로 가입한 계정 수</b>예요. 지난 날도 정확하지만, 그 뒤에 탈퇴한 계정은 빠져요.</p>
          ${!everyone && hidden ? html`<p><b>관리자·테스트 계정 ${num(hidden)}개는 뺐어요.</b> 맨 위 '테스트 계정 수치'를 켜면 보여요.</p>` : ''}
          <p><b>스토어의 설치 수와는 다른 숫자예요.</b> 스토어는 앱을 받은 기기를 모두 세고, 여기는 로그인한 계정과 앱을 연 기록이 있는 기기만 세요. 앱을 연 기록은 ${GA_SINCE}부터 남아요. 그전에 로그인하지 않고 쓰다가 그만둔 사람은 기록이 없어서 빠져 있어요.</p></div>`)}
      </div><label class="check people-hide-patterns"><input id="hide-patterns" type="checkbox" aria-label="도안 정보 숨기기" ${view.hidePatterns ? raw('checked') : ''}></label></div>
      <div class="tbl-frame"><div class="tbl-wrap" id="tw" tabindex="0" role="region" aria-label="사용자 표"></div></div><div id="pg"></div></section>
    ${fold('이 표를 보는 방법', html`
      ${from ? html`<p><b>계정별 서버 사용 시간 측정은 ${date(from)}부터 시작했어요.</b> 이 날짜 이후 사용자가 앱이나 웹에 접속해 기록이 전송된 시간부터 쌓여요. 그 전의 누적 시간은 GA 기기 기록을 계정에 연결할 수 있을 때만 과거 추정치로 더해요.</p>` : ''}
      <p>로그인한 사람은 계정마다 한 줄, 로그인하지 않은 사람은 쓰는 휴대폰이나 브라우저마다 한 줄이에요. <b>로그인한 기기</b>는 계정으로 이미 센 사람의 기기라서 사용자 수와 ${from ? '' : '도안·단 '}합계에는 더하지 않았어요.${from ? html` 그래서 누적 사용 시간과 접속 횟수의 합계에는 로그인한 사람의 것이 ${date(from)}부터만 들어 있어요(접속 기록이 꺼진 사람은 빼고). 모든 기기의 합계는 구분에서 <b>실사용 기기 모두</b>를 고르면 나와요.` : ''} GA에 계정 ID를 보내지는 않아요. 마지막 로그인 이벤트가 한 기기에 유일하게 맞으면 연결하고, 일부는 마지막 활동 시각과 로그인 방식이 유일하게 맞는 GA 단일 기기를 추정 연결로 표시해요.</p>
      ${from ? html`<p><b>누적 사용 시간</b>은 계정별 서버 기록 또는 로그인 시각과 방식으로 계정에 연결한 GA 단일 기기 기록이에요. 하루 평균과 접속 횟수, 지역, 운영체제, 앱 버전, 언어는 계정이면 서버 기록, 기기면 GA 기록이에요. 연결한 계정은 사용 시간 옆에 '로그인 기기 연결'이라고 표시해요. 접속 기록 스위치는 서버의 계정별 기록을 끄고 지워요. GA 통계는 별도 보관 정책을 따라요. 가입일, 마지막 뜨개, 이용권, PDF 백업, 이메일은 계정에만 있어요.</p>`
      : html`<p><b>누적 사용 시간</b>, 하루 평균, 접속 횟수, 지역, 운영체제, 앱 버전, 언어는 아직 기기에만 기록돼서 이름이 있는 줄에는 비어 있어요. 이 항목으로 정렬하면 값이 있는 기기가 먼저, 이름이 있는 줄은 맨 뒤에 나와요. 지역은 GA가 인터넷 주소로 짐작한 도시예요. 가입일, 마지막 뜨개, 이용권, PDF 백업, 이메일은 계정에만 있어요.</p>`}
      <p>이름 앞의 <b>신규</b>는 가입한 지 7일이 안 된 계정이에요. 비로그인이면 처음 쓴 지 7일이 안 된 기기예요(재설치는 빼고).</p>
      <p>이름 아래의 <b>기기</b>는 계정이면 ${from ? '마지막으로 쓴 기기예요. 기종을 모르면 ' : ''}로그인 방법으로 아는 만큼만 나와요. Apple 로그인은 iPhone과 iPad에만 있고, 카카오 로그인은 2026년 12월 23일부터 Android에도 있어요. 제목 칸을 누를 때마다 내림차순, 오름차순, 선택 해제로 바뀌고, 해제하면 최근 접속순이에요. 다른 메뉴에 갔다 오면 늘 최근 접속순으로 돌아와요.</p>
      <p><b>비로그인</b>은 계정에 연결된 GA 기기 줄을 뺀 나머지 기기예요. 마지막 Firebase 로그인 시각·방식과 GA 로그인 이벤트 시각·방식이 1분 안에 맞고, 최초 실행일·플랫폼·기종 기준 GA 설치 수가 1대인 경우만 연결해요. 여러 후보가 있거나 GA가 여러 설치를 묶은 경우는 연결하지 않아요. 앱을 지웠다 다시 깔거나 웹 방문 기록을 지우면 새 기기로 잡혀요.</p>
      <p><b>도안</b>과 <b>뜬 단</b>은 계정이면 서버에 동기화된 도안과 완료한 단, 기기면 도안을 추가하고 단을 완료한 횟수예요(여러 단을 한꺼번에 완료하면 한 번). <b>누적 사용 시간</b>은 앱이 화면 맨 앞에 떠 있던 시간을 지금까지 모두 더한 것이고, 그 아래 <span class="added"><b>파란 글씨</b></span>는 마지막으로 시간이 기록된 날 하루에 늘어난 시간이에요. <b>하루 평균</b>은 누적 시간을 쓴 날 수로 나눈 거예요.${from ? html` 계정의 사용 시간은 다음에 앱을 열 때 더해져서, 마지막으로 쓴 시간은 아직 빠져 있어요. 계정의 <b>접속 횟수</b>는 앱을 열거나 앱으로 돌아온 횟수예요. 앞서 열었거나 돌아온 지 30분이 안 됐으면 같은 접속으로 세요.` : ''}</p>
      <p><b>최근 접속</b>은 계정이면 ${from ? '앱을 열었거나(접속 기록이 꺼진 사람은 빼고) ' : ''}로그인 정보를 새로 고쳤거나 도안을 동기화한 때(앱을 켜 두면 한 시간쯤 늦을 수 있어요), 기기면 마지막으로 쓴 시간대예요. <b>이름</b>은 로그인한 계정에 적힌 그대로이고, 카카오는 실명 대신 카카오 닉네임이 나와요. 이메일은 서버에서 가려서 보내요. 전체 주소는 Firebase 콘솔의 Authentication에서 UID로 찾을 수 있어요.</p>
      ${ga.cut ? html`<p>GA가 기록 일부를 생략했어요. 기기의 숫자가 실제보다 조금 적을 수 있어요.</p>` : ''}`)}
    </div>`.s;

  const form = $('#f', el), picks = $('#picks', el), wide = $('#tw', el);
  if (byDay) page.off(lineChart($('#dau', el), byDay, { unit: '명', label: 'DAU, 날짜별 사용자와 신규 가입', low: true, names: ['사용자', '신규 가입'] }));
  page.off(bindDrops($('#drops', el)));
  $('#rest', el).addEventListener('click', (e) => { // on a phone only the first two are there before
    const all = $('#more', el).classList.toggle('all');
    e.currentTarget.textContent = all ? '접기' : '더 보기';
    e.currentTarget.setAttribute('aria-expanded', all);
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); f.q = form.q.value.trim(); f.page = 1; $('#find', el).open = false; draw(); });
  form.addEventListener('reset', (e) => {
    e.preventDefault(); // it would bring back what the page was drawn with
    Object.assign(f, { q: '', who: 'all', seen: 'all', app: '', page: 1 });
    for (const k of ['q', 'who', 'seen', 'app']) form[k].value = f[k];
    draw();
  });
  $('#beside', el).addEventListener('change', (e) => { view.signed = e.target.checked; keepView(); f.page = 1; draw(); });
  form.addEventListener('change', (e) => { if (e.target.name !== 'q') { f[e.target.name] = e.target.value; f.page = 1; draw(); } });
  picks.addEventListener('change', () => {
    view.off = $$('input', picks).filter((c) => !c.checked).map((c) => c.name);
    if (view.off.includes(f.sort.key)) f.sort.key = null; // not by something out of sight
    keepView();
    draw();
  });
  $('#hide-patterns', el).addEventListener('change', (e) => {
    view.hidePatterns = e.target.checked;
    keepView();
    again();
  });
  $('#every', el).addEventListener('click', () => { view.off = []; keepView(); draw(); });
  const [edge, stop] = sideways(wide);
  page.off(stop);

  const about = (x) => (x.p ? `${x.p.nickname} ${x.p.name} ${x.p.uid} ${x.used.map((g) => g && `${deviceLine(g)} ${g.model}`).join(' ')}` : `${x.title} ${x.device} ${x.g.model}`) + ` ${x.place || ''}`;
  function draw() {
    const q = f.q.toLowerCase(), age = (x) => (now - x.last) / DAY, [, counts, beside] = WHO[f.who];
    const rows = sortLines(lines.filter((x) => (counts(x) || (view.signed && beside?.(x))) && chosen(f.app, x.on, x.app) && (f.seen === 'all' || (f.seen === 'gone' ? x.last && age(x) >= 28 : age(x) < +f.seen))
      && (!q || about(x).toLowerCase().includes(q) || x.p?.email.toLowerCase().startsWith(q))), f.sort);
    f.page = Math.min(f.page, Math.max(1, Math.ceil(rows.length / PAGE)));
    const n = num(heads(rows)), deviceView = DEVICES.includes(f.who), hiddenPatterns = new Set(['patterns', 'done', 'knitted', 'bytes']), cols = columns.filter((c) => !view.off.includes(c.k) && (!view.hidePatterns || !hiddenPatterns.has(c.k))), also = num(rows.reduce((s, x) => s + (counts(x) ? 0 : x.g.n), 0));
    $$('input', picks).forEach((c) => { c.checked = !view.off.includes(c.name); });
    $('#every', el).disabled = !view.off.length;
    const only = narrowed(f), mark = $('#on', el);
    mark.textContent = only.length;
    mark.hidden = !only.length;
    $('#top', el).innerHTML = html`${deviceView ? html`기기 <b>${n}</b>대` : html`사용자 <b>${n}</b>명${f.who === 'all' ? html` <span class="muted small crowd">${crowd(rows).text}</span>` : ''}`}${ga.sample ? html` ${badge('예시', 'sample')}` : ''}
      ${only.length ? html`<span class="only">${only.join(' · ')}</span>` : ''}`.s;
    $('#beside', el).innerHTML = beside && lines.some((x) => beside(x) && !counts(x)) ? html`<label class="check"><input type="checkbox" ${view.signed ? raw('checked') : ''}>로그인한 기기도 함께 보기${view.signed ? ` (${also}대)` : ''}</label>`.s : '';
    $('#why', el).innerHTML = String(emptyCells(rows, cols, from, f.sort.key, d.seenStarts));
    wide.innerHTML = html`<table class="tbl tbl-wide tbl-people"><caption class="sr-only">사용자별 ${cols.map((c) => c.label).join(', ')}</caption>
      <thead><tr><th scope="col" class="l" data-sort="title">사용자</th>${cols.map((c) => html`<th scope="col" ${c.still ? '' : raw(`data-sort="${c.k}"`)}>${c.label}</th>`)}</tr></thead>
      <tbody>${rows.length ? rows.slice((f.page - 1) * PAGE, f.page * PAGE).map((x) => html`<tr class="link" data-href="${hrefOf(x)}">${nameCell(x)}${cols.map((c) => html`<td class="${c.k === 'patterns' ? 'pattern-cell' : c.r ? 'r' : 'num'}">${cellOf(c, x, from ? 0 : d.seenStarts)}</td>`)}</tr>`)
      : html`<tr class="tbl-empty"><td colspan="${cols.length + 1}">${lines.length ? empty('조건에 맞는 사용자가 없어요', '', 'search') : empty('아직 사용자가 없어요', '', 'users')}</td></tr>`}</tbody>
      ${rows.length ? html`<tfoot><tr><td class="l">합계 (${n}${deviceView ? '대' : '명'})</td>${cols.map((c) => html`<td class="r">${c.sum ? c.sum(sum(summed(rows, c, f.who, from), c.k)) : ''}</td>`)}</tr></tfoot>` : ''}</table>`.s;
    bindSort($('table', wide), f.sort, () => { f.page = 1; draw(); });
    $$('tr.link', wide).forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a')) location.hash = tr.dataset.href; }));
    if (cols.some((c) => c.k === 'patterns')) {
      rows.slice((f.page - 1) * PAGE, f.page * PAGE).forEach((x) => {
        const p = x.p, first = p?.list?.find((pattern) => pattern.backedUp);
        if (first) showAutomaticPatternThumb(el, ctx.api, p.uid, first.id);
      });
    }
    $('#pg', el).replaceChildren(pager(rows.length, f.page, PAGE, (p) => { f.page = p; draw(); }));
    edge();
  }
  draw();
}
/** Somebody who came in the last seven days: an account made then, or a device of somebody without one first used then. Not the
 *  devices of who has an account (that one tells), nor one on which the app was only installed again. */
export const isNew = (x, now = Date.now()) => !!x.first && now - x.first < 7 * DAY && (x.p ? true : !!WHO.guest[1](x) && !x.g.again);
const nameCell = (x) => html`<td class="l">${isNew(x) ? html`<span class="new-mark" title="${x.p ? '가입한' : '처음 쓴'} 지 7일이 안 됐어요">신규</span>` : ''}<a class="title-cell" href="${hrefOf(x)}">${x.title}</a>${x.p ? marks(x.p) : html`${many(x.g)}${reinstalled(x.g)}`}${sub(x.device || '기기 알 수 없음')}</td>`;
const marks = (p) => html`${p.admin ? html` ${badge('관리자', 'info')}` : ''}${p.test ? html` ${badge('테스트', 'gray')}` : ''}${p.closed ? html` ${badge('정지', 'danger')}` : ''}`;

async function account({ el, ctx, on, off, again }, uid) {
  const crumbs = [['사용자별 현황', '#/people']];
  ctx.setHead({ title: '사용자 상세', crumbs: [...crumbs, ['사용자 상세']] });
  el.innerHTML = loading().s;
  let d, p, records = null, failed = null, history = null, ga = null;
  try {
    const read = await readUsers(ctx);
    d = read.d; history = read.history.get(uid) || null; ga = read.ga;
    p = d.people.find((x) => x.uid === uid);
    try { records = await ctx.api.recordsOf(uid); } catch (e) { failed = e; }
  } catch (e) { if (on()) el.innerHTML = errorBox(e).s; return; }
  if (!on()) return;
  const back = html`<a class="back-link" href="#/people">목록으로</a>`;
  if (!p) { el.innerHTML = html`${back}${empty('이 사용자를 찾지 못했어요', '탈퇴했거나, 서버에 남은 기록이 없는 계정이에요.', 'users')}`.s; return; }
  ctx.setHead({ title: p.title, desc: `UID ${uid}`, crumbs: [...crumbs, [p.title]],
    actions: html`${marks(p)}${p.nickname ? html`<a class="btn btn-tertiary" href="#/users/${encodeURIComponent(uid)}">마켓 활동 보기</a>` : ''}` });
  const time = (t) => (t ? html`<span class="num">${dateTime(t)}</span> <span class="muted small">${since(t)}</span>` : muted('—')), none = muted(d.accounts === 'ok' ? '없음' : '—');
  const list = p.list.slice().sort((a, b) => b.knitted - a.knitted || b.done - a.done);

  el.innerHTML = html`${back}<div class="stack">
    ${p.admin ? '' : p.marked ? fold('테스트 계정으로 표시한 계정이에요', html`<p>사용자 수와 목록, 결제 합계에서 빠져 있어요. 맨 위 '테스트 계정 수치'를 켜면 다시 들어가요.</p>
        <button class="btn btn-tertiary btn-sm" type="button" id="mark-account" data-on="0">표시 해제</button>`)
    : p.test ? fold('테스트 계정이에요', html`<p>마켓 활동 화면에서 표시한 계정이라, 거기서 풀 수 있어요.</p>`)
    : fold('운영자나 테스터의 계정인가요?', html`<p>테스트 계정으로 표시하면 사용자 수와 목록, 결제 합계에서 빠져요. 이용권과 앱에서 보이는 것은 그대로예요.</p>
        <button class="btn btn-tertiary btn-sm" type="button" id="mark-account" data-on="1">테스트 계정으로 표시</button>`)}
    ${d.accounts === 'ok' ? '' : html`<div class="notice notice-warn"><p>서버에 Firebase 계정 목록을 읽는 권한이 없어서 가입일, 이메일, 이름, 마지막 로그인을 아직 알 수 없어요. 최근 접속은 도안을 동기화한 시각이에요.</p></div>`}
    <dl class="stats box" style="margin:0;border-radius:var(--radius);overflow:hidden">
      <div><dt>가입일</dt><dd>${date(p.joined)}</dd></div><div><dt>최근 접속</dt><dd>${ago(p.last)}</dd></div>
      ${view.hidePatterns ? '' : html`<div><dt>도안</dt><dd>${num(p.patterns)}개</dd></div><div><dt>뜬 단</dt><dd>${num(p.done)}단</dd></div>`}
    </dl>
    <div class="cols">
      <section class="box"><div class="box-head"><h2>Firebase 계정</h2><span class="desc">Firebase Authentication에 저장된 계정 정보</span></div>
        <div class="box-body"><dl class="dl">
          <dt>로그인 방법</dt><dd>${p.logins.length ? logins(p.logins) : muted('—')}</dd>
          <dt>이메일</dt><dd>${p.email || none}</dd><dt>이메일 확인</dt><dd>${p.emailVerified ? '완료' : p.email ? '미확인' : none}</dd>
          <dt>전화번호</dt><dd>${p.phone || none}</dd><dt>이름</dt><dd>${p.name || none}</dd><dt>프로필 사진 주소</dt><dd class="small">${p.photo || none}</dd>
          <dt>연결된 제공자</dt><dd>${p.providers?.length ? p.providers.map((x) => `${x.id}${x.rawId ? ` · ID ${x.rawId}` : ''}${x.federatedId ? ` · 연결 ID ${x.federatedId}` : ''}${x.screenName ? ` · ${x.screenName}` : ''}${x.email ? ` · ${x.email}` : ''}${x.name ? ` · ${x.name}` : ''}${x.phone ? ` · ${x.phone}` : ''}${x.photo ? ` · 사진 ${x.photo}` : ''}`).join(' / ') : none}</dd>
          <dt>닉네임</dt><dd>${p.nickname || muted('프로필을 만들지 않았어요')}</dd>
          <dt>가입</dt><dd>${time(p.authCreated || p.joined)}</dd><dt>마지막 로그인</dt><dd>${time(p.authLogin || p.signedIn)}</dd>
          <dt>인증 토큰 갱신</dt><dd>${time(p.authRefresh)}</dd><dt>최근 접속</dt><dd>${time(p.last)}</dd><dt>계정 상태</dt><dd>${p.closed ? '사용 중지' : '사용 가능'}</dd>
          ${d.seenFrom ? '' : html`<dt>사용 시간</dt><dd class="muted">계정별로는 아직 기록하지 않아요</dd>`}
          <dt>UID</dt><dd class="num small">${uid}</dd></dl></div></section>
      <section class="box"><div class="box-head"><h2>Firebase 프로필</h2><span class="desc">공개 프로필과 계정이 직접 입력한 판매자 정보</span></div><div class="box-body"><dl class="dl">
        <dt>역할 · 레벨</dt><dd>${p.role || none}${p.level ? ` · ${p.level}` : ''}</dd><dt>소개</dt><dd>${p.bio || none}</dd>
        <dt>관심 분야</dt><dd>${p.interests?.length ? p.interests.join(' · ') : none}</dd>
        <dt>링크</dt><dd>${Object.keys(p.links || {}).length ? Object.entries(p.links).map(([k, v]) => `${k}: ${v}`).join(' · ') : none}</dd>
        <dt>프로필 사진 주소</dt><dd class="small">${p.profilePhoto || none}</dd><dt>프로필 생성 · 수정</dt><dd>${time(p.profileCreated)} · ${time(p.profileUpdated)}</dd>
        <dt>마케팅 수신 동의</dt><dd>${p.marketingOptIn === true ? '동의' : p.marketingOptIn === false ? '미동의' : none}</dd>
        <dt>판매자 유형 · 상호</dt><dd>${p.sellerType || none}${p.businessName ? ` · ${p.businessName}` : ''}</dd>
        <dt>판매자 연락 이메일</dt><dd>${p.contactEmail || none}</dd><dt>판매자 약관 동의 시각</dt><dd>${p.creatorTermsAt || none}</dd>
      </dl></div></section>
      ${view.hidePatterns ? '' : html`<section class="box"><div class="box-head"><h2>도안 보관함</h2><span class="desc">서버에 동기화된 기록</span></div>
        <div class="box-body"><dl class="dl">
          <dt>이용권</dt><dd>${p.tier === 'free' ? TIER.free : badge(TIER[p.tier] || p.tier, 'info')}${p.until ? html` <span class="muted small num">${date(p.until)}까지</span>` : ''}${p.term ? html` <span class="muted small">${{ monthly: '월간', yearly: '연간' }[p.term] || p.term} 구독</span>` : ''}</dd>
          <dt>도안</dt><dd>${num(p.patterns)}개 <span class="muted small">완성 ${num(p.finished)}개</span></dd>
          <dt>뜬 단</dt><dd>${num(p.done)}단 <span class="muted small">${num(p.rows)}단 중</span></dd>
          <dt>PDF 백업</dt><dd>${p.files ? html`${num(p.files)}개 <span class="muted small">${bytes(p.bytes)}</span>` : muted('없음')}</dd>
          ${p.backups?.length ? html`<dt>백업 파일</dt><dd>${p.backups.map((f) => html`<div class="nowrap"><span class="num small">${f.id}</span> · ${bytes(f.bytes)} · ${f.uploaded ? dateTime(f.uploaded) : '시각 없음'} <button type="button" class="btn btn-tertiary btn-sm" data-download-pattern="${f.id.replace(/\.pdf$/i, '')}">PDF 받기</button></div>`.s).join('')}</dd>` : ''}
          <dt>마지막 뜨개</dt><dd>${time(p.knitted)}</dd><dt>마지막 동기화</dt><dd>${time(p.synced)}</dd></dl></div></section>`}
    </div>
    ${d.seenFrom || history ? html`<section class="box"><div class="box-head"><h2>접속 기록</h2><span class="desc">${history ? history.confidence === 'estimated' ? '활동 시각과 로그인 방식으로 GA 기기를 추정했어요' : '로그인 시각과 GA 기기 기록을 연결했어요' : `${date(d.seenFrom)}부터`}</span></div><div class="box-body flush" id="use"></div></section>` : ''}
    ${view.hidePatterns ? '' : html`<section class="box"><div class="box-head"><h2>사용자 도안 · 진행</h2><span class="desc">동기화된 도안 이름, 미리보기와 서버 PDF 백업</span></div>
      <div class="box-body flush tbl-wrap">${list.length ? html`<table class="tbl"><caption class="sr-only">도안별 진행률과 마지막으로 뜬 시각</caption>
        <thead><tr><th scope="col" class="l">미리보기 · 도안 이름</th><th scope="col" class="l">진행</th><th scope="col">뜬 단</th><th scope="col">마지막 뜨개</th><th scope="col">상태</th><th scope="col">파일</th></tr></thead>
        <tbody>${list.map((x, i) => html`<tr><td class="l pattern-detail"><span class="pattern-thumb" data-pattern-thumb="${x.id}" aria-label="도안 썸네일"></span><span class="pattern-title"><strong>${x.name || `도안 ${i + 1}`}</strong>${sub(x.id)}</span></td>
          <td class="l"><span class="rmini"><span style="width:${x.rows ? (x.done / x.rows) * 100 : 0}%"></span></span> <span class="num">${x.rows ? `${Math.round((x.done / x.rows) * 100)}%` : '—'}</span></td>
          <td class="r">${x.rows ? html`${num(x.done)}<span class="sub">${num(x.rows)}단 중</span>` : muted('—')}</td><td class="num nowrap">${ago(x.knitted)}</td>
          <td>${x.finished ? badge('완성', 'success') : x.done ? badge('뜨는 중', 'info') : badge(x.rows ? '시작 전' : '차트 없음', 'gray')}</td>
          <td class="file-actions">${x.backedUp ? html`<button type="button" class="btn btn-tertiary btn-sm" data-download-pattern="${x.id}">PDF 받기</button>` : muted(x.pdf ? '백업 파일 없음' : '서버 백업 없음')}</td></tr>`)}</tbody></table>` : empty('서버에 동기화된 도안이 없어요', '도안이 기기에만 있거나 아직 넣지 않았어요.')}</div></section>`}
    <section class="box"><div class="box-head"><h2>구매 · 문의</h2></div><div class="box-body">${failed ? errorBox(failed) : recordsOf(records)}</div></section>
  </div>`.s;
  $('#mark-account', el)?.addEventListener('click', async (e) => {
    const yes = e.currentTarget.dataset.on === '1';
    e.currentTarget.disabled = true;
    try {
      await ctx.api.markTestAccount(uid, yes);
      forgetPeople(); ctx.payments?.forget(); // both lists are read again with the mark
      toast(yes ? '테스트 계정으로 표시했어요' : '표시를 해제했어요');
      if (on()) again();
    } catch (err) { e.currentTarget.disabled = false; toast(`저장하지 못했어요: ${err.message}`, 'err', 6000); }
  });
  $$('[data-download-pattern]', el).forEach((button) => button.addEventListener('click', async () => {
    const id = button.dataset.downloadPattern, pattern = list.find((x) => x.id === id);
    if (!p.backups?.some((file) => file.id === `${id}.pdf`)) return;
    button.disabled = true;
    try {
      await ctx.api.downloadUserPattern(uid, id, pattern?.name || id);
    } catch (err) {
      toast(`PDF를 받지 못했어요: ${err.message}`, 'err', 6000);
    } finally {
      button.disabled = false;
    }
  }));
  $$('[data-pattern-thumb]', el).forEach(async (preview) => {
    try {
      const blob = await ctx.api.getUserPatternThumbnail(uid, preview.dataset.patternThumb);
      if (!el.contains(preview) || preview.dataset.objectUrl) return;
      const url = URL.createObjectURL(blob);
      preview.dataset.objectUrl = url;
      preview.replaceChildren(Object.assign(document.createElement('img'), { src: url, alt: '' }));
    } catch { /* Keep the upload placeholder when no thumbnail exists yet. */ }
  });
  if (!d.seenFrom && !history) return;
  const use = (names) => {
    $('#use', el).innerHTML = useOf(p, d.seenFrom || 0, names, history).s;
    const wide = $('#use .tbl-wrap', el); // on a phone not every column fits
    if (wide) off(sideways(wide)[1]);
  };
  use();
  use(soldAs(ga?.devices || []));
}
/** What the server has recorded, since [from], of how an account is used: nothing once its owner has switched it off. */
export function useOf(p, from, names, history = null) {
  if (!p.opens && !history && !p.place) return html`<div class="box-body">
    <div class="notice notice-gray"><p>${p.last > from ? 'Firebase 계정 활동은 확인되지만, Cloudflare 계정별 접속 기록은 아직 없어요.' : '서버 기록 시작일 뒤로 확인된 계정 활동이 없어요.'}</p>
      ${p.last > from ? html`<p>Firebase 토큰 갱신 ${p.authRefresh ? dateTime(p.authRefresh) : '—'} · 마지막 도안 동기화 ${p.synced ? dateTime(p.synced) : '—'}</p>
        <p>Firebase 인증과 도안 동기화에는 현재 기기의 언어·지역·화면 사용 시간이 포함되지 않아요. 지원되는 앱이나 웹에서 접속 기록을 켠 상태로 다시 접속해야 서버에 생겨요. 동의가 필요한 지역에서는 계정 사용자가 접속 기록을 직접 켜야 해요. 연결 가능한 단일 GA 기기도 찾지 못해 과거 시간을 연결하지 않았어요.</p>` : ''}
    </div></div>`;
  const none = muted('—'), devices = p.devices || [];
  const gaPlaces = (history?.device?.places || []).filter((x) => x.country || x.city);
  const place = p.place || gaPlaces[0] || null;
  const placeSource = p.place ? '서버 IP 추정' : gaPlaces.length ? '연결된 GA 기기 IP 추정' : '기록 없음';
  const seconds = p.seconds != null && history ? p.seconds + history.preStartSeconds : history?.seconds ?? p.seconds ?? null;
  const days = p.days != null && history ? p.days + history.preStartDays : history?.days ?? p.days ?? null;
  return html`<dl class="stats" style="margin:0;border-top:0"><div><dt>지역</dt><dd>${place ? placeName(place) : '알 수 없음'}${sub(placeSource)}</dd></div><div><dt>누적 사용 시간</dt><dd>${seconds == null ? '측정 전' : html`${duration(seconds)}${added(recentOf(p, history))}`}${history ? sub(p.seconds != null ? '과거 GA + 서버' : history.confidence === 'estimated' ? 'GA 추정 기기' : 'GA 로그인 기기') : ''}</dd></div>
      <div><dt>접속 횟수</dt><dd>${num(p.opens)}회</dd></div><div><dt>쓴 날</dt><dd>${num(days)}일 <span class="muted small" style="font-weight:400">${date(p.first)}부터</span></dd></div></dl>
    ${gaPlaces.length ? html`<div class="fold-in"><div class="tbl-wrap"><table class="tbl"><caption class="sr-only">연결된 GA 기기의 IP 추정 지역별 집계</caption><thead><tr><th scope="col" class="l">GA 기기 IP 추정 지역</th><th scope="col">접속 횟수</th><th scope="col">사용 시간</th></tr></thead><tbody>${gaPlaces.map((x) => html`<tr><td class="l">${placeName(x)}</td><td class="r">${num(x.count)}회</td><td class="r nowrap">${duration(x.seconds)}</td></tr>`)}</tbody></table></div><p class="muted small">GA 보고서 기간의 지역별 합계예요. 접속 경로나 현재 위치를 뜻하지 않아요.</p></div>` : ''}
    ${history ? html`<div class="fold-in">${fold('사용 시간을 계산한 방법', html`<p>${p.seconds != null ? '계정별 서버 기록이 시작된 뒤의 시간은 서버 측정값을 쓰고, 시작 전 시간은 연결된 GA 기기의 날짜별 기록에서 더해요.' : history.confidence === 'estimated' ? '마지막 활동 시각과 GA 기기의 마지막 활동 시간대가 한 시간 안에 있고, 로그인 제공자가 맞는 단일 기기 후보가 하나라 추정 연결했어요. 정확한 로그인 이벤트 연결보다 신뢰도가 낮으니 참고값으로 봐 주세요.' : 'Firebase 마지막 로그인 시각·방식과 GA 로그인 이벤트 시각·방식을 대조해 연결했어요. 최초 실행일·플랫폼·기종 기준으로 GA에 단일 기기 기록만 있는 경우에만 연결합니다.'} 과거 GA 구간은 추정치예요.</p>`)}</div>` : seconds == null ? html`<div class="notice notice-gray"><p>로그인 시각과 GA 기기 기록이 맞는 경우 다음 대조 때 연결돼요.</p></div>` : ''}
    <div class="tbl-frame"><div class="tbl-wrap"><table class="tbl"><caption class="sr-only">쓴 기기와 마지막으로 쓴 때</caption>
      <thead><tr><th scope="col" class="l">기기</th><th scope="col">운영체제</th><th scope="col">앱 버전</th><th scope="col">언어</th><th scope="col">사용 시간</th><th scope="col">마지막 접속</th><th scope="col">마지막 보고</th></tr></thead>
      <tbody>${devices.map((d) => [d, recordedAs(d, names)]).map(([d, g]) => html`<tr><td class="l nowrap">${g ? deviceName(g) : d.model || PHONE}${sub(g ? g.model !== deviceName(g) && g.model : '')}</td>
        <td class="nowrap">${d.os || (g ? systemOf(g) : none)}</td><td>${d.app || none}</td><td class="nowrap">${d.lang ? languageName(d.lang) : none}</td><td class="r nowrap">${d.seconds != null ? duration(d.seconds) : none}</td><td class="num nowrap">${ago(d.last)}</td><td class="num nowrap">${d.reported ? ago(d.reported) : none}</td></tr>`)}</tbody></table></div></div>
    ${p.counts?.length ? html`<div class="fold-in">${fold('최근 저장된 사용 시간 구간', html`<p>서버가 보관 중인 최근 ${p.counts.length}개 구간입니다. 시각은 각 구간을 시작한 기기 시각으로 기록됐어요.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">구간 시작</th><th scope="col">사용 시간</th></tr></thead><tbody>${p.counts.map((c) => html`<tr><td class="num">${dateTime(c.from)}</td><td class="r">${duration(c.seconds)}</td></tr>`)}</tbody></table></div>`)}</div>` : ''}`;
}
function recordsOf({ purchases, inquiries }) {
  if (!purchases.length && !inquiries.length) return muted('구매와 문의 기록이 없어요');
  const kind = { pattern: '도안', subscription: '이용권', buttons: '버튼' };
  return html`<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">구매와 문의 기록</caption><thead><tr><th scope="col" class="l">내용</th><th scope="col">종류</th><th scope="col">금액 · 상태</th><th scope="col">시각</th></tr></thead><tbody>
    ${purchases.map((x) => html`<tr><td class="l">${x.title || kind[x.kind] || '구매'}</td><td>${kind[x.kind] || '구매'}</td><td>${won(x.price)}${x.method === 'test' ? html` ${badge('테스트', 'gray')}` : ''}${x.refunded ? html` ${badge('환불', 'gray')}` : ''}</td><td class="num nowrap">${dateTime(x.at)}</td></tr>`)}
    ${inquiries.map((x) => html`<tr><td class="l"><a href="#/inquiries/${encodeURIComponent(x.id)}">${x.subject || '(제목 없음)'}</a></td><td>문의</td><td>${statusBadge(x.status)}</td><td class="num nowrap">${dateTime(ms(x.updatedAt))}</td></tr>`)}</tbody></table></div>`;
}

// ---------- a device ----------
const systemOf = (g) => (g.fam === 'web' || g.fam === 'local' ? PLATFORM_LABEL.web : `${g.platform}${g.version ? ` ${g.version}` : ''}`);
const many = (g) => html`${g.n > 1 ? html` ${badge(`${num(g.n)}대`, 'gray')}` : ''}${g.marked ? html` ${badge('테스트 표시', 'gray')}` : ''}`;
const reinstalled = (g) => (g.again ? html` ${badge(g.n > 1 ? `재설치 ${num(g.again)}대` : '재설치', 'warn')}` : '');
const signedIn = (g) => (g.logins.length ? logins(g.logins) : g.signedIn ? badge('로그인', 'gray') : muted('비로그인'));
/** 어제 21시대 · 12월 25일 17시대: GA's rows are asked for by the hour. Of a mere visit only the day is known. */
function hourAgo(hour, now = Date.now()) {
  if (!hour) return '—';
  const day = hour.slice(0, 8), when = day === kstDay(now) ? '오늘' : day === kstDay(now - DAY) ? '어제' : `${+hour.slice(4, 6)}월 ${+hour.slice(6, 8)}일`;
  return hour.length > 8 ? `${when} ${+hour.slice(8, 10)}시대` : when;
}

function gaError(e) {
  const ex = explain(e);
  return html`<div class="notice notice-danger" role="alert"><strong>${icon('info')} ${ex.title}</strong><ol>${ex.steps.map((s) => html`<li>${s}</li>`)}</ol>
    <p class="small muted">오류 내용 (HTTP ${e.status || '—'}): ${e.message}</p></div>`;
}

async function device({ el, ctx, on, off, again }, key) {
  const crumbs = [['사용자별 현황', '#/people']];
  ctx.setHead({ title: '기기 상세', crumbs: [...crumbs, ['기기 상세']] });
  el.innerHTML = loading('GA에서 기기별 기록을 불러오는 중이에요').s;
  let ga;
  try { ga = await getDevices(ctx); } catch (e) { if (on()) el.innerHTML = gaError(e).s; return; }
  if (!on()) return;
  const g = ga.devices.find((x) => x.key === key), period = '2026년 12월 5일부터';
  const back = html`<a class="back-link" href="#/people">목록으로</a>`;
  if (!g) { el.innerHTML = html`${back}${empty('이 기기의 기록이 없어요', '', 'phone')}`.s; return; }
  const name = deviceName(g), used = Object.keys(g.days).sort();
  ctx.setHead({ title: name, desc: `${systemOf(g)}${g.app ? ` · 앱 ${g.app}` : ''}`, crumbs: [...crumbs, [name]], actions: html`${many(g)}${reinstalled(g)} ${badge(CLASSES[g.cls].label, g.cls === 'real' ? 'success' : 'gray')}` });

  // every day from the first one shown to today
  const days = [];
  for (let t = fromKst(used[0]); t && t <= Date.now(); t += DAY) {
    const s = kstDay(t);
    days.push({ label: `${+s.slice(4, 6)}.${+s.slice(6, 8)}`, full: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`, value: Math.round((g.days[s]?.seconds || 0) / 6) / 10 });
  }
  const rows = (o, k) => Object.entries(o).map(([n, v]) => ({ name: n, ...v })).sort((a, b) => b[k] - a[k]);
  const did = rows(g.events, 'count').filter((e) => e.count && !AUTOMATIC.has(e.name)), screens = rows(g.screens, 'views').filter((s) => s.views);
  const small = (heads, list, cells, none) => (list.length ? html`<table class="tbl"><thead><tr>${heads.map((h, i) => html`<th scope="col" class="${i ? '' : 'l'}">${h}</th>`)}</tr></thead><tbody>${list.map((x) => html`<tr>${cells(x)}</tr>`)}</tbody></table>` : empty(none));

  el.innerHTML = html`${back}<div class="stack">
    ${g.marked ? fold('테스트 기기로 표시한 기기예요', html`<p>대시보드와 사용자 수의 실사용 숫자에서 빠져 있어요. 맨 위 '테스트 계정 수치'를 켜면 다시 들어가요.</p>
        <button class="btn btn-tertiary btn-sm" type="button" id="mark" data-on="0">표시 해제</button>`)
    : g.cls === 'real' ? fold('운영자나 테스터의 기기인가요?', html`<p>테스트 기기로 표시하면 대시보드와 사용자 수의 실사용 숫자에서 빠져요. GA는 누구의 기기인지 몰라서 직접 표시해야 해요.${g.n > 1 ? ` 같은 날 처음 쓴 같은 기종 ${num(g.n)}대가 함께 표시돼요.` : ''}</p>
        <button class="btn btn-tertiary btn-sm" type="button" id="mark" data-on="1">테스트 기기로 표시</button>`) : ''}
    ${g.n > 1 ? fold(html`${g.fam === 'local' ? 'localhost를 연 브라우저' : '같은 날 처음 쓴 같은 기종'} <b>${num(g.n)}대</b>예요`, html`<p>GA가 한 대씩 나눠 주지 않아 함께 보여요. 아래 숫자는 ${num(g.n)}대를 더한 값이에요.</p>`) : ''}
    <dl class="stats box" style="margin:0;border-radius:var(--radius);overflow:hidden">
      <div><dt>사용 시간</dt><dd>${duration(g.seconds)}</dd></div><div><dt>접속 횟수</dt><dd>${num(g.sessions)}회</dd></div>
      <div><dt>쓴 날</dt><dd>${num(used.length)}일</dd></div><div><dt>쓴 날 하루 평균</dt><dd>${duration(g.seconds / Math.max(1, used.length))}</dd></div>
    </dl>
    <section class="box"><div class="box-head"><h2>날짜별 사용 시간</h2><span class="desc">${period} · 분</span>${ga.sample ? html`<div class="right">${badge('예시 데이터', 'sample')}</div>` : ''}</div><div class="box-body"><div id="use"></div></div></section>
    <div class="cols">
      <section class="box"><div class="box-head"><h2>기기</h2></div><div class="box-body"><dl class="dl">
        <dt>기종</dt><dd>${name}${g.model && g.model !== name ? html` <span class="muted small">${g.model}</span>` : ''}</dd>
        <dt>운영체제</dt><dd>${g.fam === 'app' || g.fam === 'virtual' ? `${g.platform} ${g.version}` : g.os || muted('—')}</dd>
        <dt>${g.app ? '앱 버전' : '웹 주소'}</dt><dd>${g.app || g.host || muted('—')}</dd>
        <dt>언어</dt><dd>${languageNames(g).join(', ') || muted('—')}</dd>
        <dt>지역</dt><dd>${g.places.length ? g.places.slice(0, 5).map(placeName).join(', ') : muted('—')}</dd>
        <dt>로그인</dt><dd>${signedIn(g)}</dd>
        <dt>처음 접속</dt><dd class="num">${gaDay(g.born || g.firstDay)}${g.born && g.n === 1 && g.starts.length === 1 ? ` ${g.born.slice(8, 10)}:${g.born.slice(10)}` : ''}</dd>
        <dt>최근 접속</dt><dd class="num">${hourAgo(g.hour)}</dd>
        <dt>분류</dt><dd>${CLASSES[g.cls].label}${g.why ? html`<br><span class="muted small">${g.why}</span>` : ''}</dd>
        ${g.again ? html`<dt>재설치</dt><dd>${g.n > 1 ? `${num(g.n)}대 가운데 ${num(g.again)}대는 ` : ''}같은 기종이 앱을 지운 지 사흘 안에 같은 지역에서 새로 나타났어요. 같은 휴대폰으로 보여요.</dd>` : ''}</dl></div></section>
      <section class="box"><div class="box-head"><h2>한 일</h2><span class="desc">${period}</span></div><div class="box-body flush tbl-wrap">
        ${small(['이벤트', '횟수'], did, (e) => html`<td class="l">${EVENT_LABEL[e.name] || e.name}<span class="sub">${e.name}</span></td><td class="r">${num(e.count)}</td>`, '화면을 열어 본 것 말고는 한 일이 없어요')}</div></section>
    </div>
    <section class="box"><div class="box-head"><h2>본 화면</h2><span class="desc">${period}</span></div><div class="box-body flush tbl-wrap">
      ${small(['화면', '조회수', '머문 시간'], screens, (s) => html`<td class="l">${SCREEN_LABEL[s.name] || s.name}</td><td class="r">${num(s.views)}</td><td class="r nowrap">${duration(s.seconds)}</td>`, '화면 조회 기록이 없어요')}</div></section>
  </div>`.s;
  if (days.length) off(lineChart($('#use', el), days, { unit: '분', label: '날짜별 사용 시간' }));
  $('#mark', el)?.addEventListener('click', async (e) => {
    const yes = e.currentTarget.dataset.on === '1';
    e.currentTarget.disabled = true;
    try {
      await ctx.api.markTestDevice(g.key, yes);
      keptMarks = null; // read again: another admin may have marked one meanwhile
      toast(yes ? '테스트 기기로 표시했어요' : '표시를 해제했어요');
      if (on()) again();
    } catch (err) { e.currentTarget.disabled = false; toast(`저장하지 못했어요: ${err.message}`, 'err', 6000); }
  });
}
