import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['dist', 'test-results', 'playwright-report']),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  { rules: { '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_' }] } },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXText[value=/\\p{L}/u]',
          message: 'El texto visible va en src/content/es-CO.ts.',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(label|hint|error|title|alt|placeholder|aria-label|legend)$/] > Literal[value=/\\p{L}/u]',
          message: 'El texto visible va en src/content/es-CO.ts.',
        },
      ],
    },
  },
)
