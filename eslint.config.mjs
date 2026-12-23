export default [
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: Object.fromEntries(
        [
          'window',
          'document',
          'Intl',
          'TextDecoder',
          'ResizeObserver',
          'indexedDB',
          'Blob',
          'URL',
          'structuredClone',
          'setTimeout',
          'clearTimeout',
          'location',
          'history',
          'console',
          'navigator',
          'performance',
        ].map((k) => [k, 'readonly']),
      ),
    },
    rules: { 'no-undef': 'error' },
  },
];
