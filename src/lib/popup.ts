/**
 * Contact-popup rules in one place.
 *  - opens after POPUP_DELAY_MS of *active* time (visible + focused), summed across pages
 *  - any close suppresses it for SUPPRESS_DAYS; a submitted request suppresses it for good
 */
export const POPUP_DELAY_MS = Number(process.env.NEXT_PUBLIC_POPUP_DELAY_MS) || 60_000;
export const SUPPRESS_DAYS = 30;

const K = {
  activeMs: "bray_active_ms",
  until: "bray_popup_until",
  done: "bray_popup_done",
  shownSession: "bray_popup_shown",
  formStarted: "bray_form_started",
} as const;

function ls(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function ss(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function getActiveMs(): number {
  return Number(ls()?.getItem(K.activeMs) ?? 0) || 0;
}
export function addActiveMs(ms: number): number {
  const next = getActiveMs() + ms;
  ls()?.setItem(K.activeMs, String(next));
  return next;
}

export function isPopupSuppressed(): boolean {
  if (ls()?.getItem(K.done)) return true;
  const until = Number(ls()?.getItem(K.until) ?? 0);
  if (until > Date.now()) return true;
  if (ss()?.getItem(K.shownSession)) return true;
  if (ss()?.getItem(K.formStarted)) return true;
  return false;
}

export function markPopupShown() {
  ss()?.setItem(K.shownSession, "1");
}
export function suppressPopup() {
  ls()?.setItem(K.until, String(Date.now() + SUPPRESS_DAYS * 24 * 60 * 60 * 1000));
}
/** Called after any successful estimate request, popup or main form. */
export function markPopupDone() {
  ls()?.setItem(K.done, "1");
}
export function markFormStarted() {
  ss()?.setItem(K.formStarted, "1");
}
