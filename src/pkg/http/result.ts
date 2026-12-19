import { jsonResponse } from './json-response.ts';
import type { ApiFailure, ApiSuccess } from './result.types.ts';

export function ok(): ApiSuccess;
export function ok<TData>(data: TData): ApiSuccess<TData>;
export function ok<TData = undefined>(data?: TData): ApiSuccess<TData> {
  return (data === undefined ? { ok: true } : { ok: true, data }) as ApiSuccess<TData>;
}

export function fail<TStatus extends number>(
  status: TStatus,
  error: string,
  code?: string,
): ApiFailure<TStatus> {
  return code !== undefined ? { ok: false, status, error, code } : { ok: false, status, error };
}

export function jsonErrorResponse(failure: ApiFailure): Response {
  return jsonResponse(
    failure.code !== undefined ? { error: failure.error, code: failure.code } : { error: failure.error },
    failure.status,
  );
}
