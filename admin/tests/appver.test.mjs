import test from 'node:test';
import assert from 'node:assert/strict';
import { ASKS_FROM, LOCKS_FROM, NOTICES_FROM, chosen, older, standing, standings, versionsOf, wanted } from '../app/appver.js';
import { appChoices, lineFor } from '../app/views/people.js';
import { sampleGa } from '../app/ga.js';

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
