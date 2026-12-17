import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

/** Layer boundaries from MIGRATION_PLAN.md, enforced at lint time. */
const layers = [
  {
    files: ['src/pkg/**/*.ts'],
    deny: [
      {
        group: ['**/features/**', '**/platform/**'],
        message: 'pkg/ must not import from features/ or platform/.',
      },
      { group: ['fastify', 'fastify/*', '@fastify/*'], message: 'pkg/ must stay framework-agnostic.' },
    ],
  },
  {
    files: ['src/features/*/*.routes.ts'],
    deny: [
      {
        group: ['**/*.repo.js', '**/pkg/db/**'],
        message: 'Routes must go through their service, never a repo or the pool.',
      },
    ],
  },
  {
    files: ['src/features/*/*.service.ts'],
    deny: [
      { group: ['fastify', '@fastify/*'], message: 'Services must not depend on the HTTP framework.' },
      { group: ['**/pkg/db/pool.js'], message: 'Services use repos and withTransaction, not the raw pool.' },
    ],
  },
  {
    files: ['src/features/*/*.repo.ts'],
    deny: [
      {
        group: ['fastify', '@fastify/*'],
        message: 'Repos are pure SQL and must not touch the HTTP framework.',
      },
      { group: ['**/*.service.js', '**/*.routes.js'], message: 'Repos must not import services or routes.' },
    ],
  },
];

export default tseslint.config(
  { ignores: ['dist/', 'coverage/'] },
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['*.js', '*.ts'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  ...layers.map(({ files, deny }) => ({
    files,
    rules: { 'no-restricted-imports': ['error', { patterns: deny }] },
  })),
  {
    files: ['src/**/__tests__/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      '@typescript-eslint/require-await': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  prettier,
);
