import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Enforce explicit return types on functions
      '@typescript-eslint/explicit-function-return-type': 'warn',

      // Disallow `any` type
      '@typescript-eslint/no-explicit-any': 'error',

      // Disallow @ts-ignore
      '@typescript-eslint/ban-ts-comment': ['error', {
        'ts-ignore': true,
        'ts-expect-error': 'allow-with-description',
      }],

      // Disallow unused variables (allow prefixed with _)
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      }],

      // Prefer nullish coalescing
      '@typescript-eslint/prefer-nullish-coalescing': 'error',

      // No floating promises
      '@typescript-eslint/no-floating-promises': 'error',

      // Require await in async functions
      '@typescript-eslint/require-await': 'warn',

      // No console.log (use Pino logger instead)
      'no-console': 'error',

      // Consistent type imports
      '@typescript-eslint/consistent-type-imports': ['error', {
        prefer: 'type-imports',
      }],

      // Allow void for fire-and-forget
      '@typescript-eslint/no-confusing-void-expression': 'off',

      // Relax restrict-template-expressions for logging
      '@typescript-eslint/restrict-template-expressions': ['error', {
        allowNumber: true,
        allowBoolean: true,
      }],
    },
  },
  {
    ignores: ['dist/', 'node_modules/', '*.js', '*.mjs'],
  }
);
