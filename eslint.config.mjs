import js from '@eslint/js'
import eslintReact from '@eslint-react/eslint-plugin'
import eslintConfigPrettier from 'eslint-config-prettier'
import json from '@eslint/json'
import prettierPlugin from 'eslint-plugin-prettier'
import reactRefresh from 'eslint-plugin-react-refresh'
import sonarjs from 'eslint-plugin-sonarjs'
import testingLibrary from 'eslint-plugin-testing-library'
import tseslint from 'typescript-eslint'
import { rules as localRules } from './eslint-rules/rules.mjs'

const localPlugin = { rules: localRules }
const SOURCE_TS_FILES = ['src/**/*.{ts,tsx}']
const SOURCE_LOGIC_TS_FILES = ['src/**/*.ts']
const TEST_TS_FILES = ['src/tests/**/*.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'src/**/__mocks__/**/*.{ts,tsx}']
const SOURCE_RULE_EXEMPT_FILES = [...TEST_TS_FILES, 'src/**/*.d.ts']
const MOCK_DOMAIN_TS_FILES = ['src/{demo-ui,app,backoffice,shared}/**/*.{ts,tsx}']
const MOCK_DOMAIN_TSX_FILES = ['src/{demo-ui,app,backoffice}/**/*.tsx']
const INLINE_COLOR_KEYS =
  '^(?:color|background|backgroundColor|borderColor|borderTopColor|borderRightColor|borderBottomColor|borderLeftColor|outlineColor|caretColor|textDecorationColor|fill|stroke)$'

export default tseslint.config(
  // Global ignores
  {
    ignores: [
      'dist',
      'node_modules',
      'coverage',
      'playwright-report',
      'test-results',
      '.DS_Store',
      'package-lock.json',
      'vite.config.ts',
      'e2e',
    ],
  },

  // JS/TS Config
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    extends: [js.configs.recommended, eslintConfigPrettier],
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      'prettier/prettier': 'error',
      'arrow-body-style': 'off',
      'prefer-arrow-callback': 'off',
    },
  },

  // TS Config
  {
    files: ['**/*.{ts,tsx}'],
    extends: [...tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['*.config.ts', '*.config.mjs'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // Strict type-checking rules — all enforced as errors
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/no-confusing-void-expression': 'error',
      '@typescript-eslint/unbound-method': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-deprecated': 'error',
      '@typescript-eslint/restrict-plus-operands': 'error',
      '@typescript-eslint/no-redundant-type-constituents': 'error',
      '@typescript-eslint/no-dynamic-delete': 'error',
      '@typescript-eslint/strict-boolean-expressions': [
        'error',
        {
          allowNullableBoolean: true,
          allowNullableString: true,
          allowNullableObject: true,
        },
      ],
      // Code organization — need per-file refactoring, not runtime bugs
      '@typescript-eslint/no-misused-promises': 'error',
      // Files over max-lines need splitting, tracked separately
      'max-lines': 'error',
    },
  },

  // React Config — @eslint-react recommended + type-checked rules
  // Replaces eslint-plugin-react-hooks (41 → 63 rules)
  {
    files: ['src/**/*.{ts,tsx}'],
    ...eslintReact.configs['recommended-type-checked'],
    rules: {
      ...eslintReact.configs['recommended-type-checked'].rules,
      // Disable RSC rules — this is a client-only project
      ...eslintReact.configs['disable-rsc'].rules,
      // Elevate all inherited warnings to errors
      '@eslint-react/exhaustive-deps': 'error',
      '@eslint-react/naming-convention-ref-name': 'error',
      '@eslint-react/no-array-index-key': 'error',
      '@eslint-react/no-children-to-array': 'error',
      '@eslint-react/no-forward-ref': 'error',
      '@eslint-react/no-leaked-conditional-rendering': 'error',
      '@eslint-react/no-unnecessary-use-prefix': 'error',
      '@eslint-react/purity': 'error',
      // False positives on brand slots/useRive, which return stable component references.
      '@eslint-react/static-components': 'off',
      // Downgraded: rule flags valid prop-syncing and resize-observer patterns.
      // Too many false positives for useEffect-based state sync (90+ violations).
      // Real anti-pattern (derived state in effects) is caught by code review.
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/use-state': 'error',
      '@eslint-react/web-api-no-leaked-event-listener': 'error',
      '@eslint-react/web-api-no-leaked-interval': 'error',
      '@eslint-react/web-api-no-leaked-resize-observer': 'error',
      '@eslint-react/web-api-no-leaked-timeout': 'error',
    },
  },

  // React Refresh — HMR export validation
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      'src/tests/**',
      'src/**/*.test.{ts,tsx}',
      'src/**/__mocks__/**',
      'src/app/pages/AlbumsPage/AlbumHelpers.tsx',
    ],
    plugins: {
      'react-refresh': reactRefresh,
    },
    rules: {
      'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
    },
  },

  // Source logic hygiene gates — complexity, depth, and function size.
  {
    files: SOURCE_LOGIC_TS_FILES,
    ignores: SOURCE_RULE_EXEMPT_FILES,
    plugins: {
      sonarjs,
    },
    rules: {
      'sonarjs/cognitive-complexity': ['error', 10],
      'max-depth': ['error', 4],
      'max-lines-per-function': [
        'error',
        {
          max: 85,
          skipBlankLines: true,
          skipComments: true,
          IIFEs: true,
        },
      ],
    },
  },

  // Source API documentation gate.
  {
    files: SOURCE_TS_FILES,
    ignores: SOURCE_RULE_EXEMPT_FILES,
    plugins: {
      local: localPlugin,
    },
    rules: {
      'local/require-tsdoc': 'error',
    },
  },

  // Test file relaxations — mock components/hooks in tests are expected.
  // Unsafe-type rules are off for tests because eslint's project service cannot
  // resolve vitest global types (vitest --typecheck confirms zero real type errors).
  {
    files: TEST_TS_FILES,
    rules: {
      '@eslint-react/purity': 'off',
      // Mock files must match real export names — the `use` prefix mirrors the real hook
      '@eslint-react/no-unnecessary-use-prefix': 'off',
      'max-lines': ['error', { max: 600, skipBlankLines: true, skipComments: true }],
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      // Non-null assertions are common in tests after setup (array[0]!, result.prop!)
      // where the test already verified the value exists via other assertions.
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },

  // Shallow assertion guard — catches zero-value tests
  {
    files: ['src/tests/**/*.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    plugins: { local: localPlugin },
    rules: {
      'local/no-shallow-assertions': 'error',
    },
  },

  // ─── data-testid enforcement for Playwright e2e testing ──────────────────
  {
    files: MOCK_DOMAIN_TSX_FILES,
    ignores: ['src/tests/**', 'src/**/*.test.{ts,tsx}', 'src/**/__mocks__/**'],
    plugins: { local: localPlugin },
    rules: {
      'local/require-testid-on-interactive': 'error',
    },
  },

  // ─── Deep relative import ban — forces @/ alias usage ───────────────────
  {
    files: MOCK_DOMAIN_TS_FILES,
    plugins: { local: localPlugin },
    rules: {
      'local/no-deep-relative-imports': 'error',
    },
  },

  // ─── Anti-slop: testing-library rules for AI coding agents ───────────────
  {
    files: ['src/tests/**/*.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    plugins: {
      'testing-library': testingLibrary,
    },
    rules: {
      ...testingLibrary.configs['flat/react'].rules,
      'testing-library/prefer-screen-queries': 'error',
      'testing-library/no-node-access': 'error',
      'testing-library/no-container': 'error',
      'testing-library/await-async-queries': 'error',
      'testing-library/prefer-find-by': 'error',
      'testing-library/prefer-presence-queries': 'error',
      'testing-library/no-manual-cleanup': 'error',
      'testing-library/no-render-in-lifecycle': 'error',
      'testing-library/no-debugging-utils': 'error',
      'testing-library/prefer-explicit-assert': 'error',
      'testing-library/render-result-naming-convention': 'off',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.object.name="it"][callee.property.name="skip"]',
          message: 'No it.skip — fix or remove the test.',
        },
        {
          selector: 'CallExpression[callee.object.name="test"][callee.property.name="skip"]',
          message: 'No test.skip — fix or remove the test.',
        },
        {
          selector: 'CallExpression[callee.object.name="describe"][callee.property.name="skip"]',
          message: 'No describe.skip — fix or remove the test suite.',
        },
      ],
    },
  },

  // Domain boundaries: App must not import demo-ui/backoffice
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/demo-ui', '@/demo-ui/**'],
              message: 'App domain must not import from demo-ui.',
            },
            {
              group: ['@/backoffice', '@/backoffice/**'],
              message: 'App domain must not import from backoffice.',
            },
          ],
        },
      ],
    },
  },

  // Store import ownership: source code must import from the owning store module.
  // The app store barrel remains for compatibility/tests, but production imports
  // should not pull unrelated store modules into route or dialog chunks.
  {
    files: ['src/{app,demo-ui}/**/*.{ts,tsx}'],
    ignores: [...TEST_TS_FILES, 'src/app/stores/index.ts'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/app/stores',
              message: 'Import from the owning store module, e.g. @/app/stores/core/useWalletStore.',
            },
          ],
        },
      ],
    },
  },

  // Profile import ownership: source code must import from the owning profile module.
  // Subpath imports like `@/app/components/profile/ProfileSection/ProfileSection` remain allowed.
  {
    files: ['src/{app,demo-ui}/**/*.{ts,tsx}'],
    ignores: [...SOURCE_RULE_EXEMPT_FILES, 'src/app/components/profile/index.ts'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/app/components/profile',
              message:
                'Import from the owning profile module, e.g. @/app/components/profile/ProfileSection/ProfileSection.',
            },
          ],
        },
      ],
    },
  },

  // Game import ownership: route code imports direct game modules.
  // Subpath imports like `@/app/components/game/SlotMachine` remain allowed.
  {
    files: ['src/app/**/*.{ts,tsx}'],
    ignores: [...TEST_TS_FILES, 'src/app/components/game/index.ts'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/app/components/game',
              message: 'Import from the direct game module, e.g. @/app/components/game/JackpotBottomBar.',
            },
          ],
        },
      ],
    },
  },

  // Livestream import ownership: route code imports direct livestream modules.
  {
    files: ['src/app/**/*.{ts,tsx}'],
    ignores: [...TEST_TS_FILES, 'src/app/components/livestream/index.ts'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/app/components/livestream',
              message: 'Import from the direct livestream module, e.g. @/app/components/livestream/StreamVideoPlayer.',
            },
          ],
        },
      ],
    },
  },

  // Layout import ownership: production code imports direct layout modules.
  // Subpath imports like `@/app/components/layout/Header` remain allowed.
  {
    files: ['src/app/**/*.{ts,tsx}'],
    ignores: [...TEST_TS_FILES, 'src/app/components/layout/index.ts'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/app/components/layout',
              message:
                'Import from the direct layout module, e.g. @/app/components/layout/PageShell or /BottomNavigation.',
            },
          ],
        },
      ],
    },
  },

  // Domain boundaries: Backoffice must not import demo-ui/app or motion
  {
    files: ['src/backoffice/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/demo-ui', '@/demo-ui/**'],
              message: 'Backoffice domain must not import from demo-ui.',
            },
            {
              group: ['@/app', '@/app/**'],
              message: 'Backoffice domain must not import from app.',
            },
            {
              group: ['motion', 'motion/*', 'framer-motion', 'framer-motion/*'],
              message:
                'Motion is not allowed in the backoffice. Use plain HTML elements in UI primitives and BO UI components in pages.',
            },
          ],
        },
      ],
    },
  },

  // Domain boundaries: Shared must not import app/backoffice/demo-ui
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/**'],
              message: 'Shared domain must not import from app.',
            },
            {
              group: ['@/backoffice', '@/backoffice/**'],
              message: 'Shared domain must not import from backoffice.',
            },
            {
              group: ['@/demo-ui', '@/demo-ui/**'],
              message: 'Shared domain must not import from demo-ui.',
            },
          ],
        },
      ],
    },
  },

  // Mock domain guardrails
  {
    files: MOCK_DOMAIN_TS_FILES,
    rules: {
      'no-console': 'error',
      'max-lines': [
        'error',
        {
          max: 500,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },

  // Test files — exempt from no-console (tests mock console methods and use console for diagnostics).
  // Placed after mock domain guardrails to override no-console: 'error' from that section.
  {
    files: TEST_TS_FILES,
    rules: {
      'no-console': 'off',
      'max-lines-per-function': 'off',
    },
  },

  // Data-heavy and type-definition files — exempt from max-lines.
  // Pure data arrays, mock data, type definitions, and stateless data generators
  // where splitting would add complexity without benefit.
  {
    files: [
      'src/utils/badWords.ts',
      'src/app/stores/albumData.ts',
      'src/app/data/wheelThemes.ts',
      'src/backoffice/data/paymentTypes.ts',
      'src/backoffice/data/lotteryTypes.ts',
      'src/backoffice/data/lotteryTemplateMockData.ts',
      'src/backoffice/data/lotteryPlayerMockData.ts',
      'src/app/components/dialogs/FigmaLotteryDialog/lib/types.ts',
    ],
    rules: {
      'max-lines': 'off',
    },
  },

  // Mock domain UI/style guardrails
  {
    files: MOCK_DOMAIN_TSX_FILES,
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='input']",
          message: 'Use mock UI components instead of raw <input>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='select']",
          message: 'Use mock UI components instead of raw <select>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='textarea']",
          message: 'Use mock UI components instead of raw <textarea>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='progress']",
          message: 'Use mock UI components instead of raw <progress>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='button']",
          message: 'Use mock UI components instead of raw <button>.',
        },
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Identifier'][key.name=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Literal'][key.value=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
      ],
    },
  },

  // App UI primitives — exempt from raw element ban.
  // These files define the mock UI kit itself, so they must use raw HTML elements internally.
  // Color hardcoding restriction still applies.
  {
    files: ['src/app/components/ui/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Identifier'][key.name=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Literal'][key.value=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
      ],
    },
  },

  // Backoffice UI primitives — exempt from raw element ban.
  // These files define the BO UI kit itself, so they must use raw HTML elements internally.
  // Color hardcoding restriction still applies.
  {
    files: ['src/backoffice/components/ui/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Identifier'][key.name=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Literal'][key.value=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
      ],
    },
  },

  // Backoffice pages/layout — ban raw <table> in addition to global element bans.
  // Global mock domain rules (above) already ban button, input, select, textarea, progress.
  // This block adds table and preserves color hardcoding restriction.
  {
    files: ['src/backoffice/components/pages/**/*.tsx', 'src/backoffice/components/layout/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='input']",
          message: 'Use BO UI components (Input, NumberInput, Checkbox, DatePicker) instead of raw <input>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='select']",
          message: 'Use BO UI components (Select) instead of raw <select>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='textarea']",
          message: 'Use BO UI components (Textarea) instead of raw <textarea>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='progress']",
          message: 'Use BO UI components instead of raw <progress>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='button']",
          message: 'Use BO UI components (Button) instead of raw <button>.',
        },
        {
          selector: "JSXOpeningElement[name.type='JSXIdentifier'][name.name='table']",
          message: 'Use BO UI components (Table) instead of raw <table>.',
        },
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Identifier'][key.name=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
        {
          selector: `JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[key.type='Literal'][key.value=/${INLINE_COLOR_KEYS}/][value.type='Literal']:not([value.value=/^(var|linear-gradient|radial-gradient)\\(/])`,
          message: 'Do not hardcode colors in mocks; use CSS variables, tokens, or Tailwind classes.',
        },
      ],
    },
  },

  // Brand isolation: no brand conditionals inside shared components
  // Components that differ between brands must be split into separate files.
  {
    files: ['src/app/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "BinaryExpression > Literal[value='megabonanza']",
          message:
            'No brand conditionals in components. Split into separate brand-specific components (e.g. PFHeader / MBHeader) and select at the layout level.',
        },
        {
          selector: "BinaryExpression > Literal[value='playfame']",
          message:
            'No brand conditionals in components. Split into separate brand-specific components (e.g. PFHeader / MBHeader) and select at the layout level.',
        },
      ],
    },
  },

  // Imported Retool custom-component library.
  // This subtree mirrors production Retool component source, so keep domain/import
  // boundaries enforced but avoid rewriting hundreds of style-only differences
  // from the sandbox lint profile.
  {
    files: ['src/backoffice/retool/{components,shared}/**/*.{ts,tsx}'],
    rules: {
      '@eslint-react/naming-convention-ref-name': 'off',
      '@eslint-react/no-array-index-key': 'off',
      '@eslint-react/no-forward-ref': 'off',
      '@eslint-react/use-state': 'off',
      '@typescript-eslint/no-base-to-string': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/no-deprecated': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-redundant-type-constituents': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unnecessary-type-arguments': 'off',
      '@typescript-eslint/no-unnecessary-type-conversion': 'off',
      '@typescript-eslint/no-unnecessary-type-parameters': 'off',
      '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/restrict-plus-operands': 'off',
      'local/require-testid-on-interactive': 'off',
      'max-lines': 'off',
      'max-lines-per-function': 'off',
      'no-console': 'off',
      'no-restricted-syntax': 'off',
      'sonarjs/cognitive-complexity': 'off',
    },
  },

  // Data-shape bridge from existing mock data into copied Retool DTOs.
  // Kept in one file so feature route seeding remains auditable.
  {
    files: ['src/backoffice/retool/integration/mockData.ts'],
    rules: {
      '@typescript-eslint/no-base-to-string': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      'max-lines': 'off',
      'max-lines-per-function': 'off',
    },
  },

  // Local shim for @tryretool/custom-component-support keeps Retool's namespace
  // API and mixed component/non-component exports by design.
  {
    files: ['src/backoffice/retool/runtime/**/*.tsx'],
    rules: {
      '@eslint-react/no-context-provider': 'off',
      '@eslint-react/no-use-context': 'off',
      '@typescript-eslint/no-deprecated': 'off',
      '@typescript-eslint/no-namespace': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },

  // JSON Config
  {
    files: ['**/*.json'],
    language: 'json/json',
    ...json.configs['recommended'],
  },
)
