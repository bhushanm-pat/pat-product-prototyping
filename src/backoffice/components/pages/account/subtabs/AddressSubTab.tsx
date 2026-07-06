import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, ModelBadge, Input, Button } from '@/backoffice/components/ui'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import {
  buildAccountAddressData,
  formatAccountSubTabDate,
  getAddressVerificationBadge,
} from '@/backoffice/components/pages/account/accountSubTabViewModels'

/**
 * Renders the Address Sub Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AddressSubTab: React.FC = () => {
  const profile = mockAccountData.profile
  const addressData = buildAccountAddressData(profile)

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>🏡 Address</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col gap-6'>
          <Input label='Address Line 1' value={addressData.address1} disabled />

          <Input label='Address Line 2' value={addressData.address2} disabled />

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='City' value={addressData.city} disabled />
            <Input label='State / Province' value={addressData.state} disabled />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='Postal Code' value={addressData.postalCode} disabled />
            <Input label='Country' value={addressData.country} disabled />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium text-bo-text-secondary'>Verification Status</label>
            <div className='py-1 flex items-center gap-2'>
              <ModelBadge badge={getAddressVerificationBadge(addressData.addressVerified)} />
              {addressData.addressVerified && (
                <span className='text-xs text-bo-text-secondary'>
                  Verified on {formatAccountSubTabDate(addressData.verifiedAt)}
                </span>
              )}
            </div>
          </div>

          <div className='flex justify-end pt-4 border-t border-bo-border-default'>
            <Button variant='primary' disabled>
              Update Address
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
