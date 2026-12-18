import { jsonResponse } from './json-response.ts';

export interface ApiFailure<TStatus extends number = number> {
  ok: false;
  status: TStatus;
  error: string;
  code?: string;
}

export type ApiSuccess<TData = undefined> = [TData] extends [undefined]
  ? { ok: true }
  : { ok: true; data: TData };

export type ApiResponse<TData = undefined, TStatus extends number = number> =
  ApiSuccess<TData> | ApiFailure<TStatus>;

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
