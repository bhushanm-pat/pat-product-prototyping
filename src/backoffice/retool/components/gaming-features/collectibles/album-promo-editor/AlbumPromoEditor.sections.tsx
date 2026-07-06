import type { FC } from 'react'
import { albumFactsForPromo } from '@/backoffice/data'
import styles from '@/backoffice/retool/components/gaming-features/collectibles/album-promo-editor/AlbumPromoEditor.module.css'
import {
  ALBUM_PROMO_TYPE_OPTIONS,
  isAlbumPromoType,
} from '@/backoffice/retool/components/gaming-features/collectibles/shared/albumPromoUi'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import {
  Button,
  DateTimeInput,
  Field,
  FieldGrid,
  Input,
  Select,
  type SelectOption,
} from '@/backoffice/retool/shared/ui'
import {
  PROMO_PARAM_BOUNDS,
  getPromoEffectCopy,
  type AlbumPromoConfig,
  type AlbumPromoStatus,
  type AlbumPromoType,
} from '@/shared/gamification/albumPromos'
import { CARD_COLLECTION_CONFIGS } from '@/shared/gamification/cardCollections'
import type { PromoEditorErrors } from './AlbumPromoEditor.model'

interface SectionProps {
  value: AlbumPromoConfig
  errors: PromoEditorErrors
  locked: boolean
  onChange: (patch: Partial<AlbumPromoConfig>) => void
}

interface WindowSectionProps extends SectionProps {
  status: AlbumPromoStatus
  onEndNow: () => void
}

const DRAFT_OPTIONS: readonly SelectOption[] = [
  { value: 'draft', label: 'Draft (manual gate)' },
  { value: 'ready', label: 'Ready (status follows window)' },
]

const ALBUM_OPTIONS: readonly SelectOption[] = CARD_COLLECTION_CONFIGS.map((config) => ({
  value: config.code,
  label: `${config.name} (S${String(config.season)})`,
}))

const LOCK_EXPLAINER_ID = 'album-promo-lock-explainer'

/** Renders promo type, target, effect, owner, and draft gate fields. */
export const GeneralSection: FC<SectionProps> = ({ value, errors, locked, onChange }) => {
  const setCodes: readonly string[] = albumFactsForPromo(value.albumCode)?.setCodes ?? []
  const setOptions: readonly SelectOption[] = setCodes.map((code) => ({ value: code, label: code }))
  const bounds = PROMO_PARAM_BOUNDS[value.type]
  return (
    <EditorSection
      title='Event'
      subtitle='Type, target, and effect. Locked while the event is live.'
      flushTop
      data-testid='album-promo-general'
    >
      <fieldset
        className={styles.lockable}
        disabled={locked}
        aria-describedby={locked ? LOCK_EXPLAINER_ID : undefined}
        data-testid='album-promo-lockable'
      >
        {locked && (
          <p id={LOCK_EXPLAINER_ID} className={styles.lockNote} data-testid='album-promo-lock-note'>
            Live event — type, target, effect, and start are locked while players see the countdown. You can end it
            early below; an extension must be a new promo.
          </p>
        )}
        <FieldGrid data-testid='album-promo-general-grid'>
          <Field label='Code' htmlFor='album-promo-code' error={errors.code} slug='album-promo-code'>
            <Input
              id='album-promo-code'
              data-testid='album-promo-code'
              value={value.code}
              mono
              onChange={(event) => onChange({ code: event.target.value })}
            />
          </Field>
          <Field label='Name' htmlFor='album-promo-name' error={errors.name} slug='album-promo-name'>
            <Input
              id='album-promo-name'
              data-testid='album-promo-name'
              value={value.name}
              onChange={(event) => onChange({ name: event.target.value })}
            />
          </Field>
          <Field label='Type' htmlFor='album-promo-type' slug='album-promo-type'>
            <Select
              id='album-promo-type'
              data-testid='album-promo-type'
              value={value.type}
              options={ALBUM_PROMO_TYPE_OPTIONS}
              onChange={(event) => {
                const type = event.target.value
                if (!isAlbumPromoType(type)) return
                onChange({ type, param: PROMO_PARAM_BOUNDS[type].min, setCode: undefined })
              }}
            />
          </Field>
          <Field label='Collection' htmlFor='album-promo-album' error={errors.albumCode} slug='album-promo-album'>
            <Select
              id='album-promo-album'
              data-testid='album-promo-album'
              value={value.albumCode}
              options={ALBUM_OPTIONS}
              placeholder='Pick a collection'
              onChange={(event) => onChange({ albumCode: event.target.value, setCode: undefined })}
            />
          </Field>
          {value.type === 'spotlight-set' && (
            <Field label='Spotlight set' htmlFor='album-promo-set' error={errors.setCode} slug='album-promo-set'>
              <Select
                id='album-promo-set'
                data-testid='album-promo-set'
                value={value.setCode ?? ''}
                options={setOptions}
                placeholder='Pick a set'
                onChange={(event) => onChange({ setCode: event.target.value })}
              />
            </Field>
          )}
          <Field label={bounds.label} htmlFor='album-promo-param' error={errors.param} slug='album-promo-param'>
            <Input
              id='album-promo-param'
              data-testid='album-promo-param'
              value={String(value.param)}
              type='number'
              min={bounds.min}
              max={bounds.max}
              onChange={(event) => onChange({ param: Number(event.target.value) })}
            />
          </Field>
          <Field label='Owner' htmlFor='album-promo-owner' error={errors.owner} slug='album-promo-owner'>
            <Input
              id='album-promo-owner'
              data-testid='album-promo-owner'
              value={value.owner}
              onChange={(event) => onChange({ owner: event.target.value })}
            />
          </Field>
          <Field label='Gate' htmlFor='album-promo-draft' slug='album-promo-draft'>
            <Select
              id='album-promo-draft'
              data-testid='album-promo-draft'
              value={value.draft ? 'draft' : 'ready'}
              options={DRAFT_OPTIONS}
              onChange={(event) => onChange({ draft: event.target.value === 'draft' })}
            />
          </Field>
        </FieldGrid>
      </fieldset>
    </EditorSection>
  )
}

/** Renders promo start/end controls and the live end-now action. */
export const WindowSection: FC<WindowSectionProps> = ({ value, errors, locked, status, onChange, onEndNow }) => (
  <EditorSection
    title='Window'
    subtitle='When the event runs. Countdowns players see derive from these times.'
    data-testid='album-promo-window'
  >
    <FieldGrid data-testid='album-promo-window-grid'>
      <Field label='Starts' htmlFor='album-promo-starts' error={errors.window} slug='album-promo-starts'>
        <DateTimeInput
          data-testid='album-promo-starts'
          value={value.startsAt.length > 0 ? value.startsAt : null}
          disabled={locked}
          onChange={(next) => onChange({ startsAt: next ?? '' })}
        />
      </Field>
      <Field
        label='Ends'
        htmlFor='album-promo-ends'
        error={errors.endsAtExtended ?? errors.window}
        slug='album-promo-ends'
      >
        <DateTimeInput
          data-testid='album-promo-ends'
          value={value.endsAt.length > 0 ? value.endsAt : null}
          onChange={(next) => onChange({ endsAt: next ?? '' })}
        />
      </Field>
    </FieldGrid>
    {status === 'live' && (
      <Button type='button' variant='danger' size='sm' data-testid='album-promo-end-now' onClick={onEndNow}>
        End now
      </Button>
    )}
  </EditorSection>
)

/** Renders generated player-facing promo copy. */
export const PreviewSection: FC<{ value: AlbumPromoConfig }> = ({ value }) => (
  <EditorSection
    title='Player copy'
    subtitle='Generated from the configuration — authors cannot overstate an effect.'
    data-testid='album-promo-preview'
  >
    <p className={styles.copyPreview} data-testid='album-promo-copy-preview'>
      {getPromoEffectCopy(value)}
    </p>
  </EditorSection>
)
