import test from 'node:test';
import assert from 'node:assert/strict';
import { cellOf, COLUMNS, columnsFor, connectHistory, crowd, dau, emptyCells, isNew, lastDay, lately, lineFor, lineOf, narrowed, readUsers, recentOf, sortLines, summed, timeSpent, todays, useOf, WHO } from '../app/views/people.js';
import { duration, nextSort } from '../app/ui.js';
import { sampleGa } from '../app/ga.js';
import { fromKst, kstDay, soldAs } from '../app/devices.js';
import { PREVIEW_SEED, PREVIEW_SEEN } from '../app/preview-data.js';

const ga = (await sampleGa('all')).devices, named = (p) => lineOf({ ...p, title: p.name || p.nickname, last: p.seen }, soldAs(ga));
const accounts = PREVIEW_SEED.people.map(named);
const devices = ga.filter((g) => g.n).map(lineFor);
const cell = (x, k) => { const c = COLUMNS.find((x) => x.k === k); return String((x.p ? c.p : c.g)?.(x) ?? '—').replace(/<[^>]+>/g, ' ').trim(); };
/** Without the blue line under a whole time. */
const whole = (x) => cell({ ...x, recent: null }, 'seconds');

test('a line has a field for every column that can be sorted, and a cell or a dash', () => {
  for (const x of [...accounts, ...devices]) {
    for (const c of COLUMNS) {
      if (!c.still) assert.ok(c.k in x, `${c.k} of ${x.title}`);
      assert.match(cell(x, c.k), /\S/, `${c.k} of ${x.title}`);
      assert.doesNotMatch(cell(x, c.k), /undefined|null|NaN|\[object/, `${c.k} of ${x.title}`);
    }
  }
});

test('town, first use, time and version are shown for devices, sign-up and e-mail for accounts', () => {
  const phone = devices.find((x) => x.device.startsWith('iPhone 17 Pro')), person = accounts[0];
  assert.equal(cell(phone, 'place'), '서울');
  for (const k of ['place', 'first', 'last', 'seconds', 'sessions', 'patterns', 'done', 'system', 'app', 'language']) assert.notEqual(cell(phone, k), '—', k);
  for (const k of ['joined', 'first', 'last', 'patterns', 'done', 'knitted', 'tier', 'bytes', 'email']) assert.notEqual(cell(person, k), '—', k);
  for (const k of ['place', 'seconds', 'system']) assert.equal(cell(person, k), '—', `${k} is not known of an account`);
});

test('a line begins with who it is, then on what device', () => {
  assert.equal(accounts[0].title, '김실타래');
  const device = (login, joined) => lineOf({ ...PREVIEW_SEED.people[0], title: 'x', logins: login, joined }).device;
  assert.equal(device(['apple'], Date.UTC(2026, 11, 27)), 'iPhone·iPad', 'the login with Apple is on iPhones and iPads only');
  assert.equal(device(['kakao'], Date.UTC(2026, 11, 20)), 'iPhone·iPad', 'so was the one with Kakao');
  assert.equal(device(['kakao'], Date.UTC(2026, 11, 27)), 'iPhone·iPad 또는 Android');
  assert.equal(device(['google'], Date.UTC(2026, 11, 27)), '', 'Google is everywhere');
  assert.ok(devices.every((x) => /사용자$|개발|심사|방문/.test(x.title) && x.device), 'GA knows no names');
});

const all = () => [...devices, ...accounts], latest = all().sort((a, b) => (b.last || 0) - (a.last || 0));
const inOrder = (list, key, dir) => list.every((x, i) => !i || (typeof x[key] === 'string' ? list[i - 1][key].localeCompare(x[key], 'ko') : list[i - 1][key] - x[key]) * dir <= 0);

test('sorting changes the order and nothing else', () => {
  for (const { k: key, still } of [{ k: 'title' }, ...COLUMNS]) {
    if (still) continue;
    for (const dir of [1, -1]) {
      const list = sortLines(all(), { key, dir });
      assert.equal(new Set(list).size, latest.length, `${key} ${dir}: every line once`);
      assert.ok(latest.every((x) => list.some((y) => (x.p ? y.p === x.p : y.g === x.g))), `${key} ${dir}`);
      assert.ok(inOrder(list.filter((x) => x[key] !== null), key, dir), `${key} ${dir}`);
    }
  }
});

test('what has a word on the column comes first and in order, what has none comes last, both ways', () => {
  for (const { k: key, still } of COLUMNS) {
    if (still) continue;
    for (const dir of [1, -1]) {
      const list = sortLines(all(), { key, dir }), known = list.filter((x) => x[key] !== null).length;
      assert.ok(known && list.slice(0, known).every((x) => x[key] !== null), `${key} ${dir}: nothing empty before the last value`);
      assert.ok(inOrder(list.slice(0, known), key, dir), `${key} ${dir}`);
      assert.deepEqual(list.slice(known), latest.filter((x) => x[key] === null).map((x) => list.find((y) => (x.p ? y.p === x.p : y.g === x.g))), `${key} ${dir}: the rest by the latest use`);
    }
  }
  const time = sortLines(all(), { key: 'seconds', dir: -1 });
  assert.equal(time[0].seconds, Math.max(...devices.map((x) => x.seconds)), 'the longest time is at the top');
});

test('a column is sorted from the highest, then from the lowest, then not at all', () => {
  const first = nextSort({ key: null, dir: -1 }, 'place'), second = nextSort(first, 'place'), third = nextSort(second, 'place');
  assert.deepEqual([first, second, third], [{ key: 'place', dir: -1 }, { key: 'place', dir: 1 }, { key: null, dir: -1 }]);
  assert.deepEqual(nextSort(second, 'joined'), { key: 'joined', dir: -1 }, 'another column begins anew');
  assert.deepEqual(sortLines(all(), third).map((x) => x.last), latest.map((x) => x.last), 'the latest use first again');
});

test('a kind of login has its accounts and the devices it was used on, which are not counted again', () => {
  for (const by of ['google', 'apple', 'kakao']) {
    const [, counts, beside] = WHO[by], on = devices.filter(beside);
    assert.equal(accounts.filter(counts).length, accounts.filter((x) => x.p.logins.includes(by)).length);
    assert.ok(on.length && on.every((x) => x.g.logins.includes(by) && x.place), `${by}: with their towns`);
    assert.equal(devices.filter(counts).length, 0);
  }
  assert.equal(WHO.guest[2], undefined);
});

test('the list and the dashboard count the same users: accounts, and the devices nobody signed in on', async () => {
  const ctx = { preview: true, includeTest: () => false, api: { listPeople: async () => ({ accounts: 'ok', people: structuredClone(PREVIEW_SEED.people) }) } };
  const { lines, failed, hidden } = await readUsers(ctx, true), all = crowd(lines);
  assert.deepEqual([failed.accounts, failed.devices], [undefined, undefined]);
  assert.equal(all.account, PREVIEW_SEED.people.length - hidden, 'admins and test accounts are left out');
  assert.equal(all.guest, devices.reduce((s, x) => s + (x.g.cls === 'real' ? x.guests : 0), 0), 'no simulators, no reviewers, no mere visits');
  assert.equal(all.all, all.account + all.guest);
  assert.equal(crowd(devices.filter((x) => WHO.signed[1](x) === x.g.n)).all, 0, 'a device somebody signed in on is not one more');
  const now = Date.now(), week = crowd(lately(lines, 7, now)).all, month = crowd(lately(lines, 28, now)).all;
  assert.ok(week <= month && month <= all.all);
  assert.equal(crowd(lately([{ ...accounts[0], last: now - 8 * 86400_000 }, { ...accounts[0], last: null }], 7, now)).all, 0);
});

test('who counts is told when the accounts or GA can not be read', async () => {
  const { lines, failed } = await readUsers({ preview: true, includeTest: () => false, api: { listPeople: async () => { throw new Error('offline'); } } }, true);
  assert.equal(failed.accounts.message, 'offline');
  assert.deepEqual([crowd(lines).account, crowd(lines).guest > 0], [0, true]);
});

// ---------- while the server records what the accounts are used on ----------
const HELD = ['place', 'seconds', 'daily', 'sessions', 'system', 'app', 'language'], text = (h) => String(h).replace(/<[^>]+>/g, '');
const seen = PREVIEW_SEEN.people.map(named), who = (uid) => seen.find((x) => x.uid === uid);

test('an account has its town, time, opens and versions, and its device under the name', () => {
  const x = who('u1');
  assert.deepEqual(HELD.map((k) => cell(k === 'seconds' ? { ...x, recent: null } : x, k).replace(/\s+/g, ' ')), ['서울', '7시간 30분', '50분', '31회 9일 동안', 'iOS 27.2', '1.4.4', '한국어']);
  assert.equal(x.device, 'iPhone 17 Pro · iOS 27.2 외 1대');
  assert.equal(who('u3').device, 'Galaxy S24 · Android 16');
  assert.equal(who('u6').device, 'Whale (Windows) · 웹');
  assert.equal(who('u3').place, '부산 해운대구');
  for (const line of seen) for (const { k } of COLUMNS) assert.doesNotMatch(cell(line, k), /undefined|null|NaN|\[object/, `${k} of ${line.title}`);
  for (const { title, first, last, devices: used = [] } of PREVIEW_SEEN.people.filter((p) => p.opens).map((p) => ({ ...p, title: p.name, last: p.seen }))) {
    assert.ok(first >= PREVIEW_SEEN.seenFrom && used.every((d) => d.last >= first && d.last <= last + 1000), `${title} was there between the first and the last time`);
  }
});

test('what the last device does not tell is taken from the one before', () => {
  const told = (x) => [x.device, ...['system', 'app', 'language'].map((k) => cell(x, k))];
  assert.deepEqual(told(who('u5')), ['Safari (iOS) · 웹 외 1대', '웹', '1.4.4', '한국어'], 'a browser with version 1.4.3 of the web app, an iPhone before');
  const phone = { platform: 'app', model: '', os: '', app: '', lang: '' }, browser = { platform: 'web', model: 'Chrome (Mac)', os: '', app: '1.4.4', lang: 'en-US' };
  assert.deepEqual(told(named({ ...PREVIEW_SEEN.people[3], devices: [phone, browser] })), ['휴대폰·태블릿 외 1대', '웹', '1.4.4', '영어']);
});

test('what is not known of an account stays empty: it has not come back, has switched it off, or its app does not say', () => {
  for (const uid of ['kakao:1000000001', 'u8']) assert.deepEqual(HELD.map((k) => cell(who(uid), k)), HELD.map(() => '—'), uid);
  assert.ok(who('u8').last > PREVIEW_SEEN.seenFrom, 'was here');
  assert.equal(who('kakao:1000000001').device, 'iPhone·iPad', 'as its login tells');
  assert.deepEqual(HELD.map((k) => cell(who('u4'), k) !== '—'), [true, false, false, true, false, false, false], 'version 1.4.3 of the app');
  assert.equal(who('u4').device, '휴대폰·태블릿');
  assert.equal(named({ ...PREVIEW_SEEN.people[3], logins: ['apple'] }).device, 'iPhone·iPad');
  assert.equal(cell(named({ ...PREVIEW_SEEN.people[0], seconds: 0 }), 'seconds'), '—', 'how long the first visit was is told with the next one');
});

test('the page of an account tells one that has not come back from one that has switched it off', () => {
  const from = Date.parse('2027-01-28T00:00:00+09:00'), page = (p) => text(useOf({ title: 'x', devices: [], ...p }, from, new Map()));
  assert.equal(page({ last: from - 1 }), '그 뒤로 아직 들어오지 않았어요');
  assert.match(page({ last: from + 1 }), /^그 뒤로 들어왔지만 기록이 없어요\. 접속 기록이 꺼졌거나, 1\.4\.0보다 오래된 앱을 쓰는 계정이에요$/);
  const first = page({ last: from + 9, first: from + 9, opens: 1, days: 1, seconds: 0, devices: [{ platform: 'ios', model: 'iPhone18,1', os: '27.2', app: '1.4.4', lang: 'ko-KR', last: from + 9, seconds: 0 }] });
  assert.match(first.replace(/\s/g, ''), /사용시간—접속횟수1회쓴날1일.*iPhone17Pro.*iOS27\.21\.4\.4한국어—/, 'not "0초"');
});

test('it is sorted with everybody else', () => {
  for (const key of HELD) {
    for (const dir of [1, -1]) {
      const list = sortLines([...devices, ...seen], { key, dir }), known = list.slice(0, list.filter((x) => x[key] !== null).length);
      assert.ok(known.some((x) => x.p) && known.some((x) => x.g) && known.every((x) => x[key] !== null) && inOrder(known, key, dir), `${key} ${dir}`);
    }
  }
});

test('versions are sorted as numbers', () => {
  const versions = (key, list) => sortLines(list.map((v) => ({ [key]: v })), { key, dir: 1 }).map((x) => x[key]);
  assert.deepEqual(versions('app', ['1.4.10', '1.4.9', null, '1.10.0']), ['1.4.9', '1.4.10', '1.10.0', null]);
  assert.deepEqual(versions('system', ['iOS 26.5', 'iOS 9.3', 'Android 16', 'Android 9']), ['Android 9', 'Android 16', 'iOS 9.3', 'iOS 26.5']);
});

test('the line above the table says what is empty, and why', () => {
  const some = COLUMNS.filter((c) => ['place', 'joined', 'app'].includes(c.k)), from = Date.parse('2027-01-28T00:00:00+09:00');
  assert.match(text(emptyCells(accounts, some)), /^이름이 있는 줄의 지역 · 앱 버전 칸은 비어 있어요\. 구글/);
  assert.match(text(emptyCells([...devices, ...seen], some, from)), /^이름이 있는 줄의 지역 · 앱 버전 칸은 2027\.01\.2[78]부터 기록해요\. 비어 있으면 접속 기록이 꺼졌거나, 그 뒤로 안 들어왔거나, 앱이 1\.4\.3까지인 사람이에요\./);
  assert.match(text(emptyCells([who('u1')], some, from)), /2[78]부터 기록해요\.$/, 'nothing is empty');
  const last = (rows, key, on) => /[^.]*맨 뒤에 나와요\.$/.exec(text(emptyCells(rows, some, on, key)))?.[0].trim();
  assert.equal(last(accounts, 'app'), `그래서 지금처럼 앱 버전순으로 보면 이름이 있는 ${accounts.length}명은 맨 뒤에 나와요.`);
  assert.equal(last(seen, 'app', from), `앱 버전 칸이 빈 ${seen.filter((x) => x.app === null).length}명은 맨 뒤에 나와요.`);
  assert.deepEqual([last(seen, 'joined', from), last(accounts, 'joined'), last([who('u1')], 'app', from)], [undefined, undefined, undefined]);
  assert.equal(text(emptyCells(devices, some, from)) + text(emptyCells(devices, some)) + text(emptyCells(seen, [some[1]], from)), '', 'no names, or none of these columns');
  // before the day
  const soon = (rows, cols = some, key) => text(emptyCells(rows, cols, undefined, key, from));
  assert.match(soon(accounts, some, 'app'), /맨 뒤에 나와요\. 지역·사용 시간·기기는 2027\.01\.2[78]부터 나와요\.$/);
  assert.equal(soon(devices) + soon(accounts, [some[1]]), '');
});

test('the time of an account is not added up with that of its devices', () => {
  const time = COLUMNS.find((c) => c.k === 'seconds'), rows = [...devices.filter((x) => WHO.google[1](x) || WHO.google[2](x)), ...seen.filter(WHO.google[1])];
  assert.ok(rows.some((x) => x.g && x.seconds) && rows.some((x) => x.p && x.seconds));
  assert.ok(summed(rows, time, 'google', PREVIEW_SEEN.seenFrom).every((x) => x.p));
  assert.equal(summed(rows, time, 'google', undefined), rows, 'as long as no account has any');
  const all = summed(devices, time, 'devices', PREVIEW_SEEN.seenFrom);
  assert.ok(all.some(WHO.signed[1]) && all.some(WHO.guest[1]), 'the notice sends there for the sum of everybody');
});

test('the whole time stands right beside the latest use, and what it comes to a day has its own column', () => {
  assert.deepEqual(COLUMNS.slice(0, 3).map((c) => c.label), ['최근 접속', '누적 사용 시간', '하루 평균']);
  const g = devices.find((x) => Object.keys(x.g.days).length > 1), days = Object.keys(g.g.days).length;
  assert.equal(whole(g), duration(g.seconds));
  assert.equal(cell(g, 'daily'), duration(g.seconds / days));
  const p = named({ ...PREVIEW_SEEN.people[0], seconds: 7200, days: 4 });
  assert.deepEqual([whole(p), cell(p, 'daily')], [duration(7200), duration(1800)]);
});

test('under the whole time stands what the last day of use has added, in blue', () => {
  const now = Date.now(), day = (n) => kstDay(now - n * 86400_000), time = (x) => String((x.p ? COLUMNS[1].p : COLUMNS[1].g)(x));
  const phone = (days) => lineFor({ ...devices[0].g, seconds: 9000, days });
  assert.match(time(phone({ [day(3)]: { seconds: 500 }, [day(0)]: { seconds: 720 }, [day(1)]: { seconds: 60 } })), /^2시간 30분<span class="added">오늘 <b>\+12분<\/b><\/span>$/);
  assert.match(time(phone({ [day(1)]: { seconds: 60 }, [day(0)]: { seconds: 0 } })), />어제 <b>\+1분</, 'a day without any time adds nothing');
  assert.match(time(phone({ 20261207: { seconds: 45 } })), />12월 7일 <b>\+45초</);
  assert.equal(time(phone({ [day(0)]: { seconds: 0 } })), '2시간 30분');
  const p = { ...PREVIEW_SEEN.people[0], seconds: 7200, recent: { day: day(0), seconds: 3600 } };
  assert.match(time(named(p)), /^2시간<span class="added">오늘 <b>\+1시간<\/b><\/span>$/);
  assert.match(time(named({ ...p, recent: { ...p.recent, more: true } })), />오늘 <b>\+1시간 이상</);
  assert.equal(time(named({ ...p, recent: undefined })), '2시간', 'a server that does not tell the day yet');
  assert.match(text(useOf({ ...p, title: 'x' }, now, new Map())), /누적 사용 시간2시간오늘 \+1시간/, 'and on the page of the account');
  for (const line of [...seen, ...devices]) assert.ok(!line.recent || (line.recent.seconds > 0 && line.recent.seconds <= line.seconds + 1), `${line.title}: a part of the whole`);
});

test('the last day is one of what the whole time is made of: of the server, or of the device of GA before that', () => {
  const start = fromKst('20270110'), g = { ...devices[0].g, key: 'k', fam: 'app', n: 1, logins: ['google'], firstDay: '20270101', platform: 'iOS', model: 'iPhone18,1', seconds: 700,
    days: { 20270105: { seconds: 300 }, 20270108: { seconds: 100 }, 20270112: { seconds: 300 } } };
  const linked = (p, starts) => connectHistory([{ uid: 'a', logins: ['google'], signedIn: fromKst('202701121030'), ...p }], { devices: [g], loginRows: [{ d: ['20270101', 'iOS', 'iPhone18,1', '202701121030', 'google'], m: [1] }] }, starts).get('a');
  const h = linked({}, start), recent = { day: '20270111', seconds: 50 };
  assert.equal(h.confidence, 'matched');
  assert.deepEqual(recentOf({}, h), { day: '20270112', seconds: 300 }, 'nothing of the server: all of GA');
  assert.deepEqual(recentOf({ seconds: 0 }, h), { day: '20270108', seconds: 100 }, 'no time there yet: GA up to the start');
  assert.deepEqual(recentOf({ seconds: 50, recent }, h), recent);
  assert.equal(recentOf({ seconds: 50 }, h), null, 'its day is not known');
  assert.deepEqual([recentOf({}, null), recentOf({ seconds: 0 }, null), lastDay(), lastDay({})], [null, null, null, null]);
});

test('until the server records the accounts, the time of somebody with a name says from when on', () => {
  const at = Date.parse('2027-01-28T00:00:00+09:00'), text = (k, x, starts) => String(cellOf(COLUMNS.find((c) => c.k === k), x, starts)).replace(/<[^>]+>/g, '');
  assert.equal(text('seconds', accounts[0], at), '측정 전1월 28일부터');
  assert.equal(text('seconds', accounts[0], 0), '—');
  assert.equal(text('daily', accounts[0], at), '—');
  assert.equal(text('seconds', { ...devices[0], recent: null }, at), duration(devices[0].seconds));
});

test('who came in the last seven days is new: accounts, and devices of nobody with an account', () => {
  const now = Date.now(), day = 86400_000, guest = devices.find((x) => WHO.guest[1](x) && !x.g.again), signed = devices.find((x) => WHO.signed[1](x) && !x.guests);
  const came = (x, days) => isNew({ ...x, first: now - days * day }, now);
  assert.deepEqual([came(accounts[0], 0), came(accounts[0], 6.9), came(accounts[0], 7)], [true, true, false]);
  assert.deepEqual([came(guest, 1), came(guest, 8)], [true, false]);
  assert.equal(came(signed, 1), false, 'its user is in the list with an account');
  assert.equal(came({ ...guest, g: { ...guest.g, again: 1 } }, 1), false, 'installed again');
  assert.equal(isNew({ ...accounts[0], first: null }, now), false, 'nobody knows since when');
});

test('the time of all real devices is told at the top, of signed-in users and of the others', () => {
  const t = timeSpent([...accounts, ...seen, ...devices]), sum = (list) => list.reduce((s, x) => s + x.seconds, 0);
  assert.equal(t.all, sum(devices.filter(WHO.devices[1])), 'accounts are not added: their devices are in it already');
  assert.equal(t.signed, sum(devices.filter(WHO.signed[1])), 'the same as the sum of 로그인한 기기 in the list');
  assert.equal(t.signed + t.guest, t.all);
  assert.ok(t.signed > 0 && t.guest > 0);
  assert.equal(t.recent.day, Object.keys(Object.assign({}, ...devices.filter(WHO.devices[1]).map((x) => x.g.days))).sort().pop());
  assert.equal(Math.round(t.recent.seconds), Math.round(devices.filter(WHO.devices[1]).reduce((s, x) => s + (x.g.days[t.recent.day]?.seconds || 0), 0)), 'and what the last day has added, by the same devices');
});

test('until accounts have a time, what is known by name of their knitting stands beside the latest use', () => {
  const at = Date.parse('2027-01-06T00:00:00+09:00');
  assert.deepEqual(columnsFor(at).slice(0, 5).map((c) => c.label), ['최근 접속', '누적 사용 시간', '뜬 단', '도안', '마지막 뜨개']);
  assert.deepEqual(new Set(columnsFor(at)), new Set(COLUMNS), 'the same columns');
  assert.equal(columnsFor(at).length, COLUMNS.length);
  assert.equal(columnsFor(0), COLUMNS, 'then in their usual order');
});

test('who was here today, by the day in Korea', () => {
  const now = Date.parse('2027-01-02T00:30:00+09:00'), at = (s) => ({ last: Date.parse(`${s}+09:00`) });
  const today = at('2027-01-02T00:05:00');
  assert.deepEqual(todays([today, at('2027-01-01T23:59:00'), at('2026-12-02T00:10:00'), { last: null }], now), [today]);
});

test('what the list is narrowed to is told in words, as the search is out of sight', () => {
  const all = { q: '', who: 'all', seen: 'all', app: '' };
  assert.deepEqual(narrowed(all), []);
  assert.deepEqual(narrowed({ q: '김', who: 'kakao', seen: '7', app: 'ios 1.4.8' }), ['로그인 · 카카오', '최근 접속 7일 안', '앱 ios 1.4.8', "'김'"]);
  assert.deepEqual(narrowed({ ...all, seen: 'gone', app: '<1.4.5' }), ['최근 접속 28일 넘게 없음', '앱 1.4.5보다 오래된 버전']);
});

test('the DAU: today as our server knows it at once, the days before by the accounts still known of them or the devices of GA', () => {
  const now = Date.parse('2027-01-02T04:18:00+09:00'), at = (s) => Date.parse(`${s}+09:00`), used = (...days) => Object.fromEntries(days.map((d) => [d, { users: 1, sessions: 1, seconds: 60 }]));
  const account = (last, more = {}) => ({ p: { uid: last, ...more }, last: at(last) }), device = (cls, guests, days, last) => ({ g: { cls, n: 1, days }, guests, last });
  const lines = [
    account('2027-01-02T04:17:00', { list: [{ knitted: at('2026-12-31T10:00:00') }, { knitted: at('2026-12-31T11:00:00') }] }), account('2027-01-02T02:21:00'), account('2027-01-02T00:01:00', { joined: at('2027-01-01T09:00:00') }),
    account('2027-01-01T23:59:00', { recent: { day: '20261231', seconds: 60 } }),
    device('real', 0, used('20270101', '20261230'), at('2027-01-01T20:00:00')), // signed in; GA has nothing of today yet
    device('real', 1, used('20270101'), at('2027-01-01T20:00:00')), device('dev', 1, used('20270101', '20270102'), now),
  ];
  const days = dau(lines, now), of = (full) => days.find((d) => d.full === full).value;
  assert.equal(days.length, 28);
  assert.deepEqual(days.at(-1), { label: '1.2', full: '2027-01-02', value: 3, also: 0 }, 'three accounts, although GA knows of nobody');
  assert.equal(days.at(-1).value, crowd(todays(lines, now)).all, 'what the dashboard says');
  assert.equal(of('2027-01-01'), 3, 'two accounts that are known of it, more than the one device, and a guest');
  assert.equal(of('2026-12-31'), 2, 'a row and a time of use, each account once');
  assert.equal(of('2026-12-30'), 1, 'only GA knows');
  assert.equal(of('2026-12-29'), 0);
  // the orange line: the accounts made on each day, and nothing of the devices
  const made = ['2027-01-02T00:00:00', '2027-01-01T00:00:00', '2027-01-01T23:59:59'].map((joined, i) => ({ p: { uid: `n${i}`, joined: at(joined) }, last: null }));
  assert.deepEqual(dau(made, now).slice(-3).map((d) => d.also), [0, 2, 1]);
  // what the server has written down of a day takes the place of the estimate, and the guest of GA's is added to it
  const counted = { 20270101: { n: 5, all: 7 }, 20261231: { n: 1, all: 1 }, 20270102: { n: 1, all: 1 } }, on = (full, everyone) => dau(lines, now, counted, everyone).find((d) => d.full === full).value;
  assert.deepEqual([on('2027-01-01'), on('2027-01-01', true)], [6, 8]);
  assert.equal(on('2026-12-31'), 2, 'never fewer than are known of it');
  assert.equal(on('2027-01-02'), 3, 'today goes on counting');
  assert.equal(on('2026-12-30'), 1, 'a day without a number is estimated');
});
