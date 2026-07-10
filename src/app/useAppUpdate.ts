import { useEffect, useRef, useState } from 'react';
import { checkForUpdate, reloadWithUpdate, subscribeAppUpdate } from './pwaUpdate';

const MENU_CHECK_MS = 5 * 60 * 1_000;
const MAX_DELAY_MS = 15 * 60 * 1_000;

/**
 * Watches for new deployments and applies them silently whenever the player is
 * at the main menu (a safe moment that won't interrupt an active match). Pending
 * updates downloaded on a previous visit are applied on launch by initPwaUpdate.
 *
 * Hard cap: if an update is available but the player hasn't returned to the
 * menu within MAX_DELAY_MS, force a reload so clients are never more than
 * ~15 minutes behind a deploy.
 */
export function useAppUpdate(isMainMenu: boolean) {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const forceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => subscribeAppUpdate(setUpdateAvailable), []);

  // Start the 15-min force-reload timer as soon as an update is detected.
  // Clear it if the update gets applied (e.g. player returns to menu first).
  useEffect(() => {
    if (!updateAvailable) return;
    if (forceTimerRef.current !== null) return; // already armed

    forceTimerRef.current = setTimeout(() => {
      void reloadWithUpdate();
    }, MAX_DELAY_MS);

    return () => {
      if (forceTimerRef.current !== null) {
        clearTimeout(forceTimerRef.current);
        forceTimerRef.current = null;
      }
    };
  }, [updateAvailable]);

  useEffect(() => {
    if (!isMainMenu) return;

    checkForUpdate();
    const intervalId = window.setInterval(checkForUpdate, MENU_CHECK_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isMainMenu]);

  useEffect(() => {
    if (updateAvailable && isMainMenu) {
      void reloadWithUpdate();
    }
  }, [updateAvailable, isMainMenu]);
}
