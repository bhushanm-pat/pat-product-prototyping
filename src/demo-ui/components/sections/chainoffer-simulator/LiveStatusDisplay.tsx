/**
 * LiveStatusDisplay Component
 *
 * Shows current chain offer state when simulation is active.
 * Updated to accept offerId for registry-based architecture.
 */

import React, { useMemo } from 'react'
import { useChainOfferViewModel, useChainOfferActions, useChainOfferConfig } from '@/app/chainoffer-simulator'
import { getChainOfferDialogType } from '@/app/stores/offers/useOfferSelectors'
import { useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'
import { Button } from '@/demo-ui/components/ui/Button'
import { StatusTable, StatusRow, type StatusTableColumn } from '@/demo-ui/components/ui/feedback/StatusTable'
import {
  SimulatorButtonGrid,
  SimulatorLiveStatusPanel,
  SimulatorLiveStatusRegion,
  SimulatorLiveStatusSection,
} from '@/demo-ui/components/sections/simulators/SimulatorLiveStatusChrome'

interface LiveStatusDisplayProps {
  /** ID of the chain offer to display */
  offerId: string
}

/** Table columns for item statuses */
const ITEM_COLUMNS: StatusTableColumn[] = [
  { key: 'position', label: '#' },
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status', align: 'right' },
]

/**
 * Renders the Live Status Display mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LiveStatusDisplay: React.FC<LiveStatusDisplayProps> = ({ offerId }) => {
  const viewModel = useChainOfferViewModel(offerId)
  const config = useChainOfferConfig(offerId)
  const { debug_expire, debug_reset } = useChainOfferActions()
  const { selectOffer } = useSelectedOfferActions()

  const itemRows = useMemo(() => {
    return viewModel.items.map((item) => ({
      id: item.id,
      cells: {
        position: item.position,
        type: item.type === 'PURCHASE' ? `$${String(item.price?.toFixed(2))}` : 'Free',
        status: item.status,
      },
    }))
  }, [viewModel.items])

  if (!viewModel.isActive) {
    return <p className='text-xs text-text-tertiary italic'>Offer not found</p>
  }

  return (
    <SimulatorLiveStatusPanel>
      <Button
        data-testid='chainoffer-open-dialog'
        variant='primary'
        size='sm'
        className='w-full text-xs'
        onClick={() => {
          if (config) {
            selectOffer(offerId, 'chainOffer', getChainOfferDialogType(config))
          }
        }}
        disabled={!config}
      >
        Open Dialog
      </Button>

      <SimulatorLiveStatusRegion ariaLabel='Chain offer live status'>
        <StatusRow
          label={viewModel.offerType === 'MULTIOPTIONAL' ? 'Multioptional' : 'Sequential'}
          value={viewModel.isCompleted ? 'Completed' : viewModel.isExpired ? 'Expired' : 'Active'}
        />

        <StatusTable columns={ITEM_COLUMNS} rows={itemRows} />
      </SimulatorLiveStatusRegion>

      <SimulatorLiveStatusSection label='Debug'>
        <SimulatorButtonGrid>
          <Button
            data-testid='chainoffer-debug-expire'
            variant='primary'
            size='sm'
            onClick={() => {
              debug_expire(offerId)
            }}
            disabled={viewModel.isExpired}
            className='text-xs'
          >
            Force Expire
          </Button>

          <Button
            data-testid='chainoffer-debug-reset'
            variant='primary'
            size='sm'
            onClick={() => {
              debug_reset(offerId)
            }}
            className='text-xs'
          >
            Reset Status
          </Button>
        </SimulatorButtonGrid>
      </SimulatorLiveStatusSection>
    </SimulatorLiveStatusPanel>
  )
}
