// What was paid, as it happens. Firestore says that something in `purchases` has changed (admins may read it), and then
// the media Worker says what: whose it is, how much was charged, how it stands (GET /admin/payments). The page, the
// toast and the number in the menu all go by that answer. It is asked for when there is something to tell: at a new
// payment, and at any change while the page is open, but never twice within some seconds.
// Nothing is drawn in here (views/payments.js and main.js do that).
import { ms } from './data.js';
import { money, won } from './ui.js';

const DAY = 86400_000;
const CHARGES = ['bought', 'renewed'];
/** Money came in. An offer that cost nothing is no payment. */
export const charged = (e) => CHARGES.includes(e.kind) && e.amount !== 0;
/** Not a customer's money: a test payment, a store's sandbox, the account of an admin or a flagged one. */
export const isTest = (p, people) => p.test || !!people[p.uid]?.admin || !!people[p.uid]?.test;

export const nameOf = (u) => (u?.gone ? '탈퇴한 사용자' : u?.name || u?.nickname || u?.email || '이름 없음');
const PLAN = { monthly: '월 구독', yearly: '1년 구독', lifetime: '평생권' }, PASS = { monthly: '1개월 이용권', yearly: '1년 이용권' };
/** A plan by what it is now, the title of its record is from the day it was bought. [productId]: what it was then. */
export const productOf = (p, productId) => (p.store === 'web' ? PASS : PLAN)[productId ? productId.replace('coordi_pro_', '') : p.plan] || p.title || '이름 없는 상품';
/** What was charged, and our own price where nobody knows: the one of the day it was bought. */
export const amountOf = (x) => (x.amount == null ? `정가 ${won(x.price || 0)}` : money(x.amount, x.currency));
/** Who paid what and how much, for the toast. */
export const paymentText = ({ p, e }, people) => [isTest(p, people) ? '테스트 결제' : e.kind === 'renewed' ? '갱신 결제' : '새 결제', nameOf(people[p.uid]), productOf(p), amountOf(e)].join(' · ');

// A payment is known by its buyer and by when the Worker took note of it, which stays as it is.
const key = (uid, noted) => `${uid}/${noted}`;
/** The payments in the records, {key: noted}. A history is a JSON text in there. A record from before there were histories
 *  stands for one payment, as it does in the Worker's answer. */
export function paymentsIn(docs) {
  const found = new Map();
  for (const d of docs) {
    for (const e of d.log ? Object.values(JSON.parse(d.log)).filter((x) => CHARGES.includes(x.kind)) : [{ noted: ms(d.at) }]) found.set(key(d.uid, e.noted), e.noted);
  }
  return found;
}
export const latest = (times) => times.reduce((a, b) => Math.max(a, b), 0);

/** Listens to the payments from now on. [seen] remembers up to when this browser has shown them (get, set), [includeTest]
 *  says whether tests count, [onPaid] is told of new ones: a list of {p, e} (an entry of the answer and what of its
 *  history is new) and the people of the answer. */
export function watchPayments(api, { seen, includeTest, onPaid, now = Date.now, wait = 1000, rest = 5000 }) {
  // link: 'wait' until the server has answered and while the browser is offline, 'on', 'off' after it broke off
  const state = { data: null, error: null, link: 'wait' };
  const listeners = new Set(), unseen = new Set(), news = new Set(); // news: heard of and not told yet
  let known = null, changes = false, version = 0, answered = -1, pages = 0, timer = 0, running = null, asked = -Infinity, failed = 0;
  let off = null, again = 0, broken = 0, over = false;
  const longer = (first, times, most) => Math.min(first * 2 ** times, most); // the pause after so many failures in a row
  const tell = () => listeners.forEach((f) => f(state));
  const all = () => (state.data?.payments || []).flatMap((p) => p.log.map((e) => ({ p, e, key: key(p.uid, e.noted) })));
  const counts = ({ p, e }) => charged(e) && (includeTest() || !isTest(p, state.data.people));

  function heard({ docs, live, changed }) {
    changes ||= changed;
    state.link = live ? 'on' : 'wait';
    if (live) broken = 0;
    // Without the server the list can be empty, and then all of it would be new when the server is back.
    if (live && (changes || !known)) {
      changes = false;
      const found = paymentsIn(docs), before = unseen.size, mark = seen.get();
      if (!known) {
        known = found;
        if (mark === null) seen.set(latest([...found.values()])); // to somebody who was never here nothing is new
        else found.forEach((noted, k) => { if (noted > mark) unseen.add(k); });
        if (unseen.size && !state.data && !running) soon(); // an open page has asked already
      } else {
        for (const [k, noted] of found) {
          if (known.has(k)) continue;
          known.set(k, noted);
          const recent = noted > now() - DAY; // or else a payment of long ago that the Worker learned of only now
          if (recent) news.add(k);
          if (recent || noted > mark) unseen.add(k);
        }
        version++;
        if (pages || unseen.size > before) soon();
      }
    }
    tell();
  }
  function listen() {
    clearTimeout(again);
    if (off) return;
    state.link = 'wait';
    off = api.watchPurchases(heard, () => { // after an error it stays silent. A new connection reads all records, so not at once
      off = null;
      state.link = 'off';
      again = setTimeout(listen, longer(30_000, broken++, 600_000));
      tell();
    });
    tell();
  }

  /** Asks the Worker. What was there stays when it doesn't answer. */
  function ask() {
    clearTimeout(timer);
    timer = 0;
    if (running) return running;
    const about = version;
    asked = now();
    running = api.listPayments().then((data) => {
      Object.assign(state, { data, error: null });
      failed = 0;
      answered = about;
      const told = all().filter((x) => news.has(x.key)); // a payment after the question comes with the next answer
      told.forEach((x) => news.delete(x.key));
      if (told.some(counts)) onPaid(told.filter(counts), data.people);
    }).catch((e) => {
      state.error = e;
      failed++;
      if (pages || news.size || (unseen.size && !state.data)) soon(); // somebody waits for the answer
    }).finally(() => { running = null; tell(); });
    return running;
  }
  function soon() {
    if (over) return;
    const pause = failed ? longer(15_000, failed - 1, 300_000) : rest;
    timer ||= setTimeout(() => { timer = 0; if (running) soon(); else ask(); }, Math.max(wait, asked + pause - now()));
  }

  listen();
  return {
    /** Tells [f] how it is, now and after every change. */
    on(f) { listeners.add(f); f(state); return () => listeners.delete(f); },
    /** How many payments this browser has not shown yet. */
    count: () => all().filter((x) => unseen.has(x.key) && counts(x)).length,
    /** The page is open and hears of every change, not of payments only. */
    open() { pages++; this.fresh(); return () => { pages--; }; },
    /** Asks again when something has changed, or after a while: a pass runs out and a month ends without a word from
     *  anybody. A connection that broke off is taken up as well. */
    fresh() { listen(); if (!state.data || answered !== version || now() - asked > 300_000) ask(); },
    /** What the answer has is on the screen. */
    look() {
      const before = unseen.size, shown = all();
      shown.forEach((x) => unseen.delete(x.key));
      seen.set(Math.max(seen.get() || 0, latest(shown.map((x) => x.e.noted))));
      if (unseen.size < before) tell();
    },
    /** Another tab of this browser has shown payments. */
    sync() {
      const mark = seen.get();
      unseen.forEach((k) => { if (known.get(k) <= mark) unseen.delete(k); });
      tell();
    },
    /** Asks by hand. */
    refresh() { listen(); return ask(); },
    /** The answer is out of date for another reason: who is a test account. */
    forget() { version++; },
    /** Whether tests count is another matter now. */
    recount: tell,
    stop() { over = true; off?.(); clearTimeout(timer); clearTimeout(again); listeners.clear(); news.clear(); },
  };
}
