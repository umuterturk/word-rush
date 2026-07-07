import { registerSW } from 'virtual:pwa-register';

type UpdateListener = (available: boolean) => void;

/** How often we poll the server for a freshly deployed build. */
const UPDATE_POLL_MS = 60 * 1_000;

let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let swRegistration: ServiceWorkerRegistration | undefined;
let updateReady = false;
let reloadInProgress = false;
const listeners = new Set<UpdateListener>();

function notify() {
  listeners.forEach((listener) => listener(updateReady));
}

function markReady() {
  if (updateReady) return;
  updateReady = true;
  notify();
}

export function subscribeAppUpdate(listener: UpdateListener): () => void {
  listeners.add(listener);
  listener(updateReady);
  return () => listeners.delete(listener);
}

/**
 * Activate the waiting service worker and reload onto the new build. Safe to
 * call repeatedly — the first call wins and the rest no-op until reload.
 */
export async function reloadWithUpdate(): Promise<void> {
  if (reloadInProgress) return;
  if (!updateSWFn && !swRegistration?.waiting) return;
  reloadInProgress = true;
  if (updateSWFn) {
    // Posts SKIP_WAITING to the waiting worker, then reloads once the new
    // worker takes control (handled inside vite-plugin-pwa's registerSW).
    await updateSWFn(true);
  } else if (swRegistration?.waiting) {
    swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
  }
}

export function checkForUpdate(): void {
  void swRegistration?.update();
}

export function initPwaUpdate() {
  updateSWFn = registerSW({
    immediate: true,
    onNeedRefresh() {
      // A new build finished downloading during this session — surface it so
      // the app can reload at a safe moment (see useAppUpdate).
      markReady();
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      swRegistration = registration;

      // A worker already waiting at startup means an update downloaded on a
      // previous visit is ready right now. Apply it immediately so returning
      // players always land on the latest build (the game session is restored
      // after the reload, so this is non-destructive).
      if (registration.waiting) {
        markReady();
        void reloadWithUpdate();
      }

      checkForUpdate();
      window.setInterval(checkForUpdate, UPDATE_POLL_MS);

      // Re-check whenever the user comes back to the tab or regains
      // connectivity — these are the moments a new deploy is most likely to
      // have landed since we last looked.
      window.addEventListener('online', checkForUpdate);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate();
      });
    },
  });
}
