/**
 * ChainOfferSimulatorSection Component
 *
 * Main container for the chain offer simulator editor.
 * Generates random offers with minimal config: offer type and visual style.
 */

import React, { useState, useCallback, useMemo } from 'react'
import { Section } from '../Section'
import { TypeSelector } from './TypeSelector'
import { LiveStatusDisplay } from './LiveStatusDisplay'
import { OfferCountSelector } from './OfferCountSelector'
import { VisualStyleSelector } from './VisualStyleSelector'
import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { IconButton } from '@/demo-ui/components/ui/IconButton'
import { StatusTable, type StatusTableColumn, type StatusTableRow } from '@/demo-ui/components/ui/feedback/StatusTable'
import { EmptyState } from '@/demo-ui/components/ui/feedback/EmptyState'
import { ErrorListBanner } from '@/demo-ui/components/ui/feedback/diagnostics/ValidationPanel'
import { usePublishSimulatorDiagnostics } from '@/demo-ui/stores/useDemoUiDiagnosticsStore'
import { useSimulatorListController } from '@/demo-ui/hooks/useSimulatorListController'
import { formatTimeRemaining } from '@/demo-ui/lib/formatTime'
import { useBrandSelection } from '@/app/brands'
import { useChainOfferActions, useChainOfferEntries } from '@/app/chainoffer-simulator'
import type {
  ChainOfferConfig,
  ChainOfferType,
  ChainOfferVisualStyle,
  ActiveChainOffer,
} from '@/app/chainoffer-simulator'
import { generateRandomChainOfferConfig } from './chainOfferSimulatorGenerator'

/** Table columns for active offers */
const OFFER_COLUMNS: StatusTableColumn[] = [
  { key: 'type', label: 'Type' },
  { key: 'progress', label: 'Progress' },
  { key: 'status', label: 'Status' },
]

/**
 * Renders the Chain Offer Simulator Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferSimulatorSection: React.FC = () => {
  const { create, remove } = useChainOfferActions()
  const { activeBrandId } = useBrandSelection()
  const entries = useChainOfferEntries()
  const hasOffers = entries.length > 0

  const {
    now,
    selectedId: selectedOfferId,
    setSelectedId: setSelectedOfferId,
    errors,
    createFromConfig: createOfferFromConfig,
    removeItem: handleRemoveOffer,
  } = useSimulatorListController<ChainOfferConfig, ActiveChainOffer>({
    idPrefix: 'chainoffer',
    entries,
    create,
    remove,
  })

  const [offerType, setOfferType] = useState<ChainOfferType>('CHAIN_OFFER')
  const [visualStyle, setVisualStyle] = useState<ChainOfferVisualStyle>('normal')
  const [offerCount, setOfferCount] = useState<number | null>(null)
  usePublishSimulatorDiagnostics('chainoffer', {
    activeCount: entries.length,
    errors,
    selectedId: selectedOfferId,
  })

  const handleGenerate = useCallback(() => {
    const itemCount = visualStyle === 'normal' ? offerCount : null
    createOfferFromConfig(generateRandomChainOfferConfig(offerType, visualStyle, activeBrandId, itemCount))
  }, [activeBrandId, offerType, visualStyle, offerCount, createOfferFromConfig])

  const tableRows: StatusTableRow[] = useMemo(() => {
    return entries.map(([id, offer], index) => {
      const isExpired = now > offer.expiresAt
      const typeLabel = offer.config.offerType === 'MULTIOPTIONAL' ? 'Multi' : 'Chain'
      const offerLabel = `${typeLabel} #${String(index + 1)}`
      const claimedCount = offer.items.filter((item) => item.status === 'CLAIMED').length
      const progress = `${String(claimedCount)}/${String(offer.config.items.length)}`
      const status = offer.completed ? 'Done' : isExpired ? 'Expired' : formatTimeRemaining(offer.expiresAt)

      return {
        id,
        ariaLabel: `Select ${typeLabel.toLowerCase()} offer ${String(index + 1)}, ${progress} claimed, ${status}`,
        cells: { type: offerLabel, progress, status },
        isSelected: selectedOfferId === id,
        onClick: () => {
          setSelectedOfferId(id)
        },
        onRemove: () => {
          handleRemoveOffer(id)
        },
        removeLabel: `Remove ${typeLabel.toLowerCase()} offer ${String(index + 1)}, ${progress} claimed, ${status}`,
      }
    })
  }, [entries, selectedOfferId, setSelectedOfferId, handleRemoveOffer, now])

  return (
    <div className='space-y-0'>
      {/* Active Offers List */}
      <Section
        title={`Active Offers (${String(entries.length)})`}
        defaultOpen
        data-testid='chainoffer-list-section'
        headerAction={
          hasOffers ? (
            <IconButton
              ariaLabel='Generate another chain offer'
              data-testid='chainoffer-quick-generate'
              onClick={handleGenerate}
              variant='ghost'
            >
              <Icon name='plus' size={12} />
            </IconButton>
          ) : undefined
        }
      >
        {entries.length === 0 ? (
          <EmptyState
            action={
              <Button data-testid='chainoffer-empty-generate' onClick={handleGenerate} size='sm' variant='primary'>
                Generate Offer
              </Button>
            }
            data-testid='chainoffer-empty-state'
            description='Generate an offer to inspect progress, expiry, and claim behavior.'
            size='sm'
            title='No active chain offers'
            variant='dashed'
          />
        ) : (
          <StatusTable columns={OFFER_COLUMNS} rows={tableRows} showRemove />
        )}
      </Section>

      {/* Live Status for Selected Offer */}
      {selectedOfferId && (
        <Section title='Selected Offer Status' defaultOpen data-testid='chainoffer-status-section'>
          <LiveStatusDisplay offerId={selectedOfferId} />
        </Section>
      )}

      {/* Generate New Offer */}
      <Section title='New Offer' defaultOpen={!hasOffers} openWhenDefaultOpen data-testid='chainoffer-add-section'>
        <div className='space-y-4'>
          <TypeSelector offerType={offerType} onOfferTypeChange={setOfferType} disabled={false} />
          <VisualStyleSelector style={visualStyle} onStyleChange={setVisualStyle} disabled={false} />
          {visualStyle === 'normal' && (
            <OfferCountSelector count={offerCount} onCountChange={setOfferCount} disabled={false} />
          )}

          <Button data-testid='chainoffer-generate' variant='primary' onClick={handleGenerate} className='w-full'>
            Generate Random Offer
          </Button>

          {errors.length > 0 && (
            <ErrorListBanner data-testid='chainoffer-add-errors' errors={errors} title='Offer setup issues' />
          )}
        </div>
      </Section>
    </div>
  )
}
