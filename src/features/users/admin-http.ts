import { jsonResponse, readJsonObject } from '../../pkg/http/json-response.ts';

export interface AdminToastState {
  text: string;
  isError?: boolean;
}

const TOAST_BASE_CLASSES = 'text-xs sm:text-sm font-semibold p-3.5 rounded-[14px]';
const TOAST_SUCCESS_CLASSES = 'bg-brand-lime-50 border border-brand-lime-border text-brand-lime-ink block';
const TOAST_ERROR_CLASSES = 'bg-red-50 border border-brand-danger/30 text-brand-danger block';

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

export function isHtmxRequest(request: Request): boolean {
  return request.headers.get('HX-Request') === 'true';
}

/**
 * Reads JSON for API callers or FormData for htmx requests, normalizing
 * checkbox values like `requiresApproval` (`'on'` -> `true`, `'false'` -> `false`).
 */
export async function readAdminRequestBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!isHtmxRequest(request)) {
    return readJsonObject(request);
  }

  try {
    const formData = await request.formData();
    const record: Record<string, unknown> = {};
    for (const [key, value] of formData.entries()) {
      if (typeof value !== 'string') continue;
      if (key === 'requiresApproval') {
        record[key] = value === 'on' || value === 'true' || value === '1';
      } else {
        record[key] = value;
      }
    }
    return record;
  } catch {
    return null;
  }
}

export function getAdminToastClass(toast?: AdminToastState | null): string {
  if (!toast?.text) {
    return `hidden ${TOAST_BASE_CLASSES}`;
  }
  const tone = toast.isError ? TOAST_ERROR_CLASSES : TOAST_SUCCESS_CLASSES;
  return `${TOAST_BASE_CLASSES} ${tone}`;
}

export function renderAdminToastOobHtml(toast: AdminToastState): string {
  const classes = getAdminToastClass(toast);
  return `<div id="admin-toast" role="status" aria-live="polite" hx-swap-oob="true" class="${classes}">${escapeHtml(toast.text)}</div>`;
}

export function htmlResponse(html: string, status = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  return new Response(html, { status, headers });
}

export function adminOobToastResponse(toast: AdminToastState, status = 200, extraHtml = ''): Response {
  return htmlResponse(`${renderAdminToastOobHtml(toast)}${extraHtml}`, status, {
    'HX-Reswap': 'none',
  });
}

export function respondAdminError(
  request: Request,
  status: number,
  message: string,
  code?: string,
): Response {
  if (isHtmxRequest(request)) {
    return adminOobToastResponse({ text: message, isError: true }, status);
  }
  return jsonResponse(code ? { error: message, code } : { error: message }, status);
}
