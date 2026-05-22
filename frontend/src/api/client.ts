import type { AppState, ExceptionEvent, ExceptionType } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export function fetchState(): Promise<AppState> {
  return request<AppState>('/api/state');
}

export function triggerException(params: {
  driver_id: string;
  order_id: string;
  exception_type: ExceptionType;
  description: string;
}): Promise<ExceptionEvent> {
  return request<ExceptionEvent>('/api/exception/trigger', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
}

export function resolveException(
  eventId: string,
  action: 'approved' | 'rejected',
): Promise<ExceptionEvent> {
  return request<ExceptionEvent>(`/api/exception/${eventId}/resolve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
}

export function resetState(): Promise<void> {
  return request<void>('/api/reset', { method: 'POST' });
}
