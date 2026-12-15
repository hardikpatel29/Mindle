import { TODAY_EXPERIMENT } from '../data/mockData';

const IS_LOCAL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const DEFAULT_API = IS_LOCAL ? 'http://127.0.0.1:8000' : 'https://mindle-api.onrender.com';
const RAW_API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API).trim();
const API_BASE = RAW_API_BASE.replace(/\/+$/, '').replace(/\/api$/, '');

export function getSessionId() {
  const key = 'mindle_session_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = 'sess-' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
    localStorage.setItem(key, id);
  }
  return id;
}

export function resetSessionId() {
  const key = 'mindle_session_id';
  const id = 'sess-' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
  localStorage.setItem(key, id);
  return id;
}

export async function fetchTodayMindle() {
  try {
    const res = await fetch(`${API_BASE}/api/mindle/today`);
    if (!res.ok) throw new Error('Failed to fetch Mindle');
    const data = await res.json();
    return { ...data, isLiveBackend: true };
  } catch {
    return { ...TODAY_EXPERIMENT, isLiveBackend: false };
  }
}

export async function saveQ1Answer(mindleId, setNumber, playerName, answer) {
  const res = await fetch(`${API_BASE}/api/mindle/${mindleId}/set/${setNumber}/q1`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: getSessionId(),
      playerName: playerName || 'Anonymous',
      answer,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Could not save your answer.');
  }
  return res.json();
}

export async function submitSetAnswers(mindleId, setNumber, playerName, q1Answer, q2Answer) {
  const res = await fetch(`${API_BASE}/api/mindle/${mindleId}/set/${setNumber}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: getSessionId(),
      playerName: playerName || 'Anonymous',
      q1Answer,
      q2Answer,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Could not submit your answers.');
  }
  return res.json();
}

export async function sendContactMessage(email, message) {
  const res = await fetch(`${API_BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, message }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Could not send message.');
  }
  return res.json();
}

export function getABVariant() {
  const key = 'mindle_ab_variant';
  let v = localStorage.getItem(key);
  if (v !== 'A' && v !== 'B') {
    v = Math.random() < 0.5 ? 'A' : 'B';
    localStorage.setItem(key, v);
  }
  return v;
}

export function trackEvent(eventName, mindleId = '', setNumber = 0) {
  const variant = getABVariant();
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        mindle_id: mindleId,
        set_number: setNumber,
        ab_variant: variant,
      });
    }
    fetch(`${API_BASE}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: getSessionId(),
        eventName,
        mindleId,
        setNumber,
        variant,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking analytics
  }
}

export async function fetchAdminAnalytics(adminKey) {
  const res = await fetch(`${API_BASE}/api/admin/analytics`, {
    headers: { 'X-Admin-Key': adminKey },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Unauthorized');
  }
  return res.json();
}

export async function fetchAdminMindles(adminKey) {
  const res = await fetch(`${API_BASE}/api/admin/mindles`, {
    headers: { 'X-Admin-Key': adminKey },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Unauthorized');
  }
  return res.json();
}

export async function fetchAdminStats(adminKey) {
  const res = await fetch(`${API_BASE}/api/admin/stats`, {
    headers: { 'X-Admin-Key': adminKey },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Unauthorized');
  }
  return res.json();
}

export async function saveAdminMindle(adminKey, payload) {
  const res = await fetch(`${API_BASE}/api/admin/mindles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to save Mindle.');
  }
  return res.json();
}
