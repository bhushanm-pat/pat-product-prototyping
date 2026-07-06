import {
  Banner,
  Button,
  Field,
  ImageUrlGrid,
  ImageUrlSlot,
  Input,
  JsonEditorField,
} from '@/backoffice/retool/shared/ui'
import { readNullableString } from '@/backoffice/retool/shared/retool'
import { type FC } from 'react'
import {
  ChainOfferThemePicker,
  type ChainOfferThemePickerBridge,
} from '@/backoffice/retool/shared/pickers/chain-offer-theme-picker'
import type {
  FigmaTheme,
  MapTypeParams,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/ChainOfferTemplateEditor.module.css'
import { isMapTypeParamsEmpty, liveFigmaJsonError, mergeFigmaThemePatch } from './ImagesThemeTab.model'

/** Dynamic Figma theme picker bound to `chainOfferThemesPicker`. */
export const DynamicFigmaThemePicker: FC<{
  value: number | null
  error: string | undefined
  themePicker: ChainOfferThemePickerBridge
  onChange: (id: number | null) => void
}> = ({ value, error, themePicker, onChange }) => (
  <div className={styles.subSection} data-testid='chain-dynamic-figma'>
    <h4 className={styles.subSectionTitle}>Dynamic Figma theme</h4>
    {themePicker.error !== null && <Banner data-testid='chain-dynamic-figma-error'>{themePicker.error}</Banner>}
    <Field label='Theme' error={error} hint='Pick a Dynamic Figma theme registered for this brand.'>
      <ChainOfferThemePicker
        data-testid='chain-dynamic-figma-theme'
        bridge={themePicker}
        value={value}
        error={error}
        placeholder='Select a theme'
        onChange={onChange}
      />
    </Field>
  </div>
)

/** Edits the per-map-type parameters (header text + list-only backgrounds). */
export const MapTypeParamsEditor: FC<{
  params: MapTypeParams | null
  errors: ChainOfferTemplateErrors
  showBackgrounds: boolean
  onChange: (next: MapTypeParams | null) => void
}> = ({ params, errors, showBackgrounds, onChange }) => {
  const header = params?.mapListHeader?.stringValue ?? ''
  const backgrounds = params?.mapListItemBackgrounds?.listValue ?? []

  const patchBackgrounds = (next: string[]): void => {
    const nextParams: MapTypeParams = { ...(params ?? {}) }
    if (next.length > 0) nextParams.mapListItemBackgrounds = { listValue: next }
    else delete nextParams.mapListItemBackgrounds
    onChange(isMapTypeParamsEmpty(nextParams) ? null : nextParams)
  }

  return (
    <div className={styles.subSection} data-testid='chain-map-params'>
      <h4 className={styles.subSectionTitle}>Map list parameters</h4>
      <Field
        label='Map list header (optional)'
        translation={{
          translationKey: 'template.mapTypeParams.mapListHeader',
          sourceValue: header,
        }}
        hint='One-line title shown above the step list on list-style maps.'
      >
        <Input
          data-testid='chain-map-list-header'
          value={header}
          onChange={(event) => {
            const next: MapTypeParams = { ...(params ?? {}) }
            if (event.target.value.length > 0) next.mapListHeader = { stringValue: event.target.value }
            else delete next.mapListHeader
            onChange(isMapTypeParamsEmpty(next) ? null : next)
          }}
        />
      </Field>
      {showBackgrounds && (
        <MapListBackgroundsEditor
          backgrounds={backgrounds}
          error={errors.mapListItemBackgrounds}
          onChange={patchBackgrounds}
        />
      )}
    </div>
  )
}

interface MapListBackgroundsEditorProps {
  backgrounds: string[]
  error: string | undefined
  onChange: (next: string[]) => void
}

const MapListBackgroundsEditor: FC<MapListBackgroundsEditorProps> = ({ backgrounds, error, onChange }) => {
  const addBackground = (): void => onChange([...backgrounds, ''])
  return (
    <>
      {error !== undefined && <Banner data-testid='chain-bg-banner'>{error}</Banner>}
      {backgrounds.length > 0 ? (
        <ImageUrlGrid
          heading='Map list backgrounds'
          description='Repeating backgrounds for items on list-style maps.'
          headerRight={
            <Button data-testid='chain-bg-add' variant='secondary' size='sm' onClick={addBackground}>
              + Add
            </Button>
          }
          data-testid='chain-bg-grid'
        >
          {backgrounds.map((url, index) => (
            <BackgroundSlot
              key={`bg-${String(index)}`}
              index={index}
              value={url}
              onChange={(nextUrl) => {
                const next = backgrounds.slice()
                next[index] = nextUrl
                onChange(next)
              }}
              onRemove={() => onChange(backgrounds.filter((_, itemIndex) => itemIndex !== index))}
            />
          ))}
        </ImageUrlGrid>
      ) : (
        <Button data-testid='chain-bg-add' variant='secondary' size='sm' onClick={addBackground}>
          + Add background URL
        </Button>
      )}
    </>
  )
}

interface BackgroundSlotProps {
  index: number
  value: string
  onChange: (next: string) => void
  onRemove: () => void
}

const BackgroundSlot: FC<BackgroundSlotProps> = ({ index, value, onChange, onRemove }) => (
  <div className={styles.bgSlotRow}>
    <ImageUrlSlot
      label={`Background ${String(index + 1)}`}
      value={value}
      translation={{
        translationKey: `template.mapTypeParams.mapListItemBackground[${String(index)}]`,
        sourceValue: value,
        isUrl: true,
      }}
      onChange={onChange}
      data-testid={`chain-bg-${String(index)}`}
    />
    <Button data-testid={`chain-bg-remove-${String(index)}`} variant='ghost' size='sm' onClick={onRemove}>
      Remove
    </Button>
  </div>
)

/** Figma map theme editor: background, header art, and positions JSON. */
export const FigmaThemeEditor: FC<{
  theme: FigmaTheme | null
  error: string | undefined
  onChange: (next: FigmaTheme | null) => void
}> = ({ theme, error, onChange }) => {
  const patch = makeFigmaPatcher(theme, onChange)
  const configText = theme?.configJson ?? ''

  return (
    <div className={styles.subSection} data-testid='chain-figma'>
      <h4 className={styles.subSectionTitle}>Figma theme (required for Figma maps)</h4>
      {error !== undefined && <Banner data-testid='chain-figma-banner'>{error}</Banner>}
      <ImageUrlGrid
        heading='Figma artwork'
        description="Background plus per-state header artwork for the map's chrome."
        data-testid='chain-figma-images'
      >
        <ImageUrlSlot
          label='Background image'
          description='Full-bleed map background.'
          value={theme?.backgroundImage}
          translation={{
            translationKey: 'template.figmaBackgroundImage',
            sourceValue: theme?.backgroundImage ?? '',
            isUrl: true,
          }}
          onChange={(value) => patch({ backgroundImage: readNullableString(value) })}
          data-testid='chain-figma-bg'
        />
        <FigmaHeaderSlots theme={theme} patch={patch} />
      </ImageUrlGrid>
      <JsonEditorField
        label='Positions JSON (from Figma export)'
        slug='figma-config'
        testId='chain-figma-config'
        rows={6}
        commitDebounceMs={0}
        value={configText}
        error={liveFigmaJsonError(configText)}
        footerLeft='UTF-8 · 2-space indent'
        footerRight='Paste the positions.json content from your Figma export.'
        onChange={(next) => patch({ configJson: next.length > 0 ? next : null })}
      />
    </div>
  )
}

interface FigmaHeaderSlotsProps {
  theme: FigmaTheme | null
  patch: (p: Partial<FigmaTheme>) => void
}

const FigmaHeaderSlots: FC<FigmaHeaderSlotsProps> = ({ theme, patch }) => {
  const active = theme?.headerImages.active ?? null
  const success = theme?.headerImages.success ?? null
  const fail = theme?.headerImages.fail ?? null
  const setHeader = (key: 'active' | 'success' | 'fail', value: string): void =>
    patch({
      headerImages: {
        active: key === 'active' ? readNullableString(value) : active,
        success: key === 'success' ? readNullableString(value) : success,
        fail: key === 'fail' ? readNullableString(value) : fail,
      },
    })
  return (
    <>
      <ImageUrlSlot
        label='Header — active'
        description='Shown while the chain is in progress.'
        value={active}
        translation={{
          translationKey: 'template.figma.headerActiveImageUrl',
          sourceValue: active ?? '',
          isUrl: true,
        }}
        onChange={(value) => setHeader('active', value)}
        data-testid='chain-figma-header-active'
      />
      <ImageUrlSlot
        label='Header — success'
        description='Shown when the chain is completed.'
        value={success}
        translation={{
          translationKey: 'template.figma.headerSuccessImageUrl',
          sourceValue: success ?? '',
          isUrl: true,
        }}
        onChange={(value) => setHeader('success', value)}
        data-testid='chain-figma-header-success'
      />
      <ImageUrlSlot
        label='Header — fail'
        description='Shown when the chain expires unfinished.'
        value={fail}
        translation={{
          translationKey: 'template.figma.headerFailImageUrl',
          sourceValue: fail ?? '',
          isUrl: true,
        }}
        onChange={(value) => setHeader('fail', value)}
        data-testid='chain-figma-header-fail'
      />
    </>
  )
}

function makeFigmaPatcher(
  theme: FigmaTheme | null,
  onChange: (next: FigmaTheme | null) => void,
): (p: Partial<FigmaTheme>) => void {
  return (patch) => {
    onChange(mergeFigmaThemePatch(theme, patch))
  }
}
