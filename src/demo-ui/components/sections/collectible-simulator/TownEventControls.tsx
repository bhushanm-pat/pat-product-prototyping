/**
 * TownEventControls
 *
 * Demo-harness triggers for the album promo windows ("Town Events"). One row
 * per promo type with its derived schedule status and a Start button that
 * opens a live two-hour window immediately (replacing any previous demo
 * window of the same type), plus End-all and Restore-seed controls. Writes
 * only `usePromoScheduleActions` — the same store the player surfaces and
 * engine hooks read — so every app surface reacts live.
 */

import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { getNextSeasonConfig } from '@/app/data/prototypes/frontierTrail'
import { buildAlbumFromConfig } from '@/app/stores/albums/albumData'
import { selectActiveAlbumForBrand } from '@/app/stores/albums/albumSelectors'
import { useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useBrandStore } from '@/app/brands/brandStore'
import { CARD_COLLECTION_CONFIGS } from '@/shared/gamification/cardCollections'
import { usePromoSchedule, usePromoScheduleActions } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import {
  ALBUM_PROMO_SEED,
  PROMO_TYPE_LABELS,
  getPromoStatus,
  type AlbumPromoConfig,
  type AlbumPromoType,
} from '@/shared/gamification/albumPromos'
import { Button } from '@/demo-ui/components/ui/Button'

const DEMO_WINDOW_MS = 2 * 60 * 60 * 1000
const DEMO_START_BACKDATE_MS = 5 * 60 * 1000

const ALBUM_CODE = ALBUM_PROMO_SEED[0]?.albumCode ?? 'frontier-trail-s4'

const DEMO_PRESETS: Record<AlbumPromoType, { name: string; param: number; setCode?: string }> = {
  'pack-boom': { name: 'Pack Boom', param: 1 },
  'double-stars': { name: 'Double Stars', param: 2 },
  'spotlight-set': { name: 'Gold Rush Spotlight', param: 2, setCode: 'gold-rush' },
  'bonus-meter': { name: 'Fast Trail Day', param: 2 },
}

const PROMO_TYPES = Object.keys(DEMO_PRESETS) as AlbumPromoType[]

function buildDemoPromo(type: AlbumPromoType, nowMs: number): AlbumPromoConfig {
  const preset = DEMO_PRESETS[type]
  return {
    code: `demo-${type}`,
    type,
    name: preset.name,
    albumCode: ALBUM_CODE,
    setCode: preset.setCode,
    param: preset.param,
    startsAt: new Date(nowMs - DEMO_START_BACKDATE_MS).toISOString(),
    endsAt: new Date(nowMs + DEMO_WINDOW_MS).toISOString(),
    draft: false,
    owner: 'demo-ui',
    modified_at: new Date(nowMs).toISOString(),
  }
}

function statusLabel(promos: readonly AlbumPromoConfig[], type: AlbumPromoType, nowMs: number): string {
  const ofType = promos.filter((p) => p.albumCode === ALBUM_CODE && p.type === type)
  if (ofType.some((p) => getPromoStatus(p, nowMs) === 'live')) return 'Live'
  if (ofType.some((p) => getPromoStatus(p, nowMs) === 'scheduled')) return 'Scheduled'
  return 'Off'
}

/** Renders the Town Events demo trigger rows for the Collectibles section. */
export const TownEventControls: React.FC = () => {
  const promos = usePromoSchedule()
  const { setPromos } = usePromoScheduleActions()
  // Render-time clock is enough here: statuses refresh on every trigger click
  // and on any schedule write.
  const [nowMs, setNowMs] = useState(() => Date.now())
  const activeBrandId = useBrandStore((s) => s.activeBrandId)
  // Next season can start only after the live season is settled — the demo
  // mirrors the real order (close-out first, then the BO activates the draft).
  const { canStartNextSeason } = useAlbumStore(
    useShallow((s) => {
      const active = selectActiveAlbumForBrand(s.albums, activeBrandId)
      const next = active ? getNextSeasonConfig(active.id) : null
      return {
        canStartNextSeason: active !== undefined && next !== null && s.closedSeasons.has(active.id),
      }
    }),
  )

  const startEvent = (type: AlbumPromoType) => {
    const now = Date.now()
    const next = promos.filter((p) => p.code !== `demo-${type}`)
    setPromos([...next, buildDemoPromo(type, now)])
    setNowMs(now)
  }

  const endAll = () => {
    setPromos([])
    setNowMs(Date.now())
  }

  const restoreSeed = () => {
    setPromos([...ALBUM_PROMO_SEED])
    setNowMs(Date.now())
  }

  return (
    <div aria-label='Town event triggers' className='space-y-2' role='group'>
      <p className='mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]'>Town Events</p>
      {PROMO_TYPES.map((type) => {
        const status = statusLabel(promos, type, nowMs)
        return (
          <div className='grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2' key={type}>
            <span className='min-w-0 truncate text-xs text-[var(--text-secondary)]'>{PROMO_TYPE_LABELS[type]}</span>
            <span className='text-[10px] text-[var(--text-tertiary)]' data-testid={`town-event-status-${type}`}>
              {status}
            </span>
            <Button
              ariaLabel={`Start ${PROMO_TYPE_LABELS[type]} for two hours`}
              data-testid={`town-event-start-${type}`}
              size='sm'
              variant='primary'
              onClick={() => {
                startEvent(type)
              }}
            >
              Start 2h
            </Button>
          </div>
        )
      })}
      <div className='grid grid-cols-2 gap-2'>
        <Button data-testid='town-event-end-all' size='sm' variant='secondary' onClick={endAll}>
          End all events
        </Button>
        <Button data-testid='town-event-restore-seed' size='sm' variant='secondary' onClick={restoreSeed}>
          Restore June seed
        </Button>
      </div>

      <p className='mb-1 mt-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]'>Season</p>
      <div className='grid grid-cols-2 gap-2'>
        <Button data-testid='demo-end-season' size='sm' variant='secondary' onClick={endSeasonNow}>
          End season now
        </Button>
        <Button data-testid='demo-restore-season' size='sm' variant='secondary' onClick={restoreSeasonDates}>
          Restore seed
        </Button>
        <Button
          className='col-span-2'
          data-testid='demo-start-next-season'
          disabled={!canStartNextSeason}
          size='sm'
          tooltip={
            canStartNextSeason ? undefined : 'End the season first — settlement runs before the next draft activates'
          }
          variant='secondary'
          onClick={startNextSeason}
        >
          Start next season (drafted)
        </Button>
      </div>
    </div>
  )
}

function endSeasonNow() {
  const { albums } = useAlbumStore.getState()
  const active = selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)
  if (!active) return
  // Yesterday: unambiguously past the end regardless of timezone parsing.
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
  useAlbumStore.setState({
    albums: albums.map((a) => (a.id === active.id ? { ...a, endDate: yesterday } : a)),
  })
}

/**
 * Simulates the BO authoring act for the season bridge: once the live season
 * is settled, the drafted next-season config activates through the exact
 * `buildAlbumFromConfig` path the seed uses, the prior album expires, and the
 * journal's settlement hook grants any banked Trail Vault packs.
 */
function startNextSeason() {
  const s = useAlbumStore.getState()
  const active = selectActiveAlbumForBrand(s.albums, useBrandStore.getState().activeBrandId)
  if (!active || !s.closedSeasons.has(active.id)) return
  const next = getNextSeasonConfig(active.id)
  if (!next || s.albums.some((a) => a.id === `album-${next.code}`)) return
  useAlbumStore.setState({
    albums: [
      ...s.albums.map((a) => (a.id === active.id ? { ...a, status: 'expired' as const } : a)),
      buildAlbumFromConfig(next),
    ],
  })
}

/**
 * Restores the authored seed: demo-activated drafted seasons are removed,
 * config-backed albums get their authored status and end date back, and
 * settlement state (close-outs, recap, vault) resets for re-demoing.
 */
function restoreSeasonDates() {
  const s = useAlbumStore.getState()
  const configFor = (albumId: string) => CARD_COLLECTION_CONFIGS.find((c) => `album-${c.code}` === albumId)
  useAlbumStore.setState({
    albums: s.albums
      .filter((a) => configFor(a.id)?.status !== 'draft')
      .map((a) => {
        const config = configFor(a.id)
        if (config?.status !== 'active') return a
        return { ...a, status: 'active' as const, endDate: config.endDate }
      }),
    closedSeasons: new Set<string>(),
    recapSeen: new Set<string>(),
    recap: null,
    vault: null,
  })
}
