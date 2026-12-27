import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { firestoreApi, memoryApi } from '../app/data.js';
import { amountOf, nameOf, paymentText, paymentsIn, productOf, watchPayments } from '../app/payments.js';
import { PREVIEW_PLAY, PREVIEW_SEED } from '../app/preview-data.js';
import { COLUMNS, STATE, happened, lineOf, totals } from '../app/views/payments.js';
import { sortLines } from '../app/views/people.js';

const NOW = new Date(2026, 11, 28, 12).getTime(), HOUR = 3600_000, DAY = 24 * HOUR;
const month = { productId: 'coordi_pro_monthly', amount: 2900, currency: 'KRW', sure: true };
/** A record as the media Worker writes it: what happened as [kind, when, more]. */
const record = (uid, events, more = {}) => ({
  id: `${uid}_pro_1`, uid, kind: 'subscription', title: '도안 보관함 · 월 구독', price: 2900, productId: month.productId, method: 'store', platform: 'ios', amount: 2900, currency: 'KRW', at: events[0][1],
  state: { active: true, renews: true, until: NOW + 30 * DAY, held: '', ended: '' },
  log: JSON.stringify(Object.fromEntries(events.map(([kind, at, x], i) => [`e${i}`, { kind, at, noted: at, ...(kind === 'bought' || kind === 'renewed' ? month : {}), ...x }]))), ...more,
});
/** Something more is written into a history: {id: entry}. */
const write = (r, more) => { r.log = JSON.stringify({ ...JSON.parse(r.log), ...more }); };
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
  write(w.records[1], { e0: { ...month, kind: 'bought', at: NOW + 1000, noted: NOW, amount: 2.19, currency: 'USD' } });
  w.hear();
  await w.pass(60_000);
  assert.deepEqual([w.paid.length, w.live.count()], [1, 1]);
  write(w.records[0], { e1: { kind: 'renewed', at: NOW, noted: NOW + 61_000, ...month } });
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
  w.records = [{ ...old, state, log }];
  write(w.records[0], { x: { kind: 'cancelled', at: NOW, noted: NOW } });
  w.hear();
  await w.pass(60_000);
  assert.deepEqual([w.asked, w.paid, w.live.count()], [0, [], 0]);
});

test('a payment of long ago that the Worker learned of only now is not told as new', async () => {
  const w = listener({ mark: NOW - 5 * DAY });
  w.records = [record('a', [['bought', NOW - 90 * DAY]])];
  w.hear();
  write(w.records[0], { e1: { ...month, kind: 'renewed', at: NOW - 60 * DAY, noted: NOW - 60 * DAY } }); // before this browser was last here
  w.hear();
  await w.pass(60_000);
  assert.deepEqual([w.asked, w.paid, w.live.count()], [0, [], 0]);
  write(w.records[0], { e2: { ...month, kind: 'renewed', at: NOW - 3 * DAY, noted: NOW - 3 * DAY } }); // and one after
  w.hear();
  await w.pass(1000);
  assert.deepEqual([w.asked, w.paid, w.live.count()], [1, [], 1]);
});

test('with the page closed the Worker is asked for payments only, with the page open for every change', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - 10 * DAY]])];
  w.hear();
  const change = (kind) => { write(w.records[0], { [kind]: { kind, at: Date.now(), noted: Date.now() } }); w.hear(); };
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

test('a connection that broke off is told and made anew, with the payments from in between', async () => {
  const w = listener();
  w.records = [record('a', [['bought', NOW - DAY]])];
  w.hear();
  w.fail(new Error('resource-exhausted'));
  assert.deepEqual([w.last.link, w.listeners], ['off', 0]);
  w.records.push(record('b', [['bought', NOW]]));
  await w.pass(29_000);
  assert.equal(w.connected, 1);
  await w.pass(1000);
  assert.deepEqual([w.connected, w.last.link], [2, 'wait'], 'by itself, on whatever page');
  w.hear();
  await w.pass(5000);
  assert.deepEqual([w.last.link, w.paid.length, w.listeners], ['on', 1, 1]);
  await w.live.refresh();
  w.live.fresh();
  assert.equal(w.connected, 2, 'every connection reads all records');
  // it breaks off again and again: longer pauses, at most ten minutes
  const pauses = [];
  for (let i = 0; i < 7; i++) {
    const { connected } = w;
    let waited = 0;
    w.fail(new Error('resource-exhausted'));
    while (w.connected === connected) { await w.pass(10_000); waited += 10; }
    pauses.push(waited);
  }
  assert.deepEqual(pauses, [30, 60, 120, 240, 480, 600, 600]);
  w.fail(new Error('unavailable'));
  const { connected } = w;
  await w.live.refresh();
  assert.deepEqual([w.last.link, w.connected], ['wait', connected + 1], 'or at once by hand');
  w.hear();
  w.fail(new Error('unavailable'));
  w.live.open();
  assert.deepEqual([w.last.link, w.connected], ['wait', connected + 2], 'and with the page');
  await w.pass(3600_000);
  assert.equal(w.connected, connected + 2);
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
  w.down = null;
  await w.live.refresh();
  assert.deepEqual([w.last.error, w.paid.length, w.live.count()], [null, 1, 1]);
});

test('on whatever page, a payment is told as soon as the Worker answers again', async () => {
  const w = listener({ mark: NOW - DAY });
  w.records = [record('a', [['bought', NOW - HOUR]])];
  w.down = new Error('파일 서버 502');
  w.hear();
  const minute = async (n) => { const { asked } = w; for (let i = 0; i < n * 12; i++) await w.pass(5000); return w.asked - asked; };
  assert.deepEqual([await minute(1), await minute(9), await minute(60)], [3, 3, 12], 'and it is not asked over and over');
  w.records.push(record('b', [['bought', Date.now()]]));
  w.hear();
  w.down = null;
  await minute(4);
  while (w.last.error) await w.pass(1000);
  assert.deepEqual([w.paid.length, w.live.count()], [1, 2]);
  w.records.push(record('c', [['bought', Date.now()]]));
  w.hear();
  await w.pass(5000);
  assert.equal(w.paid.length, 2, 'the next one without a long pause');
  assert.equal(await minute(60), 0, 'nobody waits for anything any more');
  // later, with an answer there already
  w.down = new Error('파일 서버 502');
  w.records.push(record('a', [['bought', Date.now()]], { id: 'a_pro_2' }));
  w.hear();
  await w.pass(5000);
  w.down = null;
  await w.pass(15_000);
  assert.equal(w.paid.length, 3);
});

test('a page that was left asks no more when its question failed', async () => {
  const w = listener();
  w.hear();
  w.down = new Error('파일 서버 502');
  const close = w.live.open();
  await w.settle();
  close();
  for (let i = 0; i < 60; i++) await w.pass(60_000);
  assert.equal(w.asked, 2, 'but for the one time that was set already');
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
  const change = (kind) => { write(w.records[0], { [kind]: { kind, at: Date.now(), noted: Date.now() } }); w.hear(); };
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
  w.records.push(record('c', [['bought', NOW + 1500]]), record('a', [['bought', NOW + 9000]]));
  w.hear();
  await w.pass(5000);
  assert.equal(w.live.count(), 2);
  w.mark = NOW + 1500;
  w.live.sync();
  assert.equal(w.live.count(), 1, 'and this one hears of it');
  const again = listener({ mark: NOW - HOUR });
  again.records = w.records.slice(0, 2);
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

  // nor when a question fails then, or when the connection had broken off
  const x = listener();
  let give;
  x.slow = new Promise((r) => { give = r; });
  x.down = new Error('401');
  x.live.open();
  x.live.stop();
  give();
  await x.settle();
  for (let i = 0; i < 60; i++) await x.pass(60_000);
  assert.equal(x.asked, 1);
  const y = listener();
  y.fail(new Error('permission-denied'));
  await y.live.refresh();
  y.fail(new Error('permission-denied'));
  y.live.stop();
  await y.pass(3600_000);
  assert.equal(y.connected, 2);
});

test('the records say what was paid: every charge of a history, or the record itself', () => {
  const at = { toMillis: () => 5000 };
  const found = paymentsIn([record('a', [['bought', 1000], ['cancelled', 2000], ['renewed', 3000], ['refunded', 4000]]), { id: 'x', uid: 'b', at }]);
  assert.deepEqual([...found], [['a/1000', 1000], ['a/3000', 3000], ['b/5000', 5000]]);
});

test('Firestore tells of the records, and of the connection by itself; the Worker is asked as this admin', async () => {
  const heard = [], calls = [];
  let listen;
  const F = { collection: (db, path) => path, onSnapshot: (...args) => { listen = args; return () => heard.push('left'); } };
  const real = firestoreApi({ F, db: {}, auth: { currentUser: { getIdToken: async () => 'token' } } });
  const leave = real.watchPurchases((x) => heard.push(x), () => heard.push('broke off'));
  const [path, options, next, error] = listen;
  assert.deepEqual([path, options], ['purchases', { includeMetadataChanges: true }]);
  const snapshot = (fromCache, changes) => ({ docs: [{ id: 'a_pro_1', data: () => ({ uid: 'a' }) }], metadata: { fromCache }, docChanges: () => Array(changes) });
  next(snapshot(true, 1));
  next(snapshot(false, 0));
  error(new Error('permission-denied'));
  leave();
  const docs = [{ id: 'a_pro_1', uid: 'a' }];
  assert.deepEqual(heard, [{ docs, live: false, changed: true }, { docs, live: true, changed: false }, 'broke off', 'left']);

  const { fetch } = globalThis;
  try {
    globalThis.fetch = async (url, init) => { calls.push([url, init.method, init.headers.authorization]); return Response.json({ ok: true, payments: [] }); };
    assert.deepEqual(await real.listPayments(), { ok: true, payments: [] });
  } finally { globalThis.fetch = fetch; }
  assert.deepEqual(calls, [['https://media.coordi.dev/admin/payments', 'GET', 'Bearer token']]);
});

test('money is written in what it was paid in, and our price only where nobody knows it', () => {
  assert.equal(amountOf({ amount: 2900, currency: 'KRW' }), '2,900원');
  assert.equal(amountOf({ amount: 0, currency: 'KRW', price: 2900 }), '0원');
  assert.equal(amountOf({ amount: 300, currency: 'JPY' }), 'JP¥300');
  assert.equal(amountOf({ amount: null, price: 2900 }), '정가 2,900원');
  assert.deepEqual(['ios', 'web', 'test'].map((store) => productOf({ store, plan: 'yearly', title: 'x' })), ['1년 구독', '1년 이용권', '1년 구독']);
  assert.equal(productOf({ store: 'web', plan: 'monthly' }), '30일권', 'as the page that sells it calls it');
  assert.equal(productOf({ store: 'android', plan: null, title: '눈꽃 비니' }), '눈꽃 비니');
  assert.deepEqual([nameOf({ name: '가', nickname: '나' }), nameOf({ email: 'ab***@example.com' }), nameOf({ name: '가', gone: true }), nameOf(undefined)], ['가', 'ab***@example.com', '탈퇴한 사용자', '이름 없음']);
});

// ---------- the page ----------
const api = memoryApi(PREVIEW_SEED, PREVIEW_PLAY), sample = await api.listPayments();
const lines = sample.payments.map((p) => lineOf(p, sample.people));
const plain = (x) => String(x).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('a line has a field for every column to sort by, and a cell or a dash', () => {
  for (const x of lines) {
    for (const c of COLUMNS) {
      assert.ok(c.k in x, `${c.k} of ${x.title}`);
      assert.match(plain(c.cell(x)), /\S/, `${c.k} of ${x.title}`);
      assert.doesNotMatch(plain(c.cell(x)), /undefined|null|NaN|\[object/, `${c.k} of ${x.title}`);
    }
  }
  assert.ok(lines.some((x) => x.test) && lines.some((x) => x.u.gone), 'also of tests and of somebody who left');
  assert.match(String(COLUMNS.at(-1).cell(lines[0])), /aria-expanded="false"/, 'a history that is closed says so');
});

test('without a column the last payment comes first, and a sum in dollars is sorted by our own price', () => {
  assert.deepEqual(sortLines([...lines], { key: null, dir: -1 }).map((x) => x.last), lines.map((x) => x.last).sort((a, b) => b - a));
  const byAmount = sortLines([...lines], { key: 'amount', dir: -1 }).map((x) => x.p.price);
  assert.deepEqual(byAmount, [...byAmount].sort((a, b) => b - a));
  for (const dir of [1, -1]) assert.equal(sortLines([...lines], { key: 'until', dir }).at(-1).until, null, 'what has no end is last either way');
});

/** A purchase as the Worker's answer has it. */
const entry = (uid, state, log, more = {}) => ({ id: uid, uid, kind: 'subscription', title: '', productId: month.productId, plan: 'monthly', store: 'ios', test: false, price: 2900, count: 1, state, until: 0, at: NOW, amount: 2900, currency: 'KRW', orderId: null, log, ...more });
const pay = (at, amount = 2900, currency = 'KRW', kind = 'bought') => ({ kind, at, noted: at, productId: month.productId, amount, currency, sure: true });
const people = Object.fromEntries('abcdefg'.split('').map((uid) => [uid, person(uid)]));
const sums = (...list) => totals(list.map((p) => lineOf(p, people)), NOW);

test('who subscribes now is counted by the person: with a plan that will end or is behind with its payment, not with one that is over', () => {
  const t = sums(entry('a', 'active', [], { plan: 'yearly' }), entry('a', 'active', []), entry('b', 'cancelled', []), entry('c', 'grace', []), entry('d', 'held', []), entry('e', 'expired', []),
    entry('f', 'active', [], { store: 'web', plan: 'yearly' }), entry('g', 'done', [], { kind: 'pattern', plan: null }));
  assert.deepEqual([t.using, t.plans, t.ending, t.held], [4, [['monthly', 2], ['yearly', 2]], 1, 2]);
});

test('the money is what was charged this month without what was given back, each currency by itself', () => {
  const first = new Date(2026, 11, 1).getTime();
  const t = sums(entry('a', 'active', [pay(first - 1), pay(first, 2900, 'KRW', 'renewed')]), entry('b', 'active', [pay(NOW, 14900)]), entry('c', 'active', [pay(NOW, 1.99, 'USD')]), entry('d', 'active', [pay(NOW, 0)]),
    entry('e', 'refunded', [pay(first - DAY), { kind: 'refunded', at: NOW, noted: NOW, amount: 2900, currency: 'KRW' }]));
  assert.deepEqual([t.sums, t.paid, t.refunds, t.listed, t.month], [{ KRW: 14900, USD: 1.99 }, 3, 1, 0, 12]);
});

test('a payment of which only our price is known is named and not added, and a refund without its amount is counted', () => {
  const t = sums(entry('a', 'active', [{ kind: 'bought', at: NOW, noted: NOW, price: 3000 }]), entry('b', 'revoked', [pay(NOW), { kind: 'revoked', at: NOW, noted: NOW }]),
    entry('c', 'refunded', [pay(NOW), { kind: 'revoked', at: NOW, noted: NOW }, { kind: 'refunded', at: NOW, noted: NOW, amount: 2900, currency: 'KRW' }]));
  assert.deepEqual([t.sums, t.paid, t.listed, t.listedSum, t.refunds, t.unknown], [{ KRW: 2900 }, 3, 1, 3000, 2, 1]);
});

test('with the tests switched on the money says how many of them are in it', () => {
  const t = sums(entry('a', 'active', [pay(NOW)]), entry('b', 'active', [pay(NOW), pay(NOW, 2900, 'KRW', 'renewed')], { test: true }));
  assert.deepEqual([t.paid, t.tests, t.sums], [3, 2, { KRW: 8700 }]);
});

const KINDS = ['bought', 'renewed', 'refunded', 'cancelled', 'resumed', 'grace', 'held', 'paused', 'recovered', 'expired', 'revoked', 'replaced', 'reopened', 'movedIn', 'movedOut'];
const STATES = ['active', 'cancelled', 'grace', 'held', 'paused', 'expired', 'refunded', 'revoked', 'replaced', 'movedOut', 'done'];

test('everything the Worker can say has words of its own', () => {
  for (const state of STATES) assert.ok(STATE[state]?.[0], state);
  const told = happened(entry('a', 'active', KINDS.map((kind, i) => ({ ...pay(NOW + i), kind }))));
  assert.equal(told.length, KINDS.length);
  for (const e of told) assert.match(e.what, /[가-힣]/, e.kind);
});

test('a history begins with the latest and says what was paid for, till when and under which number', () => {
  const yearly = { ...pay(NOW + 2, 14900), productId: 'coordi_pro_yearly', until: new Date(2027, 11, 28).getTime(), orderId: '2000000000000001' };
  const [now, off, first] = happened(entry('a', 'active', [pay(NOW), { kind: 'cancelled', at: NOW + 1, noted: NOW + 1 }, yearly]));
  assert.deepEqual([now.what, now.money, now.more], ['결제 · 1년 구독', '14,900원', ['2027.12.28까지', '주문 번호 2000000000000001']]);
  assert.deepEqual([off.what, off.money], ['자동 갱신을 껐어요', '']);
  assert.equal(first.what, '첫 결제 · 월 구독');
  const [unsure] = happened(entry('a', 'active', [{ ...pay(NOW), sure: undefined }], { store: 'android' }));
  assert.deepEqual(unsure.more, ['Google이 알려 준 요금제 가격']);
  assert.deepEqual(happened(entry('a', 'active', [pay(NOW)], { store: 'android' }))[0].more, []);
  const [back] = happened(entry('a', 'refunded', [{ kind: 'refunded', at: NOW, noted: NOW, amount: 2900, currency: 'KRW' }]));
  assert.equal(back.money, '− 2,900원');
  assert.equal(happened(entry('a', 'active', [{ kind: 'bought', at: NOW, noted: NOW, price: 3000 }]))[0].money, '정가 3,000원', 'of the day it was bought');
  assert.deepEqual(happened(entry('a', 'active', [pay(NOW, 2900, 'KRW', 'renewed')])).map((e) => e.what), ['갱신 결제'], 'the first one that is known need not be the first');
});

test('the preview answers as the Worker does, and somebody pays when they are asked to', async () => {
  assert.deepEqual(Object.keys(sample), ['ok', 'at', 'accounts', 'partial', 'people', 'payments']);
  assert.deepEqual(Object.keys(sample.payments[0]).sort(), ['amount', 'at', 'count', 'currency', 'id', 'kind', 'log', 'orderId', 'plan', 'price', 'productId', 'state', 'store', 'test', 'title', 'uid', 'until']);
  assert.deepEqual(Object.keys(sample.people.u1).sort(), ['admin', 'closed', 'email', 'gone', 'logins', 'name', 'nickname', 'test']);
  const paid = [], live = memoryApi(PREVIEW_SEED, PREVIEW_PLAY);
  mock.timers.reset();
  const watch = watchPayments(live, { seen: { get: () => null, set: () => {} }, includeTest: () => false, onPaid: (list, who) => paid.push(...list.map((x) => paymentText(x, who))), wait: 0, rest: 0 });
  live.pretendPayment();
  await new Promise((r) => setTimeout(r, 300));
  watch.stop();
  assert.equal(paid.length, 1);
});
