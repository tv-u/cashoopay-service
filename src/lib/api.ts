let inMemoryMemberToken: string | null = null;
let inMemoryAdminToken: string | null = null;

const API_BASE = `${import.meta.env.BASE_URL}api/`;
function resolveApiUrl(url: string): string {
  return url.startsWith('/api/') ? API_BASE + url.slice('/api/'.length) : url;
}

export function setMemberToken(token: string | null): void { inMemoryMemberToken = token; }
export function setAdminToken(token: string | null): void { inMemoryAdminToken = token; }
export function getAdminToken(): string | null { return inMemoryAdminToken; }

export async function apiFetch<T = unknown>(
  url: string,
  options?: RequestInit & { isAdmin?: boolean }
): Promise<T> {
  const headers = new Headers(options?.headers || {});
  if (!headers.has('Content-Type') && options?.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'Cashoopay-Service');
  if (options?.isAdmin && inMemoryAdminToken) {
    headers.set('x-admin-token', inMemoryAdminToken);
  } else if (!options?.isAdmin && inMemoryMemberToken) {
    headers.set('Authorization', `Bearer ${inMemoryMemberToken}`);
  }

  const res = await fetch(resolveApiUrl(url), {
    ...options, headers, credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error || `Request failed (${res.status})`) as Error & {
      status?: number; data?: unknown;
    };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export function recordContactClick(profileId: string, channel: 'telegram' | 'call'): void {
  const payload = JSON.stringify({ profileId, channel });
  const endpoint = resolveApiUrl('/api/contact-click');
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    navigator.sendBeacon(endpoint, new Blob([payload], { type: 'application/json' }));
    return;
  }
  fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'Cashoopay-Service'
    },
    body: payload,
    keepalive: true
  }).catch(() => undefined);
}
