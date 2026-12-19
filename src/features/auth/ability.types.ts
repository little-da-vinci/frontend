import type { MongoAbility } from '@casl/ability';

export type AppAction = 'manage' | 'create' | 'read' | 'update' | 'delete';
export type AppSubject = 'all' | 'User' | 'Invite';
export type AppAbility = MongoAbility<[AppAction, AppSubject]>;

export interface AbilityUser {
  id: string;
  role?: string | null;
  approvalStatus?: string | null;
  banned?: boolean | null;
}

export interface AbilityRequirement {
  action: AppAction;
  subject: AppSubject;
}
