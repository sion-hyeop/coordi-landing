import test from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNS, lineFor, lineOf, sortLines, WHO } from '../app/views/people.js';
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

test('what is known of devices only leaves the names where they are', () => {
  const places = latest.map((x) => x.p?.uid || null);
  for (const { k: key } of COLUMNS.filter((c) => c.hold)) {
    for (const dir of [1, -1]) assert.deepEqual(sortLines(all(), { key, dir }).map((x) => x.p?.uid || null), places, `${key} ${dir}`);
  }
  const town = [...accounts, { ...accounts[0], place: '제주' }], list = sortLines([...devices, ...town], { key: 'place', dir: -1 });
  assert.ok(list.some((x) => x.p && x.place) && inOrder(list.filter((x) => x.place), 'place', -1), 'an account whose town is known is sorted with the others');
});

test('in the other columns lines without a word come last both ways', () => {
  for (const key of ['joined', 'knitted', 'email', 'bytes', 'uid']) {
    for (const dir of [1, -1]) {
      const words = sortLines(all(), { key, dir }).map((x) => x[key] !== null);
      assert.ok(words[0] && words.lastIndexOf(true) < words.indexOf(false), `${key} ${dir}`);
    }
  }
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
