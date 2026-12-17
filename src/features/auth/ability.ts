import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability';
// import { isStaffRole } from '../invites/invites.constants.ts';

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
 * Build the CASL ability for a staff user.
 * Rules are intentionally commented out until per-role permissions are defined.
 */
export function defineAbilityFor(user: AbilityUser | null | undefined): AppAbility {
  const { build } = new AbilityBuilder<AppAbility>(createMongoAbility);
  if (!user) {
    return build();
  }

  // if (user.banned || user.approvalStatus !== 'approved' || !isStaffRole(user.role)) {
  //   return build();
  // }
  //
  // const { can } = ...
  // switch (user.role) {
  //   case 'admin':
  //     can('manage', 'all');
  //     break;
  //   case 'instructor':
  //     break;
  //   case 'content_creator':
  //     break;
  // }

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
