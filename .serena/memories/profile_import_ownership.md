# Profile Import Ownership

Production source under `src/app` and `src/demo-ui` imports profile components from owning modules, not the exact compatibility barrel `@/app/components/profile`.

```tsx
// Correct
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'
import type { PersonalInfo } from '@/app/components/profile/PersonalInfoSection/PersonalInfoSection'

// Forbidden in production source
import { ProfileSection } from '@/app/components/profile'
```

`src/app/components/profile/index.ts` remains only as compatibility/test surface. ESLint allows subpath imports and forbids exact `@/app/components/profile` imports in app/demo-ui production source.
