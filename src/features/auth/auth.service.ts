import { APIError, betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins';
import { adminAc, userAc } from 'better-auth/plugins/admin/access';
import { getDb, schema } from '@/pkg/db';
import { getBootstrapAdminEmails, resolveEnvVar } from '@/pkg/env';
import {
  DEFAULT_STAFF_ROLE,
  findActiveInviteByEmail,
  isStaffRole,
  markEmailInvitesAccepted,
  normalizeEmail,
} from '@/features/invites';
import { ensureBootstrapAdminProfile, getUserAuthSummaryById } from '@/features/users';

export function createAuth(env?: Record<string, unknown>, request?: Request) {
  const db = getDb(env);

  const secret = resolveEnvVar('BETTER_AUTH_SECRET', env);
  if (!secret) {
    throw new Error(
      'BETTER_AUTH_SECRET is not defined in environment. Run `pnpm run dev` (decrypts secrets.dev.enc.yaml via SOPS) or configure Worker secrets.',
    );
  }
  const requestOrigin = request ? new URL(request.url).origin : undefined;
  const baseURL = requestOrigin || resolveEnvVar('BETTER_AUTH_URL', env) || 'http://localhost:4321';
  const googleClientId = resolveEnvVar('GOOGLE_CLIENT_ID', env);
  const googleClientSecret = resolveEnvVar('GOOGLE_CLIENT_SECRET', env);
  const bootstrapAdmins = getBootstrapAdminEmails(env);

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret,
    baseURL,
    onAPIError: {
      errorURL: '/login',
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      autoSignIn: true,
    },
    socialProviders: {
      google: {
        enabled: Boolean(googleClientId && googleClientSecret),
        clientId: googleClientId || '',
        clientSecret: googleClientSecret || '',
      },
    },
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ['google'],
      },
    },
    user: {
      additionalFields: {
        approvalStatus: {
          type: 'string',
          required: false,
          defaultValue: 'pending',
          input: false,
        },
      },
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
        strategy: 'jwt',
      },
    },
    plugins: [
      admin({
        roles: {
          admin: adminAc,
          instructor: userAc,
          content_creator: userAc,
        },
        defaultRole: DEFAULT_STAFF_ROLE,
        adminRoles: ['admin'],
        bannedUserMessage: 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ Quản trị viên.',
      }),
    ],
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => {
            const email = normalizeEmail(newUser.email);

            if (bootstrapAdmins.has(email)) {
              return {
                data: {
                  ...newUser,
                  email,
                  emailVerified: true,
                  role: 'admin',
                  approvalStatus: 'approved',
                },
              };
            }

            const invite = await findActiveInviteByEmail(db, email);
            if (!invite) {
              throw new APIError('FORBIDDEN', {
                code: 'INVITE_REQUIRED',
                message:
                  'Email này chưa được mời vào cổng Giảng viên. Vui lòng liên hệ Quản trị viên để nhận lời mời.',
              });
            }

            const role = isStaffRole(invite.role) ? invite.role : DEFAULT_STAFF_ROLE;
            const approvalStatus = invite.requiresApproval ? 'pending' : 'approved';
            const displayName = (newUser.name || invite.name || email.split('@')[0] || 'Giảng viên').trim();

            return {
              data: {
                ...newUser,
                email,
                name: displayName,
                role,
                approvalStatus,
              },
            };
          },
          after: async (createdUser) => {
            await markEmailInvitesAccepted(db, createdUser.email);
          },
        },
      },
      session: {
        create: {
          before: async (newSession) => {
            const existingUser = await getUserAuthSummaryById(db, newSession.userId);
            if (!existingUser) {
              throw new APIError('UNAUTHORIZED', {
                code: 'USER_NOT_FOUND',
                message: 'Không tìm thấy tài khoản trong hệ thống.',
              });
            }

            if (existingUser.banned) {
              throw new APIError('FORBIDDEN', {
                code: 'BANNED_USER',
                message: 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ Quản trị viên.',
              });
            }

            if (bootstrapAdmins.has(normalizeEmail(existingUser.email))) {
              if (existingUser.role !== 'admin' || existingUser.approvalStatus !== 'approved') {
                await ensureBootstrapAdminProfile(db, existingUser.id);
              }
              return;
            }

            if (existingUser.approvalStatus === 'pending') {
              throw new APIError('FORBIDDEN', {
                code: 'PENDING_APPROVAL',
                message: 'Tài khoản của bạn đang chờ Quản trị viên phê duyệt trước khi đăng nhập.',
              });
            }

            if (existingUser.approvalStatus === 'rejected') {
              throw new APIError('FORBIDDEN', {
                code: 'ACCOUNT_REJECTED',
                message: 'Yêu cầu truy cập tài khoản của bạn đã bị từ chối.',
              });
            }

            if (existingUser.approvalStatus !== 'approved') {
              throw new APIError('FORBIDDEN', {
                code: 'PENDING_APPROVAL',
                message: 'Tài khoản chưa được kích hoạt.',
              });
            }
          },
        },
      },
    },
  });
}

export type AppAuth = ReturnType<typeof createAuth>;
