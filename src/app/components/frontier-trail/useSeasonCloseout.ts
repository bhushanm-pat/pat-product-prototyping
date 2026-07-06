import { useEffect } from 'react'
import { useBrandId } from '@/app/brands'
import { isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useActiveAlbum, useAlbumStore } from '@/app/stores/albums/useAlbumStore'

/**
 * Season settlement hook (S1): mounted by BOTH the lobby tile and the
 * journal, so the close-out runs on the player's first frontier surface
 * contact after the authored end date — app-entry-equivalent in this
 * session-bound mock. The store action is a guarded check-and-set; double
 * mounts and minute re-checks are no-ops. Also grants any banked vault
 * packs once a higher-season album is active.
 *
 * @returns Whether the active album's season has ended.
 */
export function useSeasonCloseout(): { seasonEnded: boolean } {
  const brandId = useBrandId()
  const supported = isFrontierTrailSupported(brandId)
  const album = useActiveAlbum()
  const { nowMs } = useCurrentTime({ enabled: supported })
  const albumId = album?.id
  const endMs = album ? Date.parse(album.endDate) : Number.POSITIVE_INFINITY

  useEffect(() => {
    if (!supported || albumId === undefined) return
    const now = Date.now()
    if (now >= endMs) useAlbumStore.getState().closeOutSeason(albumId, now)
    useAlbumStore.getState().grantVaultIfDue()
  }, [supported, albumId, endMs, nowMs])

  return { seasonEnded: supported && album !== undefined && nowMs >= endMs }
}

/** Reactive Trail Vault state (banked next-season packs), or null. */
export function useSeasonVault() {
  return useAlbumStore((s) => s.vault)
}

/** Reactive pending season recap snapshot, or null. */
export function useSeasonRecap() {
  return useAlbumStore((s) => s.recap)
}
