# Store Import Ownership

Source under `src/app` and `src/demo-ui` imports Zustand hooks and types from owning store modules, not the exact compatibility barrel `@/app/stores`.

```tsx
// Correct
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { useShopNewActions } from '@/app/stores/offers/useShopNewStore'

// Forbidden in production source
import { useWalletActions } from '@/app/stores'
```

Common owners:

| Store area     | Path pattern                                                    |
| -------------- | --------------------------------------------------------------- |
| Wallet/UI/core | `@/app/stores/core/useXStore`                                   |
| Feature state  | `@/app/stores/features/useXStore`                               |
| Offers/shop    | `@/app/stores/offers/useXStore`                                 |
| Cards/albums   | `@/app/stores/cards/useXStore`, `@/app/stores/albums/useXStore` |

`src/app/stores/index.ts` remains as compatibility/test surface. ESLint forbids exact barrel imports in production source outside tests and the barrel itself.
