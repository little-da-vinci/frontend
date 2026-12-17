import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { defineAbilityFor, filterByAbility } from './ability.ts';

void describe('defineAbilityFor', () => {
  void it('denies everything for guests, unapproved, banned, or unknown-role users', () => {
    assert.equal(defineAbilityFor(null).can('read', 'User'), false);
    assert.equal(
      defineAbilityFor({ id: 'u1', role: 'admin', approvalStatus: 'pending', banned: false }).can(
        'read',
        'User',
      ),
      false,
    );
    assert.equal(
      defineAbilityFor({ id: 'u2', role: 'admin', approvalStatus: 'approved', banned: true }).can(
        'read',
        'User',
      ),
      false,
    );
    assert.equal(
      defineAbilityFor({ id: 'u3', role: 'teacher', approvalStatus: 'approved', banned: false }).can(
        'read',
        'User',
      ),
      false,
    );
  });

  void it('grants manage all to approved, unbanned admins', () => {
    const ability = defineAbilityFor({
      id: 'a1',
      role: 'admin',
      approvalStatus: 'approved',
      banned: false,
    });
    assert.equal(ability.can('manage', 'all'), true);
    assert.equal(ability.can('read', 'User'), true);
    assert.equal(ability.can('create', 'Invite'), true);
  });

  void it('denies by default for instructor and content_creator until permissions are configured', () => {
    const instructor = defineAbilityFor({
      id: 'i1',
      role: 'instructor',
      approvalStatus: 'approved',
      banned: false,
    });
    const creator = defineAbilityFor({
      id: 'c1',
      role: 'content_creator',
      approvalStatus: 'approved',
      banned: false,
    });

    assert.equal(instructor.can('manage', 'all'), false);
    assert.equal(instructor.can('read', 'User'), false);
    assert.equal(creator.can('manage', 'all'), false);
    assert.equal(creator.can('read', 'Invite'), false);
  });
});

void describe('filterByAbility', () => {
  void it('filters menu items by CASL requirements', () => {
    const nav = [
      { id: 'home' },
      { id: 'users', requires: { action: 'read' as const, subject: 'User' as const } },
    ];
    const admin = defineAbilityFor({ id: 'a1', role: 'admin', approvalStatus: 'approved', banned: false });
    const instructor = defineAbilityFor({
      id: 'i1',
      role: 'instructor',
      approvalStatus: 'approved',
      banned: false,
    });

    assert.deepEqual(
      filterByAbility(admin, nav).map((item) => item.id),
      ['home', 'users'],
    );
    assert.deepEqual(
      filterByAbility(instructor, nav).map((item) => item.id),
      ['home'],
    );
  });
});
