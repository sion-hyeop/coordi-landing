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

// Files in Cloudflare R2 go through the coordi-media Worker (core-d: mobile/server/media-worker),
// which checks the signed-in admin's Firebase ID token.
export const MEDIA_BASE = 'https://media.coordi.dev';
const r2KeyOfUrl = (u) => (typeof u === 'string' && u.startsWith(`${MEDIA_BASE}/v/`) ? u.slice(MEDIA_BASE.length + 3) : null);

/** What config/testAccounts keeps of an account an admin has marked as a test account: its uid as a SHA-256, since
 *  anybody can read config/ and a uid (kakao:…) tells whose it is. */
export async function markOf(uid) {
  const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(uid)));
  return [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/** The accounts (a list of them, or an object by uid) with the marked ones as test accounts: test like a profile flagged
 *  `test`, and marked, which says that the mark can be taken away again. A profile needs the account to have opened the
 *  market once, and only its owner can make one; the mark needs neither. */
export async function withTestAccounts(people, marks) {
  const set = new Set(marks);
  if (set.size) {
    await Promise.all((Array.isArray(people) ? people.map((p) => [p.uid, p]) : Object.entries(people || {})).map(async ([uid, p]) => {
      if (set.has(await markOf(uid))) Object.assign(p, { test: true, marked: true });
    }));
  }
  return people;
}

// Test accounts: profiles flagged `test` by an admin, plus the sample workshop. Their numbers are
// left out of the lists unless the header checkbox is on.
export const isTestProfile = (p) => !!p && (p.test === true || String(p.id || '').startsWith('sample'));
export function dropTest({ profiles, likes, views, purchases, posts }, include) {
  if (include) return { profiles, likes, views, purchases, posts };
  const t = new Set(profiles.filter(isTestProfile).map((p) => p.id));
  const isT = (u) => t.has(u);
  return {
    profiles: profiles.filter((p) => !t.has(p.id)),
    likes: likes.filter((x) => !isT(x.uid)),
    views: views.filter((x) => !isT(x.uid)),
    purchases: purchases.filter((x) => !isT(x.uid) && !isT(x.creatorUid)),
    posts: posts.filter((x) => !x.sample && !isT(x.creatorUid)),
  };
}

// 도안 인식: config/detect12 is what the apps follow (core-d: engine/detect_rules.dart, kRulesDoc), config/detect12-r7 the
// same publication kept for the history. Anybody can read both.
export const DETECT_DOC = 'detect12';
/** Both documents of a publication {values, script, note, reread}, on top of what is stored at that moment. [seen]: the rev
 *  the page showed. */
function publication(stored, { values, script, note, reread }, seen) {
  const was = { rev: 0, reread: 0, ...stored };
  if (was.rev !== seen) throw Object.assign(new Error('그 사이에 다른 규칙이 올라왔어요.'), { code: 'changed' });
  const rev = was.rev + 1;
  return [{ rev, reread: reread ? rev : was.reread, values, script }, { rev, reread, values, script, note }];
}
const byRevDesc = (a, b) => b.rev - a.rev; // the ids sort as texts, r10 before r2

export function firestoreApi({ F, db, auth }) {
  const idToken = async () => {
    const u = auth?.currentUser;
    if (!u) throw new Error('로그인이 필요해요');
    return u.getIdToken();
  };
  const media = async (method, path, body) => {
    const r = await fetch(`${MEDIA_BASE}${path}`, { method, headers: { authorization: `Bearer ${await idToken()}`, ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error(`파일 서버 ${r.status}: ${(await r.text()).slice(0, 120)}`), { status: r.status });
    return r;
  };
  const { collection, doc, getDocs, getDoc, query, where, limit, orderBy, documentId, updateDoc,
    deleteDoc, onSnapshot, serverTimestamp, writeBatch, setDoc, arrayUnion, arrayRemove } = F;
  const all = async (path) => (await getDocs(collection(db, ...path))).docs.map(withId);
  // when the marks cannot be read, the lists come as the server has them
  const testAccounts = async () => { try { const s = await getDoc(doc(db, 'config', 'testAccounts')); return s.exists() ? s.data().marks || [] : []; } catch (e) { return []; } };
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
    /** {r2Key, name, size} for a PDF in R2, {fileUrl} for a link, or null. */
    async postFile(id) {
      const s = await getDoc(doc(db, 'posts', id, 'private', 'file'));
      if (!s.exists()) return null;
      const d = s.data();
      return d.r2Key || d.fileUrl ? d : null;
    },
    /** Downloads a post's pattern PDF from R2 (admins may always). */
    async downloadPattern(id, name) {
      const blob = await (await media('GET', `/pattern/${encodeURIComponent(id)}`)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name || 'pattern.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    },
    async downloadUserPattern(uid, id, name) {
      const blob = await (await media('GET', `/admin/library/${encodeURIComponent(uid)}/${encodeURIComponent(id)}`)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const base = String(name || `pattern-${id}`).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 160);
      a.download = `${base || `pattern-${id}`}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    },
    async getUserPatternPdf(uid, id) {
      return (await media('GET', `/admin/library/${encodeURIComponent(uid)}/${encodeURIComponent(id)}`)).blob();
    },
    async uploadUserPatternThumbnail(uid, id, file) {
      const token = await idToken();
      const r = await fetch(`${MEDIA_BASE}/admin/library/${encodeURIComponent(uid)}/${encodeURIComponent(id)}/thumb`, {
        method: 'PUT', headers: { authorization: `Bearer ${token}`, 'content-type': file.type }, body: file,
      });
      if (!r.ok) throw Object.assign(new Error(`파일 서버 ${r.status}: ${(await r.text()).slice(0, 120)}`), { status: r.status });
      return r.json();
    },
    async getUserPatternThumbnail(uid, id) {
      return (await media('GET', `/admin/library/${encodeURIComponent(uid)}/${encodeURIComponent(id)}/thumb`)).blob();
    },
    updatePost(id, patch) { return updateDoc(doc(db, 'posts', id), { ...patch, updatedAt: serverTimestamp() }); },
    setPostHidden(id, hidden, reason) {
      return updateDoc(doc(db, 'posts', id), { hidden, hiddenReason: hidden ? reason : '', updatedAt: serverTimestamp() });
    },
    async deletePost(id) {
      // the post's files in R2 (video, its frame, the pattern PDF), then the documents
      const post = (await getDoc(doc(db, 'posts', id))).data() || {};
      const file = (await getDoc(doc(db, 'posts', id, 'private', 'file'))).data() || {};
      const keys = [post.video?.kind === 'r2' ? post.video.id : null, r2KeyOfUrl(post.video?.thumb), file.r2Key].filter(Boolean);
      for (const k of keys) await media('DELETE', `/object?key=${encodeURIComponent(k)}`);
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
    /** 사용자별 현황 (개요): one entry per account; the media Worker masks names and addresses. */
    async listPeople() {
      const [d, marks] = await Promise.all([media('GET', '/admin/people').then((r) => r.json()), testAccounts()]);
      await withTestAccounts(d.people, marks);
      return d;
    },
    // config/testAccounts: the accounts an admin has marked as test accounts, each as markOf(uid)
    getTestAccounts: () => testAccounts(),
    async markTestAccount(uid, on) {
      const mark = await markOf(uid);
      return setDoc(doc(db, 'config', 'testAccounts'), { marks: on ? arrayUnion(mark) : arrayRemove(mark), updatedAt: serverTimestamp() }, { merge: true });
    },
    /** 결제 현황: everything that was paid, by whom and how it stands, as the media Worker puts it together. */
    async listPayments() {
      const [d, marks] = await Promise.all([media('GET', '/admin/payments').then((r) => r.json()), testAccounts()]);
      await withTestAccounts(d.people, marks);
      return d;
    },
    /** What one account bought and asked. */
    async recordsOf(uid) {
      const [purchases, inquiries] = await Promise.all([whereEq('purchases', 'uid', uid), whereEq('inquiries', 'uid', uid)]);
      return { purchases: purchases.sort(byTimeDesc('at')), inquiries: inquiries.sort(byTimeDesc('updatedAt')) };
    },
    async listChangelog() { return (await all(['changelog'])).sort(byTimeDesc('at')); },
    /** 리소스 사용량: Firestore / Cloudflare / GA quotas through the media Worker. */
    async getUsage() { return (await media('GET', '/admin/usage')).json(); },
    /** 기획 문서: planning decks in R2 (built and uploaded from the app repo, plans/publish.py). */
    async listPlans() { return (await (await media('GET', '/admin/plans')).json()).plans || []; },
    async getPlanHtml(id) { return (await media('GET', `/admin/plans/${encodeURIComponent(id)}`)).text(); },
    /** Korean one-line summaries by the media Worker's AI for commits that have none (up to 8). */
    async summarizeChangelog(ids) {
      const r = await fetch(`${MEDIA_BASE}/ai/changelog`, {
        method: 'POST', headers: { authorization: `Bearer ${await idToken()}`, 'content-type': 'application/json' },
        body: JSON.stringify({ items: ids.map((id) => ({ id })) }),
      });
      if (!r.ok) throw new Error(`요약 서버 ${r.status}`);
      return (await r.json()).items || [];
    },
    // 콘텐츠 신고 (the app writes reports/{uid}_{postId})
    async listReports() { return (await all(['reports'])).sort(byTimeDesc('createdAt')); },
    setReportStatus(id, status) { return updateDoc(doc(db, 'reports', id), { status, handledAt: serverTimestamp() }); },
    deleteReport(id) { return deleteDoc(doc(db, 'reports', id)); },
    // 프로모션·쿠폰 (the app reads coupons/{CODE} and config/promo)
    async listCoupons() { return (await all(['coupons'])).sort(byTimeDesc('createdAt')); },
    async createCoupon(c) {
      const ref = doc(db, 'coupons', c.code);
      if ((await getDoc(ref)).exists()) throw new Error('이미 있는 코드예요');
      return setDoc(ref, { ...c, used: 0, active: true, createdAt: serverTimestamp() });
    },
    setCouponActive(code, active) { return updateDoc(doc(db, 'coupons', code), { active }); },
    async deleteCoupon(code) {
      const s = await getDocs(collection(db, 'coupons', code, 'redemptions'));
      for (const d of s.docs) await deleteDoc(d.ref);
      await deleteDoc(doc(db, 'coupons', code));
    },
    async listRedemptions(code) { return (await all(['coupons', code, 'redemptions'])).sort(byTimeDesc('at')); },
    // 이용권 지급: the media Worker finds the accounts and writes to them
    async listGifts() { return (await (await media('GET', '/admin/gifts')).json()).gifts; },
    async previewGift(terms) { return (await media('POST', '/admin/gifts/preview', terms)).json(); },
    async giveGift(gift) { return (await media('POST', '/admin/gifts', gift)).json(); },
    // 정산 (settlements/{creatorUid}_{yyyy-mm} = one paid month; config/settlement = the rules)
    async listSettlements() { return (await all(['settlements'])).sort(byTimeDesc('paidAt')); },
    async getSettlementPolicy() { const s = await getDoc(doc(db, 'config', 'settlement')); return s.exists() ? s.data() : {}; },
    saveSettlementPolicy(p) { return setDoc(doc(db, 'config', 'settlement'), { ...p, updatedAt: serverTimestamp() }); },
    async getPayout(uid) { const s = await getDoc(doc(db, 'profiles', uid, 'private', 'payout')); return s.exists() ? s.data() : null; },
    async markPaid(creatorUid, rows) {
      const b = writeBatch(db);
      for (const r of rows) b.set(doc(db, 'settlements', `${creatorUid}_${r.month}`), { creatorUid, month: r.month, amount: r.amount, count: r.count, gross: r.gross, note: r.note || '', paidAt: serverTimestamp() });
      return b.commit();
    },
    async getAnnouncement() {
      const s = await getDoc(doc(db, 'config', 'announcement'));
      return s.exists() ? s.data() : null;
    },
    async publishAnnouncement(next, expectedId) {
      const ref = doc(db, 'config', 'announcement');
      await F.runTransaction(db, async tx => {
        const prior = (await tx.get(ref)).data();
        if ((prior?.id || null) !== expectedId) throw new Error('다른 관리자가 변경했어요. 새로고침 후 다시 확인해 주세요.');
        tx.set(ref, { ...next, updatedAt: serverTimestamp() });
      });
    },
    async getDetect() { const s = await getDoc(doc(db, 'config', DETECT_DOC)); return s.exists() ? s.data() : null; },
    /** Every publication, the newest first. */
    async listDetect() {
      const s = await getDocs(query(collection(db, 'config'), where(documentId(), '>=', `${DETECT_DOC}-r`), where(documentId(), '<', `${DETECT_DOC}-s`)));
      return s.docs.map(withId).sort(byRevDesc);
    },
    /** Gives back the new rev. When another one than [seen] is stored nothing is written, and the error has the code 'changed'. */
    publishDetect(next, seen) {
      const ref = doc(db, 'config', DETECT_DOC);
      return F.runTransaction(db, async (tx) => {
        const [live, kept] = publication((await tx.get(ref)).data(), next, seen);
        tx.set(ref, { ...live, updatedAt: serverTimestamp() });
        tx.set(doc(db, 'config', `${DETECT_DOC}-r${live.rev}`), { ...kept, at: serverTimestamp() });
        return live.rev;
      });
    },
    async getPromo() { const s = await getDoc(doc(db, 'config', 'promo')); return s.exists() ? s.data() : {}; },
    // config/app: switches the app follows live (marketOn: false closes the 마켓 for everyone)
    async getAppConfig() { const s = await getDoc(doc(db, 'config', 'app')); return s.exists() ? s.data() : {}; },
    // config/testDevices: the keys of GA's devices that an admin has marked as their own or a tester's (devices.js withMarks).
    // Anybody can read config/, so nothing but the key is in it: first day, platform and model, no account
    async getTestDevices() { const s = await getDoc(doc(db, 'config', 'testDevices')); return s.exists() ? s.data().keys || [] : []; },
    markTestDevice(key, on) { return setDoc(doc(db, 'config', 'testDevices'), { keys: on ? arrayUnion(key) : arrayRemove(key), updatedAt: serverTimestamp() }, { merge: true }); },
    saveAppConfig(p) { return setDoc(doc(db, 'config', 'app'), { ...p, updatedAt: serverTimestamp() }, { merge: true }); },
    savePromo(p) { return setDoc(doc(db, 'config', 'promo'), { ...p, updatedAt: serverTimestamp() }); },
    async getProfile(uid) { const s = await getDoc(doc(db, 'profiles', uid)); return s.exists() ? withId(s) : null; },
    setProfileTest(uid, test) { return updateDoc(doc(db, 'profiles', uid), { test }); },
    async getPrivate(uid) { const s = await getDoc(doc(db, 'profiles', uid, 'private', 'info')); return s.exists() ? s.data() : null; },

    watchInquiries(cb, onErr) {
      return onSnapshot(collection(db, 'inquiries'), (s) => cb(s.docs.map(withId).sort(byTimeDesc('updatedAt'))), onErr);
    },
    /** The records of what was paid. Their metadata tells whether the connection stands (live), so it is listened to as
     *  well; when nothing but that is new, no record has changed. */
    watchPurchases(cb, onErr) {
      return onSnapshot(collection(db, 'purchases'), { includeMetadataChanges: true },
        (s) => cb({ docs: s.docs.map(withId), live: !s.metadata.fromCache, changed: s.docChanges().length > 0 }), onErr);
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
    /** A picture a user sent with an inquiry (admins may always); photosOf() has checked the key. */
    async inquiryPhoto(key) { return (await media('GET', `/${key}`)).blob(); },
    setInquiryStatus(id, status) { return updateDoc(doc(db, 'inquiries', id), { status, updatedAt: serverTimestamp() }); },
    markInquiryRead(id) { return updateDoc(doc(db, 'inquiries', id), { adminUnread: false }); },
  };
}

// ---------- preview backend (localhost only) ----------
/** [play]: what goes on in the preview while it is looked at (preview-data.js). */
export function memoryApi(seed, play) {
  const db = structuredClone({ config: {}, ...seed });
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
    listPeople: async () => { const people = structuredClone(db.people); await withTestAccounts(people, db.testAccounts || []); return later({ ok: true, at: now(), accounts: 'ok', partial: false, dau: db.dau, seenFrom: db.seenFrom, seenStarts: db.seenStarts, people }); },
    listPayments: async () => { const d = structuredClone(play.payments(db)); await withTestAccounts(d.people, db.testAccounts || []); return later(d); },
    getTestAccounts: () => later([...(db.testAccounts || [])]),
    markTestAccount: async (uid, on) => { const mark = await markOf(uid); db.testAccounts = [...(db.testAccounts || []).filter((m) => m !== mark), ...(on ? [mark] : [])]; return later(); },
    pretendPayment: () => { play.pay(db); emit(); },
    recordsOf: (uid) => later({ purchases: db.purchases.filter((x) => x.uid === uid).sort(byTimeDesc('at')), inquiries: db.inquiries.filter((x) => x.uid === uid).sort(byTimeDesc('updatedAt')) }),
    listChangelog: () => later([...(db.changelog || [])].sort(byTimeDesc('at'))),
    getUsage: () => {
      const day = (n, tz) => { const d = new Date(Date.now() - n * 864e5); return tz ? new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(d) : d.toISOString().slice(0, 10); };
      const pt = [6, 5, 4, 3, 2, 1, 0].map((n) => day(n, true));
      const utc = [6, 5, 4, 3, 2, 1, 0].map((n) => day(n));
      return later({
        ok: true, at: new Date().toISOString(),
        limits: { firestore: { reads: 50000, writes: 20000, deletes: 20000, storageBytes: 1024 ** 3 }, workers: { requests: 100000 }, ai: { neurons: 10000 }, r2: { storageBytes: 1e10 } },
        firestore: { today: pt[6], plan: 'blaze', storageBytes: 3.2e6, days: pt.map((d, i) => ({ day: d, reads: [420, 510, 380, 900, 526, 752, 38000][i], writes: [120, 90, 60, 300, 298, 730, 15500][i], deletes: [0, 0, 2, 0, 0, 9, 1][i] })) },
        cloudflare: { workers: utc.flatMap((d, i) => [{ date: d, script: 'coordi-media', requests: 300 + i * 120, errors: 0 }, { date: d, script: 'peakpic-app-site', requests: 500, errors: 0 }]),
          ai: utc.map((d, i) => ({ date: d, neurons: i === 6 ? 54 : 0 })), r2: [{ date: utc[6], bucket: 'coordi-media', bytes: 19014157, objects: 6 }] },
        ga: { activeUsersToday: 3, quota: { tokensPerDay: { consumed: 120, remaining: 199880 }, tokensPerHour: { consumed: 40, remaining: 39960 } } },
      });
    },
    summarizeChangelog: (ids) => later(ids.map((id) => { const c = db.changelog.find((x) => x.id === id); Object.assign(c, { ko: `(미리보기 AI 요약) ${c.text}`, area: '기타', koBy: 'ai' }); return { id, ko: c.ko, area: c.area, koBy: 'ai' }; })),
    listReports: () => later([...(db.reports ||= [])].sort(byTimeDesc('createdAt')).map((r) => ({ ...r }))),
    setReportStatus: (id, status) => { Object.assign(db.reports.find((r) => r.id === id), { status, handledAt: now() }); return later(); },
    deleteReport: (id) => { db.reports = db.reports.filter((r) => r.id !== id); return later(); },
    listCoupons: () => later([...(db.coupons ||= [])].sort(byTimeDesc('createdAt')).map((c) => ({ ...c }))),
    createCoupon: (c) => {
      if ((db.coupons ||= []).some((x) => x.id === c.code)) return Promise.reject(new Error('이미 있는 코드예요'));
      db.coupons.push({ ...c, id: c.code, used: 0, active: true, createdAt: now() }); return later();
    },
    setCouponActive: (code, active) => { Object.assign(db.coupons.find((c) => c.id === code), { active }); return later(); },
    deleteCoupon: (code) => { db.coupons = db.coupons.filter((c) => c.id !== code); return later(); },
    listRedemptions: () => later([]),
    listGifts: () => later([...(db.gifts ||= [])].sort(byTimeDesc('at')).map((g) => ({ ...g }))),
    previewGift: (t) => later(play.gift(db, t)),
    async giveGift({ id, expect, ...t }) {
      const on = (db.gifts ||= []).find((g) => g.id === id);
      if (on) Object.assign(on, { count: on.total, done: true });
      else {
        if (play.gift(db, t).count !== expect) throw Object.assign(new Error('changed'), { status: 409 });
        db.gifts.push({ ...t, id, at: now(), by: 'ma***@example.com', total: expect, count: expect, done: true });
      }
      return later({ ok: true, count: db.gifts.find((g) => g.id === id).count });
    },
    getAnnouncement: () => later(db.announcement ? { ...db.announcement } : null),
    async publishAnnouncement(next, expectedId) {
      if ((db.announcement?.id || null) !== expectedId) throw new Error('다른 관리자가 변경했어요. 새로고침 후 다시 확인해 주세요.');
      db.announcement = { ...next, updatedAt: now() };
      return later();
    },
    getDetect: () => later(structuredClone(db.config[DETECT_DOC] || null)),
    listDetect: () => later(Object.entries(structuredClone(db.config)).filter(([id]) => id.startsWith(`${DETECT_DOC}-r`)).map(([id, d]) => ({ id, ...d })).sort(byRevDesc)),
    async publishDetect(next, seen) {
      await later();
      const [live, kept] = structuredClone(publication(db.config[DETECT_DOC], next, seen));
      db.config[DETECT_DOC] = { ...live, updatedAt: now() };
      db.config[`${DETECT_DOC}-r${live.rev}`] = { ...kept, at: now() };
      return live.rev;
    },
    getPromo: () => later({ ...(db.promo || {}) }),
    getAppConfig: () => later({ ...(db.appConfig || {}) }),
    getTestDevices: () => later([...(db.testDevices || [])]),
    markTestDevice: (key, on) => { db.testDevices = [...(db.testDevices || []).filter((k) => k !== key), ...(on ? [key] : [])]; return later(); },
    saveAppConfig: (p) => { db.appConfig = { ...(db.appConfig || {}), ...p }; return later(); },
    listSettlements: () => later([...(db.settlements ||= [])]),
    getSettlementPolicy: () => later({ ...(db.settlementPolicy || {}) }),
    saveSettlementPolicy: (p) => { db.settlementPolicy = { ...p }; return later(); },
    getPayout: () => later({ bank: '예시은행', account: '1234567890123', holder: '예시' }),
    markPaid: (creatorUid, rows) => { for (const r of rows) (db.settlements ||= []).push({ id: `${creatorUid}_${r.month}`, creatorUid, ...r, paidAt: now() }); return later(); },
    savePromo: (p) => { db.promo = { ...p }; return later(); },
    getProfile: (uid) => later(db.profiles.find((p) => p.id === uid) || null),
    setProfileTest: (uid, test) => { const p = db.profiles.find((x) => x.id === uid); if (p) p.test = test; return later(); },
    getPrivate: (uid) => later(db.privateInfo[uid] || null),
    watchInquiries: (cb) => watch(() => cb([...db.inquiries].sort(byTimeDesc('updatedAt')).map((x) => ({ ...x })))),
    watchPurchases: (cb) => {
      let before;
      return watch(() => { const is = JSON.stringify(db.purchases), changed = is !== before; before = is; cb({ docs: structuredClone(db.purchases), live: true, changed }); });
    },
    watchInquiry: (id, cb) => watch(() => { const x = db.inquiries.find((q) => q.id === id); cb(x ? { ...x } : null); }),
    watchMessages: (id, cb) => watch(() => cb([...(db.messages[id] || [])])),
    replyInquiry: (id, text, adminUid) => {
      (db.messages[id] ||= []).push({ id: 'm' + now(), from: 'admin', text, at: now(), adminUid });
      Object.assign(db.inquiries.find((q) => q.id === id), { status: 'answered', lastFrom: 'admin', lastText: text, userUnread: true, adminUnread: false, updatedAt: now() });
      emit(); return later();
    },
    inquiryPhoto: async (key) => {
      await later();
      if (!db.photos[key]) throw new Error('파일 서버 404: no file');
      return new Blob([db.photos[key]], { type: 'image/svg+xml' });
    },
    setInquiryStatus: (id, status) => { Object.assign(db.inquiries.find((q) => q.id === id), { status, updatedAt: now() }); emit(); return later(); },
    listPlans: () => later(structuredClone(PREVIEW_PLANS)),
    getPlanHtml: (id) => later(previewDeck(PREVIEW_PLANS.find((p) => p.id === id))),
    markInquiryRead: (id) => { const q = db.inquiries.find((x) => x.id === id); if (q && q.adminUnread) { q.adminUnread = false; setTimeout(emit, 0); } return later(); },
  };
}

// 기획 문서 in the preview: made-up entries and a two-slide stand-in deck (the real decks live in R2)
const PREVIEW_PLANS = [
  { id: '2026-12-09-1', date: '2026-12-09', round: 1, title: '예시 기획 문서', topics: ['안건 하나', '안건 둘'], summary: '미리보기용 예시예요.', slides: 2 },
];
const previewDeck = (p) => `<!doctype html><meta charset="utf-8"><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#1c1c1e;font:600 28px sans-serif;color:#fff}</style><p>${p ? p.title : '없는 문서'} · 미리보기</p>`;
