import test from 'node:test';
import assert from 'node:assert/strict';
import { endsText, lengthText, problem, today, whoText } from '../app/views/gifts.js';
import { memoryApi } from '../app/data.js';
import { PREVIEW_PLAY, PREVIEW_SEED } from '../app/preview-data.js';

const now = Date.parse('2027-02-10T00:30:00+09:00'); // still the 9th elsewhere
const terms = { name: '봄 선물', from: '', to: '2027-02-10', amount: 3, unit: 'month' };

test('the last day of sign-up is today in Korea at the latest', () => {
  assert.equal(today(now), '2027-02-10');
  assert.equal(problem(terms, now), '');
  assert.match(problem({ ...terms, to: '2027-02-11' }, now), /오지 않은 날/);
  assert.match(problem({ ...terms, from: '2027-02-10', to: '2027-02-09' }, now), /시작이 끝보다/);
  assert.equal(problem({ ...terms, from: '2027-02-10' }, now), '');
});

test('a name, a day and a length are needed', () => {
  for (const bad of [{ name: '' }, { to: '' }, { amount: 0 }, { amount: NaN }, { amount: 1.5 }, { amount: 13 }, { amount: 366, unit: 'day' }]) assert.ok(problem({ ...terms, ...bad }, now), JSON.stringify(bad));
  assert.equal(problem({ ...terms, amount: 13, unit: 'day' }, now), '');
});

test('what is given to whom, in words', () => {
  assert.equal(whoText(terms), '2027년 2월 10일까지 가입');
  assert.equal(whoText({ ...terms, from: '2026-12-29' }), '2026년 12월 29일 ~ 2027년 2월 10일 가입');
  assert.equal(whoText({ ...terms, from: terms.to }), '2027년 2월 10일 가입');
  assert.deepEqual([lengthText(terms), lengthText({ amount: 14, unit: 'day' })], ['3개월', '14일']);
  assert.equal(endsText([{ day: '2027-05-10', count: 80 }]), '2027년 5월 10일까지 80명');
  assert.equal(endsText([9, 4, 2, 1, 1].map((count, i) => ({ day: `2027-05-0${i + 1}`, count }))), '2027년 5월 1일까지 9명, 2027년 5월 2일까지 4명, 2027년 5월 3일까지 2명, 그 외 2명');
});

test('the preview gives as many as it said, and goes on with one that broke off', async () => {
  const api = memoryApi(PREVIEW_SEED, PREVIEW_PLAY), t = { ...terms, to: today() };
  const { count } = await api.previewGift(t);
  assert.ok(count > 0);
  await assert.rejects(api.giveGift({ ...t, id: 'new', expect: count + 1 }), { status: 409 });
  assert.deepEqual(await api.giveGift({ ...t, id: 'new', expect: count }), { ok: true, count });
  const [first, ...rest] = await api.listGifts();
  assert.deepEqual([first.id, first.count, first.done], ['new', count, true]);
  const halted = rest.find((g) => !g.done);
  assert.equal((await api.giveGift({ id: halted.id })).count, halted.total);
  assert.ok((await api.listGifts()).every((g) => g.done));
});
