// src/utils/analytics.js
// Google Analytics 4 (GA4) wrapper for Mindle.
//
// GA4 standard is FREE: https://analytics.google.com/analytics/web/
//
// Setup:
//   1. Create a GA4 property at https://analytics.google.com/
//   2. Copy your Measurement ID (looks like G-XXXXXXXXXX)
//   3. Add it to .env:  VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
//   4. (dev only) The index.html snippet loads the gtag library with a placeholder
//      ID; real config is applied below from the env var.
//
// Nothing personally identifiable is ever sent to GA.

export const GA_ID =
  typeof import.meta !== 'undefined' && import.meta.env.VITE_GA_MEASUREMENT_ID
    ? import.meta.env.VITE_GA_MEASUREMENT_ID
    : '';

function isConfigured() {
  return Boolean(GA_ID && GA_ID.startsWith('G-') && typeof window.gtag === 'function');
}

/* Initialize GA4 config call (page_view for the current URL). */
export function initGA() {
  if (!isConfigured()) return;
  window.gtag('config', GA_ID);
}

/* Track a (virtual) page view — call this on client-side route changes. */
export function pageview(path, title = document.title) {
  if (!isConfigured()) return;
  window.gtag('config', GA_ID, {
    page_path: path,
    page_title: title,
  });
}

/* Fire a generic GA4 event. */
export function event(action, params = {}) {
  if (!isConfigured()) return;
  window.gtag('event', action, {
    ...params,
  });
}

/* Mindle-specific events. These mirror your backend events so you can compare
   client-side GA4 funnels against server-side analytics_service.py metrics. */
export const trackLandingView = () => event('landing_view');
export const trackStartPlaying = (mindleId = '', setNumber = 0) =>
  event('start_playing', { mindle_id: mindleId, set_number: setNumber });
export const trackSubmitAnswer = (mindleId = '', setNumber = 0) =>
  event('submit_answer', { mindle_id: mindleId, set_number: setNumber });
export const trackViewResult = (mindleId = '', setNumber = 0) =>
  event('view_result', { mindle_id: mindleId, set_number: setNumber });
export const trackShareResult = (mindleId = '', setNumber = 0) =>
  event('share_result', { mindle_id: mindleId, set_number: setNumber });
export const trackPageNavigate = (page) => event('navigate', { page });
