import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import { photosOf, photoStore } from '../app/photos.js';
import { firestoreApi, memoryApi, MEDIA_BASE } from '../app/data.js';
import { PREVIEW_SEED } from '../app/preview-data.js';

const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const key = `inquiries/kakao:1/${id}.jpg`;
const tick = () => new Promise((r) => setTimeout(r));

test('only pictures of the account the inquiry is from are asked for', () => {
  assert.deepEqual(photosOf([{ key, w: 945, h: 1890 }], 'kakao:1'), [{ key, ratio: 0.5 }]);
  const wrong = [`inquiries/u2/${id}.jpg`, `inquiries/kakao:1/../u2/${id}.jpg`, `inquiries/kakao:1/x/${id}.jpg`, `library/kakao:1/${id}.jpg`, `/${key}`,
    `${key}?x=1`, `${key}\n`, `x${key}`, key.replace('.jpg', '.svg'), key.toUpperCase(), 'inquiries/kakao:1/a.jpg', 'admin/people', '', 7, null, [key], { key }];
  for (const k of wrong) for (const uid of ['kakao:1', undefined, null, '']) assert.deepEqual(photosOf([{ key: k, w: 1, h: 1 }], uid), [], `${k} of ${uid}`);
  for (const uid of [undefined, null, '', 'kakao', 'u2']) assert.deepEqual(photosOf([{ key, w: 1, h: 1 }], uid), [], `${uid}`);
  assert.deepEqual(photosOf([null, 'x', 7, [], { key, w: 1, h: 1 }], 'kakao:1').length, 1);
  for (const field of [undefined, null, 'x', 7, {}, { 0: { key } }]) assert.deepEqual(photosOf(field, 'kakao:1'), []);
});

test('at most five, and a size that makes no sense is a square', () => {
  assert.equal(photosOf(Array(9).fill({ key, w: 4, h: 3 }), 'kakao:1').length, 5);
  const ratio = (w, h) => photosOf([{ key, w, h }], 'kakao:1')[0].ratio;
  assert.equal(ratio(720, 4096), 0.4);
  assert.equal(ratio(4096, 720), 2.5);
  for (const [w, h] of [[0, 5], [5, 0], [-1, -1], ['4', '3'], [NaN, 1], [Infinity, 1], [1e9, 1e9], [undefined, undefined], ['1;background:red', 1]]) assert.equal(ratio(w, h), 1, `${w} × ${h}`);
});

test('a file is fetched once, again when it failed, and let go of in the end', async () => {
  const asked = [], answers = [], seen = [];
  const store = photoStore((k) => { asked.push(k); return new Promise((resolve, reject) => answers.push({ resolve, reject })); }, (k) => seen.push(k));
  const jpeg = new Blob(['x'], { type: 'image/jpeg' });
  assert.equal(store.has('a'), false); // which does not ask for it
  assert.deepEqual(store.get('a'), {});
  assert.deepEqual(store.get('a'), {});
  assert.deepEqual([store.has('a'), asked], [true, ['a']]);
  answers[0].reject(new Error('404'));
  await tick();
  assert.equal(store.get('a').err.message, '404');
  assert.deepEqual([asked.length, seen.length], [1, 1]); // not by itself
  store.again('a');
  assert.deepEqual(store.get('a'), {});
  answers[1].resolve(jpeg);
  await tick();
  const { url } = store.get('a');
  assert.ok(resolveObjectURL(url));
  assert.deepEqual([asked.length, seen], [2, ['a', 'a', 'a']]);

  const made = [], make = URL.createObjectURL;
  URL.createObjectURL = (b) => { made.push(make.call(URL, b)); return made.at(-1); };
  store.get('b');
  store.close();
  assert.equal(resolveObjectURL(url), undefined);
  answers[2].resolve(jpeg); // comes too late
  await tick();
  URL.createObjectURL = make;
  assert.deepEqual([made.length, resolveObjectURL(made[0]), seen.length], [1, undefined, 3]);
});

test('the media Worker is asked with the token of the admin', async () => {
  const real = globalThis.fetch, calls = [];
  const api = firestoreApi({ F: {}, db: null, auth: { currentUser: { getIdToken: async () => 'token' } } });
  try {
    globalThis.fetch = async (url, init) => { calls.push([url, init.method, init.headers.authorization]); return new Response('jpeg', { headers: { 'content-type': 'image/jpeg' } }); };
    assert.equal((await api.inquiryPhoto(key)).type, 'image/jpeg');
    assert.deepEqual(calls, [[`${MEDIA_BASE}/${key}`, 'GET', 'Bearer token']]);
    globalThis.fetch = async () => new Response('{"error":"no file"}', { status: 404 });
    await assert.rejects(api.inquiryPhoto(key), /404/);
  } finally { globalThis.fetch = real; }
});

test('the preview has drawn pictures, and one that is not there', async () => {
  const api = memoryApi(PREVIEW_SEED), left = new Set(Object.keys(PREVIEW_SEED.photos));
  let missing = 0;
  for (const q of PREVIEW_SEED.inquiries) {
    for (const m of PREVIEW_SEED.messages[q.id]) {
      const pics = photosOf(m.images, q.uid);
      assert.equal(pics.length, m.images?.length ?? 0);
      for (const p of pics) {
        const blob = await api.inquiryPhoto(p.key).catch(() => { missing++; });
        if (blob) { assert.match(await blob.text(), /^<svg /); left.delete(p.key); }
      }
    }
  }
  assert.deepEqual([missing, left.size], [1, 0]);
});
