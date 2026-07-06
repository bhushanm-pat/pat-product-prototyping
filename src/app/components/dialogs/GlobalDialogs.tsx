/**
 * GlobalDialogs Component
 *
 * Root composition point for application dialogs.
 * Feature-owned hosts keep registry and store orchestration near their dialogs.
 *
 * Architecture:
 * - OfferRegistryDialogs owns selected-offer chain offer and questline dialogs
 * - RandomRewardDialogs owns random reward list, placement, and wheel dialogs
 * - LegacyStoreDialogs owns dialogs still wired through useUIStore
 * - Self-contained dialogs stay mounted from this root
 *
 * @module GlobalDialogs
 */

import { lazy, Suspense } from 'react'

import { useBrandId } from '@/app/brands'
import { CardPackDialog, CardPackToast } from '@/app/components/dialogs/CardPackDialog'
import { getLotteryThemeUrl } from '@/app/components/feature-swimlane/featureIconAssets'
import { CoinDropDialog } from '@/app/components/dialogs/CoinDropDialog'
import { FlashOfferDialog } from '@/app/components/dialogs/FlashOfferDialog'
import { FreeRewardPreviewDialog } from '@/app/components/dialogs/FreeRewardPreviewDialog'
import { InboxDialog } from '@/app/components/dialogs/InboxDialog'
import { LegacyStoreDialogs } from '@/app/components/dialogs/LegacyStoreDialogs'
import { OfferRegistryDialogs } from '@/app/components/dialogs/OfferRegistryDialogs'
import { RandomRewardDialogs } from '@/app/components/dialogs/RandomRewardDialogs'
import { StyleSeriesDialogs } from '@/app/components/style-series'
import { useAnimationState } from '@/app/stores/core/useUIStore'
import { useAssistantState } from '@/app/stores/features/useCreatorStore'

const FigmaLotteryDialog = lazy(() =>
  import('@/app/components/dialogs/FigmaLotteryDialog').then((m) => ({ default: m.FigmaLotteryDialog })),
)
const PlayTogetherAssistantDialog = lazy(() =>
  import('@/app/components/dialogs/PlayTogetherAssistantDialog').then((m) => ({
    default: m.PlayTogetherAssistantDialog,
  })),
)

/**
 * Global Dialogs container component.
 *
 * Renders root-mounted dialog hosts and self-contained dialogs.
 *
 * Focused hosts own feature-specific state and handlers; this root only passes
 * global animation metadata and mounts dialogs that read their own stores.
 *
 * @returns React fragment containing all dialog components
 *
 * @example
 * ```tsx
 * // In router layout
 * function RootLayout() {
 *   return (
 *     <>
 *       <Outlet />
 *       <GlobalDialogs />
 *     </>
 *   )
 * }
 * ```
 */
export function GlobalDialogs() {
  const brandId = useBrandId()
  const { selectedType: selectedAnimation, replayTrigger } = useAnimationState()
  const { isAssistantOpen, closeAssistant } = useAssistantState()

  return (
    <Suspense fallback={null}>
      <FigmaLotteryDialog
        animationType={selectedAnimation}
        replayTrigger={replayTrigger}
        themeUrl={getLotteryThemeUrl(brandId)}
      />

      <OfferRegistryDialogs animationType={selectedAnimation} replayTrigger={replayTrigger} />
      <LegacyStoreDialogs animationType={selectedAnimation} replayTrigger={replayTrigger} />
      <RandomRewardDialogs animationType={selectedAnimation} replayTrigger={replayTrigger} />

      <InboxDialog />

      <PlayTogetherAssistantDialog
        key={`pt-assistant-${String(replayTrigger)}`}
        isOpen={isAssistantOpen}
        onClose={closeAssistant}
        animationType={selectedAnimation}
      />

      <CoinDropDialog />
      <FlashOfferDialog />
      <FreeRewardPreviewDialog />
      <StyleSeriesDialogs />
      <CardPackToast />
      <CardPackDialog />
    </Suspense>
  )
}
