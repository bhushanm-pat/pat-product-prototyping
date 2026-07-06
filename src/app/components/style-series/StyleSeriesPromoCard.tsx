import { useBrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { QUALIFICATION_RULE, SERIES_TROPHY_IMAGE } from '@/app/data/prototypes/styleSeries'
import { useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useStyleSeriesView } from './useStyleSeriesView'

/**
 * Promotions-page disclosure card: states the series exists, how invites
 * qualify (cadence rule, plainly disclosed — no progress meter), and offers
 * the join/rejoin path for invited or declined players.
 */
export function StyleSeriesPromoCard() {
  const brandId = useBrandId()
  const view = useStyleSeriesView(brandId)
  const { join, rejoin, openDialog } = useStyleSeriesActions()

  if (!view.supported || !view.state) return null
  const { state } = view

  let body: string
  let action: { label: string; onClick: () => void } | null = null

  if (!state.qualified) {
    body = QUALIFICATION_RULE
  } else if (state.status === 'joined') {
    body = 'You are in this week’s series. Your best 3 days count.'
    action = {
      label: 'View standings',
      onClick: () => {
        openDialog('week')
      },
    }
  } else if (state.status === 'declined') {
    body = 'You passed on this week — you can still jump in. Your best 3 days count.'
    action = {
      label: 'Join free',
      onClick: () => {
        rejoin(brandId)
        openDialog('week')
      },
    }
  } else {
    body = 'You’re invited this week. Compete on rotating game styles — free to join.'
    action = {
      label: 'Join free',
      onClick: () => {
        join(brandId)
        openDialog('week')
      },
    }
  }

  return (
    <section className='style-series-promo' data-testid='style-series-promo-card' aria-label='Style Series'>
      <img src={SERIES_TROPHY_IMAGE} alt='' draggable={false} />
      <div className='style-series-promo__copy'>
        <p className='style-series-promo__eyebrow'>Weekly · invitation</p>
        <h3 className='style-series-promo__title'>Style Series</h3>
        <p className='style-series-promo__body'>{body}</p>
        <p className='style-series-promo__legal'>No purchase necessary. See official rules.</p>
      </div>
      {action ? (
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='style-series-btn style-series-btn--primary'
          data-testid='style-series-promo-action'
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      ) : null}
    </section>
  )
}
