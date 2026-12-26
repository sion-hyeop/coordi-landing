// Loads the Firebase JS SDK (modular build from gstatic) once and hands out the pieces.
import { FIREBASE_CONFIG, SDK_VERSION, GA_SCOPE } from './config.js';

const BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;
let loading;

export function fb() {
  if (!loading) {
    loading = Promise.all([
      import(`${BASE}/firebase-app.js`),
      import(`${BASE}/firebase-auth.js`),
      import(`${BASE}/firebase-firestore.js`),
    ]).then(([appMod, A, F]) => {
      const app = appMod.initializeApp(FIREBASE_CONFIG);
      return { app, A, F, auth: A.getAuth(app), db: F.getFirestore(app) };
    });
  }
  return loading;
}

export function firstUser({ A, auth }) {
  return new Promise((resolve) => {
    const off = A.onAuthStateChanged(auth, (u) => { off(); resolve(u); });
  });
}

// Admins are an email allowlist in the Firestore rules. An unfiltered read of `inquiries` is only
// allowed for them, so this one read tells us whether the account is an admin.
export async function checkAdmin({ F, db }) {
  try {
    await F.getDocs(F.query(F.collection(db, 'inquiries'), F.limit(1)));
    return true;
  } catch (e) {
    if (e && e.code === 'permission-denied') return false;
    throw e;
  }
}

const TOKEN_KEY = 'coordi-admin-ga-token';

export function saveGaToken(token) {
  try { sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token, exp: Date.now() + 55 * 60 * 1000 })); } catch (e) { /* storage blocked */ }
}
export function gaToken() {
  try {
    const v = JSON.parse(sessionStorage.getItem(TOKEN_KEY) || 'null');
    return v && v.exp > Date.now() ? v.token : null;
  } catch (e) { return null; }
}
export function clearGaToken() {
  try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) { /* storage blocked */ }
}

// Google sign-in popup. It still asks for read access to Google Analytics and keeps the access token for this
// tab, but the reports come through the media Worker (ga.js) and need neither.
export async function signInGoogle(m) {
  const { A, auth } = m;
  const provider = new A.GoogleAuthProvider();
  provider.addScope(GA_SCOPE);
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await A.signInWithPopup(auth, provider);
  const cred = A.GoogleAuthProvider.credentialFromResult(result);
  if (cred && cred.accessToken) saveGaToken(cred.accessToken);
  return result.user;
}
