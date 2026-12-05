// Data access for the admin screens. One interface, two backends: Firestore (the real thing) and an
// in-memory copy of fake data for the localhost preview. Queries avoid composite indexes: whole
// collections or single-field filters, sorted in the browser.

const withId = (d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) });
const byTimeDesc = (k) => (a, b) => ms(b[k]) - ms(a[k]);
export function ms(v) {
  if (!v) return 0;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (v instanceof Date) return v.getTime();
  if (typeof v === 'number') return v;
  if (typeof v.seconds === 'number') return v.seconds * 1000;
  return 0;
}

export function firestoreApi({ F, db }) {
  const { collection, doc, getDocs, getDoc, query, where, limit, orderBy, documentId, updateDoc,
    deleteDoc, onSnapshot, serverTimestamp, writeBatch } = F;
  const all = async (path) => (await getDocs(collection(db, ...path))).docs.map(withId);
  const whereEq = async (col, field, value) =>
    (await getDocs(query(collection(db, col), where(field, '==', value)))).docs.map(withId);

  return {
    async listPosts() { return (await all(['posts'])).sort(byTimeDesc('createdAt')); },
    async getPost(id) { const s = await getDoc(doc(db, 'posts', id)); return s.exists() ? withId(s) : null; },
    async postCover(id) {
      const s = await getDocs(query(collection(db, 'posts', id, 'media'), orderBy(documentId()), limit(1)));
      return s.empty ? null : s.docs[0].data().data || null;
    },
    async postMedia(id) {
      return (await getDocs(query(collection(db, 'posts', id, 'media'), orderBy(documentId())))).docs.map(withId);
    },
    async postFile(id) {
      const s = await getDoc(doc(db, 'posts', id, 'private', 'file'));
      return s.exists() ? s.data().fileUrl || null : null;
    },
    updatePost(id, patch) { return updateDoc(doc(db, 'posts', id), { ...patch, updatedAt: serverTimestamp() }); },
    setPostHidden(id, hidden, reason) {
      return updateDoc(doc(db, 'posts', id), { hidden, hiddenReason: hidden ? reason : '', updatedAt: serverTimestamp() });
    },
    async deletePost(id) {
      // subcollections first, or they would stay behind without a parent
      for (const sub of ['media', 'private']) {
        const s = await getDocs(collection(db, 'posts', id, sub));
        for (const d of s.docs) await deleteDoc(d.ref);
      }
      await deleteDoc(doc(db, 'posts', id));
    },
    async activityFor(postId) {
      const [likes, views, purchases] = await Promise.all([
        whereEq('likes', 'postId', postId), whereEq('views', 'postId', postId), whereEq('purchases', 'postId', postId)]);
      return { likes: likes.sort(byTimeDesc('at')), views: views.sort(byTimeDesc('lastAt')), purchases: purchases.sort(byTimeDesc('at')) };
    },
    async listAll() {
      const [profiles, likes, views, purchases, posts] = await Promise.all(
        ['profiles', 'likes', 'views', 'purchases', 'posts'].map((c) => all([c])));
      return { profiles, likes, views, purchases, posts };
    },
    async getProfile(uid) { const s = await getDoc(doc(db, 'profiles', uid)); return s.exists() ? withId(s) : null; },
    async getPrivate(uid) { const s = await getDoc(doc(db, 'profiles', uid, 'private', 'info')); return s.exists() ? s.data() : null; },

    watchInquiries(cb, onErr) {
      return onSnapshot(collection(db, 'inquiries'), (s) => cb(s.docs.map(withId).sort(byTimeDesc('updatedAt'))), onErr);
    },
    watchInquiry(id, cb, onErr) {
      return onSnapshot(doc(db, 'inquiries', id), (s) => cb(s.exists() ? withId(s) : null), onErr);
    },
    watchMessages(id, cb, onErr) {
      return onSnapshot(query(collection(db, 'inquiries', id, 'messages'), orderBy('at')), (s) => cb(s.docs.map(withId)), onErr);
    },
    async replyInquiry(id, text, adminUid) {
      const b = writeBatch(db);
      b.set(doc(collection(db, 'inquiries', id, 'messages')), { from: 'admin', text, at: serverTimestamp(), adminUid });
      b.update(doc(db, 'inquiries', id), {
        status: 'answered', lastFrom: 'admin', lastText: text, userUnread: true, adminUnread: false, updatedAt: serverTimestamp(),
      });
      await b.commit();
    },
    setInquiryStatus(id, status) { return updateDoc(doc(db, 'inquiries', id), { status, updatedAt: serverTimestamp() }); },
    markInquiryRead(id) { return updateDoc(doc(db, 'inquiries', id), { adminUnread: false }); },
  };
}

// ---------- preview backend (localhost only) ----------
export function memoryApi(seed) {
  const db = structuredClone(seed);
  const listeners = new Set();
  const emit = () => listeners.forEach((f) => f());
  const watch = (fn) => { listeners.add(fn); fn(); return () => listeners.delete(fn); };
  const now = () => Date.now();
  const later = (v) => new Promise((r) => setTimeout(() => r(v), 120));
  const post = (id) => db.posts.find((p) => p.id === id);

  return {
    listPosts: () => later([...db.posts].sort(byTimeDesc('createdAt'))),
    getPost: (id) => later(post(id) ? { ...post(id) } : null),
    postCover: (id) => later((db.media[id] || [])[0]?.data || null),
    postMedia: (id) => later(db.media[id] || []),
    postFile: (id) => later(post(id) ? `https://example.com/files/${id}.pdf` : null),
    updatePost: (id, patch) => { Object.assign(post(id), patch, { updatedAt: now() }); return later(); },
    setPostHidden: (id, hidden, reason) => { Object.assign(post(id), { hidden, hiddenReason: hidden ? reason : '', updatedAt: now() }); return later(); },
    deletePost: (id) => { db.posts = db.posts.filter((p) => p.id !== id); return later(); },
    activityFor: (postId) => later({
      likes: db.likes.filter((x) => x.postId === postId).sort(byTimeDesc('at')),
      views: db.views.filter((x) => x.postId === postId).sort(byTimeDesc('lastAt')),
      purchases: db.purchases.filter((x) => x.postId === postId).sort(byTimeDesc('at')),
    }),
    listAll: () => later(structuredClone({ profiles: db.profiles, likes: db.likes, views: db.views, purchases: db.purchases, posts: db.posts })),
    getProfile: (uid) => later(db.profiles.find((p) => p.id === uid) || null),
    getPrivate: (uid) => later(db.privateInfo[uid] || null),
    watchInquiries: (cb) => watch(() => cb([...db.inquiries].sort(byTimeDesc('updatedAt')).map((x) => ({ ...x })))),
    watchInquiry: (id, cb) => watch(() => { const x = db.inquiries.find((q) => q.id === id); cb(x ? { ...x } : null); }),
    watchMessages: (id, cb) => watch(() => cb([...(db.messages[id] || [])])),
    replyInquiry: (id, text, adminUid) => {
      (db.messages[id] ||= []).push({ id: 'm' + now(), from: 'admin', text, at: now(), adminUid });
      Object.assign(db.inquiries.find((q) => q.id === id), { status: 'answered', lastFrom: 'admin', lastText: text, userUnread: true, adminUnread: false, updatedAt: now() });
      emit(); return later();
    },
    setInquiryStatus: (id, status) => { Object.assign(db.inquiries.find((q) => q.id === id), { status, updatedAt: now() }); emit(); return later(); },
    markInquiryRead: (id) => { const q = db.inquiries.find((x) => x.id === id); if (q && q.adminUnread) { q.adminUnread = false; setTimeout(emit, 0); } return later(); },
  };
}
