// Pictures in an inquiry (사진 첨부 in the app's 문의하기): which of them may be asked for, and the files
// of the conversation that is open. A message only names them, images: [{key, w, h}]; the media Worker
// hands a file to its account and to admins (core-d: mobile/server/media-worker/src/inquiries.js).

const MAX = 5; // in one message, as in the app
const KEY = /^inquiries\/([A-Za-z0-9:_-]{1,128})\/[0-9a-f-]{36}\.jpg$/;
const side = (n) => typeof n === 'number' && n >= 1 && n < 1e5;

/** The pictures of a message as {key, ratio}. A user's device writes the field, so nothing in it is
    believed: the admin's token only fetches files of the account the inquiry is from, and a size that
    makes no sense is a square. */
export function photosOf(images, uid) {
  if (!uid || !Array.isArray(images)) return [];
  return images.slice(0, MAX)
    .filter((x) => typeof x?.key === 'string' && KEY.exec(x.key)?.[1] === uid)
    .map(({ key, w, h }) => ({ key, ratio: side(w) && side(h) ? Math.min(2.5, Math.max(0.4, w / h)) : 1 }));
}

/** The files, each fetched once and shown from a blob: URL, so that they stay on the screen when a new
    message is drawn. changed(key) is called when one has come, has failed or is asked for again. */
export function photoStore(load, changed) {
  const files = new Map(); // key → {} on its way, {url} or {err}
  let closed = false;
  async function ask(key) {
    files.set(key, {});
    let file;
    try { file = { url: URL.createObjectURL(await load(key)) }; } catch (err) { file = { err }; }
    if (closed) { if (file.url) URL.revokeObjectURL(file.url); return; }
    files.set(key, file);
    changed(key);
  }
  return {
    has: (key) => files.has(key),
    get(key) { if (!files.has(key)) ask(key); return files.get(key); },
    again(key) { ask(key); changed(key); },
    /** Lets go of all of them, also of those still on their way. */
    close() {
      closed = true;
      files.forEach((f) => { if (f.url) URL.revokeObjectURL(f.url); });
      files.clear();
    },
  };
}
