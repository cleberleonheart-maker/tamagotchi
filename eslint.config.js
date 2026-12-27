const js = require('@eslint/js');
const globals = require('globals');

const TAMAGLOBALS = {
  TamaApp: 'writable',
  TamaAudio: 'writable',
  TamaData: 'writable',
  TamaEngine: 'writable',
  TamaGames: 'writable',
  TamaI18n: 'writable',
  TamaSync: 'writable',
  TamaUI: 'writable'
};

module.exports = [
  js.configs.recommended,
  {
  ignores: ['node_modules/**', 'tests/e2e/**', 'playwright-report/**', 'test-results/**']
  },
  {
  files: ['js/**/*.js'],
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'script',
    globals: { ...globals.browser, ...TAMAGLOBALS }
  },
  rules: {
    'no-unused-vars': ['warn', { args: 'after-used', argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
    'no-empty': ['error', { allowEmptyCatch: true }]
  }
  },
  {
  files: ['service-worker.js'],
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'script',
    globals: { ...globals.serviceworker, ...globals.browser }
  },
  rules: {
    'no-unused-vars': ['warn', { args: 'after-used', argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
    'no-empty': ['error', { allowEmptyCatch: true }]
  }
  },
  {
  files: ['tests/**/*.js', 'playwright.config.js', 'eslint.config.js', 'tools/**/*.js', 'tools/**/*.mjs'],
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'commonjs',
    globals: { ...globals.node }
  },
  rules: {
    'no-unused-vars': ['warn', { args: 'after-used', argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
    'no-empty': ['error', { allowEmptyCatch: true }]
  }
  }
];