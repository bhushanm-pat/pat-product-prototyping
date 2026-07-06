# Codebase Structure

## Root Directories

| Path                  | Purpose                                                |
| --------------------- | ------------------------------------------------------ |
| `src/`                | Runtime source                                         |
| `src/app/`            | Brand-neutral mobile app mock                          |
| `src/demo-ui/`        | Harness, controls, scenario editor                     |
| `src/backoffice/`     | Retool-style admin mock                                |
| `src/tests/`          | Vitest tests                                           |
| `e2e/`                | Playwright tests                                       |
| `docs/`               | Current guides, references, ADRs, and historical plans |
| `scripts/playwright/` | Browser automation scripts                             |
| `scripts/tools/`      | Utility scripts                                        |
| `public/`             | Static assets served from the app root                 |

Root stays pristine: put utilities in `scripts/tools/`, browser scripts in `scripts/playwright/`, temporary experiments in `src/dev-tools/`.

## Entry Points

| File                               | Purpose                                          |
| ---------------------------------- | ------------------------------------------------ |
| `src/main.tsx`                     | React root, providers, app shell                 |
| `src/router.tsx`                   | React Router routes with lazy pages              |
| `src/app/brands/BrandProvider.tsx` | Active brand context                             |
| `src/app/brands/_registry.ts`      | Auto-discovers `src/app/brands/*/brand.ts`       |
| `src/app/brands/_slots.ts`         | Maps typed slot ids to brand baseline components |
| `src/app/config/features.ts`       | Defines brand-gateable `FeatureId` union         |

## App Domain

| Path                                                  | Use for                                              |
| ----------------------------------------------------- | ---------------------------------------------------- |
| `src/app/components/dialogs/`                         | Feature dialogs and Figma-rendered modal surfaces    |
| `src/app/components/layout/`                          | App shell, header, navigation, phone viewport        |
| `src/app/components/lobby/`                           | Lobby sections, swimlanes, game tiles                |
| `src/app/components/ui/`                              | App foundation UI kit                                |
| `src/app/brands/{brand}/`                             | Brand definition and permanent brand slot components |
| `src/app/styles/tokens/`                              | Base and per-brand CSS custom property tokens        |
| `src/app/data/`                                       | Mock data modules and getter functions               |
| `src/app/stores/{core,features,offers,cards,albums}/` | Zustand stores by ownership                          |
| `src/app/{feature}-simulator/`                        | Self-contained simulator logic                       |
| `src/app/components/{prototype-feature}/`             | Standalone brand-gated prototype surfaces            |
| `src/app/data/prototypes/`                            | Prototype support predicates and mock catalogs       |

## Backoffice Domain

| Path                                               | Use for                                                 |
| -------------------------------------------------- | ------------------------------------------------------- |
| `src/backoffice/components/layout/`                | BO shell, headers, sidebars                             |
| `src/backoffice/components/pages/`                 | Admin pages and editors                                 |
| `src/backoffice/components/ui/`                    | BO UI kit                                               |
| `src/backoffice/data/`                             | BO mock data and co-located types                       |
| `src/backoffice/retool/`                           | Copied Retool custom component runtime and integrations |
| `src/backoffice/retool/integration/feature-hosts/` | Per-feature Retool host adapters                        |
| `src/backoffice/config/`                           | BO navigation and URL param configuration               |
| `src/backoffice/lib/`                              | BO helpers such as share URLs and translation adapters  |
| `src/backoffice/stores/`                           | BO navigation and URL state stores                      |

## Tests

| Path                     | Use for                                                         |
| ------------------------ | --------------------------------------------------------------- |
| `src/tests/components/`  | Component tests                                                 |
| `src/tests/stores/`      | Store tests                                                     |
| `src/tests/integration/` | Cross-store or flow tests                                       |
| `src/app/**/__tests__/`  | Domain-local logic tests already established in app stores/data |
| `e2e/`                   | Playwright flows                                                |

## Import Boundaries

Use `@/app/...`, `@/demo-ui/...`, `@/backoffice/...`, or `@/shared/...`. Avoid relative imports going up more than one level. Source imports stores and profile components from owning modules, not compatibility barrels.
