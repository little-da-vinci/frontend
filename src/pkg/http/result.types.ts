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
