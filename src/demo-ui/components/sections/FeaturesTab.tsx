/**
 * FeaturesTab Component
 *
 * Container for the Features tab content in the left editor panel.
 * Groups feature-related sections:
 * - Prototype Lab: Demo controls for the prototype features
 * - Creator: Toggle Creator Mode and control mock streaming state
 * - Wallet: GC/SC balance controls
 * - Low on coins: Low On Funds dialog trigger
 * - Slotmachine: Win probability and forced outcome controls
 * - Bank Accounts: Reset mock bank accounts to initial state
 *
 * Note: Random Rewards have been moved to the right panel with full simulator controls.
 */

import React from 'react'
import { BankAccountsSection } from './BankAccountsSection'
import { CreatorSection } from './CreatorSection'
import { LowOnCoinsSection } from './LowOnCoinsSection'
import { PrototypeLabSection } from './PrototypeLabSection'
import { ScenariosSection } from './ScenariosSection'
import { SlotMachineSection } from './SlotMachineSection'
import { WalletSection } from './WalletSection'

/**
 * FeaturesTab Component
 *
 * @returns Features tab content with wallet controls and dialog triggers
 */
export const FeaturesTab: React.FC = () => {
  return (
    <div className='h-full' data-testid='features-tab'>
      <ScenariosSection />
      <PrototypeLabSection />
      <CreatorSection />
      <WalletSection />
      <LowOnCoinsSection />
      <SlotMachineSection />
      <BankAccountsSection />
    </div>
  )
}
