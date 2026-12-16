import { getDb } from '@/pkg/db';
import { createAuth } from './auth';
import { resolveEnvVar } from '@/pkg/env';

export interface AdminContext {
  auth: ReturnType<typeof createAuth>;
  db: ReturnType<typeof getDb>;
  session: NonNullable<Awaited<ReturnType<ReturnType<typeof createAuth>['api']['getSession']>>>;
}

export type AdminGateResult =
  | { ok: true; ctx: AdminContext }
  | { ok: false; status: 401 | 403 | 503; code: string; message: string };

/**
 * Verify that the incoming request has an active, approved, unbanned admin session.
 * Returns structured failure details so both API routes and Astro pages can share one check.
 */
export async function requireAdmin(request: Request): Promise<AdminGateResult> {
  const dbUrl = resolveEnvVar('DATABASE_URL');
  if (!dbUrl) {
    return {
      ok: false,
      status: 503,
      code: 'DB_NOT_CONFIGURED',
      message: 'Cơ sở dữ liệu chưa được cấu hình (thiếu DATABASE_URL).',
    };
  }

  try {
    const db = getDb(dbUrl);
    const auth = createAuth(undefined, request);
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session?.user) {
      return {
        ok: false,
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Vui lòng đăng nhập bằng tài khoản Quản trị viên.',
      };
    }

    const user = session.user as typeof session.user & {
      role?: string;
      approvalStatus?: string;
      banned?: boolean;
    };

    if (user.banned) {
      return {
        ok: false,
        status: 403,
        code: 'BANNED_USER',
        message: 'Tài khoản của bạn đã bị tạm khóa.',
      };
    }

    if (user.approvalStatus !== 'approved') {
      return {
        ok: false,
        status: 403,
        code: 'PENDING_APPROVAL',
        message: 'Tài khoản chưa được phê duyệt.',
      };
    }

    if (user.role !== 'admin') {
      return {
        ok: false,
        status: 403,
        code: 'FORBIDDEN',
        message: 'Chỉ Quản trị viên mới có quyền truy cập chức năng này.',
      };
    }

    return { ok: true, ctx: { auth, db, session } };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể kết nối cơ sở dữ liệu.';
    return {
      ok: false,
      status: 503,
      code: 'DB_ERROR',
      message,
    };
  }
}

export function jsonResponse(body: unknown, status = 200, extraHeaders?: Headers): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(body), { status, headers });
}
