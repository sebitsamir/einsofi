/**
 * ESLint 9 flat config.
 * ESLint owns correctness. Prettier owns formatting. They never overlap.
 * TypeScript rules are scoped to .ts/.tsx so this same config covers the
 * backend now and the Next.js frontend from Phase 9 without a second setup.
 */
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.next/**',
      '**/out/**',
      '**/coverage/**',
      '**/.husky/_/**',
    ],
  },

  js.configs.recommended,

  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [...tseslint.configs.recommended],
    rules: {
      // TypeScript already resolves identifiers; the base rule produces false positives.
      'no-undef': 'off',
      'no-unused-vars': 'off',

      // Underscore prefix means "required by the signature, intentionally unused".
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // Type-only imports are erased at compile time, keeping runtime output honest.
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],

      // No escape hatches. Real types or unknown, never lazy `any`.
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },

  {
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
      },
    },
  },

  // Must be last: switches off any stylistic rule that would fight Prettier.
  prettier,
);
