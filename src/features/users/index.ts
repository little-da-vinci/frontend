export {
  ensureBootstrapAdminProfile,
  getUserAuthSummaryById,
  getUserIdByEmail,
  listAllUsers,
  removeAdminUser,
  updateAdminUser,
  type AdminUserActionResult,
} from './users.service';
export type { UserRecord } from '@/pkg/db';
