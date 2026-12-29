import test from 'node:test';
import assert from 'node:assert/strict';
import { ASKS_FROM, LOCKS_FROM, NOTICES_FROM, chosen, dailyVersions, older, standing, standings, versionsOf, wanted } from '../app/appver.js';
import { appChoices, lineFor } from '../app/views/people.js';
import { sampleGa } from '../app/ga.js';
import { MARKED, buildDevices, byClass, lastDays, withMarks } from '../app/devices.js';
import { markOf, memoryApi, withTestAccounts } from '../app/data.js';
import { marked, readUsers, WHO } from '../app/views/people.js';
import { PREVIEW_SEED } from '../app/preview-data.js';

const NOW = Date.parse('2026-12-29T15:00:00+09:00');
/** A group of GA's as versionsOf reads it: [platform, version, devices, last hour, {signed in, class, kind}]. */
const phone = ([platform, app, n = 1, hour = '2026122912', x = {}]) => ({
  fam: x.fam || 'app', cls: x.cls || 'real', platform, app, n, hour, signedIn: !!x.signed, events: x.signed ? { login: { count: x.signed, users: x.signed } } : {},
});
const MIN = { iOS: '1.4.7', Android: '1.4.8' };

test('a version is older than a higher one, by its numbers and not by its letters', () => {
  assert.ok(older('1.4.2', '1.4.10'));
  assert.ok(older('1.3.0', '1.4.0'));
  assert.ok(!older('1.4.10', '1.4.2'));
  assert.ok(!older('1.4.5', '1.4.5'));
  assert.ok(!older('1.4', '1.4.0'), 'the same version, written shorter');
});

test('an app from before the update screen cannot be asked, whatever the server wants', () => {
  assert.equal(standing('iOS', '1.4.4', MIN), 'silent');
  assert.equal(standing('iOS', '1.3.0', {}), 'silent');
  assert.equal(standing('Android', '1.2.1', MIN), 'silent');
  assert.equal(standing('iOS', ASKS_FROM, MIN), 'asked');
  assert.equal(standing('iOS', '1.4.7', MIN), 'current');
  assert.equal(standing('Android', '1.4.7', MIN), 'asked', 'each platform has a minimum of its own');
  assert.equal(standing('iOS', '1.4.5', {}), 'current', 'nothing is wanted yet');
  assert.equal(standing('iOS', '', MIN), 'unknown');
});

test('the minimum versions are read from config/app', () => {
  assert.deepEqual(wanted({ minIos: '1.4.5', minAndroid: '1.4.6', marketOn: false }), { iOS: '1.4.5', Android: '1.4.6' });
  assert.deepEqual(wanted(), { iOS: '', Android: '' });
});

test('devices are counted by platform and version: the larger platform first, its newest version first', () => {
  const rows = versionsOf([
    ['iOS', '1.3.0', 2, '2026121821'], ['iOS', '1.3.0', 1, '2026122900', { signed: 1 }], ['iOS', '1.4.10'], ['iOS', '1.4.2'],
    ['Android', '1.4.2', 2, '2026122812', { signed: 1 }], ['Android', '1.4.4'],
    ['iOS', '1.4.7', 3, '2026122912', { cls: 'dev' }], ['iOS', '1.4.7', 1, '2026122912', { fam: 'virtual' }], ['web', '', 4, '2026122912', { fam: 'web' }], ['iOS', '1.4.0', 0],
  ].map(phone), NOW);
  assert.deepEqual(rows.map((r) => r.key), ['iOS 1.4.10', 'iOS 1.4.2', 'iOS 1.3.0', 'Android 1.4.4', 'Android 1.4.2']);
  const old = rows.find((r) => r.key === 'iOS 1.3.0');
  assert.deepEqual([old.n, old.week, old.signed, old.guests], [3, 1, 1, 2], 'two of them were not used for eleven days');
  const android = rows.find((r) => r.key === 'Android 1.4.2');
  assert.deepEqual([android.n, android.week, android.signed, android.guests], [2, 2, 1, 1]);
});

test('the sum says how many cannot be asked to update and how many do not keep to 보기 전용', () => {
  const rows = versionsOf([['iOS', '1.3.0', 18], ['iOS', '1.4.5'], ['iOS', '1.4.7'], ['Android', '1.4.7', 2], ['Android', '']].map(phone), NOW);
  const sum = standings(rows, MIN);
  assert.deepEqual(sum, { all: 23, unknown: 1, silent: 18, asked: 3, current: 1, unlocked: 19, unreached: 18 });
  assert.equal(standings(versionsOf([['iOS', NOTICES_FROM, 7]].map(phone), NOW), MIN).unreached, 0, 'the first version with notices shows them');
  assert.equal(sum.unknown + sum.silent + sum.asked + sum.current, sum.all);
  assert.ok(older(ASKS_FROM, LOCKS_FROM), 'whatever cannot be asked does not keep to 보기 전용 either');
  assert.ok(older(NOTICES_FROM, ASKS_FROM), 'and whatever shows no notice cannot be asked');
});

test('the list of users is narrowed to a version, or to everything older than one', () => {
  assert.ok(chosen('', 'iOS', '1.3.0'));
  assert.ok(chosen('', 'web', null), 'no choice takes every line');
  assert.ok(chosen('<1.4.5', 'iOS', '1.4.4'));
  assert.ok(!chosen('<1.4.5', 'iOS', '1.4.5'));
  assert.ok(chosen('iOS 1.4.2', 'iOS', '1.4.2'));
  assert.ok(!chosen('iOS 1.4.2', 'Android', '1.4.2'));
  assert.ok(!chosen('<1.4.5', 'iOS', null), 'an account whose version is not recorded');
  assert.ok(!chosen('<1.4.5', 'web', null));
});

test('the choices of the list are the three limits and every version a line is on', async () => {
  const lines = (await sampleGa('all')).devices.filter((g) => g.n).map(lineFor);
  const choices = appChoices(lines), values = choices.map(([v]) => v);
  assert.deepEqual(values.slice(0, 4), ['', `<${NOTICES_FROM}`, `<${ASKS_FROM}`, `<${LOCKS_FROM}`]);
  assert.equal(new Set(values).size, values.length);
  assert.ok(values.length > 4);
  for (const v of values.slice(4)) {
    assert.match(v, /^(iOS|Android) \d+(\.\d+)+$/, v);
    assert.ok(lines.some((x) => chosen(v, x.on, x.app)), `somebody is on ${v}`);
  }
  for (const x of lines.filter((x) => x.g.fam === 'web')) assert.ok(!chosen(values[4], x.on, x.app), 'a browser has no version');
  assert.ok(appChoices(lines, 'iOS 9.9.9').some(([v]) => v === 'iOS 9.9.9'), 'what was chosen stays in the list');
  assert.equal(appChoices(lines, `<${ASKS_FROM}`).length, choices.length);
});

/** A group with the days it was opened on: {yyyymmdd: {version: devices}}. */
const opened = (platform, n, apps, x = {}) => ({
  ...phone([platform, '', n, '2026122912', x]), apps, days: Object.fromEntries(Object.entries(apps).map(([day, by]) => [day, { users: x.users?.[day] ?? Math.min(n, Object.values(by).reduce((s, v) => s + v, 0)) }])),
});

test('the days tell on which version the app was opened, and a phone updated on a day counts with the newer one', () => {
  const days = ['20261227', '20261226', '20261225', '20261224'];
  const [ios, android] = dailyVersions([
    opened('iOS', 1, { 20261223: { '1.3.0': 1 }, 20261224: { '1.3.0': 1 }, 20261226: { '1.3.0': 1, '1.4.2': 1 }, 20261227: { '1.4.2': 1 } }),
    opened('iOS', 2, { 20261224: { '1.3.0': 2 }, 20261225: { '1.4.0': 1, '1.3.0': 1 }, 20261226: { '1.4.10': 1 } }),
    opened('iOS', 1, { 20261218: { '1.3.0': 1 } }),
    opened('Android', 1, { 20261225: { '1.4.1': 1 }, 20261227: { '1.4.2': 1 } }),
    opened('iOS', 1, { 20261227: { '1.4.7': 1 } }, { cls: 'dev' }), opened('iOS', 1, { 20261227: { '1.4.7': 1 } }, { fam: 'virtual' }),
  ], days);
  assert.deepEqual([ios.platform, ios.n, android.platform, android.n], ['iOS', 4, 'Android', 1]);
  assert.deepEqual(ios.versions, ['1.4.10', '1.4.2', '1.4.0', '1.3.0'], 'the newest first, by its numbers');
  assert.deepEqual(ios.rows.map((r) => [r.day, r.all, r.by]), [
    ['20261227', 1, { '1.4.2': 1 }],
    ['20261226', 2, { '1.4.2': 1, '1.4.10': 1 }], // one phone with two versions that day is one phone, on the newer one
    ['20261225', 2, { '1.4.0': 1, '1.3.0': 1 }],
    ['20261224', 3, { '1.3.0': 3 }],
  ]);
  assert.deepEqual(ios.first, { '1.3.0': '20261218', '1.4.0': '20261225', '1.4.2': '20261226', '1.4.10': '20261226' }, 'the first day of all, also before the days of the table');
  assert.deepEqual(android.versions, ['1.4.2', '1.4.1']);
  assert.deepEqual(android.rows.map((r) => r.all), [1, 0, 1, 0], 'a day on which nobody opened the app is a row of nothing');
  assert.deepEqual(dailyVersions([], days), []);
});

test("GA's rows of day and version become the days of a device, and the made-up devices have them", async () => {
  const key = ['20261220', 'iOS', 'iPhone18,1'], row = (d, m) => ({ d: [...key, ...d], m });
  const [g] = buildDevices({ base: { app: [row(['period'], [1, 1, 3, 600, 9])] }, days: { app: [row(['20261224'], [1, 1, 60]), row(['20261226'], [1, 2, 60])] },
    versions: { app: [row(['20261224', '1.3.0'], [1]), row(['20261226', '1.3.0'], [1]), row(['20261226', '1.4.2'], [1]), row(['20261226', '(not set)'], [1]), row(['(other)', '1.4.2'], [1])] } });
  assert.deepEqual(g.apps, { 20261224: { '1.3.0': 1 }, 20261226: { '1.3.0': 1, '1.4.2': 1 } });
  assert.deepEqual(dailyVersions([g], ['20261226'])[0].rows[0], { day: '20261226', all: 1, by: { '1.4.2': 1 } });

  const devices = (await sampleGa('all')).devices, days = lastDays(14).reverse(), daily = dailyVersions(devices, days);
  assert.deepEqual(daily.map((p) => p.platform).sort(), ['Android', 'iOS']);
  for (const p of daily) {
    assert.ok(p.versions.length > 1, `${p.platform} has more than one version in two weeks`);
    for (const r of p.rows) {
      const used = devices.filter((x) => x.fam === 'app' && x.cls === 'real' && x.platform === p.platform).reduce((s, x) => s + (x.days[r.day]?.users || 0), 0);
      assert.equal(r.all, used, `${p.platform} ${r.day}: as many as were there that day`);
    }
    assert.ok(p.rows.some((r) => r.all), 'somebody opened it');
  }
});

test('a device an admin has marked is a test device: out of the real ones, wherever they are counted', async () => {
  const devices = (await sampleGa('all')).devices, real = devices.filter((g) => g.cls === 'real' && g.fam === 'app' && g.n);
  const [mine, other] = real, sim = devices.find((g) => g.cls === 'dev');
  assert.equal(withMarks(devices, []), devices, 'nothing is marked: the same list');
  const after = withMarks(devices, [mine.key, sim.key, 'app|19990101|iOS|gone']);
  const now = (g) => after.find((x) => x.key === g.key);
  assert.deepEqual([now(mine).cls, now(mine).why, now(mine).marked], ['dev', MARKED, true]);
  assert.deepEqual([now(sim).cls, now(sim).why, now(sim).marked], ['dev', sim.why, true], 'what was no real device keeps its reason');
  assert.equal(now(other), other, 'the others are untouched');
  assert.equal(mine.cls, 'real', 'and so is what GA said');
  const count = (list, cls) => byClass(list).find((c) => c.cls === cls).n;
  assert.equal(count(after, 'real'), count(devices, 'real') - mine.n);
  assert.equal(count(after, 'dev'), count(devices, 'dev') + mine.n);
  const sum = (list) => versionsOf(list, Date.now()).reduce((s, r) => s + r.n, 0);
  assert.equal(sum(after), sum(devices) - mine.n, 'not among the versions people are on');
});

test('the mark is kept by its key, taken away again, and the list of users leaves the device out', async () => {
  const api = memoryApi(PREVIEW_SEED), ctx = { api, preview: true, includeTest: () => false };
  const before = await readUsers(ctx, true), phone = before.lines.find((x) => x.g?.fam === 'app' && WHO.all[1](x)).g; // one that counts as a user: nobody signed in on it
  assert.deepEqual(await api.getTestDevices(), []);
  await api.markTestDevice(phone.key, true);
  await api.markTestDevice(phone.key, true);
  assert.deepEqual(await api.getTestDevices(), [phone.key], 'once, however often it is marked');
  const after = await readUsers(ctx, true), there = after.ga.devices.find((g) => g.key === phone.key);
  assert.deepEqual([there.cls, there.marked], ['dev', true]);
  const people = (r) => r.lines.reduce((s, x) => s + WHO.all[1](x), 0);
  assert.ok(people(after) < people(before), 'a phone of ours is no user');
  assert.equal((await marked(ctx, { devices: before.ga.devices.map((g) => ({ ...g, marked: undefined, cls: g.key === phone.key ? 'real' : g.cls })) }, true)).devices.find((g) => g.key === phone.key).cls, 'dev', 'the dashboard asks the same marks');
  await api.markTestDevice(phone.key, false);
  assert.deepEqual(await api.getTestDevices(), []);
  assert.equal((await readUsers(ctx, true)).ga.devices.find((g) => g.key === phone.key).cls, 'real');
  // an api that cannot read the marks stops nothing
  const broken = { ...ctx, api: { ...api, getTestDevices: async () => { throw new Error('denied'); } } };
  assert.equal((await marked(broken, { devices: before.ga.devices }, true)).devices, before.ga.devices);
});

test('an account an admin has marked is a test account, with or without a profile; the mark keeps no uid', async () => {
  const mark = await markOf('kakao:123');
  assert.match(mark, /^[0-9a-f]{64}$/);
  assert.equal(mark, await markOf('kakao:123'));
  assert.notEqual(mark, await markOf('kakao:124'));
  const list = [{ uid: 'kakao:123', test: false }, { uid: 'a', test: true }, { uid: 'b', test: false }];
  await withTestAccounts(list, [mark, await markOf('gone')]);
  assert.deepEqual(list, [{ uid: 'kakao:123', test: true, marked: true }, { uid: 'a', test: true }, { uid: 'b', test: false }]);
  const byUid = { 'kakao:123': { nickname: '' }, b: { test: false } };
  await withTestAccounts(byUid, [mark]);
  assert.deepEqual(byUid, { 'kakao:123': { nickname: '', test: true, marked: true }, b: { test: false } }, 'the people of the payments are by uid');
  assert.deepEqual(await withTestAccounts([{ uid: 'b' }], []), [{ uid: 'b' }]);

  const api = memoryApi(PREVIEW_SEED), ctx = { api, preview: true, includeTest: () => false };
  const before = await readUsers(ctx, true), who = before.d.people.find((p) => !p.test && !p.admin && !p.nickname) || before.d.people.find((p) => !p.test && !p.admin);
  await api.markTestAccount(who.uid, true);
  assert.deepEqual(await api.getTestAccounts(), [await markOf(who.uid)]);
  assert.ok(!JSON.stringify(await api.getTestAccounts()).includes(who.uid));
  const after = await readUsers(ctx, true);
  assert.equal(after.hidden, before.hidden + 1);
  assert.equal(after.lines.filter((x) => x.p).length, before.lines.filter((x) => x.p).length - 1, 'out of the list');
  assert.ok(!after.lines.some((x) => x.p?.uid === who.uid));
  const shown = await readUsers({ ...ctx, includeTest: () => true }, true), there = shown.lines.find((x) => x.p?.uid === who.uid);
  assert.deepEqual([there.p.test, there.p.marked], [true, true], 'and in it again with 테스트 계정 수치');
  await api.markTestAccount(who.uid, false);
  assert.deepEqual(await api.getTestAccounts(), []);
  assert.equal((await readUsers(ctx, true)).hidden, before.hidden);
});
