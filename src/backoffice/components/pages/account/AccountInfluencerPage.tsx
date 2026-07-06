import React from 'react'
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  Button,
  Switch,
  Input,
  NumberInput,
} from '@/backoffice/components/ui'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import {
  buildInfluencerFormData,
  formatInfluencerModifiedAt,
  hasExistingInfluencerNickname,
  isValidInfluencerAccountMode,
} from '@/backoffice/components/pages/account/accountInfluencerViewModel'

/**
 * Renders the Account Influencer Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountInfluencerPage: React.FC = () => {
  return (
    <div className='flex flex-col gap-6'>
      <InfluencerFormView />
    </div>
  )
}

const InfluencerFormView: React.FC = () => {
  const profile = mockAccountData.profile
  const mockInfluencerFormData = buildInfluencerFormData(profile)

  const accountMode = 'sweepstake'
  const isValidMode = isValidInfluencerAccountMode(accountMode)
  const hasExistingNickname = hasExistingInfluencerNickname(mockInfluencerFormData)

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>🤩 Influencer Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col gap-6'>
          <div className='flex items-center justify-between'>
            <span className='text-lg font-semibold text-bo-text-primary'>Influencer Settings</span>
            <div className='flex items-center gap-2'>
              <Switch label='Active' value={mockInfluencerFormData.active} onChange={() => {}} disabled />
            </div>
          </div>

          <Input
            label='Nickname *'
            value={mockInfluencerFormData.nickname}
            placeholder='Enter nickname'
            hint='3-255 characters, required'
            readOnly
          />

          {!isValidMode && (
            <div className='p-4 bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg text-bo-amber-500 text-sm'>
              <div className='font-medium flex items-center gap-2'>
                <span>⚠️</span> Wrong Account Mode
              </div>
              <div className='mt-1 opacity-80'>
                Accepted Account Modes: Sweepstake, Sweepstake Preview or Sweepstake Preview Web
              </div>
            </div>
          )}

          {hasExistingNickname && (
            <Input
              label='Banner URL'
              value={mockInfluencerFormData.banner_url}
              placeholder='Enter banner image URL'
              hint='PNG or SVG image, max 255 characters'
              readOnly
            />
          )}

          {hasExistingNickname && (
            <>
              <div className='flex items-center gap-4'>
                <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
                  Reward Settings
                </span>
                <div className='h-px flex-1 bg-bo-border-default' />
              </div>

              <NumberInput
                label='Weekly Reward In USD'
                value={mockInfluencerFormData.rewardInUsdWeekly}
                onChange={() => {}}
                min={0}
                max={100000}
                step={0.01}
                hint='0 - 100,000 USD per week'
                disabled
              />

              <NumberInput
                label='Daily Giveaway Limit'
                value={mockInfluencerFormData.createdGiveawaysDaily}
                onChange={() => {}}
                min={0}
                max={100}
                hint='Maximum giveaways per day (0-100)'
                disabled
              />

              <div className='flex items-center gap-4'>
                <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>
                  Campaign Permissions
                </span>
                <div className='h-px flex-1 bg-bo-border-default' />
              </div>

              <div className='flex flex-col gap-1.5'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-medium text-bo-text-secondary'>Create Coin Campaign</span>
                  <Switch value={mockInfluencerFormData.allowedToCreateCoinCampaign} onChange={() => {}} disabled />
                </div>
                <span className='text-xs text-bo-text-muted'>Allow creating GC/SC coin campaigns</span>
              </div>

              <div className='flex flex-col gap-1.5'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-medium text-bo-text-secondary'>Create FreeSpin Campaign</span>
                  <Switch value={mockInfluencerFormData.allowedToCreateFreeSpinCampaign} onChange={() => {}} disabled />
                </div>
                <span className='text-xs text-bo-text-muted'>Allow creating free spin campaigns</span>
              </div>
            </>
          )}

          <div className='flex items-center justify-between pt-4 border-t border-bo-border-default'>
            <span className='text-xs text-bo-text-muted'>
              Last updated: {formatInfluencerModifiedAt(mockInfluencerFormData.modified_at)}
            </span>
            <Button variant='primary' disabled>
              {hasExistingNickname ? 'Update' : 'Create'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
