import { fixupPluginRules } from '@eslint/compat'
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import prettierConfig from 'eslint-config-prettier'
import importPlugin from 'eslint-plugin-import'
import unicornPlugin from 'eslint-plugin-unicorn'
import reactPlugin from 'eslint-plugin-react'
import reactHooksPlugin from 'eslint-plugin-react-hooks'
import reactNativePlugin from 'eslint-plugin-react-native'
import globals from 'globals'

// ─── Shared rule sets ────────────────────────────────────────────────────────

/** Clean-code rules — language-agnostic, applied to all TS/TSX files. */
const cleanCodeRules = {
  // Complexity guardrails (warn to guide refactoring, not block)
  complexity: ['warn', 12],
  'max-depth': ['warn', 4],
  'max-params': ['warn', 4],

  // Clean code
  'no-console': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'sort-keys': ['error', 'asc', { caseSensitive: false, natural: true }],
  'prefer-const': 'error',
  'prefer-object-spread': 'error',
  'no-var': 'error',
  curly: ['error', 'all'],
  'no-else-return': ['error', { allowElseIf: false }],
  'no-nested-ternary': 'error',
  'no-unneeded-ternary': 'error',
  'no-param-reassign': 'error',
  'no-throw-literal': 'error',
  'no-duplicate-imports': 'error',
  'no-inline-comments': 'error',

  // Unicorn (cherry-picked)
  'unicorn/better-regex': 'error',
  'unicorn/consistent-destructuring': 'error',
  'unicorn/no-array-for-each': 'off',
  'unicorn/prefer-array-find': 'error',
  'unicorn/prefer-at': 'error',
}

/** Strict TypeScript rules — applied alongside strictTypeChecked. */
const strictTypeScriptRules = {
  '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true }],
  '@typescript-eslint/no-unused-vars': [
    'error',
    { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
  ],
  '@typescript-eslint/no-invalid-void-type': 'off',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
  '@typescript-eslint/consistent-type-imports': [
    'error',
    { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
  ],
  '@typescript-eslint/explicit-function-return-type': [
    'warn',
    {
      allowExpressions: true,
      allowTypedFunctionExpressions: true,
      allowHigherOrderFunctions: true,
    },
  ],

  // Type-aware rules (enabled by strictTypeChecked)
  '@typescript-eslint/no-confusing-void-expression': 'off',
  '@typescript-eslint/no-floating-promises': 'error',
  '@typescript-eslint/no-misused-promises': 'error',
  '@typescript-eslint/await-thenable': 'error',
  '@typescript-eslint/no-unnecessary-type-assertion': 'error',
  '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
}

/** Naming convention rules — requires type-aware linting. */
const namingConventionRules = {
  '@typescript-eslint/naming-convention': [
    'error',
    // Booleans: is/has/should/can/did/will prefix
    {
      selector: 'variable',
      types: ['boolean'],
      format: ['PascalCase'],
      prefix: ['is', 'has', 'should', 'can', 'did', 'will'],
    },
    {
      selector: 'parameter',
      types: ['boolean'],
      format: ['PascalCase'],
      prefix: ['is', 'has', 'should', 'can', 'did', 'will'],
    },
    // Module-level constants: UPPER_CASE, camelCase, or PascalCase (React components)
    {
      selector: 'variable',
      modifiers: ['const', 'global'],
      format: ['UPPER_CASE', 'camelCase', 'PascalCase'],
    },
    // Local variables: camelCase or PascalCase (for JSX components assigned in scope)
    {
      selector: 'variable',
      format: ['camelCase', 'PascalCase'],
    },
    // Parameters: camelCase (allow underscore prefix for unused)
    {
      selector: 'parameter',
      format: ['camelCase'],
      leadingUnderscore: 'allow',
    },
    // Functions: camelCase or PascalCase (React components)
    {
      selector: 'function',
      format: ['camelCase', 'PascalCase'],
    },
    // Types, interfaces, classes, enums: PascalCase
    {
      selector: 'typeLike',
      format: ['PascalCase'],
    },
  ],
}

/** Import ordering rules. */
const importOrderRules = {
  'import/order': [
    'error',
    {
      groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'object', 'type'],
      pathGroups: [{ pattern: '@/**', group: 'internal', position: 'before' }],
      pathGroupsExcludedImportTypes: ['type'],
      'newlines-between': 'always',
      alphabetize: { order: 'asc', caseInsensitive: true },
    },
  ],
}

// ─── Exported configs ────────────────────────────────────────────────────────

/** Base config: strict TypeScript, no framework assumptions. */
export const base = [
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  prettierConfig,

  // Disable type-aware rules for JS files and config files
  {
    files: ['**/*.{js,mjs,cjs}', '*.config.ts', '*.config.js'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ['*.config.{ts,js}', '*.config.{mts,mjs}'],
    languageOptions: { globals: { ...globals.node } },
  },

  // Main rules — all TS files
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      import: importPlugin,
      unicorn: unicornPlugin,
    },
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['*.config.ts', '*.config.js'],
        },
      },
    },
    rules: {
      ...cleanCodeRules,
      ...strictTypeScriptRules,
      ...namingConventionRules,
      ...importOrderRules,
    },
  },
]

/** React Native config: extends base with React, hooks, and React Native plugin. No browser globals. */
export const reactNative = [
  ...base,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.node },
    },
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'react-native': fixupPluginRules(reactNativePlugin),
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...reactHooksPlugin.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react-native/no-color-literals': 'error',
      'react-native/no-inline-styles': 'error',
      'react-native/no-raw-text': 'error',
      'react-native/no-single-element-style-arrays': 'error',
      'react-native/no-unused-styles': 'error',
    },
    settings: {
      react: { version: 'detect' },
    },
  },

  // TSX files: same line limit as web
  {
    files: ['**/*.tsx'],
    rules: {
      'max-lines-per-function': ['warn', { max: 120, skipBlankLines: true, skipComments: true }],
    },
  },

  // Non-TSX TS files
  {
    files: ['**/*.ts'],
    ignores: ['**/*.tsx'],
    rules: {
      'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
    },
  },

  // Architectural boundary: screens and components must not call React Query
  // directly or import API modules at runtime. All server interaction belongs in hooks/api/.
  {
    files: ['src/components/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              importNames: [
                'useInfiniteQuery',
                'useMutation',
                'useQuery',
                'useQueryClient',
                'useSuspenseQuery',
              ],
              message:
                'Screens and components must not call React Query directly. Create a hook in hooks/api/ and use that instead.',
              name: '@tanstack/react-query',
            },
            {
              allowTypeImports: true,
              message:
                'Screens and components must not import API functions directly. Use a hook from hooks/api/. Type-only imports (import type) are allowed.',
              name: '@/lib/api',
            },
          ],
        },
      ],
    },
  },
]

/** React config: extends base with React, hooks, and browser globals. */
export const react = [
  ...base,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser },
    },
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...reactHooksPlugin.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'no-undef': 'off',
    },
    settings: {
      react: { version: 'detect' },
    },
  },

  // TSX files: React components are naturally longer than utility functions
  {
    files: ['**/*.tsx'],
    rules: {
      'max-lines-per-function': ['warn', { max: 120, skipBlankLines: true, skipComments: true }],
    },
  },

  // Non-TSX TS files get the standard function length limit
  {
    files: ['**/*.ts'],
    ignores: ['**/*.tsx'],
    rules: {
      'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
    },
  },

  // Architectural boundary: pages and components must access server state
  // exclusively through hooks — never by calling React Query directly or
  // importing API modules at runtime. All server interaction belongs in hooks/api/.
  {
    files: ['src/pages/**/*.{ts,tsx}', 'src/components/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              importNames: [
                'useInfiniteQuery',
                'useMutation',
                'useQuery',
                'useQueryClient',
                'useSuspenseQuery',
              ],
              message:
                'Pages and components must not call React Query directly. Create a hook in hooks/api/ and use that instead.',
              name: '@tanstack/react-query',
            },
            {
              allowTypeImports: true,
              message:
                'Pages and components must not import API functions directly. Use a hook from hooks/api/. Type-only imports (import type) are allowed.',
              name: '@/lib/api',
            },
          ],
        },
      ],
    },
  },
]
