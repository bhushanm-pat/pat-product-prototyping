# Backoffice Retool Component Integration

Backoffice gaming feature pages render copied Retool custom React components from `src/backoffice/retool/` for Random Rewards, Chain Offers, Quest Lines, Loyalty Club, and Reward Templates.

Key files:

| File                                                       | Purpose                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| `src/backoffice/retool/runtime/retoolRuntime.tsx`          | Local shim for `@tryretool/custom-component-support`     |
| `src/backoffice/retool/integration/mockData.ts`            | Adapts local mock data into Retool DTO/list state        |
| `src/backoffice/retool/integration/RetoolFeatureHosts.tsx` | List/editor host bridge and event mapping                |
| `src/backoffice/retool/integration/translation.tsx`        | Bridges field-level translation modal into Retool fields |
| `src/backoffice/components/pages/BOContentRouter.tsx`      | Routes gaming BO views to Retool-backed pages            |

Aliases for `@tryretool/custom-component-support` live in `vite.config.ts` and `tsconfig.json`.

No iframe integration is allowed. Retool code is hosted directly in React. Check with:

```bash
rg -n "iframe|Iframe|iFrame" src/backoffice/retool src/backoffice/components/pages
```

Translation integration uses optional `translation` props on Retool fields and image slots. Preserve field-scoped translation behavior rather than creating a flat translations page.
