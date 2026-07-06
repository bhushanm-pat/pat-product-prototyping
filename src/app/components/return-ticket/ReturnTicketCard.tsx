import { useState } from 'react'
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Gamepad2,
  Heart,
  RefreshCcw,
  TicketCheck,
  Trophy,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { Button } from '@/app/components/ui/Button'
import { buildFavoritesRoute, buildGameRoute } from '@/app/config/routes'
import { type ReturnTicketOption, type ReturnTicketType } from '@/app/data/prototypes/returnTicket'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useReturnTicketActions } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { cn } from '@/app/utils/cn'
import { useReturnTicketViewState } from './useReturnTicketViewState'

const ICONS: Record<ReturnTicketType, typeof CalendarCheck2> = {
  'daily-bonus': CalendarCheck2,
  'style-series': Trophy,
  'last-game': Gamepad2,
  favorites: Heart,
}

function ReturnTicketIcon({ type }: { type: ReturnTicketType }) {
  const Icon = ICONS[type]
  return <Icon size={16} strokeWidth={2.4} />
}

/**
 * Target-brand lobby card that lets players set one honest next-visit path.
 *
 * @returns Return Ticket rail card or `null` when unsupported/ineligible.
 */
export function ReturnTicketCard() {
  const brand = useBrand()
  const brandId = brand.id
  const navigate = useNavigate()
  const { ticket, options, viewState, styleSeriesView, lastGame, favorites } = useReturnTicketViewState(brandId)
  const { planTicket, fulfillTicket, clearTicket } = useReturnTicketActions()
  const { openDialog: openAppDialog } = useDialogActions()
  const { join, openDialog: openStyleSeriesDialog, openCeremony } = useStyleSeriesActions()
  const [actionError, setActionError] = useState<string | null>(null)

  if (!viewState.shouldRender) return null

  const { currentOption, ready, repairing, stateLabel } = viewState

  const handlePlan = (option: ReturnTicketOption) => {
    setActionError(null)
    planTicket(brandId, option.type, option.title)
  }

  const handleUseTicket = () => {
    if (!ticket || !currentOption) {
      setActionError('Pick a new ticket first.')
      return
    }

    setActionError(null)

    if (currentOption.type === 'daily-bonus') {
      openAppDialog('dailyBonus')
      fulfillTicket(brandId)
      return
    }

    if (currentOption.type === 'style-series') {
      if (styleSeriesView.unseenCount > 0 || styleSeriesView.hasUnseenSeries) {
        openCeremony()
      } else if (styleSeriesView.state?.status === 'invited') {
        join(brandId)
        openStyleSeriesDialog('week')
      } else {
        openStyleSeriesDialog('week')
      }

      fulfillTicket(brandId)
      return
    }

    if (currentOption.type === 'last-game' && lastGame) {
      void navigate(buildGameRoute(lastGame.game.code, brandId))
      fulfillTicket(brandId)
      return
    }

    if (currentOption.type === 'favorites' && favorites.length > 0) {
      void navigate(buildFavoritesRoute(brandId))
      fulfillTicket(brandId)
      return
    }

    setActionError('That ticket path changed. Pick a new one.')
  }

  const handleClear = () => {
    setActionError(null)
    clearTicket(brandId)
  }

  const renderOptions = () => (
    <div className='return-ticket__options'>
      {options.map((option) => (
        <button
          key={option.type}
          type='button'
          className='return-ticket__option'
          data-testid={`return-ticket-option-${option.type}`}
          aria-label={`Set ${option.title} return ticket`}
          onClick={() => {
            handlePlan(option)
          }}
        >
          <span className='return-ticket__option-icon' aria-hidden='true'>
            <ReturnTicketIcon type={option.type} />
          </span>
          <span className='return-ticket__option-copy'>
            <span className='return-ticket__option-title'>{option.title}</span>
            <span className='return-ticket__option-detail'>{option.detail}</span>
          </span>
        </button>
      ))}
    </div>
  )

  return (
    <section
      className={cn('return-ticket', `return-ticket--${stateLabel}`)}
      data-testid='return-ticket-card'
      aria-label='Return ticket'
    >
      <div className='return-ticket__shell'>
        <div className='return-ticket__stamp' aria-hidden='true'>
          <span className='return-ticket__stamp-mark' />
          <TicketCheck size={18} strokeWidth={2.5} />
        </div>

        <div className='return-ticket__content'>
          <div className='return-ticket__head'>
            <div className='return-ticket__copy'>
              <p className='return-ticket__eyebrow'>Return ticket</p>
              <h2 className='return-ticket__title'>{viewState.title}</h2>
              <p className='return-ticket__text'>{viewState.text}</p>
            </div>

            {ticket ? (
              <button
                type='button'
                className='return-ticket__clear'
                data-testid='return-ticket-clear'
                aria-label='Clear return ticket'
                onClick={handleClear}
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            ) : null}
          </div>

          {!ticket ? renderOptions() : null}

          {ticket && !ready ? (
            <div className='return-ticket__planned' aria-live='polite'>
              <span className='return-ticket__step return-ticket__step--done'>
                <CheckCircle2 size={13} strokeWidth={2.5} />
                Picked
              </span>
              <span className='return-ticket__step'>
                <CalendarCheck2 size={13} strokeWidth={2.5} />
                Ready next visit
              </span>
            </div>
          ) : null}

          {repairing ? (
            <div className='return-ticket__actions' aria-live='polite'>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='return-ticket__action return-ticket__action--secondary'
                data-testid='return-ticket-repair'
                leftIcon={<RefreshCcw />}
                onClick={handleClear}
              >
                Pick new
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='return-ticket__action return-ticket__action--quiet'
                data-testid='return-ticket-repair-clear'
                onClick={handleClear}
              >
                Clear
              </Button>
            </div>
          ) : null}

          {ticket && ready && currentOption ? (
            <div className='return-ticket__actions' aria-live='polite'>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='return-ticket__action return-ticket__action--primary'
                data-testid='return-ticket-ready-cta'
                rightIcon={<ArrowRight />}
                onClick={handleUseTicket}
              >
                {currentOption.ctaLabel}
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='return-ticket__action return-ticket__action--quiet'
                data-testid='return-ticket-change'
                onClick={() => {
                  clearTicket(brandId)
                }}
              >
                Change
              </Button>
            </div>
          ) : null}

          {actionError ? (
            <p className='return-ticket__error' role='status'>
              {actionError}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
