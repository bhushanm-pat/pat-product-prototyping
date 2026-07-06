import type { FC } from 'react'
import { Checkbox, Field, FieldGrid, ImageUrlGrid, ImageUrlSlot, Input } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { PlacePuzzleTemplate } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/PlacePuzzleTemplateEditor.module.css'

/** Patch helper — avoids re-typing the `(prev) => ({ ...prev, ... })` pattern. */
type Patch = (next: Partial<PlacePuzzleTemplate>) => void

/** Props passed to every general-fields subform. */
interface SectionProps {
  value: PlacePuzzleTemplate
  errors: TemplateErrors
  onPatch: Patch
}

/** "Basics" section: name, active, homepage icon, expiry. */
export const BasicsSection: FC<SectionProps> = ({ value, errors, onPatch }) => (
  <EditorSection
    flushTop
    title='Template basics'
    subtitle='Name, expiry, publish status, and the launcher icon players see before opening the puzzle.'
    data-testid='ppt-section-basics'
  >
    <div className={styles.sectionStack}>
      <FieldGrid data-testid='ppt-basics-fields'>
        <Field label='Name' error={errors.name} slug='ppt-name'>
          <Input
            data-testid='ppt-name'
            value={value.name}
            error={errors.name}
            placeholder='e.g. Spring Treasure Puzzle'
            onChange={(e) => onPatch({ name: e.target.value })}
          />
        </Field>
        <Field
          label='Expires after'
          error={errors.expiresAfterHours}
          slug='ppt-expires-after-hours'
          hint='Hours after assignment. Wire field: expirationDurationMs.'
        >
          <Input
            data-testid='ppt-expires-after-hours'
            type='number'
            inputMode='decimal'
            value={String(value.expiresAfterHours)}
            suffix='hours'
            error={errors.expiresAfterHours}
            onChange={(e) => {
              const n = Number(e.target.value)
              onPatch({ expiresAfterHours: Number.isFinite(n) ? n : 0 })
            }}
          />
        </Field>
      </FieldGrid>
      <div className={styles.activeRow}>
        <Checkbox
          data-testid='ppt-active'
          checked={value.active}
          onChange={(e) => onPatch({ active: e.target.checked })}
          label='Active'
        />
      </div>
      <ImageUrlGrid
        heading='Launcher artwork'
        description='Required HTTPS image'
        minColumnPx={280}
        data-testid='ppt-launcher-artwork'
      >
        <ImageUrlSlot
          label='Homepage icon'
          description='Entry point'
          required
          data-testid='ppt-home-page-icon'
          value={value.homePageIcon}
          error={errors.homePageIcon}
          onChange={(next) => onPatch({ homePageIcon: next })}
        />
      </ImageUrlGrid>
    </div>
  </EditorSection>
)

/** "How to play" section: info header + instructions images. */
export const HowToPlaySection: FC<SectionProps> = ({ value, errors, onPatch }) => (
  <EditorSection
    title='How to play'
    subtitle='Instruction artwork shown before the player starts collecting pieces.'
    data-testid='ppt-section-how-to-play'
  >
    <ImageUrlGrid
      heading='Instruction surfaces'
      description='Header + how-to panel'
      minColumnPx={300}
      data-testid='ppt-how-to-play-artwork'
    >
      <ImageUrlSlot
        label='Info header image'
        description='Top banner'
        required
        data-testid='ppt-info-header-image'
        value={value.infoHeaderImage}
        error={errors.infoHeaderImage}
        onChange={(next) => onPatch({ infoHeaderImage: next })}
      />
      <ImageUrlSlot
        label='Instructions image'
        description='Wire: infoDescription'
        required
        data-testid='ppt-info-description'
        value={value.infoDescription}
        error={errors.infoDescription}
        onChange={(next) => onPatch({ infoDescription: next })}
      />
    </ImageUrlGrid>
  </EditorSection>
)

/** Overlay images section: completion + out-of-pieces. */
export const OverlayImagesSection: FC<SectionProps> = ({ value, errors, onPatch }) => (
  <EditorSection
    title='Overlay artwork'
    subtitle='Modal artwork for the win state and the get-more-pieces state.'
    data-testid='ppt-section-overlay-images'
  >
    <ImageUrlGrid
      heading='Player overlays'
      description='Shown over the puzzle board'
      minColumnPx={300}
      data-testid='ppt-overlay-artwork'
    >
      <ImageUrlSlot
        label='Completion overlay'
        description='Puzzle solved'
        required
        data-testid='ppt-won-image'
        value={value.wonImage}
        error={errors.wonImage}
        onChange={(next) => onPatch({ wonImage: next })}
      />
      <ImageUrlSlot
        label='Out-of-pieces overlay'
        description='Needs progress'
        required
        data-testid='ppt-get-more-pieces-image'
        value={value.getMorePiecesImage}
        error={errors.getMorePiecesImage}
        onChange={(next) => onPatch({ getMorePiecesImage: next })}
      />
    </ImageUrlGrid>
  </EditorSection>
)

/** Progress unit + common-background section. */
export const ProgressBackgroundSection: FC<SectionProps> = ({ value, errors, onPatch }) => (
  <EditorSection
    title='Progress unit and backgrounds'
    subtitle='Defines the reward-unit copy and whether every level shares one board background.'
    data-testid='ppt-section-progress-bg'
  >
    <div className={styles.sectionStack}>
      <FieldGrid data-testid='ppt-progress-fields'>
        <Field label='Progress unit name' error={errors.progressUnitName} slug='ppt-progress-unit-name'>
          <Input
            data-testid='ppt-progress-unit-name'
            value={value.progressUnitName}
            error={errors.progressUnitName}
            placeholder='e.g. Puzzle Piece'
            onChange={(e) => onPatch({ progressUnitName: e.target.value })}
          />
        </Field>
        <Field
          label='Use one background image for all levels'
          slug='ppt-use-common-bg'
          hint='When enabled, per-level background URLs are ignored.'
        >
          <Checkbox
            data-testid='ppt-use-common-background'
            checked={value.useCommonBackground}
            onChange={(e) => onPatch({ useCommonBackground: e.target.checked })}
            label='Apply common background'
          />
        </Field>
      </FieldGrid>
      <ImageUrlGrid
        heading='Progress artwork'
        description={
          value.useCommonBackground
            ? 'Unit icon + shared level background'
            : 'Unit icon only; backgrounds are set per level'
        }
        minColumnPx={300}
        data-testid='ppt-progress-artwork'
      >
        <ImageUrlSlot
          label='Progress unit icon'
          description='Reward atom icon'
          required
          data-testid='ppt-progress-unit-icon'
          value={value.progressUnitIcon}
          error={errors.progressUnitIcon}
          onChange={(next) => onPatch({ progressUnitIcon: next })}
        />
        {value.useCommonBackground && (
          <ImageUrlSlot
            label='Common background'
            description='All levels'
            required
            data-testid='ppt-common-background-image'
            value={value.commonBackgroundImage}
            error={errors.commonBackgroundImage}
            onChange={(next) => onPatch({ commonBackgroundImage: next })}
          />
        )}
      </ImageUrlGrid>
    </div>
  </EditorSection>
)
