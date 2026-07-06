/**
 * Stylelint Configuration — Anti-slop CSS enforcement
 *
 * Focused on preventing AI coding agents from introducing hardcoded brand
 * colors in non-token CSS. Token files and infrastructure files are exempt.
 *
 * This is NOT a formatting linter (Prettier handles that). Every enabled
 * rule catches a real correctness or maintainability issue.
 */

/** @type {import('stylelint').Config} */
export default {
  ignoreFiles: [
    /* Token files define raw color values — that's their job */
    'src/app/styles/tokens-*.css',
    'src/app/styles/tokens/tokens-*.css',
    /* Demo-UI token files — design system base scale + semantic theme */
    'src/demo-ui/styles/tokens.css',
    'src/demo-ui/styles/theme.css',
    /* Backoffice has its own theme with a Tailwind-style hex palette */
    'src/backoffice/**',
    /* Tailwind theme file has placeholder hex values */
    'src/styles/tailwind.css',
    /* Font-face declarations */
    'src/styles/fonts.css',
    /* Build artifacts and dependencies */
    'dist/**',
    'node_modules/**',
  ],

  rules: {
    /* ═══════════════════════════════════════════════════
       ANTI-SLOP: Catches hardcoded brand colors
       ═══════════════════════════════════════════════════ */

    /* Ban hex colors — AI agents love dropping #ff6b35 everywhere.
       Forces var() token usage for all color values. */
    'color-no-hex': true,

    /* Ban non-achromatic hardcoded oklch — catches AI agents bypassing
       the hex ban by using oklch() with chroma > 0.
       Allows: oklch(50% 0 0) (achromatic), oklch(from var(...) l c h) (relative).
       Bans:   oklch(50% 0.15 260) (hardcoded chromatic color). */
    'declaration-property-value-disallowed-list': [
      { '/./': ['/oklch\\(\\s*\\d[\\d.]*%?\\s+(?!0[\\s,\\/)])[\\d.]/'] },
      { severity: 'error' },
    ],
  },
}
