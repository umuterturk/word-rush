const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.yumogames.yazyaz';

export function openRateApp(): void {
  window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
}
