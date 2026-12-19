import { AbilityBuilder, createMongoAbility } from '@casl/ability';
// import { isStaffRole } from '../invites/invites.constants.ts';
import type { AbilityRequirement, AbilityUser, AppAbility } from './ability.types.ts';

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
