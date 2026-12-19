import type { ApiResponse } from '@/pkg/http';

export interface AcceptInviteData {
  body: Record<string, unknown>;
  headers?: Headers;
}

export type AcceptInviteResult = ApiResponse<AcceptInviteData, 400 | 404 | 409 | 410 | 500 | 503>;

export interface AcceptStaffInviteParams {
  request: Request;
  body: Record<string, unknown>;
}
