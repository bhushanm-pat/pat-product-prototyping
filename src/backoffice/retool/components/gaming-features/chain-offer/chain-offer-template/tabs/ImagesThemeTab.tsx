import { ImageUrlGrid, ImageUrlSlot } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { type FC } from 'react'
import { type ChainOfferThemePickerBridge } from '@/backoffice/retool/shared/pickers/chain-offer-theme-picker'
import { getMapTypeFeatureKey } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/helpers'
import type {
  ChainOfferTemplate,
  MapType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { subtitleForFeatureKey } from './ImagesThemeTab.model'
import { DynamicFigmaThemePicker, FigmaThemeEditor, MapTypeParamsEditor } from './ImagesThemeTab.sections'

/** Props for the Images & Theme tab. */
export interface ImagesThemeTabProps {
  value: ChainOfferTemplate
  errors: ChainOfferTemplateErrors
  /** Map-type catalog. Used to resolve the active map's `feature_key` so the
   *  tab can show either the legacy figma editor, the dynamic-figma theme
   *  picker, or the list-style backgrounds editor — never two at once. */
  mapTypes: readonly MapType[]
  /** Bridge to `chainOfferThemesPicker`. Only consulted in the dynamic_figma
   *  branch. */
  themePicker: ChainOfferThemePickerBridge
  onChange: (patch: Partial<ChainOfferTemplate>) => void
}

/** Image & theme settings. The exact layout depends on the active map type's
 *  `feature_key`:
 *  - `dynamic_figma`: only the Theme picker (single Select). All inline
 *    figma fields and list-style backgrounds are hidden.
 *  - `figma`: legacy inline figma editor (background, headers, positions JSON).
 *  - everything else (`list`, etc.): optional map-list header; `list` also
 *    exposes list-style backgrounds.
 *
 *  The map type Select itself lives on the Map Items tab so layout choice
 *  sits next to the items it shapes; map theme is per-placement (Placements
 *  tab). */
export const ImagesThemeTab: FC<ImagesThemeTabProps> = ({ value, errors, mapTypes, themePicker, onChange }) => {
  const featureKey = getMapTypeFeatureKey(mapTypes, value.mapType.code)
  const isDynamicFigma = featureKey === 'dynamic_figma'
  const isFigma = featureKey === 'figma'
  const isListMap = featureKey === 'list'
  return (
    <EditorSection
      flushTop
      title='Images & Theme'
      subtitle={subtitleForFeatureKey(featureKey)}
      data-testid='editor-section-images'
    >
      <ImageUrlGrid
        heading='Map artwork'
        description='Decorations layered over the map list.'
        data-testid='chain-map-artwork'
      >
        <ImageUrlSlot
          label='Arrow image'
          description='Optional. Connects steps on linear maps.'
          value={value.arrowImgUrl}
          error={errors.arrowImgUrl}
          translation={{
            translationKey: 'template.arrowImgUrl',
            sourceValue: value.arrowImgUrl ?? '',
            isUrl: true,
          }}
          onChange={(v) => onChange({ arrowImgUrl: v.length > 0 ? v : null })}
          data-testid='chain-arrow-img'
        />
      </ImageUrlGrid>

      {!isDynamicFigma && !isFigma && (
        <MapTypeParamsEditor
          params={value.mapType.params}
          errors={errors}
          showBackgrounds={isListMap}
          onChange={(next) => onChange({ mapType: { code: value.mapType.code, params: next } })}
        />
      )}

      {isFigma && (
        <FigmaThemeEditor
          theme={value.figmaTheme}
          error={errors.figmaTheme}
          onChange={(next) => onChange({ figmaTheme: next })}
        />
      )}

      {isDynamicFigma && (
        <DynamicFigmaThemePicker
          value={value.dynamicFigmaThemeId}
          error={errors.dynamicFigmaThemeId}
          themePicker={themePicker}
          onChange={(id) => onChange({ dynamicFigmaThemeId: id })}
        />
      )}
    </EditorSection>
  )
}
