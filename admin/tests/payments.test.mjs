import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { amountOf, nameOf, paymentText, paymentsIn, productOf, watchPayments } from '../app/payments.js';
import { PREVIEW_PLAY } from '../app/preview-data.js';

const NOW = new Date(2026, 11, 28, 12).getTime(), HOUR = 3600_000, DAY = 24 * HOUR;
const month = { productId: 'coordi_pro_monthly', amount: 2900, currency: 'KRW', sure: true };
/** A record as the media Worker writes it: what happened as [kind, when, more]. */
const record = (uid, events, more = {}) => ({
  id: `${uid}_pro_1`, uid, kind: 'subscription', title: '도안 보관함 · 월 구독', price: 2900, productId: month.productId, method: 'store', platform: 'ios', amount: 2900, currency: 'KRW', at: events[0][1],
  state: { active: true, renews: true, until: NOW + 30 * DAY, held: '', ended: '' },
  log: Object.fromEntries(events.map(([kind, at, x], i) => [`e${i}`, { kind, at, noted: at, ...(kind === 'bought' || kind === 'renewed' ? month : {}), ...x }])), ...more,
});
const person = (uid, more) => ({ uid, name: `${uid} 이름`, email: '', logins: [], ...more });

/** A console that listens: what it is told (paid), how often it asked the Worker, and what it remembers (mark). */
function listener({ mark = null, tests = false, people = ['a', 'b', 'c'].map((uid) => person(uid)) } = {}) {
  mock.timers.reset();
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: NOW });
  const w = { mark, tests, people, records: [], paid: [], asked: 0, listeners: 0, connected: 0, last: null, down: null };
  const api = {
    watchPurchases(cb, onErr) {
      w.listeners++;
      w.connected++;
      Object.assign(w, { hear: (live = true, changed = true) => cb({ docs: structuredClone(w.records), live, changed }), fail: (e) => { w.listeners--; onErr(e); } });
      return () => { w.listeners--; };
    },
    async listPayments() {
      w.asked++;
      const d = structuredClone(PREVIEW_PLAY.payments({ purchases: w.records, people: w.people, profiles: w.people.map(({ uid, test }) => ({ id: uid, test })) }));
      if (w.slow) await w.slow;
      if (w.down) throw w.down;
      return d;
    },
  };
  w.live = watchPayments(api, { seen: { get: () => w.mark, set: (t) => { w.mark = t; } }, includeTest: () => w.tests, onPaid: (list, people) => w.paid.push(...list.map((x) => paymentText(x, people))) });
  w.live.on((s) => { w.last = { ...s }; });
  w.settle = () => new Promise((r) => setImmediate(r));
  w.pass = async (ms) => { mock.timers.tick(ms); await w.settle(); };
  return w;
}

test('to a browser that was never here nothing is new, and nobody is asked', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - 40 * DAY], ['renewed', NOW - 10 * DAY]]), record('b', [['bought', NOW - HOUR]])];
  w.hear();
  await w.pass(60_000);
  assert.deepEqual([w.asked, w.live.count(), w.paid], [0, 0, []]);
  assert.equal(w.mark, NOW - HOUR, 'from now on what comes after this is new');
});

test('what was paid since the page was last open is counted when the console opens, and not told as if it were new', async () => {
  const w = listener({ mark: NOW - 2 * DAY });
  w.records = [record('a', [['bought', NOW - 40 * DAY], ['renewed', NOW - DAY]]), record('b', [['bought', NOW - HOUR]]), record('c', [['bought', NOW - 3 * DAY], ['cancelled', NOW - HOUR]])];
  w.hear();
  assert.equal(w.asked, 0);
  await w.pass(1000);
  assert.deepEqual([w.asked, w.live.count(), w.paid], [1, 2, []]);
});

test('a new payment is told once: who, what, how much', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - 40 * DAY]])];
  w.hear();
  w.records.push(record('b', [['bought', NOW, { amount: 1.99, currency: 'USD' }]]));
  w.hear();
  await w.pass(1000);
  assert.deepEqual(w.paid, ['새 결제 · b 이름 · 월 구독 · US$1.99']);
  assert.equal(w.live.count(), 1);
  // the store's message about the same payment, with the exact amount
  w.records[1].log.e0 = { ...w.records[1].log.e0, at: NOW + 1000, amount: 2.19 };
  w.hear();
  await w.pass(60_000);
  assert.deepEqual([w.paid.length, w.live.count()], [1, 1]);
  w.records[0].log.e1 = { kind: 'renewed', at: NOW, noted: NOW + 61_000, ...month };
  w.hear();
  await w.pass(1000);
  assert.equal(w.paid[1], '갱신 결제 · a 이름 · 월 구독 · 2,900원');
  assert.equal(w.live.count(), 2);
});

test('two buyers at the same moment are two payments', async () => {
  const w = listener();
  w.hear();
  w.records = [record('a', [['bought', NOW]])];
  w.hear();
  w.records.push(record('b', [['bought', NOW]])); // noted in the same millisecond, heard of later
  w.hear();
  await w.pass(1000);
  assert.deepEqual([w.asked, w.paid.length, w.live.count()], [1, 2, 2]);
  w.records.push(record('c', [['bought', NOW - 5]])); // another Worker was a little slower to write it down
  w.hear();
  await w.pass(5000);
  assert.deepEqual([w.paid.length, w.live.count()], [3, 3]);
});

test('a record from before there were histories is no new payment when it gets one', async () => {
  const w = listener();
  const { log, state, ...old } = record('a', [['bought', NOW - 10 * DAY]]);
  w.records = [old];
  w.hear();
  w.records = [{ ...old, state, log: { ...log, x: { kind: 'cancelled', at: NOW, noted: NOW } } }];
  w.hear();
  await w.pass(60_000);
  assert.deepEqual([w.asked, w.paid, w.live.count()], [0, [], 0]);
});

test('with the page closed the Worker is asked for payments only, with the page open for every change', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - 10 * DAY]])];
  w.hear();
  const change = (kind) => { w.records[0].log[kind] = { kind, at: Date.now(), noted: Date.now() }; w.hear(); };
  change('cancelled');
  await w.pass(60_000);
  assert.equal(w.asked, 0);
  const close = w.live.open(); // what is there is out of date
  await w.settle();
  assert.equal(w.asked, 1);
  w.hear(true, false); // nothing but the connection
  await w.pass(60_000);
  assert.equal(w.asked, 1);
  change('resumed');
  await w.pass(1000);
  assert.deepEqual([w.asked, w.last.data.payments[0].log.length, w.paid], [2, 3, []]);
  close();
  change('grace');
  await w.pass(60_000);
  assert.equal(w.asked, 2);
  w.live.open();
  w.live.open(); // the answer is on its way
  await w.settle();
  assert.equal(w.asked, 3);
});

test('an open page asks once when the console starts, and again after five minutes', async () => {
  const w = listener({ mark: 1 });
  const close = w.live.open();
  w.records = [record('a', [['bought', NOW - DAY]])];
  w.hear();
  await w.pass(30_000);
  assert.equal(w.asked, 1);
  close();
  w.live.open()();
  await w.pass(270_000);
  w.live.fresh();
  assert.equal(w.asked, 1);
  await w.pass(1); // more than five minutes, and somebody is back at the page
  w.live.fresh();
  await w.settle();
  assert.equal(w.asked, 2);
  w.live.forget(); // somebody was marked as a test account
  w.live.open()();
  await w.settle();
  assert.equal(w.asked, 3);
});

test('many changes at once are few questions', async () => {
  const w = listener();
  w.hear();
  w.live.open();
  await w.settle();
  for (let i = 0; i < 60; i++) { // two a second for half a minute
    w.records.push(record(`x${i}`, [['bought', Date.now()]]));
    w.hear();
    await w.pass(500);
  }
  await w.pass(5000);
  assert.ok(w.asked <= 8, `${w.asked} questions`);
  assert.equal(w.last.data.payments.length, 60);
  assert.equal(w.paid.length, 60, 'and every payment was told');
});

test('the empty list of a browser without a connection is not taken for the payments', async () => {
  const w = listener({ mark: NOW - DAY });
  w.hear(false, false);
  assert.equal(w.last.link, 'wait');
  w.records = [record('a', [['bought', NOW - 5 * DAY]]), record('b', [['bought', NOW - HOUR]])];
  w.hear(false, true);
  await w.pass(60_000);
  assert.equal(w.asked, 0);
  w.hear(true, false); // the server says that this is all
  await w.pass(1000);
  assert.deepEqual([w.last.link, w.paid, w.live.count()], ['on', [], 1]);
  w.hear(false, false); // offline again, and somebody pays
  w.records.push(record('c', [['bought', NOW]]));
  w.hear(false, true);
  await w.pass(60_000);
  assert.deepEqual([w.last.link, w.paid], ['wait', []]);
  w.hear(true, false);
  await w.pass(1000);
  assert.deepEqual([w.paid.length, w.live.count()], [1, 2]);
});

test('a connection that broke off is told and made anew by hand, with the payments from in between', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - DAY]])];
  w.hear();
  w.fail(new Error('resource-exhausted'));
  assert.deepEqual([w.last.link, w.listeners], ['off', 0]);
  w.records.push(record('b', [['bought', NOW]]));
  await w.pass(60_000);
  await w.live.refresh();
  assert.deepEqual([w.connected, w.paid], [2, []]);
  w.hear();
  await w.pass(5000);
  assert.deepEqual([w.last.link, w.paid.length, w.listeners], ['on', 1, 1]);
  await w.live.refresh();
  w.live.fresh();
  assert.equal(w.connected, 2, 'every connection reads all records');
  w.fail(new Error('unavailable'));
  w.live.open();
  assert.deepEqual([w.last.link, w.connected], ['wait', 3], 'opening the page takes it up as well');
});

test('when the Worker does not answer, what was there stays and the payment is told with the next answer', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - DAY]])];
  w.live.open();
  w.hear();
  await w.settle();
  const before = w.last.data;
  w.down = new Error('파일 서버 502');
  w.records.push(record('b', [['bought', NOW]]));
  w.hear();
  await w.pass(5000);
  assert.deepEqual([w.last.data === before, w.last.error.message, w.paid], [true, '파일 서버 502', []]);
  await w.pass(600_000);
  assert.equal(w.asked, 2, 'and it is not asked over and over');
  w.down = null;
  await w.live.refresh();
  assert.deepEqual([w.last.error, w.paid.length, w.live.count()], [null, 1, 1]);
});

test('a payment that comes while an answer is on its way is not lost with it', async () => {
  const w = listener();
  let arrive;
  w.slow = new Promise((r) => { arrive = r; });
  w.live.open();
  w.hear();
  await w.settle();
  w.records.push(record('a', [['bought', NOW]]));
  w.hear();
  arrive();
  w.slow = null;
  await w.settle();
  assert.deepEqual([w.last.data.payments.length, w.paid], [0, []]);
  await w.pass(5000);
  assert.deepEqual([w.asked, w.last.data.payments.length, w.paid.length], [2, 1, 1]);
});

test('an answer that takes long is not the last word on what changed since', async () => {
  const w = listener();
  let arrive;
  const slowly = () => { w.slow = new Promise((r) => { arrive = r; }); };
  w.records = [record('a', [['bought', NOW - DAY]])];
  slowly();
  const close = w.live.open();
  w.hear();
  await w.settle();
  const change = (kind) => { w.records[0].log[kind] = { kind, at: Date.now(), noted: Date.now() }; w.hear(); };
  change('cancelled');
  await w.pass(20_000);
  assert.equal(w.asked, 1, 'one question at a time');
  arrive();
  await w.settle();
  slowly();
  await w.pass(5000);
  assert.equal(w.asked, 2);
  close();
  change('resumed'); // the page is closed, the second answer is still on its way
  arrive();
  w.slow = null;
  await w.pass(60_000);
  assert.deepEqual([w.asked, w.last.data.payments[0].log.length], [2, 2]);
  w.live.open();
  await w.settle();
  assert.deepEqual([w.asked, w.last.data.payments[0].log.length], [3, 3]);
});

test('tests are neither told nor counted until the header says so', async () => {
  const w = listener({ people: [person('a', { admin: true }), person('b'), person('c'), person('d', { test: true })] });
  w.hear();
  w.records = [record('a', [['bought', NOW]]), record('b', [['bought', NOW]], { test: true }), record('d', [['bought', NOW]]), { id: 't', uid: 'c', kind: 'subscription', title: '도안 보관함 · 테스트', price: 0, productId: month.productId, method: 'test', at: NOW }];
  w.hear();
  await w.pass(1000);
  assert.deepEqual([w.asked, w.paid, w.live.count()], [1, [], 0]);
  w.tests = true;
  let told = 0;
  w.live.on(() => { told++; });
  w.live.recount();
  assert.deepEqual([told, w.live.count()], [2, 4]);
  w.records.push(record('c', [['bought', NOW + 1]], { test: true }));
  w.hear();
  await w.pass(5000);
  assert.deepEqual(w.paid, ['테스트 결제 · c 이름 · 월 구독 · 2,900원']);
});

test('what the page has shown is not new any more, here or when the console is opened again', async () => {
  const w = listener({ mark: NOW - 2 * DAY });
  w.records = [record('a', [['bought', NOW - DAY]]), record('b', [['bought', NOW - HOUR]])];
  w.hear();
  w.live.look(); // nothing is there to be seen yet
  await w.pass(1000);
  assert.equal(w.live.count(), 2);
  w.live.look();
  assert.deepEqual([w.live.count(), w.mark], [0, NOW - HOUR]);
  w.mark = NOW; // another tab has shown more than this one
  w.live.look();
  assert.equal(w.mark, NOW);
  const again = listener({ mark: NOW - HOUR });
  again.records = w.records;
  again.hear();
  await again.pass(60_000);
  assert.deepEqual([again.asked, again.live.count()], [0, 0]);
});

test('nothing is asked or told after the console was left', async () => {
  const w = listener();
  w.hear();
  w.records.push(record('a', [['bought', NOW]]));
  w.hear();
  w.live.stop();
  await w.pass(60_000);
  assert.deepEqual([w.asked, w.paid, w.listeners], [0, [], 0]);
});

test('the records say what was paid: every charge of a history, or the record itself', () => {
  const at = { toMillis: () => 5000 };
  const found = paymentsIn([record('a', [['bought', 1000], ['cancelled', 2000], ['renewed', 3000], ['refunded', 4000]]), { id: 'x', uid: 'b', at }]);
  assert.deepEqual([...found], [['a/1000', 1000], ['a/3000', 3000], ['b/5000', 5000]]);
});

test('money is written in what it was paid in, and our price only where nobody knows it', () => {
  assert.equal(amountOf({ amount: 2900, currency: 'KRW' }, 2900), '2,900원');
  assert.equal(amountOf({ amount: 0, currency: 'KRW' }, 2900), '0원');
  assert.equal(amountOf({ amount: 300, currency: 'JPY' }, 2900), 'JP¥300');
  assert.equal(amountOf({ amount: null }, 2900), '정가 2,900원');
  assert.deepEqual(['ios', 'web', 'test'].map((store) => productOf({ store, plan: 'yearly', title: 'x' })), ['1년 구독', '1년 이용권', '1년 구독']);
  assert.equal(productOf({ store: 'android', plan: null, title: '눈꽃 비니' }), '눈꽃 비니');
  assert.deepEqual([nameOf({ name: '가', nickname: '나' }), nameOf({ email: 'ab***@example.com' }), nameOf({ name: '가', gone: true }), nameOf(undefined)], ['가', 'ab***@example.com', '탈퇴한 사용자', '이름 없음']);
});
