import React, { useState } from 'react'
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  Button,
  Checkbox,
  Input,
  Textarea,
  Select,
} from '@/backoffice/components/ui'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import {
  buildCreatorFormData,
  formatCreatorModifiedAt,
  getCreatorLevelOptions,
  hasCreatorImages,
  hasExistingCreator,
} from '@/backoffice/components/pages/account/accountCreatorViewModel'
import { DealHistoryCard } from './DealHistorySection'
import { StreamActionsModal } from './StreamActionsModal'

/**
 * Renders the Account Creator Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountCreatorPage: React.FC = () => {
  return (
    <div className='flex flex-col gap-6'>
      <CreatorFormView />
    </div>
  )
}

const CreatorFormView: React.FC = () => {
  const profile = mockAccountData.profile
  const [showStreamModal, setShowStreamModal] = useState(false)

  const mockCreatorFormData = buildCreatorFormData(profile)
  const creatorExists = hasExistingCreator(mockCreatorFormData)
  const hasImages = hasCreatorImages(mockCreatorFormData)
  const modifiedAtFormatted = formatCreatorModifiedAt(mockCreatorFormData.modified_at)

  return (
    <>
      <Card>
        <CardHeader variant='gradient-blue'>
          <div className='flex items-center justify-between'>
            <CardTitle>🎞️ Creator</CardTitle>
            {creatorExists && (
              <Button
                data-testid='account-creator-page-show-stream-modal'
                variant='success'
                size='sm'
                onClick={() => {
                  setShowStreamModal(true)
                }}
              >
                Streams ...
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col gap-6'>
            <Input
              label='Handle (Nickname) *'
              value={mockCreatorFormData.handle}
              placeholder='Enter handle'
              hint="Starts with '@', alphanumeric, underscores, dashes: 4-16 chars"
              readOnly
            />

            <Input
              label='Display Name *'
              value={mockCreatorFormData.displayName}
              placeholder='Enter display name'
              hint='3-32 characters'
              readOnly
            />

            <div className='flex flex-col gap-1.5'>
              <Textarea
                label='Description'
                value={mockCreatorFormData.description}
                placeholder='Enter description'
                rows={3}
                readOnly
              />
              <span className='text-xs text-bo-text-muted'>
                {mockCreatorFormData.description.length} / 300 characters
              </span>
            </div>

            <div className='flex items-center gap-4'>
              <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
                Affiliate &amp; Revenue Settings
              </span>
              <div className='h-px flex-1 bg-bo-border-default' />
            </div>

            <Input
              label='Affiliate ID from Cellxpert'
              value={mockCreatorFormData.affiliateId}
              placeholder='Enter value'
              hint='Max 128 characters'
              readOnly
            />

            <DealHistoryCard />

            <Select
              label='Priority Level'
              options={getCreatorLevelOptions()}
              value={String(mockCreatorFormData.levelPriority)}
              placeholder='Select a level'
              disabled
            />

            <div className='flex items-center gap-4'>
              <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
                Landing &amp; Chat Settings
              </span>
              <div className='h-px flex-1 bg-bo-border-default' />
            </div>

            <Input
              label='Landing Page URL'
              value={mockCreatorFormData.landingUrl}
              placeholder='URL'
              hint='Starts with /, alphanumeric, dashes, underscores'
              readOnly
            />

            <Input label='Chat group code' value={mockCreatorFormData.chatGroupCode} placeholder='Code' disabled />

            <div className='flex items-center gap-4'>
              <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
                Status &amp; Permissions
              </span>
              <div className='h-px flex-1 bg-bo-border-default' />
            </div>

            <Checkbox label='Visible' checked={mockCreatorFormData.visible} onChange={() => {}} disabled />

            <Checkbox label='Creator' checked={mockCreatorFormData.creatorTag} onChange={() => {}} disabled />

            <Checkbox label='Active' checked={mockCreatorFormData.active} onChange={() => {}} disabled />

            <Checkbox
              label='Dummy funds'
              checked={mockCreatorFormData.creatorDummyFundsTag}
              onChange={() => {}}
              disabled
            />

            <Checkbox
              label='Stream allowed'
              checked={mockCreatorFormData.streamingAllowed}
              onChange={() => {}}
              disabled
            />

            <Checkbox label='Chat enabled' checked={mockCreatorFormData.chatEnabled} onChange={() => {}} disabled />

            <div className='flex items-center justify-between pt-4 border-t border-bo-border-default'>
              <div className='flex items-center gap-4'>
                {hasImages && (
                  <Button variant='warning' disabled>
                    Reset Images
                  </Button>
                )}
                <span className='text-xs text-bo-text-muted'>Last updated: {modifiedAtFormatted}</span>
              </div>
              <Button variant='primary' disabled>
                {creatorExists ? 'Update' : 'Add role'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {showStreamModal && (
        <StreamActionsModal
          onClose={() => {
            setShowStreamModal(false)
          }}
        />
      )}
    </>
  )
}
