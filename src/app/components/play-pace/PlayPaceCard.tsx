import { Clock3, History, RotateCcw, ShieldCheck } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrandId } from '@/app/brands'
import { buildBrandedPath } from '@/app/config/routes'
import { getPlayPaceStats, isPlayPaceSupportedBrand } from '@/app/data/prototypes/playPace'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { usePlayPaceActions, usePlayPaceForBrand } from '@/app/stores/features/prototypes/usePlayPaceStore'

/** Compact current-visit facts card for target-brand lobbies. */
export function PlayPaceCard() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const wallet = useWalletBalance()
  const session = usePlayPaceForBrand(brandId)
  const { resetBrand, syncWallet } = usePlayPaceActions()
  const supported = isPlayPaceSupportedBrand(brandId)
  const { nowMs, refreshNow } = useCurrentTime({ enabled: supported })

  useEffect(() => {
    syncWallet(brandId, wallet)
  }, [brandId, syncWallet, wallet])

  if (!supported) return null

  const stats = getPlayPaceStats(session, nowMs)

  const handleReset = () => {
    const now = refreshNow()
    resetBrand(brandId, wallet, now)
  }

  return (
    <section className='play-pace' data-testid='play-pace-card' aria-label='Play pace'>
      <div className='play-pace__shell'>
        <div className='play-pace__head'>
          <span className='play-pace__icon' aria-hidden='true'>
            <Clock3 size={17} strokeWidth={2.4} />
          </span>
          <div className='play-pace__copy'>
            <p className='play-pace__eyebrow'>Play Pace</p>
            <h2 className='play-pace__title'>Current visit</h2>
            <div className='play-pace__summary' aria-label='Current visit facts'>
              {stats.map((stat) => (
                <span
                  key={stat.label}
                  className='play-pace__stat'
                  data-testid={`play-pace-stat-${stat.label.toLowerCase().replaceAll(' ', '-')}`}
                >
                  <span className='play-pace__stat-label'>{stat.label.replace(' change', '')}</span>
                  <span className='play-pace__stat-value'>{stat.value}</span>
                </span>
              ))}
            </div>
          </div>
          <div className='play-pace__controls'>
            <button
              type='button'
              className='play-pace__action'
              data-testid='play-pace-safety'
              aria-label='Safety'
              title='Safety'
              onClick={() => {
                void navigate(buildBrandedPath('/player-safety', brandId))
              }}
            >
              <ShieldCheck size={14} strokeWidth={2.4} />
            </button>
            <button
              type='button'
              className='play-pace__action'
              data-testid='play-pace-history'
              aria-label='History'
              title='History'
              onClick={() => {
                void navigate(buildBrandedPath('/transactions', brandId))
              }}
            >
              <History size={14} strokeWidth={2.4} />
            </button>
            <button
              type='button'
              className='play-pace__reset'
              data-testid='play-pace-reset'
              aria-label='Reset play pace'
              title='Reset'
              onClick={handleReset}
            >
              <RotateCcw size={14} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
