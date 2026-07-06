/**
 * LobbyPage
 *
 * Main landing page. Resolves the active brand baseline lobby slot.
 * Variants are experiments layered over the brand baseline, not brand selection.
 */

import { useBrandSlot } from '@/app/brands'

/**
 * Renders the active brand lobby.
 *
 * @returns Lobby baseline or selected experiment override
 *
 * @example
 * ```tsx
 * <LobbyPage />
 * ```
 */
export function LobbyPage() {
  const Lobby = useBrandSlot('lobby')

  return Lobby ? <Lobby /> : null
}
