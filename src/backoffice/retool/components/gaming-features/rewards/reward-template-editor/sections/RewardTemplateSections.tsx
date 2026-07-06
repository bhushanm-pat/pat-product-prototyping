import { EditorSection } from '@/backoffice/retool/shared/editor'
import {
  RewardPicker,
  type BundleErrors,
  type Reward,
  type RewardBundle,
  type RewardPickerConfig,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import { Badge, Banner, Checkbox, CounterHint, Field, Input } from '@/backoffice/retool/shared/ui'
import { type FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/rewards/reward-template-editor/RewardTemplateEditor.module.css'

const NAME_MAX = 100
const NAME_COUNTER_WARN = 85

/** Props for the General section (name + status toggles). */
interface GeneralSectionProps {
  bundle: RewardBundle
  errors: BundleErrors
  onChange: (patch: Partial<RewardBundle>) => void
}

/** Bundle name field plus Active and Claimed-externally toggles. */
export const GeneralSection: FC<GeneralSectionProps> = ({ bundle, errors, onChange }) => (
  <EditorSection
    flushTop
    title='General'
    subtitle='Name this bundle and control its availability in the catalog.'
    data-testid='editor-section-general'
  >
    <Field
      label='Name'
      error={errors.name}
      slug='bundle-name'
      hint={
        <CounterHint
          length={bundle.name.length}
          max={NAME_MAX}
          warnAt={NAME_COUNTER_WARN}
          helper='Shown to editors and support agents; not user-facing.'
          data-testid='bundle-name-counter'
        />
      }
    >
      <Input
        data-testid='bundle-name'
        value={bundle.name}
        placeholder='e.g. Welcome Bonus Pack'
        error={errors.name}
        maxLength={NAME_MAX + 10}
        onChange={(e) => onChange({ name: e.target.value })}
      />
    </Field>
    <div className={styles.statusSection}>
      <h4 className={styles.statusHeading}>Status</h4>
      <div className={styles.toggleRow}>
        <Checkbox
          data-testid='bundle-active'
          label='Active'
          checked={bundle.active}
          onChange={(e) => onChange({ active: e.target.checked })}
        />
        <span className={styles.toggleDescription}>
          Inactive templates stay in the catalog but cannot be assigned to new offers or campaigns.
        </span>
      </div>
      <div className={styles.toggleRow}>
        <Checkbox
          data-testid='bundle-claimed-externally'
          label='Claimed externally'
          checked={bundle.claimedExternally}
          onChange={(e) => onChange({ claimedExternally: e.target.checked })}
        />
        <span className={styles.toggleDescription}>
          Grant is delivered by an external system. Our platform only records the entitlement; no payout runs on save.
        </span>
      </div>
    </div>
  </EditorSection>
)

/** Props for the Rewards section hosting the shared RewardPicker. */
interface RewardsSectionProps {
  bundle: RewardBundle
  errors: BundleErrors
  pickerConfig: RewardPickerConfig
  onRewardsChange: (rewards: Reward[]) => void
}

/** Reward-list editor section with count chip, list-error banner, and picker. */
export const RewardsSection: FC<RewardsSectionProps> = ({ bundle, errors, pickerConfig, onRewardsChange }) => {
  const count = bundle.rewards.length
  const tone = count === 0 ? 'warning' : 'success'
  const listErr = errors.rewards.list
  const hasListErr = listErr !== undefined && listErr.length > 0
  return (
    <EditorSection
      title='Rewards'
      subtitle='Each reward added here is granted together when the bundle is claimed.'
      data-testid='editor-section-rewards'
      actions={
        <span className={styles.rewardsCardHeader} data-testid='rewards-card-header'>
          <Badge tone={tone} data-testid='rewards-count-chip'>
            {count === 0 ? 'No rewards yet' : `${String(count)} reward${count === 1 ? '' : 's'}`}
          </Badge>
        </span>
      }
    >
      {hasListErr && (
        <Banner tone='warning' data-testid='rewards-banner'>
          {listErr}
        </Banner>
      )}
      <RewardPicker value={bundle.rewards} onChange={onRewardsChange} errors={errors.rewards} config={pickerConfig} />
    </EditorSection>
  )
}
