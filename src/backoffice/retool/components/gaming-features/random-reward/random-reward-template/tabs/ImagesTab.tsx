import { ImageUrlGrid, ImageUrlSlot, type SectionAnchor, SectionAnchors } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/RandomRewardTemplateEditor.module.css'
import type { RandomRewardTemplate } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'

/** Props for the Images tab. */
export interface ImagesTabProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

/** Keys of the template URL fields managed by the Images tab. */
type UrlKey =
  | 'iconSmallClosed'
  | 'iconLargeClosed'
  | 'iconSmallOpen'
  | 'iconLargeOpen'
  | 'shopIconSmall'
  | 'shopIconLarge'
  | 'rewardDrawerIconSmall'
  | 'rewardDrawerIconLarge'

type ImagePatch = Partial<Pick<RandomRewardTemplate, UrlKey>>

/** Per-row config (which URL field, label, testid slug, description). */
interface RowConfig {
  key: UrlKey
  label: string
  slug: string
  description: string
}

/** Group buckets shown on the Images tab (chest / shop / drawer). */
type GroupId = 'chest' | 'shop' | 'drawer'

/** Group config — anchor id, header copy, and the rows it contains. */
interface GroupConfig {
  id: GroupId
  label: string
  description: string
  rows: readonly RowConfig[]
}

const GROUPS: readonly GroupConfig[] = [
  {
    id: 'chest',
    label: 'Chest icons',
    description:
      'Shown on the chest / wheel widget itself. Closed and open variants are swapped when the player opens the reward.',
    rows: [
      {
        key: 'iconSmallClosed',
        label: 'Closed — small',
        slug: 'icon-small-closed',
        description: 'Compact list view, inventory.',
      },
      {
        key: 'iconLargeClosed',
        label: 'Closed — large',
        slug: 'icon-large-closed',
        description: 'Hero art on the chest page.',
      },
      {
        key: 'iconSmallOpen',
        label: 'Open — small',
        slug: 'icon-small-open',
        description: 'Opened state, compact variant.',
      },
      {
        key: 'iconLargeOpen',
        label: 'Open — large',
        slug: 'icon-large-open',
        description: 'Opened state, hero after redeem.',
      },
    ],
  },
  {
    id: 'shop',
    label: 'Shop icons',
    description: 'Used when the campaign surfaces in the in-game shop.',
    rows: [
      {
        key: 'shopIconSmall',
        label: 'Shop — small',
        slug: 'shop-icon-small',
        description: 'Shop list cell.',
      },
      {
        key: 'shopIconLarge',
        label: 'Shop — large',
        slug: 'shop-icon-large',
        description: 'Shop detail page banner.',
      },
    ],
  },
  {
    id: 'drawer',
    label: 'Drawer icons',
    description: 'Used when the campaign surfaces in the rewards drawer.',
    rows: [
      {
        key: 'rewardDrawerIconSmall',
        label: 'Drawer — small',
        slug: 'drawer-icon-small',
        description: 'Inline drawer cell.',
      },
      {
        key: 'rewardDrawerIconLarge',
        label: 'Drawer — large',
        slug: 'drawer-icon-large',
        description: 'Drawer expanded view.',
      },
    ],
  },
]

/**
 * Icons & Images tab — eight icon URL fields grouped by surface (chest /
 * shop / drawer). Mirrors prod `RandomRewardsTemplatesEditFormImages` which
 * is icon-only (terms URL lives in the Availability tab).
 */
export const ImagesTab: FC<ImagesTabProps> = ({ value, errors, onChange }) => {
  const anchors: readonly SectionAnchor[] = GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    errorCount: countGroupErrors(g, errors),
  }))
  return (
    <EditorSection
      flushTop
      title='Icons & Images'
      subtitle='Every icon must be an https:// URL. Previews appear alongside each field when the URL resolves.'
      data-testid='rrt-tabpanel-images'
    >
      <div className={styles.tabPanelStack}>
        <SectionAnchors anchors={anchors} data-testid='rrt-images-anchors' />
        {GROUPS.map((group) => (
          <ImageGroup key={group.id} group={group} value={value} errors={errors} onChange={onChange} />
        ))}
      </div>
    </EditorSection>
  )
}

/** Props for one rendered image group on the Images tab. */
interface ImageGroupProps {
  group: GroupConfig
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

/** Renders one group of icon URL fields with previews and validation. */
const ImageGroup: FC<ImageGroupProps> = ({ group, value, errors, onChange }) => (
  <ImageUrlGrid
    heading={group.label}
    description={group.description}
    anchorId={group.id}
    data-testid={`rrt-images-${group.id}`}
  >
    {group.rows.map((row) => (
      <ImageUrlSlot
        key={row.key}
        label={row.label}
        description={row.description}
        value={value[row.key]}
        error={errors[row.key]}
        translation={{
          translationKey: `template.${row.key}`,
          sourceValue: value[row.key] ?? '',
          isUrl: true,
        }}
        onChange={(next) => onChange(buildImagePatch(row.key, next))}
        data-testid={`rrt-${row.slug}`}
      />
    ))}
  </ImageUrlGrid>
)

/** Build a typed patch for one image URL field. */
function buildImagePatch(key: UrlKey, next: string | null): ImagePatch {
  switch (key) {
    case 'iconSmallClosed':
      return { iconSmallClosed: next }
    case 'iconLargeClosed':
      return { iconLargeClosed: next }
    case 'iconSmallOpen':
      return { iconSmallOpen: next }
    case 'iconLargeOpen':
      return { iconLargeOpen: next }
    case 'shopIconSmall':
      return { shopIconSmall: next }
    case 'shopIconLarge':
      return { shopIconLarge: next }
    case 'rewardDrawerIconSmall':
      return { rewardDrawerIconSmall: next }
    case 'rewardDrawerIconLarge':
      return { rewardDrawerIconLarge: next }
  }
}

/** Count URL validation errors within an Images tab group. */
function countGroupErrors(g: GroupConfig, errors: TemplateErrors): number {
  let n = 0
  for (const row of g.rows) {
    const v = errors[row.key]
    if (isPresentMessage(v)) n += 1
  }
  return n
}
