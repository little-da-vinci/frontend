import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { defineAbilityFor, filterByAbility } from './ability.ts';

void describe('defineAbilityFor (abilities deferred)', () => {
  void it('returns an empty ability for all roles while CASL rules are commented out', () => {
    assert.equal(defineAbilityFor(null).can('read', 'User'), false);
    assert.equal(
      defineAbilityFor({ id: 'a1', role: 'admin', approvalStatus: 'approved', banned: false }).can(
        'manage',
        'all',
      ),
      false,
    );
    assert.equal(
      defineAbilityFor({ id: 'i1', role: 'instructor', approvalStatus: 'approved', banned: false }).can(
        'read',
        'User',
      ),
      false,
    );
    assert.equal(
      defineAbilityFor({ id: 'c1', role: 'content_creator', approvalStatus: 'approved', banned: false }).can(
        'read',
        'Invite',
      ),
      false,
    );
  });
});

void describe('filterByAbility', () => {
  void it('keeps ungated items and hides ability-gated items while rules are empty', () => {
    const nav = [
      { id: 'home' },
      { id: 'users', requires: { action: 'read' as const, subject: 'User' as const } },
    ];
    const ability = defineAbilityFor({
      id: 'i1',
      role: 'instructor',
      approvalStatus: 'approved',
      banned: false,
    });

    assert.deepEqual(
      filterByAbility(ability, nav).map((item) => item.id),
      ['home'],
    );
  });
});
