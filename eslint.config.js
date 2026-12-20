import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

/**
 * Import bans, composed into layers below. Patterns are gitignore-style and match
 * both `@/x/...` and `../../x/...` specifiers, so no single import style is required.
 */
const ban = {
  app: {
    group: ['**/pages/**', '**/components/**', '**/layouts/**', '**/data/**', '**/features/**'],
    message: 'pkg/ is generic: it must not import app code (pages, components, layouts, data, features).',
  },
  ui: {
    group: ['**/pages/**', '**/components/**', '**/layouts/**'],
    message: 'features/ sit below the UI: no pages, components or layouts.',
  },
  pages: { group: ['**/pages/**'], message: 'Nothing imports from pages/: routes are entrypoints.' },
  db: {
    group: ['drizzle-orm', 'drizzle-orm/*', '**/pkg/db', '**/pkg/db/**', '**/*.repo', '**/*.repo.ts'],
    message: 'UI and routes go through a feature service, never a repo or the database.',
  },
  query: {
    group: ['drizzle-orm', 'drizzle-orm/*'],
    allowTypeImports: true,
    message: 'Services compose repos; SQL lives in *.repo.ts.',
  },
  astro: {
    group: ['astro', 'astro/*', 'astro:*'],
    message: 'Repos are pure data access and must not touch Astro.',
  },
  service: { group: ['**/*.service', '**/*.service.ts'], message: 'Repos must not import services.' },
  nonData: {
    group: [
      '**/pkg/**',
      '**/features/**',
      '**/components/**',
      '**/layouts/**',
      '**/pages/**',
      'astro',
      'astro:*',
    ],
    message: 'data/ is pure content: it may only import other data/ modules.',
  },
};

/**
 * Layer boundaries. Globs MUST be disjoint: ESLint replaces (not merges) rule options
 * when several config objects match one file, so overlapping layers would silently
 * drop bans. Use `ignores` to carve out sub-layers.
 */
const layers = [
  { files: ['src/pkg/**'], deny: [ban.app] },
  { files: ['src/features/**/*.repo.ts'], deny: [ban.ui, ban.astro, ban.service] },
  { files: ['src/features/**/*.service.ts'], deny: [ban.ui, ban.query] },
  {
    files: ['src/features/**'],
    ignores: ['src/features/**/*.repo.ts', 'src/features/**/*.service.ts'],
    deny: [ban.ui],
  },
  { files: ['src/data/**'], deny: [ban.nonData] },
  { files: ['src/pages/**', 'src/components/**', 'src/layouts/**'], deny: [ban.pages, ban.db] },
];

export default defineConfig(
  globalIgnores([
    'dist/',
    '.astro/',
    '.wrangler/',
    '.context/',
    '.vinci-run/',
    '.vinci-review/',
    'drizzle/',
    'worker-configuration.d.ts',
  ]),

  // Base
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ['**/*.ts', '**/*.mts', '**/*.cts'],
  })),
  {
    files: ['**/*.ts', '**/*.mts', '**/*.cts'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // Astro (+ a11y via eslint-plugin-jsx-a11y-x)
  astro.configs['flat/recommended'],
  astro.configs['flat/jsx-a11y-recommended'],

  // Project-wide tightening
  {
    rules: {
      eqeqeq: ['error', 'smart'],
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['src/data/**'],
    rules: {
      'max-lines': 'off',
    },
  },
  {
    files: ['**/*.ts', '**/*.mts', '**/*.cts'],
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },

  // Layer boundaries
  layers.map(({ files, ignores, deny }) => ({
    files,
    ...(ignores && { ignores }),
    rules: { 'no-restricted-imports': ['error', { patterns: deny }] },
  })),

  // Environments
  {
    // .astro frontmatter/templates are type-checked by `astro check`; <script> blocks are virtual JS/TS
    files: ['**/*.astro', '**/*.astro/*.ts', '**/*.astro/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.browser },
  },
  {
    // Node tooling + root config files (outside tsconfig / or plain JS)
    files: ['*.{js,mjs}', 'src/pkg/sops/**'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },

  prettier,
);
