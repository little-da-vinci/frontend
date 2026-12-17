import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability';
import { isStaffRole } from '../invites/invites.constants.ts';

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

/**
 * Build the CASL ability for a staff user (or empty guest ability when unauthenticated,
 * unapproved, or banned). Role-specific permissions for instructor and content_creator
 * will be added here as portal capabilities are defined.
 */
export function defineAbilityFor(user: AbilityUser | null | undefined): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  if (!user || user.banned || user.approvalStatus !== 'approved' || !isStaffRole(user.role)) {
    return build();
  }

  switch (user.role) {
    case 'admin':
      can('manage', 'all');
      break;
    case 'instructor':
    case 'content_creator':
      // Deny by default until per-role portal resources and menu items are configured.
      break;
  }

  return build();
}

export function createGuestAbility(): AppAbility {
  return defineAbilityFor(null);
}

/** Filter server-rendered menu or action items against a CASL ability. */
export function filterByAbility<T extends { requires?: AbilityRequirement }>(
  ability: AppAbility,
  items: readonly T[],
): T[] {
  return items.filter((item) => !item.requires || ability.can(item.requires.action, item.requires.subject));
}
