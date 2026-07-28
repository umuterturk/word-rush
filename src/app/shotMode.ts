/** Marketing screenshot staging via `?shot=vs` — solo gameplay with VS chrome. */
export function isShotVsDemo(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('shot') === 'vs';
}
