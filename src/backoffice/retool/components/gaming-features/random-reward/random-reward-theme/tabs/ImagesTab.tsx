import type { ThemeBranchKind } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/branch'
import { patchFigmaWheel } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/helpers'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/RandomRewardThemeEditor.module.css'
import {
  FIGMA_WHEEL_IMAGE_FIELDS,
  type FigmaWheelInfo,
  type FigmaWheelImageKey,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import type { FigmaWheelErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/validation/validation'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { readNullableString } from '@/backoffice/retool/shared/retool'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import {
  Banner,
  EmptyState,
  ImageUrlGrid,
  ImageUrlSlot,
  type SectionAnchor,
  SectionAnchors,
} from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'

/** Props for the Images tab. */
export interface ImagesTabProps {
  branch: ThemeBranchKind
  figmaWheel: FigmaWheelInfo | null
  figmaWheelErrors: FigmaWheelErrors | null
  onFigmaWheelChange: (next: FigmaWheelInfo) => void
}

/** One Figma-wheel image-slot group (visual role with its slot keys). */
interface SlotGroup {
  id: string
  label: string
  description: string
  keys: readonly FigmaWheelImageKey[]
}

const SLOT_GROUPS: readonly SlotGroup[] = [
  {
    id: 'backdrop',
    label: 'Backdrop',
    description: 'Full-screen background behind the wheel.',
    keys: ['figmaWheelBackgroundImage'],
  },
  {
    id: 'wheel',
    label: 'Wheel',
    description:
      'The wheel images: background is below the segments, wheel top 1 and wheel top 2 and pointer are on top of segments.',
    keys: ['figmaWheelWheelBgImage', 'figmaWheelWheelTop1Image', 'figmaWheelWheelTop2Image', 'figmaWheelPointerImage'],
  },
  {
    id: 'headers',
    label: 'Headers',
    description: 'Header banner per state (active / success / fail).',
    keys: ['figmaWheelHeaderActiveImage', 'figmaWheelHeaderSuccessImage', 'figmaWheelHeaderFailImage'],
  },
  {
    id: 'buttons',
    label: 'Spin button',
    description: 'Idle and spinning states for the wheel button.',
    keys: ['figmaWheelButtonSpinDefaultImage', 'figmaWheelButtonSpinSpinningImage'],
  },
  {
    id: 'icons',
    label: 'Icons',
    description: 'Purchase / GC / SC coin icons on result view.',
    keys: ['figmaWheelPurchaseIconImage', 'figmaWheelGcIconImage', 'figmaWheelScIconImage'],
  },
]

const SLOT_LOOKUP = new Map(FIGMA_WHEEL_IMAGE_FIELDS.map((f) => [f.key, f] as const))

/**
 * Images tab — branches by the active configuration surface:
 *
 *  - `figma-wheel`: 13 fixed image URL slots grouped by visual role
 *                   (backdrop / wheel / headers / buttons / icons) with a
 *                   sticky "jump to" anchor nav above the groups.
 *  - `details`:     mystery-chest themes store every asset inside the
 *                   Configuration JSON blob — no separate image fields.
 *                   Shows a pointer to the Configuration tab.
 *  - `hidden`:      platform-reserved — banner replaces the tab body.
 *  - `none`:        no mini-game picked yet — empty-state cue.
 */
export const ImagesTab: FC<ImagesTabProps> = ({ branch, figmaWheel, figmaWheelErrors, onFigmaWheelChange }) => {
  if (branch === 'hidden') return <HiddenBanner />
  if (branch === 'none') return <NoMiniGamePicked />
  if (branch === 'details') return <MysteryChestImagesEmpty />
  if (figmaWheel === null) return <NoMiniGamePicked />
  return <FigmaWheelImages wheel={figmaWheel} errors={figmaWheelErrors} onChange={onFigmaWheelChange} />
}

/** Props for the Figma-wheel images sub-tab. */
interface FigmaWheelImagesProps {
  wheel: FigmaWheelInfo
  errors: FigmaWheelErrors | null
  onChange: (next: FigmaWheelInfo) => void
}

/** Renders all Figma-wheel slot groups with anchor nav. */
const FigmaWheelImages: FC<FigmaWheelImagesProps> = ({ wheel, errors, onChange }) => {
  const anchors: readonly SectionAnchor[] = SLOT_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    errorCount: countGroupErrors(g, errors),
  }))
  return (
    <EditorSection
      flushTop
      title='Icons & Images'
      subtitle='Thirteen image URL slots compose the wheel. Every URL must start with https:// — a live thumbnail confirms it resolves.'
      data-testid='rrth-tabpanel-images'
    >
      <div className={styles.tabPanelStack}>
        <SectionAnchors anchors={anchors} data-testid='rrth-images-anchors' />
        {SLOT_GROUPS.map((group) => (
          <WheelGroup key={group.id} group={group} wheel={wheel} errors={errors} onChange={onChange} />
        ))}
      </div>
    </EditorSection>
  )
}

/** Props for one rendered Figma-wheel slot group. */
interface WheelGroupProps {
  group: SlotGroup
  wheel: FigmaWheelInfo
  errors: FigmaWheelErrors | null
  onChange: (next: FigmaWheelInfo) => void
}

/** Renders one Figma-wheel slot group as an image URL grid. */
const WheelGroup: FC<WheelGroupProps> = ({ group, wheel, errors, onChange }) => (
  <ImageUrlGrid
    heading={group.label}
    description={group.description}
    anchorId={group.id}
    data-testid={`rrth-images-${group.id}`}
  >
    {group.keys.map((key) => (
      <WheelSlot
        key={String(key)}
        slotKey={key}
        value={wheel[key]}
        error={errors?.images[key] ?? null}
        onChange={(next) => onChange(patchFigmaWheelImage(wheel, key, next))}
      />
    ))}
  </ImageUrlGrid>
)

function patchFigmaWheelImage(wheel: FigmaWheelInfo, key: FigmaWheelImageKey, value: string): FigmaWheelInfo {
  return patchFigmaWheel(wheel, {
    [key]: readNullableString(value),
  })
}

/** Props for one Figma-wheel image slot URL field. */
interface WheelSlotProps {
  slotKey: FigmaWheelImageKey
  value: string | null
  error: string | null
  onChange: (next: string) => void
}

/** Renders a single image-URL slot field for a Figma-wheel slot key. */
const WheelSlot: FC<WheelSlotProps> = ({ slotKey, value, error, onChange }) => {
  const meta = SLOT_LOOKUP.get(slotKey)
  if (meta === undefined) return null
  return (
    <ImageUrlSlot
      label={meta.label}
      value={value}
      error={error ?? undefined}
      translation={{
        translationKey: `theme.${String(slotKey)}`,
        sourceValue: value ?? '',
        isUrl: true,
      }}
      onChange={onChange}
      data-testid={meta.testId}
    />
  )
}

/** Count Figma-wheel image-URL errors within a slot group. */
function countGroupErrors(g: SlotGroup, errors: FigmaWheelErrors | null): number {
  if (errors === null) return 0
  let n = 0
  for (const key of g.keys) {
    const v = errors.images[key]
    if (isPresentMessage(v)) n += 1
  }
  return n
}

/** Empty state for mystery-chest themes (assets live in Configuration). */
const MysteryChestImagesEmpty: FC = () => (
  <EditorSection
    flushTop
    title='Icons & Images'
    subtitle='Mystery-chest themes have no dedicated image fields — every asset lives inside the Configuration JSON blob.'
    data-testid='rrth-tabpanel-images'
  >
    <EmptyState data-testid='rrth-images-details-empty'>
      Switch to the Configuration tab to edit the JSON that carries image URLs, colors, and motion tuning for this
      theme.
    </EmptyState>
  </EditorSection>
)

/** Empty state shown before a mini-game type is selected. */
const NoMiniGamePicked: FC = () => (
  <EditorSection flushTop title='Icons & Images' data-testid='rrth-tabpanel-images'>
    <EmptyState data-testid='rrth-images-none'>Pick a mini-game type on the General tab to edit its images.</EmptyState>
  </EditorSection>
)

/** Banner shown when the picked mini-game type is platform-managed. */
const HiddenBanner: FC = () => (
  <EditorSection flushTop title='Icons & Images' data-testid='rrth-tabpanel-images'>
    <Banner data-testid='rrth-images-hidden' tone='info'>
      This mini-game is controlled by the platform team and cannot be configured here. Pick another mini-game type to
      design a theme.
    </Banner>
  </EditorSection>
)
