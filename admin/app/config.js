// Public web config of the Firebase project (safe to publish: access is decided by Firestore rules,
// where the admin allowlist lives — in the private app repo, never here).
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyC13YEY9b3B18Ds0RoM3E1kN7rwWlx8uRg',
  authDomain: 'core-d-7ef1e.firebaseapp.com',
  projectId: 'core-d-7ef1e',
  storageBucket: 'core-d-7ef1e.firebasestorage.app',
  messagingSenderId: '1063288447325',
  appId: '1:1063288447325:web:8887be85b71eb2b07088b4',
  measurementId: 'G-3DZSWYSG14',
};
export const SDK_VERSION = '11.10.0';
export const GA_PROPERTY = '563224271';
export const GA_SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';

// ?preview=1 renders every screen with fake in-memory data, without Firebase. Only on localhost. With ?preview=seen
// the server has recorded what the accounts that agreed are used on (PREVIEW_SEEN).
export function previewMode() {
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return null;
  return new URLSearchParams(location.search).get('preview');
}

// shortcuts (u/1 and authuser=1 = the admin's second signed-in Google account in their own browser)
export const FIREBASE_URL = 'https://console.firebase.google.com/u/1/project/core-d-7ef1e/overview?hl=ko';
export const GA_URL = 'https://analytics.google.com/analytics/web/?authuser=1#/a415454640p563224271/reports/intelligenthome';
