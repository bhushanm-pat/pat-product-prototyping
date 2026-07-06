import { useMemo, type FC } from 'react'
import { SectionAnchors, type SectionAnchor } from '@/backoffice/retool/shared/ui'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/ChainOfferThemeEditor.module.css'
import type { ChainOfferThemeOffer } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import type { OfferErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'
import { buildOfferSectionAnchors } from './OfferEditor.model'
import { ButtonIcons, ForegroundImages, RewardIcons, StateImages } from './OfferEditor.sections'

/** Props for the per-offer detail editor pane. */
export interface OfferEditorProps {
  offer: ChainOfferThemeOffer
  errors: OfferErrors | null
  onChange: (patch: Partial<ChainOfferThemeOffer>) => void
}

/** Detail pane for one offer's image and icon URLs. */
export const OfferEditor: FC<OfferEditorProps> = ({ offer, errors, onChange }) => {
  const anchors = useMemo<readonly SectionAnchor[]>(
    () => buildOfferSectionAnchors(offer.code, errors),
    [offer.code, errors],
  )
  return (
    <div data-testid={`offer-editor-${offer.code}`}>
      <h4 className={styles.offerDetailTitle}>
        Offer
        <code className={styles.offerDetailTitleCode}>{offer.code}</code>
      </h4>
      <SectionAnchors anchors={anchors} data-testid={`offer-${offer.code}-anchors`} />
      <StateImages offer={offer} errors={errors} onChange={onChange} />
      <ForegroundImages offer={offer} errors={errors} onChange={onChange} />
      <ButtonIcons offer={offer} errors={errors} onChange={onChange} />
      <RewardIcons offer={offer} errors={errors} onChange={onChange} />
    </div>
  )
}
