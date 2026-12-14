import common from '@js-toolkit/eslint-config/common';
import { getFilesGlob, getTSExtensions } from '@js-toolkit/config-utils/extensions';
import { defineConfig, globalIgnores } from 'eslint/config';

const eslintConfig = defineConfig([
  ...common,
  globalIgnores(['node_modules/**', 'dist/**', 'fixtures/**', 'vitest.config.ts']),
  {
    files: [getFilesGlob(getTSExtensions())],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['**/*.test.ts'],
    rules: {
      // Tests use non-null assertions to state fixture and result-shape expectations.
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
]);

export default eslintConfig;
