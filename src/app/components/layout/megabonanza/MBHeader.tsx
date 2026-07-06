/**
 * MBHeader — MegaBonanza app header (web frontend style)
 *
 * Production megabonanza.com mobile header (logged-in):
 *   Logo (left) + Loyalty entry icon + Quest Lines entry icon (right)
 *   Inner page mode: BackButton + Title (left) + icons (right)
 *
 * Balances are NOT in the header — they are in the bottom bar.
 *
 * @see frontend/b2-megabonanza-ui/src/containers/Layouts/Layout/Header/
 * @see Production megabonanza.com mobile logged-in view (user screenshot)
 */

import { useMemo } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useIconSlots } from '@/app/hooks/useIconSlots'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { type DialogType, useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'

interface MBHeaderProps {
  scrolled?: boolean
  /** Page title — replaces logo when set (for settings/shop pages) */
  title?: string
  /** Show back button (auto-true when title is set) */
  showBack?: boolean
}

/**
 * MegaBonanza production web header.
 * Home: Logo (left) + loyalty entry + quest-lines entry.
 * Inner pages: Back button + title.
 */
export function MBHeader({ scrolled = false, title, showBack }: MBHeaderProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const { openDialog } = useDialogActions()
  const { selectOffer } = useSelectedOfferActions()
  const iconSlots = useIconSlots({ showInactive: true })

  const showBackButton = showBack ?? !!title

  const questlineSlots = useMemo(
    () =>
      iconSlots.filter(
        (slot) =>
          slot.offer?.type === 'questline' &&
          slot.offerId !== null &&
          (slot.dialogType === 'questline' || slot.dialogType === 'figmaQuest' || slot.dialogType === 'simpleQuest'),
      ),
    [iconSlots],
  )

  const questLineSlot = useMemo(
    () =>
      questlineSlots.find((slot) => slot.type === 'questline') ??
      questlineSlots.find((slot) => slot.type === 'figma') ??
      questlineSlots[0],
    [questlineSlots],
  )

  const handleBack = () => {
    void navigate(-1)
  }

  const handleLoyaltyClick = () => {
    openDialog('loyalty')
  }

  const handleQuestLinesClick = () => {
    const dialogType = questLineSlot?.dialogType
    if (!questLineSlot?.offerId || !isQuestDialogType(dialogType)) {
      return
    }

    selectOffer(questLineSlot.offerId, 'questline', dialogType)
  }

  return (
    <header data-testid='mb-app-bar' className={`mb-app-header ${scrolled ? 'mb-app-header--solid' : ''}`}>
      {/* Left: BackButton + Logo or Title */}
      <div className='mb-app-header__logo-col'>
        {showBackButton && (
          <Button
            data-testid='mbheader-back'
            type='button'
            variant='ghost'
            size='xs'
            className='mb-app-header__back-btn'
            onClick={handleBack}
            aria-label='Go back'
          >
            <ChevronLeft size={20} />
          </Button>
        )}
        {title ? (
          <span className='mb-app-header__title'>{title}</span>
        ) : (
          <Link data-testid='mb-logo-link' to='/' className='mb-app-header__logo-link'>
            <img alt={brand.label} className='mb-app-header__logo' src={brand.logo} />
          </Link>
        )}
      </div>

      {/* Right icons: Loyalty entry + Quest Lines entry */}
      <div className='mb-app-header__right-icons'>
        <Button
          data-testid='mbheader-loyalty'
          type='button'
          variant='ghost'
          size='xs'
          className='mb-app-header__vip-btn'
          aria-label='Loyalty Lounge'
          onClick={handleLoyaltyClick}
        >
          <img
            src='/assets/images/megabonanza/menu/loyalty_lounge_icon.webp'
            alt='Loyalty'
            className='mb-app-header__vip-icon'
          />
        </Button>

        {questLineSlot !== undefined && (
          <Button
            data-testid='mbheader-quest-lines'
            type='button'
            variant='ghost'
            size='xs'
            className='mb-app-header__quest-lines-btn'
            aria-label='Quest Lines'
            onClick={handleQuestLinesClick}
          >
            <img
              src='/assets/images/megabonanza/menu/sheriff_star.webp'
              alt='Quest Lines'
              className='mb-app-header__quest-lines-icon'
            />
            {questlineSlots.length > 0 && <span className='mb-app-header__icon-badge'>{questlineSlots.length}</span>}
          </Button>
        )}
      </div>
    </header>
  )
}

export default MBHeader

type QuestDialogType = Extract<DialogType, 'simpleQuest' | 'questline' | 'figmaQuest'>

function isQuestDialogType(dialogType: string | null | undefined): dialogType is QuestDialogType {
  return dialogType === 'simpleQuest' || dialogType === 'questline' || dialogType === 'figmaQuest'
}
