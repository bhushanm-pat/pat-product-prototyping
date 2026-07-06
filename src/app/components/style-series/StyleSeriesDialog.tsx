import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrand, useBrandId } from '@/app/brands'
import { useMyAvatarSrc } from '@/app/components/series-frames'
import { CloseButton } from '@/app/components/shared/CloseButton'
import { buildGameRoute } from '@/app/config/routes'
import { Modal } from '@/app/components/ui/Modal'
import { useEquippedFrame } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useStyleSeriesActions, useStyleSeriesUI } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { StyleSeriesLadderView } from './StyleSeriesLadderView'
import { StyleSeriesStageView } from './StyleSeriesStageView'
import { StyleSeriesWeekView } from './StyleSeriesWeekView'
import { getStyleSeriesStageRows } from './styleSeriesDialogModel'
import { useStyleSeriesView } from './useStyleSeriesView'

/**
 * Style Series dialog: Week hero view (strip + best-3 sockets + today's
 * stage), subordinate stage leaderboard, and the disclosed ladder & rules.
 */
export function StyleSeriesDialog() {
  const brandId = useBrandId()
  const brand = useBrand()
  const navigate = useNavigate()
  const view = useStyleSeriesView(brandId)
  const { dialogOpen, dialogView } = useStyleSeriesUI()
  const { closeDialog, openDialog, leave } = useStyleSeriesActions()
  const avatarSrc = useMyAvatarSrc()
  const equippedFrame = useEquippedFrame()
  const [pickerOpen, setPickerOpen] = useState(false)

  const { state, todayDeck } = view
  if (!dialogOpen || !view.supported || !state || !todayDeck) return null

  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'
  const stageRows = getStyleSeriesStageRows(brandId, state.weekKey, state.todayDayIndex, state.todayPoints)
  const youRank = stageRows.findIndex((row) => row.you) + 1
  const youStandingHint =
    state.todayPoints > 0 ? `${state.todayPoints.toLocaleString()} stage points` : 'Spin a stage game to enter'

  const handlePlay = (code: string) => {
    closeDialog()
    void navigate(buildGameRoute(code, brandId))
  }

  return (
    <Modal
      isOpen
      onClose={closeDialog}
      size='full'
      showCloseButton
      closeOnBackdropClick
      backdropClassName='style-series-dialog-backdrop'
    >
      <div className='style-series-dialog' data-testid='style-series-dialog'>
        <CloseButton
          className='style-series-dialog__close'
          data-testid='style-series-close'
          aria-label='Close Style Series'
          onClick={closeDialog}
        />
        {dialogView === 'week' ? (
          <StyleSeriesWeekView
            avatarSrc={avatarSrc}
            brandLogo={brand.logo}
            equippedFrame={equippedFrame}
            isFramePickerOpen={pickerOpen}
            onOpenLadder={() => {
              openDialog('ladder')
            }}
            onOpenStage={() => {
              openDialog('stage')
            }}
            onPlay={handlePlay}
            onToggleFramePicker={() => {
              setPickerOpen((open) => !open)
            }}
            state={state}
            thumbnailBasePath={thumbnailBasePath}
            todayDeck={todayDeck}
            view={view}
          />
        ) : null}

        {dialogView === 'stage' ? (
          <StyleSeriesStageView
            avatarSrc={avatarSrc}
            equippedFrame={equippedFrame}
            onBack={() => {
              openDialog('week')
            }}
            stageRows={stageRows}
            youRank={youRank}
            youStandingHint={youStandingHint}
          />
        ) : null}

        {dialogView === 'ladder' ? (
          <StyleSeriesLadderView
            brandId={brandId}
            onBack={() => {
              openDialog('week')
            }}
            onClose={closeDialog}
            onLeave={leave}
            state={state}
          />
        ) : null}
      </div>
    </Modal>
  )
}
