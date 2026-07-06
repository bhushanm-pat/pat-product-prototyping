import { useState, type FC } from 'react'
import { Banner, Button, Field, Input, JsonEditorField, PresetChips } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { isHttpsUrl } from '@/backoffice/retool/shared/validation'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/ChainOfferThemeEditor.module.css'
import { inferThemeAssetBaseUrl } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/helpers'
import {
  OFFER_COUNT_DEFAULT,
  OFFER_COUNT_MAX,
  OFFER_COUNT_MIN,
  OFFER_COUNT_PRESETS,
  type ChainOfferTheme,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import type { ThemeErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

/** Props for the Basic tab of the chain-offer-theme editor. */
export interface BasicTabProps {
  value: ChainOfferTheme
  errors: ThemeErrors
  onChange: (patch: Partial<ChainOfferTheme>) => void
  /** Bulk-generator handler — lifted to the editor so the regenerate
   *  confirm-dialog can gate non-empty forms. */
  onGenerate: (baseUrl: string, offerCount: number) => void
  /** Banner copy surfaced after a generate run ("Generated 3 offers…"). */
  generatorMessage: string | null
}

/** Basic & JSON tab — theme identity, positions JSON, and offer generator. */
export const BasicTab: FC<BasicTabProps> = ({ value, errors, onChange, onGenerate, generatorMessage }) => {
  const loadedCount = value.offers.length
  const inferredBaseUrl = inferThemeAssetBaseUrl(value)
  const [offerCount, setOfferCount] = useState<number>(loadedCount > 0 ? loadedCount : OFFER_COUNT_DEFAULT)
  const [lastLoadedCount, setLastLoadedCount] = useState<number>(loadedCount)
  const [baseUrl, setBaseUrl] = useState<string>(inferredBaseUrl)
  const [lastInferredBaseUrl, setLastInferredBaseUrl] = useState<string>(inferredBaseUrl)
  if (loadedCount !== lastLoadedCount) {
    setLastLoadedCount(loadedCount)
    if (loadedCount > 0) setOfferCount(loadedCount)
  }
  if (inferredBaseUrl !== lastInferredBaseUrl) {
    setLastInferredBaseUrl(inferredBaseUrl)
    if (inferredBaseUrl.length > 0) setBaseUrl(inferredBaseUrl)
  }

  const handleGenerate = (): void => {
    onGenerate(baseUrl, offerCount)
  }

  return (
    <EditorSection flushTop data-testid='editor-section-basic' title='Basic & JSON'>
      <IdentityFields value={value} errors={errors} onChange={onChange} />
      <div className={styles.sectionLabel}>Generate Offers</div>
      <GenerateRow
        baseUrl={baseUrl}
        offerCount={offerCount}
        onBaseUrlChange={setBaseUrl}
        onOfferCountChange={setOfferCount}
        onGenerate={handleGenerate}
      />
      {generatorMessage !== null && (
        <div className={styles.infoBanner}>
          <Banner tone='info' data-testid='theme-autofill-message'>
            {generatorMessage}
          </Banner>
        </div>
      )}
    </EditorSection>
  )
}

/** Props for the identity fields (theme name + positions JSON). */
interface IdentityFieldsProps {
  value: ChainOfferTheme
  errors: ThemeErrors
  onChange: (patch: Partial<ChainOfferTheme>) => void
}

/** Theme identity fields — name input plus positions JSON editor. */
const IdentityFields: FC<IdentityFieldsProps> = ({ value, errors, onChange }) => (
  <>
    <Field label='Theme Name' slug='theme-name' error={errors.name}>
      <Input
        data-testid='theme-name-input'
        value={value.name}
        onChange={(e) => {
          onChange({ name: e.target.value })
        }}
        placeholder='e.g., Cosmic Adventure'
        error={errors.name}
      />
    </Field>
    <JsonEditorField
      label='Positions JSON'
      slug='theme-positions-json'
      testId='theme-positions-json'
      rows={14}
      value={value.positionsJson}
      error={errors.positionsJson}
      placeholder='Paste the positions_full.json content from your Figma export here...'
      footerLeft='UTF-8 · 2-space indent · tab = 2 spaces'
      footerRight='Saved verbatim to chain_offer_theme.positions_json.'
      onChange={(next) => {
        onChange({ positionsJson: next })
      }}
    />
  </>
)

/** Props for the bulk-generate offers row. */
interface GenerateRowProps {
  baseUrl: string
  offerCount: number
  onBaseUrlChange: (v: string) => void
  onOfferCountChange: (n: number) => void
  onGenerate: () => void
}

/** Generate-offers row with base URL, offer count, and trigger button. */
const GenerateRow: FC<GenerateRowProps> = ({
  baseUrl,
  offerCount,
  onBaseUrlChange,
  onOfferCountChange,
  onGenerate,
}) => {
  const baseUrlInvalid = baseUrl.length > 0 && !isHttpsUrl(baseUrl)
  return (
    <>
      <div className={styles.generateRow}>
        <Field label='Base URL' slug='theme-base-url'>
          <Input
            data-testid='theme-base-url-input'
            value={baseUrl}
            onChange={(e) => {
              onBaseUrlChange(e.target.value)
            }}
            placeholder='https://cdn.example.com/my-theme/'
            error={baseUrlInvalid ? 'URL must start with https://' : undefined}
          />
        </Field>
        <Field label='Offers' slug='theme-offer-count'>
          <Input
            data-testid='theme-offer-count-input'
            type='number'
            value={String(offerCount)}
            onChange={(e) => {
              const parsed = Number(e.target.value)
              const safe = Number.isFinite(parsed) ? parsed : OFFER_COUNT_MIN
              onOfferCountChange(Math.max(OFFER_COUNT_MIN, Math.min(OFFER_COUNT_MAX, safe)))
            }}
            min={OFFER_COUNT_MIN}
            max={OFFER_COUNT_MAX}
          />
        </Field>
        <Button
          data-testid='chain-offer-theme-form-autofill'
          variant='primary'
          disabled={baseUrlInvalid}
          onClick={onGenerate}
        >
          Generate Offers
        </Button>
      </div>
      <PresetChips<number>
        data-testid='theme-offer-count-presets'
        label='Quick pick'
        value={offerCount}
        onChange={onOfferCountChange}
        options={OFFER_COUNT_PRESETS.map((n) => ({
          value: n,
          label: String(n),
        }))}
      />
    </>
  )
}
