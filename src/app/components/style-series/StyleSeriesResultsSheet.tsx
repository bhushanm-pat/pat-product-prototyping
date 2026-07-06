import { m } from 'motion/react'

import { useBrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { Modal } from '@/app/components/ui/Modal'
import { getFrameDef } from '@/app/data/prototypes/seriesFrames'
import {
  useCosmeticsActions,
  useCosmeticsStore,
  useEquippedFrame,
} from '@/app/stores/features/prototypes/useCosmeticsStore'
import { DAY_LABELS, DECK_EMBLEMS, SERIES_TROPHY_IMAGE } from '@/app/data/prototypes/styleSeries'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useStyleSeriesActions, useStyleSeriesUI } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useStyleSeriesView } from './useStyleSeriesView'

const revealVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
}

/**
 * Settlement ceremony: confirms exactly what each banked stage paid (prizes
 * are already credited — this sheet is delivery confirmation, never a claim
 * gate), then the series finale and end-of-week summary when the week closed.
 */
export function StyleSeriesResultsSheet() {
  const brandId = useBrandId()
  const view = useStyleSeriesView(brandId)
  const { ceremonyOpen } = useStyleSeriesUI()
  const { closeCeremony } = useStyleSeriesActions()
  const openNextPack = useCardPackStore((s) => s.openNextPack)
  const recentUnlock = useCosmeticsStore((s) => s.recentUnlock)
  const equippedFrame = useEquippedFrame()
  const { equipFrame, clearRecentUnlock } = useCosmeticsActions()

  const { state } = view
  if (!ceremonyOpen || !state) return null

  const reveals = state.unseenStageResults
    .map((dayIndex) => state.results.find((result) => result.dayIndex === dayIndex))
    .filter((result) => result !== undefined)
  const finale = state.unseenSeriesOutcome ? state.seriesOutcome : null
  const packCount = reveals.filter((result) => result.prizePack !== null).length + (finale?.prizePack ? 1 : 0)
  const upgraded = state.results.filter((result) => result.seriesPoints > 0).length > 3

  const handleClose = () => {
    clearRecentUnlock()
    closeCeremony(brandId)
  }

  return (
    <Modal isOpen onClose={handleClose} size='full' showCloseButton closeOnBackdropClick={false} opaqueBackdrop>
      <div className='style-series-ceremony' data-testid='style-series-ceremony'>
        <h2 className='style-series-ceremony__title'>{finale ? 'Series final' : 'Stage results'}</h2>

        <ol className='style-series-ceremony__stages'>
          {reveals.map((result, index) => (
            <m.li
              key={result.dayIndex}
              className='style-series-ceremony__stage'
              variants={revealVariants}
              initial='hidden'
              animate='visible'
              transition={{ delay: index * 0.18 }}
              data-testid={`style-series-ceremony-stage-${String(result.dayIndex)}`}
            >
              <img src={DECK_EMBLEMS[result.deckId]} alt='' draggable={false} />
              <div className='style-series-ceremony__stage-copy'>
                <p className='style-series-ceremony__stage-day'>{DAY_LABELS[result.dayIndex]} stage</p>
                <p className='style-series-ceremony__stage-place'>
                  {result.placement === null ? 'Not entered' : `Finished #${String(result.placement)}`}
                  {' · '}
                  {result.points.toLocaleString()} pts
                </p>
                {view.bestThree.includes(result.seriesPoints) && result.seriesPoints > 0 ? (
                  <p className='style-series-ceremony__stage-best'>
                    {upgraded ? 'Upgraded your best 3' : 'In your best 3'} · +{String(result.seriesPoints)} series pts
                  </p>
                ) : null}
              </div>
              <div className='style-series-ceremony__stage-prizes'>
                {result.prizeGC > 0 ? (
                  <span className='style-series-ceremony__gc'>+{result.prizeGC.toLocaleString()} GC</span>
                ) : null}
                {result.prizePack !== null ? (
                  <span className='style-series-ceremony__pack'>{result.prizePack} pack</span>
                ) : null}
              </div>
            </m.li>
          ))}
        </ol>

        {finale ? (
          <m.section
            className='style-series-ceremony__finale'
            variants={revealVariants}
            initial='hidden'
            animate='visible'
            transition={{ delay: reveals.length * 0.18 + 0.1 }}
            aria-label='Series finish'
            data-testid='style-series-ceremony-finale'
          >
            <img src={SERIES_TROPHY_IMAGE} alt='' draggable={false} />
            <p className='style-series-ceremony__finale-rank'>Finished #{String(finale.rank)}</p>
            <p className='style-series-ceremony__finale-score'>
              Best 3: {finale.bestThree.map((points) => points.toLocaleString()).join(' + ')} ={' '}
              {finale.seriesScore.toLocaleString()} series pts
            </p>
            <div className='style-series-ceremony__finale-prizes'>
              {finale.prizeGC > 0 ? (
                <span className='style-series-ceremony__gc'>+{finale.prizeGC.toLocaleString()} GC</span>
              ) : null}
              {finale.prizePack !== null ? (
                <span className='style-series-ceremony__pack'>{finale.prizePack} pack</span>
              ) : null}
              {finale.prizeSC > 0 ? (
                <span className='style-series-ceremony__sc'>+{String(finale.prizeSC)} Free SC</span>
              ) : null}
            </div>
            <p className='style-series-ceremony__finale-summary'>
              {String(state.results.filter((result) => result.points > 0).length)} stage
              {state.results.filter((result) => result.points > 0).length === 1 ? '' : 's'} played this series. A new
              series is live now.
            </p>
          </m.section>
        ) : null}

        {recentUnlock !== null ? (
          <p className='style-series-ceremony__frame-unlock' data-testid='style-series-frame-unlock'>
            Frame unlocked — {getFrameDef(recentUnlock).label}
            {equippedFrame !== recentUnlock ? (
              <Button
                type='button'
                variant='ghost'
                size='xs'
                className='style-series-btn style-series-btn--secondary'
                data-testid='style-series-frame-equip'
                onClick={() => {
                  equipFrame(recentUnlock)
                }}
              >
                Equip
              </Button>
            ) : null}
          </p>
        ) : null}

        <div className='style-series-ceremony__actions'>
          {packCount > 0 ? (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='style-series-btn style-series-btn--primary'
              data-testid='style-series-ceremony-open-pack'
              onClick={() => {
                handleClose()
                openNextPack()
              }}
            >
              Open pack now
            </Button>
          ) : null}
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className={`style-series-btn ${packCount > 0 ? 'style-series-btn--secondary' : 'style-series-btn--primary'}`}
            data-testid='style-series-ceremony-close'
            onClick={handleClose}
          >
            Back to today
          </Button>
        </div>
      </div>
    </Modal>
  )
}
