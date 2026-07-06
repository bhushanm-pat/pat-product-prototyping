import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { FC } from 'react'
import type { ChainOfferTemplate } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import {
  GeneralFlags,
  GeneralIconFields,
  GeneralIdentityRow,
  GeneralLongDescriptionRow,
  GeneralShortCopyRow,
  GeneralTagsRow,
} from './GeneralTab.sections'

/** Props for the General tab — basic chain-offer metadata fields. */
export interface GeneralTabProps {
  value: ChainOfferTemplate
  errors: ChainOfferTemplateErrors
  tagSuggestions: readonly string[]
  onChange: (patch: Partial<ChainOfferTemplate>) => void
}

/**
 * General tab — name, display strings, icons, and the user-facing flags
 * (isActive / isTest). Mirrors prod ChainOffersTemplatesContainer.rsx: the
 * Hidden checkbox is present but `hidden="true"` in prod and is not exposed
 * to users; `rewardOfferOnly` is derived from configVars server-side, not a
 * manual checkbox. Both fields still round-trip on the DTO.
 */
export const GeneralTab: FC<GeneralTabProps> = ({ value, errors, tagSuggestions, onChange }) => (
  <EditorSection
    flushTop
    title='General'
    subtitle='Name the template, write the player-facing strings, and pick which statuses apply.'
    data-testid='editor-section-general'
  >
    <GeneralIdentityRow value={value} errors={errors} onChange={onChange} />
    <GeneralTagsRow value={value} tagSuggestions={tagSuggestions} onChange={onChange} />
    <GeneralShortCopyRow value={value} errors={errors} onChange={onChange} />
    <GeneralLongDescriptionRow value={value} errors={errors} onChange={onChange} />
    <GeneralFlags value={value} onChange={onChange} />
    <GeneralIconFields value={value} errors={errors} onChange={onChange} />
  </EditorSection>
)
