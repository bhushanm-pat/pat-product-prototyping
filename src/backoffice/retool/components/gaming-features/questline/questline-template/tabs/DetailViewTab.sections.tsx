import {
  Field,
  FieldGrid,
  ImageUrlGrid,
  ImageUrlSlot,
  Input,
  JsonEditorField,
  Select,
} from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { isOneOf, readNullableString } from '@/backoffice/retool/shared/retool'
import type { FC } from 'react'
import {
  EMPTY_FIGMA_IMAGES,
  type DetailView,
  type DetailViewType,
  type FigmaHeaderImages,
  type FigmaImages,
  type FigmaRewardsImages,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { DetailViewErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'

const DETAIL_VIEW_LABELS: Record<DetailViewType, string> = {
  FULL_LIST: 'Full list',
  SIMPLE_QUEST_POPUP: 'Simple quest popup',
  MULTIREWARD_QUEST_POPUP: 'Multi-reward quest popup',
  SIMPLE_LIST_WITH_BONUS: 'Simple list with bonus',
  FIGMA_SIMPLE_LIST: 'Figma — simple list',
  LOCKED_SHOW_REWARD: 'Locked — show reward',
  DONT_SHOW_REWARD: "Don't show reward",
}

const PROD_DETAIL_VIEW_TYPES: readonly DetailViewType[] = [
  'SIMPLE_QUEST_POPUP',
  'SIMPLE_LIST_WITH_BONUS',
  'FIGMA_SIMPLE_LIST',
  'LOCKED_SHOW_REWARD',
  'DONT_SHOW_REWARD',
]

const DETAIL_VIEW_OPTIONS = PROD_DETAIL_VIEW_TYPES.map((value) => ({
  value,
  label: DETAIL_VIEW_LABELS[value],
}))

interface DetailSubProps {
  dv: DetailView
  dvErr: DetailViewErrors
  patchDv: (p: Partial<DetailView>) => void
}

/** Row for the detail-view type discriminator and free-form theme. */
export const TypeAndThemeRow: FC<DetailSubProps & { setType: (next: DetailViewType) => void }> = ({
  dv,
  dvErr,
  setType,
  patchDv,
}) => (
  <FieldGrid>
    <Field label='Type' error={dvErr.type} slug='detail-view-type' hint='Changes which image slots show below.'>
      <Select
        data-testid='detail-view-type'
        value={dv.type}
        options={DETAIL_VIEW_OPTIONS}
        onChange={(event) => {
          const nextType = event.target.value
          if (isOneOf(nextType, PROD_DETAIL_VIEW_TYPES)) setType(nextType)
        }}
      />
    </Field>
    {dv.type !== 'FIGMA_SIMPLE_LIST' && (
      <Field
        label='Theme (optional)'
        slug='detail-view-theme'
        hint='Free-form theme slug. Passed through to the client renderer.'
      >
        <Input
          data-testid='detail-view-theme'
          value={dv.theme ?? ''}
          placeholder='e.g. dark, default'
          onChange={(event) =>
            patchDv({
              theme: event.target.value.length === 0 ? null : event.target.value,
            })
          }
        />
      </Field>
    )}
  </FieldGrid>
)

/** Row for list/header image URLs. */
export const ListHeaderRow: FC<DetailSubProps & { showCompletedHeader: boolean }> = ({
  dv,
  dvErr,
  patchDv,
  showCompletedHeader,
}) => (
  <ImageUrlGrid
    heading='List header images'
    description={showCompletedHeader ? 'Default, failure, and completed banners.' : 'Default and failure banners.'}
    data-testid='detail-view-list-header-images'
  >
    <ImageUrlSlot
      label='List header image (required)'
      description='Hero banner shown on the list / detail screen.'
      required
      error={dvErr.listHeaderImageUrl}
      value={dv.listHeaderImageUrl}
      translation={{
        translationKey: 'questline.detailView.listHeaderImageUrl',
        sourceValue: dv.listHeaderImageUrl,
        isUrl: true,
      }}
      onChange={(value) => patchDv({ listHeaderImageUrl: value })}
      data-testid='list-header-image-url'
    />
    <ImageUrlSlot
      label='List header (user lost)'
      description='Shown when the user fails the time-limited window.'
      error={dvErr.listHeaderImageUrlUserLost}
      value={dv.listHeaderImageUrlUserLost}
      translation={{
        translationKey: 'questline.detailView.listHeaderImageUrlUserLost',
        sourceValue: dv.listHeaderImageUrlUserLost ?? '',
        isUrl: true,
      }}
      onChange={(value) => patchDv({ listHeaderImageUrlUserLost: readNullableString(value) })}
      data-testid='list-header-image-url-lost'
    />
    {showCompletedHeader && (
      <ImageUrlSlot
        label='Completed header'
        description='Shown after the last reward is claimed.'
        error={dvErr.completedHeaderUrl}
        value={dv.completedHeaderUrl}
        translation={{
          translationKey: 'questline.detailView.completedHeaderUrl',
          sourceValue: dv.completedHeaderUrl ?? '',
          isUrl: true,
        }}
        onChange={(value) => patchDv({ completedHeaderUrl: readNullableString(value) })}
        data-testid='completed-header-url'
      />
    )}
  </ImageUrlGrid>
)

/** Renders the "link back to questline" Select for the completion screen. */
export const LinkBackRow: FC<DetailSubProps & { catalog: readonly { code: string; name: string }[] }> = ({
  dv,
  dvErr,
  patchDv,
  catalog,
}) => {
  const options = catalog.map((item) => ({ value: item.code, label: item.name }))
  return (
    <Field
      label='Link back to questline'
      error={dvErr.linkBackToSelectedQuestlineTemplateCode}
      slug='detail-view-link-back'
      hint='Optional — when set, the completion screen links here.'
    >
      <Select
        data-testid='detail-view-link-back'
        value={dv.linkBackToSelectedQuestlineTemplateCode ?? ''}
        options={options}
        placeholder='— No link —'
        onChange={(event) =>
          patchDv({
            linkBackToSelectedQuestlineTemplateCode: event.target.value.length === 0 ? null : event.target.value,
          })
        }
      />
    </Field>
  )
}

/** Renders the Figma-only image slots (background, header, rewards, JSON). */
export const FigmaImagesCard: FC<{
  dv: DetailView
  error: DetailViewErrors['figmaImages']
  onPatch: (p: Partial<DetailView>) => void
}> = ({ dv, error, onPatch }) => {
  const figma: FigmaImages = dv.figmaImages ?? EMPTY_FIGMA_IMAGES
  const patchFigma = (p: Partial<FigmaImages>): void => {
    onPatch({ figmaImages: { ...figma, ...p } })
  }
  return (
    <EditorSection
      title='Figma images'
      subtitle='Extra image slots for the FIGMA_SIMPLE_LIST preset.'
      data-testid='editor-section-figma-images'
    >
      {error !== undefined && (
        <div className={styles.hint} data-testid='figma-images-error'>
          {error}
        </div>
      )}
      <FigmaBackgroundField figma={figma} patchFigma={patchFigma} />
      <FigmaHeaderRow figma={figma} patchFigma={patchFigma} />
      <FigmaRewardsRow figma={figma} patchFigma={patchFigma} />
      <FigmaJsonConfigField dv={dv} onPatch={onPatch} />
    </EditorSection>
  )
}

interface FigmaPartProps {
  figma: FigmaImages
  patchFigma: (p: Partial<FigmaImages>) => void
}

const FigmaBackgroundField: FC<FigmaPartProps> = ({ figma, patchFigma }) => (
  <ImageUrlSlot
    label='Background image'
    value={figma.backgroundImage}
    translation={{
      translationKey: 'questline.detailView.figmaBackgroundImage',
      sourceValue: figma.backgroundImage ?? '',
      isUrl: true,
    }}
    onChange={(value) => patchFigma({ backgroundImage: readNullableString(value) })}
    data-testid='figma-bg'
  />
)

const FIGMA_HEADER_TRANSLATION_KEYS = {
  active: 'questline.detailView.figmaHeaderImageActive',
  success: 'questline.detailView.figmaHeaderImageSuccess',
  fail: 'questline.detailView.figmaHeaderImageFail',
} as const

const FigmaHeaderRow: FC<FigmaPartProps> = ({ figma, patchFigma }) => (
  <ImageUrlGrid
    heading='Header images'
    description='Active, success, and fail states.'
    data-testid='figma-header-images'
  >
    {(['active', 'success', 'fail'] as const).map((slot) => (
      <ImageUrlSlot
        key={slot}
        label={`Header — ${slot}`}
        value={figma.headerImages[slot]}
        translation={{
          translationKey: FIGMA_HEADER_TRANSLATION_KEYS[slot],
          sourceValue: figma.headerImages[slot] ?? '',
          isUrl: true,
        }}
        onChange={(value) =>
          patchFigma({
            headerImages: patchFigmaHeaderSlot(figma.headerImages, slot, value),
          })
        }
        data-testid={`figma-header-${slot}`}
      />
    ))}
  </ImageUrlGrid>
)

const FIGMA_REWARDS_TRANSLATION_KEYS = {
  active: 'questline.detailView.figmaRewardsImageActive',
  fail: 'questline.detailView.figmaRewardsImageFail',
  claimed: 'questline.detailView.figmaRewardsImageClaimed',
  unclaimed: 'questline.detailView.figmaRewardsImageUnclaimed',
} as const

const FigmaRewardsRow: FC<FigmaPartProps> = ({ figma, patchFigma }) => (
  <ImageUrlGrid
    heading='Reward images'
    description='Active, fail, claimed, and unclaimed states.'
    data-testid='figma-reward-images'
  >
    {(['active', 'fail', 'claimed', 'unclaimed'] as const).map((slot) => (
      <ImageUrlSlot
        key={slot}
        label={`Rewards — ${slot}`}
        value={figma.rewardsImages[slot]}
        translation={{
          translationKey: FIGMA_REWARDS_TRANSLATION_KEYS[slot],
          sourceValue: figma.rewardsImages[slot] ?? '',
          isUrl: true,
        }}
        onChange={(value) =>
          patchFigma({
            rewardsImages: patchFigmaRewardSlot(figma.rewardsImages, slot, value),
          })
        }
        data-testid={`figma-rewards-${slot}`}
      />
    ))}
  </ImageUrlGrid>
)

function patchFigmaHeaderSlot(
  images: FigmaHeaderImages,
  slot: keyof FigmaHeaderImages,
  value: string,
): FigmaHeaderImages {
  return {
    ...images,
    [slot]: readNullableString(value),
  }
}

function patchFigmaRewardSlot(
  images: FigmaRewardsImages,
  slot: keyof FigmaRewardsImages,
  value: string,
): FigmaRewardsImages {
  return {
    ...images,
    [slot]: readNullableString(value),
  }
}

const FigmaJsonConfigField: FC<{
  dv: DetailView
  onPatch: (p: Partial<DetailView>) => void
}> = ({ dv, onPatch }) => (
  <JsonEditorField
    label='Figma JSON config (optional)'
    slug='figma-json-config'
    testId='figma-json-config'
    rows={4}
    commitDebounceMs={0}
    value={dv.figmaJsonConfig ?? ''}
    placeholder='Paste the exported {"questlineId":"...", ...} blob here'
    footerLeft='UTF-8 · 2-space indent'
    footerRight='Saved verbatim to questline_template.figma_json_config.'
    onChange={(next) => onPatch({ figmaJsonConfig: next.length === 0 ? null : next })}
  />
)
