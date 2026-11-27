import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', '.allgreen/', 'test-results/', 'src/ui/*.d.ts'] },
  ...tseslint.configs.recommended,
)
