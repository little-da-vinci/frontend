import type { staffInvitation, user } from './schema';

export type UserRecord = typeof user.$inferSelect;
export type StaffInvitationRecord = typeof staffInvitation.$inferSelect;
