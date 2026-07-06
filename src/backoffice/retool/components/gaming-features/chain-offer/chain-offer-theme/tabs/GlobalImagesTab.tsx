import type { FC } from 'react'
import { ImageUrlGrid, ImageUrlSlot } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { ChainOfferTheme } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import type { ThemeErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

/** Props for the Global Images tab. */
export interface GlobalImagesTabProps {
  value: ChainOfferTheme
  errors: ThemeErrors
  onChange: (patch: Partial<ChainOfferTheme>) => void
}

/** Global Images tab — background + header active/success/fail URLs. */
export const GlobalImagesTab: FC<GlobalImagesTabProps> = ({ value, errors, onChange }) => (
  <EditorSection flushTop data-testid='editor-section-global' title='Global Images'>
    <ImageUrlGrid
      heading='Global image URLs'
      description='Background plus header state artwork.'
      data-testid='theme-global-images'
    >
      <ImageUrlSlot
        label='Background Image URL'
        value={value.backgroundImageUrl}
        translation={{
          translationKey: 'theme.backgroundImageUrl',
          sourceValue: value.backgroundImageUrl,
          isUrl: true,
        }}
        onChange={(next) => {
          onChange({ backgroundImageUrl: next })
        }}
        placeholder='https://...'
        error={errors.backgroundImageUrl ?? undefined}
        data-testid='theme-background-url'
      />
      <ImageUrlSlot
        label='Header Active'
        value={value.headerActiveUrl}
        translation={{
          translationKey: 'theme.headerActiveImageUrl',
          sourceValue: value.headerActiveUrl,
          isUrl: true,
        }}
        onChange={(next) => {
          onChange({ headerActiveUrl: next })
        }}
        placeholder='https://...'
        error={errors.headerActiveUrl ?? undefined}
        data-testid='theme-header-active-url'
      />
      <ImageUrlSlot
        label='Header Success'
        value={value.headerSuccessUrl}
        translation={{
          translationKey: 'theme.headerSuccessImageUrl',
          sourceValue: value.headerSuccessUrl,
          isUrl: true,
        }}
        onChange={(next) => {
          onChange({ headerSuccessUrl: next })
        }}
        placeholder='https://...'
        error={errors.headerSuccessUrl ?? undefined}
        data-testid='theme-header-success-url'
      />
      <ImageUrlSlot
        label='Header Fail'
        value={value.headerFailUrl}
        translation={{
          translationKey: 'theme.headerFailImageUrl',
          sourceValue: value.headerFailUrl,
          isUrl: true,
        }}
        onChange={(next) => {
          onChange({ headerFailUrl: next })
        }}
        placeholder='https://...'
        error={errors.headerFailUrl ?? undefined}
        data-testid='theme-header-fail-url'
      />
    </ImageUrlGrid>
  </EditorSection>
)
