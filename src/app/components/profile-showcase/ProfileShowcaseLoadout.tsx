import { type CSSProperties, type ReactNode, useMemo, useState } from 'react'
import { Gauge, Images, PackageOpen, TicketCheck, Trophy, UserRoundCheck } from 'lucide-react'
import { m as MotionEl, useReducedMotion } from 'motion/react'
import { useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { playAppSound } from '@/app/audio/appAudioManager'
import { usePlayerAchievementFacts } from '@/app/components/achievements/usePlayerAchievementFacts'
import { Button } from '@/app/components/ui'
import { buildBrandSearch } from '@/app/config/routes'
import {
  buildProfileShowcaseViewModel,
  isProfileShowcaseSupportedBrand,
  type ProfileShowcaseCtaTarget,
  type ProfileShowcaseId,
} from '@/app/data/prototypes/profileShowcase'
import { evaluateAchievements } from '@/shared/gamification/achievements'
import { useCardPackActions, useCardPackData } from '@/app/stores/cards/useCardPackStore'
import {
  useProfileShowcaseActions,
  useProfileShowcaseForBrand,
} from '@/app/stores/features/prototypes/useProfileShowcaseStore'
import { useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { cn } from '@/app/utils/cn'

interface ProfileShowcaseLoadoutProps {
  onOpenFramePicker?: () => void
}

function getShowcaseIcon(id: ProfileShowcaseId): ReactNode {
  if (id === 'album-builder') return <Images size={15} aria-hidden='true' />
  if (id === 'pack-opener') return <PackageOpen size={15} aria-hidden='true' />
  if (id === 'series-regular') return <Trophy size={15} aria-hidden='true' />
  if (id === 'return-planner') return <TicketCheck size={15} aria-hidden='true' />
  if (id === 'pace-explorer') return <Gauge size={15} aria-hidden='true' />
  return <UserRoundCheck size={15} aria-hidden='true' />
}

function getCompactCtaLabel(target: ProfileShowcaseCtaTarget, ctaLabel: string, packReady: boolean): string {
  if (target === 'albums') return 'Album'
  if (target === 'packs') return packReady ? 'Open pack' : 'View album'
  if (target === 'style-series') return 'Series'
  if (target === 'return-ticket') return 'Plan'
  if (target === 'games') return 'Games'
  return 'Frame'
}

/**
 * Lets supported-brand players curate which gamification progress their profile showcases.
 */
export function ProfileShowcaseLoadout({ onOpenFramePicker }: ProfileShowcaseLoadoutProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()
  const facts = usePlayerAchievementFacts(brand.id)
  const evaluations = useMemo(() => evaluateAchievements(brand.id, facts), [brand.id, facts])
  const { selectedId } = useProfileShowcaseForBrand(brand.id)
  const { selectShowcase } = useProfileShowcaseActions()
  const { queue, activePack, isOpen } = useCardPackData()
  const { openNextPack } = useCardPackActions()
  const { openDialog: openStyleSeriesDialog } = useStyleSeriesActions()
  const [editorOpen, setEditorOpen] = useState(false)

  const viewModel = useMemo(
    () => buildProfileShowcaseViewModel(brand.id, facts, evaluations, selectedId),
    [brand.id, evaluations, facts, selectedId],
  )

  if (!isProfileShowcaseSupportedBrand(brand.id) || !viewModel) return null

  const packReady = queue.length + (activePack ? 1 : 0) > 0 && !isOpen
  const selected = viewModel.selected
  const visibleOptions = viewModel.options.filter(
    (option) => option.id === selected.id || option.score > 0 || option.stateLabel === 'Ready',
  )
  const progressStyle = {
    '--profile-showcase-progress': `${String(selected.progressPercent)}%`,
  } as CSSProperties
  const isPrimaryCta = selected.ctaTarget === 'packs' && packReady

  const handleSelect = (id: ProfileShowcaseId) => {
    selectShowcase(brand.id, id)
    playAppSound('profile.showcase')
  }

  const handleEditLoadout = () => {
    setEditorOpen((open) => !open)
    playAppSound('ui.cta')
  }

  const handleCta = (target: ProfileShowcaseCtaTarget) => {
    playAppSound('ui.cta')

    if (target === 'albums') {
      void navigate({ pathname: '/albums', search: buildBrandSearch(brand.id) })
      return
    }

    if (target === 'packs') {
      if (packReady) {
        playAppSound('card.pack.ready')
        openNextPack()
        return
      }

      void navigate({ pathname: '/albums', search: buildBrandSearch(brand.id) })
      return
    }

    if (target === 'style-series') {
      openStyleSeriesDialog('week')
      return
    }

    if (target === 'return-ticket') {
      void navigate({ pathname: '/', search: buildBrandSearch(brand.id) })
      return
    }

    if (target === 'games') {
      void navigate({ pathname: '/games/slots', search: buildBrandSearch(brand.id) })
      return
    }

    onOpenFramePicker?.()
  }

  return (
    <section className='profile-showcase' data-testid='profile-showcase-loadout' aria-label='Profile showcase loadout'>
      <div className='profile-showcase__compact' style={progressStyle}>
        <div className='profile-showcase__compact-copy'>
          <p className='profile-showcase__eyebrow'>Featured badge</p>
          <h3 className='profile-showcase__title'>{selected.title}</h3>
          <p className='profile-showcase__compact-meta'>
            {selected.metricValue} {selected.metricLabel}
          </p>
          <Button
            type='button'
            size='xs'
            variant='ghost'
            className='profile-showcase__change'
            data-testid='profile-showcase-edit-loadout'
            aria-expanded={editorOpen}
            onClick={handleEditLoadout}
          >
            {editorOpen ? 'Done' : 'Choose badge'}
          </Button>
        </div>

        <div className='profile-showcase__compact-actions'>
          <Button
            type='button'
            size='xs'
            variant={isPrimaryCta ? 'cta' : 'outline-muted'}
            className={cn(
              'profile-showcase__cta profile-showcase__cta--next',
              isPrimaryCta && 'profile-showcase__cta--primary',
            )}
            leftIcon={getShowcaseIcon(selected.id)}
            data-testid='profile-showcase-next-action'
            onClick={() => {
              handleCta(selected.ctaTarget)
            }}
          >
            {getCompactCtaLabel(selected.ctaTarget, selected.ctaLabel, packReady)}
          </Button>
        </div>
      </div>

      {editorOpen ? (
        <MotionEl.div
          className='profile-showcase__choices'
          data-testid='profile-showcase-editor'
          aria-label='Choose profile showcase'
          initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.18, ease: 'easeOut' }}
        >
          {visibleOptions.map((option, index) => {
            const active = option.id === selected.id
            const optionStyle = {
              '--profile-showcase-progress': `${String(option.progressPercent)}%`,
            } as CSSProperties

            return (
              <MotionEl.button
                key={option.id}
                type='button'
                className={cn('profile-showcase__choice', active && 'profile-showcase__choice--active')}
                data-testid={`profile-showcase-option-${option.id}`}
                aria-label={`${option.title}: ${option.metricValue} ${option.metricLabel}, ${option.stateLabel}`}
                aria-pressed={active}
                style={optionStyle}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.08 : 0.16,
                  delay: prefersReducedMotion ? 0 : index * 0.025,
                  ease: 'easeOut',
                }}
                onClick={() => {
                  handleSelect(option.id)
                }}
              >
                <span className='profile-showcase__choice-icon'>{getShowcaseIcon(option.id)}</span>
                <span className='profile-showcase__choice-copy'>
                  <span>{option.shortTitle}</span>
                  <strong>{option.metricValue}</strong>
                </span>
                <span className='profile-showcase__choice-state'>{option.stateLabel}</span>
                <span className='profile-showcase__choice-meter' aria-hidden='true'>
                  <span />
                </span>
              </MotionEl.button>
            )
          })}
        </MotionEl.div>
      ) : null}
    </section>
  )
}
