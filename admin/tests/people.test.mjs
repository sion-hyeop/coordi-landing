import test from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNS, lineFor, lineOf, sortLines } from '../app/views/people.js';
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
  const phone = devices.find((x) => x.title === 'iPhone 17 Pro'), person = accounts[0];
  assert.equal(cell(phone, 'place'), '서울');
  for (const k of ['place', 'first', 'last', 'seconds', 'sessions', 'patterns', 'done', 'system', 'app', 'language']) assert.notEqual(cell(phone, k), '—', k);
  for (const k of ['joined', 'last', 'patterns', 'done', 'knitted', 'tier', 'bytes', 'email']) assert.notEqual(cell(person, k), '—', k);
  for (const k of ['place', 'first', 'seconds']) assert.equal(cell(person, k), '—', `${k} is not known of an account`);
});

test('lines without a word on a column come last both ways', () => {
  for (const key of ['place', 'joined', 'seconds', 'email', 'title']) {
    for (const dir of [1, -1]) {
      const known = sortLines([...devices, ...accounts], { key, dir }).map((x) => x[key]);
      const n = known.filter((v) => v !== null).length;
      assert.ok(n && known.slice(0, n).every((v) => v !== null), `${key} ${dir}`);
      const two = known.slice(0, 2), order = typeof two[0] === 'string' ? two[0].localeCompare(two[1], 'ko') : two[0] - two[1];
      assert.ok(order * dir <= 0, `${key} ${dir}`);
    }
  }
});
