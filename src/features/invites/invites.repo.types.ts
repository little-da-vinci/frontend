import type { schema } from '@/pkg/db';

export type NewStaffInvitation = typeof schema.staffInvitation.$inferInsert;
