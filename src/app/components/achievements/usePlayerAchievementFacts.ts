import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { DEFAULT_AVATAR_ID } from '@/app/data/userAvatarPresets'
import type { AchievementFacts } from '@/shared/gamification/achievements'
import { useActiveAlbum, useAlbumProgress } from '@/app/stores/albums/useAlbumStore'
import { useCardPackData } from '@/app/stores/cards/useCardPackStore'
import { useCosmeticsStore, useUnlockedFrames } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { usePlayPaceForBrand } from '@/app/stores/features/prototypes/usePlayPaceStore'
import { useLuckyDropStore } from '@/app/stores/offers/useLuckyDropStore'
import { useReturnTicketStore } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { usePlayerIdentityForBrand } from '@/app/stores/profile/usePlayerIdentityStore'
import { useUserAvatarData } from '@/app/stores/features/useUserAvatarStore'
import type { BrandId } from '@/app/brands'

/**
 * Builds current achievement facts from existing mock stores.
 */
export function usePlayerAchievementFacts(brandId: BrandId): AchievementFacts {
  const { nickname, defaultNickname } = usePlayerIdentityForBrand(brandId)
  const { selectedAvatarId } = useUserAvatarData()
  const activeAlbum = useActiveAlbum()
  const albumProgress = useAlbumProgress(activeAlbum?.id ?? '')
  const { queue, activePack } = useCardPackData()
  const unlockedFrames = useUnlockedFrames()
  const playPace = usePlayPaceForBrand(brandId)
  const { returnTicketPlanned, returnTicketFulfilled } = useReturnTicketStore(
    useShallow((state) => {
      const ticket = state.ticketsByBrand[brandId]
      return {
        returnTicketPlanned: ticket !== undefined,
        returnTicketFulfilled: ticket?.fulfilledAt !== null && ticket?.fulfilledAt !== undefined,
      }
    }),
  )
  const { luckyDropBestMultiplier, luckyDropStrikeCount } = useLuckyDropStore(
    useShallow((state) => ({
      luckyDropBestMultiplier: state.bestMultiplier,
      luckyDropStrikeCount: state.strikeCount,
    })),
  )
  const { equippedFrame, seriesFacts } = useCosmeticsStore(
    useShallow((state) => ({
      equippedFrame: state.equippedFrame,
      seriesFacts: state.facts[brandId],
    })),
  )

  return useMemo(
    () => ({
      nicknameSet: nickname.trim() !== defaultNickname.trim(),
      avatarCustomized: selectedAvatarId !== DEFAULT_AVATAR_ID,
      collectionOwned: albumProgress.totalOwned,
      collectionTotal: albumProgress.totalCards,
      queuedPacks: queue.length,
      activePackReady: activePack !== null,
      unlockedFrameCount: unlockedFrames.length,
      equippedFrame: equippedFrame !== null,
      seriesBankedResult: seriesFacts?.bankedResult ?? false,
      seriesBestRank: seriesFacts?.bestRank ?? null,
      returnTicketPlanned,
      returnTicketFulfilled,
      playPaceUniqueGames: playPace?.gameCodes.length ?? 0,
      luckyDropBestMultiplier,
      luckyDropStrikeCount,
    }),
    [
      activePack,
      albumProgress.totalCards,
      albumProgress.totalOwned,
      defaultNickname,
      equippedFrame,
      nickname,
      queue.length,
      returnTicketFulfilled,
      returnTicketPlanned,
      selectedAvatarId,
      seriesFacts?.bankedResult,
      seriesFacts?.bestRank,
      playPace?.gameCodes.length,
      unlockedFrames.length,
      luckyDropBestMultiplier,
      luckyDropStrikeCount,
    ],
  )
}
