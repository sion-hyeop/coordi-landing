// Made-up devices for the preview and for when Google Analytics can't be reached, in the form GA answers in
// (see buildDevices): the screens go through the same sums as with the real ones. No real device is in here.
import { DAY, KEYS, PLACES, kstDay } from './devices.js';

const KR = (city) => ['KR', city, 'Korean'];
const SITE = ['web', 'coordi.dev'];
// [kind of traffic, key after its first day, first seen (days ago), devices, {the rest}]
//   on: days used, one device each · min: minutes a day · add: patterns · rows: rows checked · plan: looked at the plans, wanted one, has one
//   fail: what did not work out [event, source, reason, times]
const DEVICES = [
  ['app', ['iOS', 'iPhone18,1'], 26, 1, { called: ['Apple', 'iPhone 17 Pro'], at: KR('Seoul'), app: '1.4.2', was: '1.4.1', os: '27.1', on: 19, min: 41, add: 6, rows: 512, done: 2, login: 'apple', tools: 34, ink: 60, plan: [3, 1, 1] }],
  ['app', ['Android', 'SM-A556N'], 24, 1, { called: ['Samsung', 'SM-A556N', 'Galaxy A55'], at: KR('Daejeon'), app: '1.4.0', os: '17', on: 9, stop: 8, min: 18, add: 3, rows: 120, login: 'google', tools: 9, removed: true }],
  ['app', ['Android', 'SM-A556N'], 7, 1, { called: ['Samsung', 'SM-A556N', 'Galaxy A55'], at: KR('Daejeon'), app: '1.4.2', os: '17', on: 6, min: 22, add: 2, rows: 96, login: 'google', tools: 12, ink: 14 }],
  ['app', ['iOS', 'iPad15,3'], 20, 1, { called: ['Apple', 'iPad Air (11-inch) (7th gen)'], at: KR('Suwon-si'), app: '1.4.2', was: '1.4.0', os: '27.1', on: 14, min: 55, add: 9, rows: 701, done: 3, login: 'google', tools: 51, ink: 130, plan: [2, 2], fail: [['purchase_end', 'pattern_limit', 'cancelled', 1, 'monthly'], ['purchase_end', 'header', 'priceChanged', 1, 'yearly']] }],
  ['app', ['iOS', 'iPhone17,3'], 15, 1, { called: ['Apple', 'iPhone 16'], at: KR('Daegu'), app: '1.4.1', os: '27.0', on: 5, min: 12, add: 2, rows: 44, tools: 3, fail: [['login_fail', 'google', 'cancelled', 2], ['paywall_blocked', 'header', 'signIn', 1]] }],
  ['app', ['Android', 'SM-S921N'], 13, 1, { called: ['Samsung', 'SM-S921N', 'Galaxy S24'], at: KR('Incheon'), app: '1.4.2', os: '16', on: 7, min: 26, add: 4, rows: 208, login: 'kakao', tools: 18, ink: 22, plan: [1] }],
  ['app', ['iOS', 'iPhone14,4'], 11, 1, { called: ['Apple', 'iPhone 13 mini'], at: ['JP', 'Osaka', 'Japanese'], app: '1.4.1', os: '26.4', on: 4, min: 15, add: 1, rows: 37 }],
  ['app', ['iOS', 'iPhone15,4'], 6, 2, { called: ['Apple', 'iPhone 15'], at: KR('Seongnam-si'), app: '1.4.2', os: '27.1', on: 5, min: 9, add: 2, rows: 18, login: 'apple' }],
  ['app', ['Android', 'SM-F766N'], 3, 1, { called: ['Samsung', 'SM-F766N', 'Galaxy Z Flip7'], at: KR('Jeju-si'), app: '1.4.2', os: '16', on: 3, min: 14, add: 1, rows: 25, login: 'google', tools: 4, fail: [['pattern_add_fail', 'file', 'locked', 1], ['pattern_no_chart', 'file', '', 1]] }],
  ['app', ['iOS', 'iPhone15,2'], 2, 1, { called: ['Apple', 'iPhone 14 Pro'], at: KR('Seoul'), app: '1.4.2', os: '26.5', on: 1, min: 2 }],
  ['virtual', ['iOS', 'arm64', 'KR'], 18, 6, { at: KR('Daejeon'), app: '1.4.2', os: '27.1', on: 16, min: 64, add: 21, rows: 88, login: 'google', tools: 20 }],
  ['virtual', ['Android', 'sdk_gphone64_arm64', 'KR'], 16, 4, { at: KR('Daejeon'), app: '1.4.2', os: '16', on: 9, min: 31, add: 8, rows: 30 }],
  ['virtual', ['Android', 'sdk_gphone64_arm64', 'US'], 5, 2, { at: ['US', 'Atlanta', 'English'], app: '1.4.2', os: '16', on: 2, min: 9, add: 1 }],
  ['app', ['iOS', 'iPhone17,1'], 5, 1, { called: ['Apple', 'iPhone 16 Pro'], at: ['US', 'Cupertino', 'English'], app: '1.4.2', os: '27.1', on: 1, min: 3 }],
  ['app', ['Android', 'OnePlus8Pro'], 9, 3, { called: ['OnePlus', 'IN2025', '8 Pro'], at: ['(not set)', '(not set)', 'English'], app: '1.4.1', os: '11', on: 3, min: 1 }],
  ['web', [...SITE, 'Chrome', 'Macintosh'], 12, 2, { at: KR('Seoul'), on: 6, min: 13, add: 2, rows: 31, login: 'google', acted: 1 }],
  ['web', [...SITE, 'Safari', 'iOS'], 4, 1, { at: KR('Gwangju'), on: 2, min: 8, add: 1, rows: 6, acted: 1 }],
  ['web', [...SITE, 'Chrome', 'Linux'], 10, 5, { at: ['US', 'Council Bluffs', 'English'], on: 5, min: 0 }],
  ['web', [...SITE, 'Firefox', 'Windows'], 8, 2, { at: ['FR', 'Paris', 'English'], on: 2, min: 0 }],
  ['local', ['web'], 14, 2, { at: KR('Daejeon'), on: 6, min: 20, add: 5, rows: 12 }],
];

export function sampleRows(now = Date.now()) {
  const raw = {};
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [fam, rest, ago, n, x] of DEVICES) {
    const day = (i) => kstDay(now - i * DAY), key = [...(fam === 'local' ? [] : [day(ago)]), ...rest].slice(0, KEYS[fam].length);
    const row = (part, d, m) => { ((raw[part] ||= {})[fam] ||= []).push({ d: [...key, ...d], m }); };
    // the first day, the last one and days between them
    const last = x.stop ?? Math.min(ago, Math.floor(rnd() * 3)), span = ago - last, count = Math.max(1, Math.round(x.on / n));
    const used = [...new Set(Array.from({ length: count }, (_, i) => ago - Math.round((span * i) / Math.max(1, count - 1))))];
    let sessions = 0, seconds = 0;
    used.forEach((i, at) => {
      const users = at === 0 ? n : 1, here = users + (x.min > 10 ? Math.round(rnd() * 2) : 0), sec = Math.round(x.min * 60 * users * (0.6 + rnd() * 0.8));
      sessions += here; seconds += sec;
      row('days', [day(i)], [users, here, sec]);
      // whoever has a version before this one (was) came to this one three days ago
      if (fam === 'app' && x.app) row('versions', [day(i), x.was && i > 3 ? x.was : x.app], [users]);
      row('hours', [day(i) + String(i ? 9 + Math.floor(rnd() * 13) : 0).padStart(2, '0')], [here * 9]);
    });
    row('base', ['period'], [n, n, sessions, seconds]);
    if (last < 7) row('base', ['week'], [ago < 7 ? n : 1, ago < 7 ? n : 0, sessions, seconds]);
    if (x.acted) row('acted', [], [x.acted]);
    for (let i = 0; i < n; i++) row('births', [`${day(ago)}${String(9 + i).padStart(2, '0')}${12 + i * 7}`], [1]);
    if (x.removed) row('gone', [`${day(last)}2230`], [1]);
    if (x.login) row('logins', [x.login], [1]);
    if (x.called) row('names', [x.called[0], x.called[1], x.called[2] || '(not set)'], [sessions * 12]);

    const did = Math.max(1, Math.min(n, x.acted || n));
    const events = { [fam === 'web' || fam === 'local' ? 'first_visit' : 'first_open']: [n, n], session_start: [sessions, n], screen_view: [sessions * 6, n], login: x.login && [1, 1],
      pattern_add: x.add && [x.add, did], pattern_open: x.add && [x.add * 7, did], row_done: x.rows && [x.rows, did], pattern_complete: x.done && [x.done, 1],
      tool_open: x.tools && [x.tools, 1], ink_stroke: x.ink && [x.ink, 1], app_remove: x.removed && [1, 1] };
    const detail = (name, source, reason, times, plan = '') => { if (times) row('details', [name, source, plan, reason], [times]); };
    ['paywall_open', 'purchase_start', 'purchase_done'].forEach((name, i) => {
      const times = x.plan?.[i];
      events[name] = times && [times, 1];
      if (i) detail(name, 'pattern_limit', '', times, 'yearly'); else if (times) { detail(name, 'header', '', times - 1); detail(name, 'pattern_limit', '', 1); }
    });
    for (const [name, source, reason, times, plan] of x.fail || []) { events[name] = [(events[name]?.[0] || 0) + times, 1]; detail(name, source, reason, times, plan); }
    if (x.add) { detail('pattern_add', 'file', '', x.add - Math.floor(x.add / 3)); detail('pattern_add', 'share', '', Math.floor(x.add / 3)); }
    for (const [name, v] of Object.entries(events)) if (v) row('events', [name], v);
    const screens = { home: [sessions * 3, n, seconds * 0.15], viewer: x.add && [x.add * 9, did, seconds * 0.55], viewer_count: x.tools && [x.tools, 1, seconds * 0.12],
      viewer_ink: x.ink && [Math.ceil(x.ink / 6), 1, seconds * 0.1], me: x.login && [4, 1, seconds * 0.05], login: x.login && [2, 1, 20] };
    for (const [name, v] of Object.entries(screens)) if (v) row('screens', [name], v.map(Math.round));
    const custom = { count: x.tools * 0.6, ink: x.tools * 0.3, pen: x.ink * 0.7, hl: x.ink * 0.3, button: x.rows * 0.6, slide: x.rows * 0.4 };
    for (const [name, v] of Object.entries(custom)) if (v) row('custom', name === 'button' || name === 'slide' ? ['', name] : [name, ''], [Math.ceil(v)]);
    const [countryId, city, language] = x.at, at = { countryId, city, language, appVersion: x.app, operatingSystemVersion: x.os };
    if (PLACES[fam]) row('places', PLACES[fam].map((name) => at[name]), [seconds, sessions * 12]);
  }
  return raw;
}
