const MEDIA_BASE = (import.meta.env.VITE_MEDIA_BASE_URL || '').replace(/\/$/, '');

/**
 * Resolves relative media paths (e.g. "/media/scans/img.jpg") returned by
 * Django serializers that omit request context, and rewrites absolute LAN URLs
 * to the dev proxy origin when running locally without a custom media base URL.
 */
export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;

  if (url.startsWith('http://') || url.startsWith('https://')) {
    try {
      const parsed = new URL(url);
      if (parsed.pathname.startsWith('/media/')) {
        return MEDIA_BASE ? `${MEDIA_BASE}${parsed.pathname}` : parsed.pathname;
      }
      return url;
    } catch {
      return url;
    }
  }

  const normalized = url.startsWith('/') ? url : `/${url}`;
  return MEDIA_BASE ? `${MEDIA_BASE}${normalized}` : normalized;
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'object' && error !== null) {
    const err = error as {
      response?: {
        data?: unknown;
        status?: number;
      };
      message?: string;
    };
    const data = err.response?.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      const obj = data as Record<string, unknown>;
      if (typeof obj.error === 'string') return obj.error;
      if (typeof obj.detail === 'string') return obj.detail;
      if (typeof obj.message === 'string') return obj.message;
      const firstKey = Object.keys(obj)[0];
      if (firstKey) {
        const val = obj[firstKey];
        if (Array.isArray(val) && typeof val[0] === 'string') {
          return `${firstKey}: ${val[0]}`;
        }
        if (typeof val === 'string') {
          return `${firstKey}: ${val}`;
        }
      }
    }
    if (err.response?.status === 401) return 'Your session has expired. Please sign in again.';
    if (err.response?.status === 403) return 'You do not have permission to perform this action.';
    if (err.response?.status === 404) return 'The requested record was not found.';
    if (err.message) return err.message;
  }
  return fallback;
}

export function getInitials(name?: string | null): string {
  if (!name) return 'SA';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
