import { PlayFamePageShell } from '@/app/brands/playfame/slots/PlayFamePageShell'
import { GamesCategoryContent } from '@/app/components/lobby/GamesCategoryContent'
import { useResolvedLobbyCategory } from '@/app/hooks/useResolvedLobbyCategory'

/**
 * PlayFame games category page baseline.
 *
 * @returns PlayFame category page
 *
 * @example
 * ```tsx
 * <PlayFameGamesCategoryPage />
 * ```
 */
export function PlayFameGamesCategoryPage() {
  const category = useResolvedLobbyCategory()

  return (
    <PlayFamePageShell title={category.title} showBack playfameHeader='title'>
      <GamesCategoryContent category={category} />
    </PlayFamePageShell>
  )
}

export default PlayFameGamesCategoryPage
