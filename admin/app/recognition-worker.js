// The engine for a trial, away from the page: it computes for half a second at a time, much longer with some scripts, and the
// page has to stay usable meanwhile. engineAside in recognition.js starts it, with the name of the engine's file. A call
// comes as {id, doc, call, args} and is answered with {id, value} or {id, error}; a document is known by the id that opened it.
importScripts(`../engine/${self.name}.js`);
const docs = new Map();
self.onmessage = async ({ data: { id, doc, call, args } }) => {
  try {
    if (call !== 'open') { postMessage({ id, value: await docs.get(doc)[call](...args) }); return; }
    const opened = await coordiDetect.open(...args);
    docs.set(id, opened);
    postMessage({ id, value: { doc: id, pages: opened.pages } });
  } catch (e) { postMessage({ id, error: e.message || String(e) }); }
};
postMessage({ id: 0 }); // the engine is there
