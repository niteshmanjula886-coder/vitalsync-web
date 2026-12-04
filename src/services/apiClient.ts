import axios from 'axios';

export const API_BASE_URL = '/vs-api';

const AUTH_STORAGE_KEY = 'vitalsync_web_session';

export interface StoredSession {
  userId: number;
  email: string;
  loginTimestamp: number;
  lastActiveTimestamp: number;
}

export function getStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: StoredSession | null) {
  if (!session) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 180000,
  headers: {
    'Content-Type': 'application/json',
    'X-Tunnel-Skip-Anti-Abuse': 'true',
  },
});

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession();
  if (session) {
    const token = session.userId > 0 ? String(session.userId) : session.email;
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export function extractApiError(err: unknown, fallback = 'Unable to reach server. Please verify Apache/MySQL is running.'): string {
  if (axios.isAxiosError(err)) {
    const serverMsg = (err.response?.data as { message?: string } | undefined)?.message;
    if (serverMsg && serverMsg.trim()) return serverMsg;
    if (err.code === 'ECONNABORTED') return 'Request timed out while processing. Please try again.';
    if (!err.response) return fallback;
    return `HTTP ${err.response.status}: ${err.message}`;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function resolveBackendAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const marker = '/vitalsync_background/';
    const idx = parsed.pathname.indexOf(marker);
    if (idx >= 0) {
      return `${API_BASE_URL}/${parsed.pathname.slice(idx + marker.length)}`;
    }
    const altMarker = '/vitalsync-backend/';
    const altIdx = parsed.pathname.indexOf(altMarker);
    if (altIdx >= 0) {
      return `${API_BASE_URL}/${parsed.pathname.slice(altIdx + altMarker.length)}`;
    }
    return trimmed;
  } catch {
    return `${API_BASE_URL}/${trimmed.replace(/^\/+/, '')}`;
  }
}

export function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
