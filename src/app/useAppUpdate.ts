import { useEffect, useState } from 'react';
import { checkForUpdate, reloadWithUpdate, subscribeAppUpdate } from './pwaUpdate';

const MENU_CHECK_MS = 5 * 60 * 1_000;

/**
 * Watches for new deployments and applies them silently whenever the player is
 * at the main menu (a safe moment that won't interrupt an active match). Pending
 * updates downloaded on a previous visit are applied on launch by initPwaUpdate.
 */
export function useAppUpdate(isMainMenu: boolean) {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => subscribeAppUpdate(setUpdateAvailable), []);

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
