import test from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNS, crowd, lately, lineFor, lineOf, readUsers, sortLines, WHO } from '../app/views/people.js';
import { nextSort } from '../app/ui.js';
import { sampleGa } from '../app/ga.js';
import { PREVIEW_SEED } from '../app/preview-data.js';

const accounts = PREVIEW_SEED.people.map((p) => lineOf({ ...p, title: p.name || p.nickname, last: p.seen }));
const devices = (await sampleGa('all')).devices.filter((g) => g.n).map(lineFor);
const cell = (x, k) => { const c = COLUMNS.find((x) => x.k === k); return String((x.p ? c.p : c.g)?.(x) ?? '—').replace(/<[^>]+>/g, ' ').trim(); };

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
