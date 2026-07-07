import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';

// These values are intentionally public — Firebase web config is always
// embedded in the client bundle. Security comes from Firebase's authorized
// domains list (only word-rush-b1a7d.firebaseapp.com and localhost are
// allowed to make auth requests).
const firebaseConfig = {
  apiKey: 'AIzaSyDtsVqFvMGo-pF5Szxjc-hdVONjwgq7ht0',
  authDomain: 'word-rush-b1a7d.firebaseapp.com',
  projectId: 'word-rush-b1a7d',
  storageBucket: 'word-rush-b1a7d.firebasestorage.app',
  messagingSenderId: '832501435489',
  appId: '1:832501435489:web:b4b380d09bb06bf4092e20',
  measurementId: 'G-GME9LFS8F6',
};

/** Firestore collection for multiplayer matches (separate from sum-rush's `matches`). */
export const MATCHES_COLLECTION =
  import.meta.env.VITE_FIREBASE_MATCHES_COLLECTION ?? 'word-rush-matches';

export const LEADERBOARD_COLLECTION =
  import.meta.env.VITE_FIREBASE_LEADERBOARD_COLLECTION ?? 'word-rush-leaderboard';

export const WORD_REPORTS_COLLECTION =
  import.meta.env.VITE_FIREBASE_WORD_REPORTS_COLLECTION ?? 'word-rush-word-reports';

export const USERS_COLLECTION =
  import.meta.env.VITE_FIREBASE_USERS_COLLECTION ?? 'word-rush-users';

export const FRIEND_RIVALS_COLLECTION =
  import.meta.env.VITE_FIREBASE_FRIEND_RIVALS_COLLECTION ?? 'word-rush-friend-rivals';

export const GAME_REQUESTS_COLLECTION =
  import.meta.env.VITE_FIREBASE_GAME_REQUESTS_COLLECTION ?? 'word-rush-game-requests';

/** Incoming game requests older than this are ignored client-side. */
export const GAME_REQUEST_TTL_MS = 5 * 60 * 1000;

export function isFirebaseConfigured(): boolean {
  return true;
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let analytics: Analytics | null = null;
let authReady: Promise<string> | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
  }
  return auth;
}

export function getFirebaseDb(): Firestore {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db;
}

export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (analytics) return analytics;
  if (!(await isSupported())) return null;
  analytics = getAnalytics(getFirebaseApp());
  return analytics;
}

/** Ensures anonymous auth and returns the stable uid. */
export async function ensureAnonymousAuth(): Promise<string> {
  if (!authReady) {
    authReady = (async () => {
      const firebaseAuth = getFirebaseAuth();
      if (!firebaseAuth.currentUser) {
        await signInAnonymously(firebaseAuth);
      }
      const uid = firebaseAuth.currentUser?.uid;
      if (!uid) throw new Error('Anonymous sign-in failed.');
      return uid;
    })();
  }
  return authReady;
}
