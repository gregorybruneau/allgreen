import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      'dist/',
      'node_modules/',
      '.allgreen/',
      'test-results/',
      'src/ui/*.d.ts',
      'desktop/src-tauri/',
      'site/',
    ],
  },
  ...tseslint.configs.recommended,
)
