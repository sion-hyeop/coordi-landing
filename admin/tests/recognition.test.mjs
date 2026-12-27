import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createContext, runInContext, runInThisContext } from 'node:vm';
import { DETECT_DOC, firestoreApi, memoryApi } from '../app/data.js';
import { GROUPS, NOTHING, TEXT, compare, draftOf, draftStore, engineAside, gist, keyOf, linesOf, measure, moved, problem, progress, ranges, result, rulesOf, startTrial, sumUp, told } from '../app/recognition.js';
import { EXAMPLES, guide } from '../app/recognition-guide.js';
import { PREVIEW_SEED } from '../app/preview-data.js';

// the engine as it is served; it comes from core-d (mobile/tool/recognition)
const file = new URL(`../engine/${DETECT_DOC}.js`, import.meta.url), skip = existsSync(file) ? false : `${file.pathname} is not here`;
if (!skip) runInThisContext(readFileSync(file, 'utf8'));
const engine = globalThis.coordiDetect;

const LIST = [{ name: 'lineContrast', initial: 8, min: 2, max: 60, whole: false }, { name: 'shortLine', initial: 0.6, min: 0.3, max: 1, whole: false }, { name: 'minChart', initial: 10, min: 2, max: 60, whole: true }];
const rules = (values = {}, script = '') => ({ values, script });

// ---------- the numbers ----------
test('every number of the engine is explained, and nothing is that the engine does not have', { skip }, () => {
  assert.equal(engine.doc, DETECT_DOC);
  assert.deepEqual(Object.keys(TEXT).sort(), engine.values.map((v) => v.name).sort());
  assert.equal(GROUPS.reduce((n, g) => n + Object.keys(g.items).length, 0), engine.values.length, 'each in one group only');
  for (const [name, text] of Object.entries(TEXT)) assert.ok(text.length === 5 && text.every(Boolean), `${name}: name, unit, what it is, larger, smaller`);
  assert.equal(new Set(Object.values(TEXT).map(([label]) => label)).size, engine.values.length, 'no two of them are called the same');
});

test('a number says at its field what is wrong with it', () => {
  const [contrast, , chart] = LIST;
  assert.deepEqual(['8', '2', '60', ' 7.5 '].map((x) => problem(contrast, x)), ['', '', '', '']);
  assert.deepEqual(['1.9', '61', '-3'].map((x) => problem(contrast, x)), Array(3).fill('2부터 60까지 넣을 수 있어요.'));
  assert.deepEqual(['', '  ', '여덟', '8px', 'Infinity'].map((x) => problem(contrast, x)), Array(5).fill('숫자를 넣어 주세요.'));
  assert.deepEqual([problem(chart, '12'), problem(chart, '12.5')], ['', '소수점 없이 넣어 주세요.']);
});

test('the draft becomes rules with nothing but what differs from the built-in recognition', () => {
  const draft = { numbers: { lineContrast: '6', shortLine: '0.60', minChart: '400' }, script: ' \n' };
  assert.deepEqual(rulesOf(draft, LIST), rules({ lineContrast: 6 }), 'typed like the built-in value, out of range and a blank script: none of them');
  assert.equal(keyOf(rules({ a: 1, b: 2 }, 'x')), keyOf(rules({ b: 2, a: 1 }, 'x')), 'the order does not matter: Firestore gives maps back in its own');
  assert.notEqual(keyOf(rules({ a: 1 })), keyOf(rules({ a: 1 }, 'x')));
  assert.deepEqual(moved(rules({ lineContrast: 6, minChart: 12 }), rules({ minChart: 12, shortLine: 0.5 }), LIST), [{ name: 'lineContrast', from: 6, to: 8 }, { name: 'shortLine', from: 0.6, to: 0.5 }]);
  assert.deepEqual([gist(NOTHING), gist(rules({ a: 1, b: 1 })), gist(rules({ a: 1 }, 'one\ntwo\n')), gist(rules({}, 'x'))], ['기본 인식 그대로', '숫자 2개', '숫자 1개 · 규칙 코드 2줄', '규칙 코드 1줄']);
  assert.deepEqual(['', '\n\n', 'a', 'a\nb\n\n'].map(linesOf), [0, 0, 1, 2]);
});

// ---------- two readings ----------
/** A chart of [n] rows, 10 points high and 100 wide, its top left corner at x, y; the bottom row is [first]. */
const chart = (x, y, n, { first = 1, cells = 10, wide = 100 } = {}) => ({ cell: [10, 10], labelled: false, bbox: [x, y, x + wide, y + n * 10],
  rows: Array.from({ length: n }, (_, i) => ({ num: first + n - 1 - i, y0: y + i * 10, y1: y + (i + 1) * 10, cells, spans: [[x, x + wide]] })) });
const reading = (charts, more) => ({ w: 595, h: 842, charts, log: [], error: null, ms: 1, ...more });
const between = (now, draft) => compare(reading(now), reading(draft));

test('the same charts are the same in whatever order, and a hair does not make them different', () => {
  const [a, b] = [chart(50, 50, 12), chart(50, 400, 20)], near = structuredClone(b);
  near.rows.forEach((r) => { r.y0 += 1; r.y1 += 1; r.spans[0][1] -= 2; });
  assert.deepEqual(between([a, b], [near, a]).map((c) => [c.n, c.state, c.now === (c.n === 1 ? b : a)]), [[1, 'same', true], [2, 'same', true]]);
  assert.deepEqual(between([], []), []);
});

test('a chart that is new, one that is gone, one that has grown', () => {
  const [left, right, small] = [chart(50, 50, 12), chart(300, 50, 12), chart(50, 400, 10)], grown = chart(50, 380, 14, { wide: 200, cells: 20 });
  const list = between([left, small], [grown, right]);
  assert.deepEqual(list.map((c) => c.state), ['changed', 'new', 'gone'], 'what is gone comes last');
  assert.deepEqual(told(list[1]), ['새로 찾았어요 (12단 × 10코)']);
  assert.deepEqual(told(list[2]), ['이제 못 찾아요 (12단 × 10코)']);
  assert.deepEqual(told(list[0]), ['10단 → 14단', '새로 생긴 단: 1–2, 13–14', '단 번호가 바뀌었어요 (1–10 → 3–12)', '코 수가 바뀐 단 10개: 12단 10코 → 20코, 11단 10코 → 20코, 10단 10코 → 20코 …']);
});

test('charts that lie over each other: the best fit is the same chart, and a third of it elsewhere does not make it another one', () => {
  const around = chart(20, 20, 60, { wide: 500, cells: 50 }), inside = chart(100, 100, 12);
  assert.deepEqual(between([around, inside], [inside]).map((c) => [c.state, c.now]), [['same', inside], ['gone', around]]);
  assert.deepEqual(between([chart(50, 50, 21)], [chart(50, 120, 21)]).map((c) => c.state), ['changed']);
  assert.deepEqual(between([chart(50, 50, 21)], [chart(50, 190, 21)]).map((c) => c.state), ['new', 'gone']);
});

test('rows are told apart by their place: new at the bottom, other numbers, other stitches, moved', () => {
  const was = chart(50, 50, 40);
  const one = (draft) => { const list = between([was], [draft]); assert.equal(list.length, 1); return list[0]; };
  const longer = one(chart(50, 50, 42));
  assert.deepEqual(told(longer), ['40단 → 42단', '새로 생긴 단: 1–2', '단 번호가 바뀌었어요 (1–40 → 3–42)']);
  assert.deepEqual(longer.rows.map((r) => !r.now), [...Array(40).fill(false), true, true]);
  assert.deepEqual(told(one(chart(50, 50, 40, { first: 41 }))), ['단 번호가 바뀌었어요 (1–40 → 41–80)']);
  const less = structuredClone(was);
  less.rows.splice(3, 1);
  assert.deepEqual(told(one(less)), ['40단 → 39단', '없어진 단: 37']);
  const stitches = structuredClone(was);
  stitches.rows[39].cells = 11;
  assert.deepEqual(told(one(stitches)), ['코 수가 바뀐 단 1개: 1단 10코 → 11코']);
  const half = structuredClone(was); // half a row lower: every row next to its own old place, none beside a neighbour
  half.rows.forEach((r) => { r.y0 += 5; r.y1 += 5; });
  assert.deepEqual(told(one(half)), ['자리가 옮겨진 단: 1–40']);
  const gap = structuredClone(was);
  gap.rows[0].spans = [[50, 80], [120, 150]];
  assert.deepEqual(told(one(gap)), ['자리가 옮겨진 단: 40']);
  assert.equal(measure(was), '40단 × 10코');
  assert.equal(ranges([7, 1, 3, 2, 1200, 1201]), '1–3, 7, 1,200–1,201');
});

test('a trial is one line: pages, how many differ, charts and rows from how many to how many', () => {
  const page = (now, draft, more) => { const [a, b] = [reading(now), reading(draft, more)], charts = compare(a, b); return { now: a, draft: b, charts, changed: charts.some((c) => c.state !== 'same') }; };
  const [a, b] = [chart(50, 50, 12), chart(50, 300, 20)];
  assert.equal(result(sumUp([page([a], [a]), page([], [])])), '2쪽을 모두 지금과 똑같이 읽었어요. 차트 1개, 단 12개예요.');
  assert.equal(result(sumUp([page([a], [a, b]), page([a], [a])])), '2쪽 중 1쪽이 달라졌어요. 차트 2개 → 3개, 단 24개 → 44개.');
  assert.equal(result(sumUp([page([a], [chart(50, 50, 12, { first: 5 })], { error: { message: '…', line: 2 } }), { error: 'page' }])), '1쪽 중 1쪽이 달라졌어요. 차트 1개 그대로, 단 12개 그대로. 규칙 코드가 멈춘 쪽이 1개 있어요. 읽지 못한 쪽이 1개 있어요.');
  assert.equal(result(sumUp([])), '읽은 쪽이 없어요.');
});

// ---------- a trial ----------
/** An engine that finds as many charts on a page as the rules say, and keeps a record of what is open. */
function pretend() {
  const w = { open: new Set(), most: 0, opened: [], read: [], closed: 0 };
  w.engine = { async open(bytes) {
    const [id, pages] = bytes;
    if (id === 0) throw new Error('password');
    const doc = { pages, async read(page, r) { w.read.push([id, page, r]); if (id === 9 && page === 1) return reading([], { w: 0, h: 0 }); return reading(Array.from({ length: r.values.charts || 1 }, (_, i) => chart(50, 50 + i * 200, 10)), { log: r.script ? [`${id}:${page}`] : [] }); },
      async picture(page, width) { return { page, width, id }; }, async close() { w.open.delete(doc); w.closed++; } };
    w.open.add(doc);
    w.opened.push(id);
    w.most = Math.max(w.most, w.open.size);
    return doc;
  }, end() { w.open.clear(); } };
  return w;
}
const pdf = (id, pages = 1) => ({ name: `${id}.pdf`, bytes: async () => new Uint8Array([id, pages]).buffer });
const trial = (w, files, more) => startTrial({ engine: w.engine, assets: '/pdfium/', files, now: NOTHING, draft: rules({ charts: 2 }, 'x'), tell() {}, ...more });

test('every page is read by both rules, one document at a time, and one that does not open stops nothing', async () => {
  const w = pretend(), steps = [];
  const changed = { name: '7.pdf', bytes: () => Promise.reject(Object.assign(new Error('The requested file could not be read'), { name: 'NotReadableError' })) };
  const t = trial(w, [pdf(1, 2), pdf(0), pdf(3), changed], { tell: (x) => steps.push(progress(x)) });
  await t.done;
  assert.deepEqual(w.read.map(([id, page, r]) => [id, page, r.values.charts || 1]), [[1, 0, 1], [1, 0, 2], [1, 1, 1], [1, 1, 2], [3, 0, 1], [3, 0, 2]]);
  assert.deepEqual(t.files, [{ name: '1.pdf', pages: 2, read: 2, error: '' }, { name: '0.pdf', pages: 0, read: 0, error: 'password' }, { name: '3.pdf', pages: 1, read: 1, error: '' }, { name: '7.pdf', pages: 0, read: 0, error: 'moved' }]);
  assert.deepEqual(t.pages.map((p) => [p.file, p.page, p.changed, p.charts.map((c) => c.state).join()]), [[0, 0, true, 'same,new'], [0, 1, true, 'same,new'], [2, 0, true, 'same,new']]);
  assert.deepEqual([t.running, t.stopped, steps.at(-1), [...steps].sort((a, b) => a - b)], [false, false, 1, steps]);
  assert.ok(w.most <= 2, 'patterns can be large: the one that is read and the one before');
  // the picture of a page long after it was read: its document is opened again
  assert.deepEqual(await t.picture(t.pages[0], 300), { page: 0, width: 300, id: 1 });
  assert.deepEqual([w.opened, w.open.size], [[1, 3, 1], 1]);
  t.close();
  assert.equal(w.open.size, 0, 'the engine ends with the trial');
});

test('a trial ends after the page it is reading, keeps what it has, and a broken page is told', async () => {
  const w = pretend(), t = trial(w, [pdf(9, 80), pdf(1)], { tell: (x) => { if (x.files[0].read === 3) x.stop(); } });
  await t.done;
  assert.deepEqual([t.stopped, t.running, t.pages.length, t.files[0].read, t.files[1].pages], [true, false, 3, 3, 0]);
  assert.deepEqual(t.pages.map((p) => p.error), [undefined, 'page', undefined]);
  assert.equal(result(sumUp(t.pages)), '2쪽 중 2쪽이 달라졌어요. 차트 2개 → 4개, 단 20개 → 40개. 읽지 못한 쪽이 1개 있어요.');
  t.close();
});

/** A Worker for Node: the real file in a context of its own, and what is said is copied, as between threads. */
const pretendWorker = (engine, w) => class {
  constructor(url, { name }) {
    const say = (data) => setImmediate(() => this.over || this.onmessage({ data: structuredClone(data) }));
    this.scope = createContext({ name, postMessage: say, importScripts: (path) => { w.file = new URL(path, url).href; if (!engine) throw new Error('404'); this.scope.coordiDetect = engine; } });
    this.scope.self = this.scope;
    w.worker = this;
    setImmediate(() => { try { runInContext(readFileSync(new URL('../app/recognition-worker.js', import.meta.url), 'utf8'), this.scope); } catch (e) { this.onerror(e); } });
  }
  postMessage(data, transfer) { const copy = structuredClone(data, { transfer }); setImmediate(() => this.over || this.scope.onmessage({ data: copy })); }
  terminate() { this.over = true; }
};

test('the engine of a trial works in a worker, says there what went wrong, and ends at once', async (t) => {
  t.after(() => { delete globalThis.Worker; delete globalThis.document; });
  globalThis.document = { baseURI: 'https://site.test/admin/' };
  const w = pretend(), at = {};
  globalThis.Worker = pretendWorker(w.engine, at);
  const engine = engineAside(), bytes = new Uint8Array([4, 3]);
  const doc = await engine.open(bytes, '/pdfium/'), other = await engine.open(new Uint8Array([5, 1]), '/pdfium/');
  assert.deepEqual([doc.pages, other.pages, bytes.length, at.file], [3, 1, 0, `https://site.test/admin/engine/${DETECT_DOC}.js`]);
  const [a, b, picture] = await Promise.all([doc.read(2, rules({ charts: 2 }, 'x')), other.read(0, NOTHING), doc.picture(1, 300)]);
  assert.deepEqual([a.charts.length, a.log, b.charts.length, picture], [2, ['4:2'], 1, { page: 1, width: 300, id: 4 }]);
  await assert.rejects(engine.open(new Uint8Array([0, 1]), '/pdfium/'), { message: 'password' });
  at.worker.onerror(); // something in the engine, long after it has loaded: not a missing file
  await doc.close();
  assert.equal(w.open.size, 1);
  const waits = other.read(0, NOTHING);
  engine.end();
  await assert.rejects(waits, { message: 'closed' });
  await assert.rejects(other.read(0, NOTHING), { message: 'closed' });
  // its file did not come
  globalThis.Worker = pretendWorker(null, at);
  await assert.rejects(engineAside().open(new Uint8Array([4, 3]), '/pdfium/'), { message: 'pdfium' });
});

// ---------- the draft ----------
test('the draft outlives the page, as it was typed, and a browser that keeps nothing says so', () => {
  const box = new Map(), storage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: (k) => box.delete(k) };
  const store = draftStore(() => storage);
  assert.equal(store.get(), null);
  const draft = { ...draftOf({ rev: 3, values: { minChart: 12 }, script: 'function charts() {}' }), note: '메모' };
  assert.deepEqual(draft, { numbers: { minChart: '12' }, script: 'function charts() {}', note: '메모', reread: true, base: 3, tried: null });
  draft.numbers.lineContrast = '9oo'; // half typed is kept as well
  assert.equal(store.set(draft), true);
  assert.deepEqual(draftStore(() => storage).get(), draft);
  store.clear();
  assert.equal(store.get(), null);
  for (const text of ['{', '3', 'null', '{"script":1,"numbers":{}}', '{"script":""}']) { box.set('coordi-admin-detect-draft', text); assert.equal(store.get(), null, text); }
  const blocked = draftStore(() => { throw new Error('blocked'); });
  assert.deepEqual([blocked.get(), blocked.set(draft), blocked.clear()], [null, false, undefined]);
});

// ---------- publishing ----------
const next = (more) => ({ values: { minChart: 12 }, script: '', note: '', reread: true, ...more });

test('a publication is one number higher, also when an old one comes back, and is asked for again only when it says so', async () => {
  const api = memoryApi({ });
  assert.deepEqual([await api.getDetect(), await api.listDetect()], [null, []]);
  assert.equal(await api.publishDetect(next({ note: '하나' }), 0), 1);
  const { updatedAt, ...first } = await api.getDetect();
  assert.deepEqual([first, typeof updatedAt], [{ rev: 1, reread: 1, values: { minChart: 12 }, script: '' }, 'number'], 'no note for the apps');
  assert.equal(await api.publishDetect(next({ values: {}, reread: false }), 1), 2);
  assert.deepEqual([(await api.getDetect()).rev, (await api.getDetect()).reread], [2, 1], 'patterns read by 1 stay as they are');
  assert.equal(await api.publishDetect(next({ note: '하나' }), 2), 3);
  assert.deepEqual((await api.listDetect()).map((r) => [r.id, r.rev, r.reread, r.note, r.values]), [['detect12-r3', 3, true, '하나', { minChart: 12 }], ['detect12-r2', 2, false, '', {}], ['detect12-r1', 1, true, '하나', { minChart: 12 }]]);
});

test('who publishes on top of rules nobody has shown them writes nothing', async () => {
  const api = memoryApi(PREVIEW_SEED), seen = (await api.getDetect()).rev;
  await api.publishDetect(next({ note: '다른 사람' }), seen);
  const before = [await api.getDetect(), await api.listDetect()];
  await assert.rejects(api.publishDetect(next({ values: {} }), seen), { code: 'changed' });
  assert.deepEqual([await api.getDetect(), await api.listDetect()], before);
});

test('the history is in the order of its numbers: 10 comes after 9, not after 1', async () => {
  const api = memoryApi({ config: { promo: { on: true } } });
  for (let i = 0; i < 11; i++) await api.publishDetect(next(), i);
  assert.deepEqual((await api.listDetect()).map((r) => r.rev), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
});

test('in Firestore a publication is one transaction that reads first and writes both documents', async () => {
  const docs = new Map(), calls = [], snap = (id) => ({ id, exists: () => docs.has(id), data: () => docs.get(id) });
  const F = {
    collection: (db, name) => name, doc: (db, ...path) => path.join('/'), documentId: () => 'id', where: (...a) => a, query: (name, ...parts) => ({ name, parts }), serverTimestamp: () => 'now',
    getDoc: async (path) => snap(path), getDocs: async ({ name, parts }) => { calls.push([name, ...parts]); return { docs: [...docs.keys()].sort().filter((id) => parts.every(([, op, v]) => (op === '>=' ? id >= `config/${v}` : id < `config/${v}`))).map((id) => ({ id: id.slice(7), data: () => docs.get(id) })) }; },
    runTransaction: async (db, work) => { const writes = []; const out = await work({ get: async (path) => { assert.equal(writes.length, 0, 'reads come first'); return snap(path); }, set: (path, d) => writes.push([path, d]) }); writes.forEach(([path, d]) => docs.set(path, d)); calls.push(writes.map(([path]) => path)); return out; },
  };
  const api = firestoreApi({ F, db: {}, auth: null });
  assert.equal(await api.getDetect(), null);
  docs.set('config/app', {}).set('config/promo', {}).set('config/detect13-r1', { rev: 1 }); // neighbours in the same collection
  assert.equal(await api.publishDetect(next({ note: '하나' }), 0), 1);
  assert.deepEqual(calls.pop(), ['config/detect12', 'config/detect12-r1']);
  assert.deepEqual(docs.get('config/detect12'), { rev: 1, reread: 1, values: { minChart: 12 }, script: '', updatedAt: 'now' });
  assert.deepEqual(docs.get('config/detect12-r1'), { rev: 1, reread: true, values: { minChart: 12 }, script: '', note: '하나', at: 'now' });
  const before = new Map(docs);
  await assert.rejects(api.publishDetect(next(), 0), { code: 'changed' });
  assert.deepEqual(docs, before);
  for (let i = 1; i < 10; i++) await api.publishDetect(next({ reread: false }), i);
  assert.equal(docs.get('config/detect12').reread, 1);
  assert.deepEqual((await api.listDetect()).map((r) => r.id), Array.from({ length: 10 }, (_, i) => `detect12-r${10 - i}`), 'and nothing else of config');
});

// ---------- what goes to an AI assistant ----------
test('the reference has every number, both functions and the rules of the editor, and its examples are rules the engine takes', { skip }, () => {
  const text = guide(engine.values, rules({ minChart: 12 }, 'function charts(found) {}\n'));
  for (const v of engine.values) assert.ok(text.includes(`- ${v.name}: ${v.initial} (${v.min}~${v.max}`), v.name);
  for (const [what, code] of EXAMPLES) { assert.ok(text.includes(`${what}:\n\n${code}`)); assert.equal(engine.check(rules({}, code)), null, what); }
  assert.ok(text.includes('바꾼 숫자: {"minChart":12}\n규칙 코드:\n\nfunction charts(found) {}\n'));
  assert.ok(guide(engine.values, NOTHING).includes('바꾼 숫자: 없음\n규칙 코드: 없음\n'));
  for (const r of Object.values(PREVIEW_SEED.config)) assert.equal(engine.check(rules(r.values, r.script)), null, `the preview's ${r.rev}`);
});

test('the engine says in which line it cannot follow, and that a number is out of range', { skip }, () => {
  const old = 'this file is older than the language of the rules: build it again (core-d, mobile/tool/recognition/build.sh)';
  // what the reference says is not there, and what people and assistants write all the same
  for (const code of ['new Map()', 'found?.length', 'switch (1) {}', 'typeof 1', '/a/', '[...[1]]', 'Object.keys({})', 'JSON', 'Infinity', 'Math.PI', '1 | 2', 'try {} catch (e) {}', '({ [1]: 2 })', '((a = 1) => a)()']) {
    const wrong = engine.check(rules({}, `const found = [];\n${code};`));
    assert.ok(wrong, `${code}: ${old}`);
    assert.equal(wrong.line, 2, code);
    assert.match(wrong.message, /[가-힣]/, code);
  }
  assert.ok(engine.check(rules({ lineContrast: 1000 })));
  assert.deepEqual(['', '\n'].map((more) => !!engine.check(rules({}, '/'.repeat(20000) + more))), [false, true], 'the page shows this limit: MAX_SCRIPT');
});
