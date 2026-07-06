import { type ChangeEvent, type FC } from 'react'
import { cardPackCodeOptions, createEmptyCardCollectionSet } from '@/backoffice/data'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import {
  Button,
  CollapsibleCard,
  Field,
  FieldGrid,
  ImageUrlSlot,
  Input,
  Select,
  Textarea,
  type SelectOption,
} from '@/backoffice/retool/shared/ui'
import {
  CARD_LIFECYCLE_STATUS_OPTIONS,
  isCardLifecycleStatus,
} from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardLifecycleStatus'
import type {
  CardCollectionConfig,
  CardCollectionSetConfig,
  CardCollectionStatus,
  PackType,
} from '@/shared/gamification/cardCollections'
import { isPackType } from '@/shared/gamification/cardCollections'
import type { CardCollectionErrors } from './CardCollectionEditor.model'

interface SectionProps {
  value: CardCollectionConfig
  errors: CardCollectionErrors
  onChange: (patch: Partial<CardCollectionConfig>) => void
}

const PACK_OPTIONS: readonly SelectOption[] = cardPackCodeOptions()

/** Renders card-collection identity, status, owner, and season fields. */
export const GeneralSection: FC<SectionProps> = ({ value, errors, onChange }) => {
  const onText = (field: 'code' | 'name' | 'owner') => (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ [field]: event.target.value })
  }
  return (
    <EditorSection
      title='General'
      subtitle='Season identity and publishing state.'
      flushTop
      data-testid='card-collection-general'
    >
      <FieldGrid data-testid='card-collection-general-grid'>
        <Field label='Code' htmlFor='card-collection-code' error={errors.code} slug='card-collection-code'>
          <Input
            id='card-collection-code'
            data-testid='card-collection-code'
            value={value.code}
            mono
            onChange={onText('code')}
          />
        </Field>
        <Field label='Name' htmlFor='card-collection-name' error={errors.name} slug='card-collection-name'>
          <Input
            id='card-collection-name'
            data-testid='card-collection-name'
            value={value.name}
            onChange={onText('name')}
          />
        </Field>
        <Field label='Status' htmlFor='card-collection-status' slug='card-collection-status'>
          <Select
            id='card-collection-status'
            data-testid='card-collection-status'
            value={value.status}
            options={CARD_LIFECYCLE_STATUS_OPTIONS}
            onChange={(event) => {
              const status = event.target.value
              if (!isCardLifecycleStatus(status)) return
              onChange({ status })
            }}
          />
        </Field>
        <Field label='Owner' htmlFor='card-collection-owner' error={errors.owner} slug='card-collection-owner'>
          <Input
            id='card-collection-owner'
            data-testid='card-collection-owner'
            value={value.owner}
            onChange={onText('owner')}
          />
        </Field>
        <Field label='Season' htmlFor='card-collection-season' error={errors.season} slug='card-collection-season'>
          <Input
            id='card-collection-season'
            data-testid='card-collection-season'
            value={String(value.season)}
            type='number'
            min={1}
            onChange={(event) => onChange({ season: Number(event.target.value) })}
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}

/** Renders runtime date, art asset, pack, and description fields. */
export const AvailabilitySection: FC<SectionProps> = ({ value, errors, onChange }) => (
  <EditorSection
    title='Availability'
    subtitle='Runtime dates, collection art, and pack links.'
    data-testid='card-collection-availability'
  >
    <FieldGrid data-testid='card-collection-availability-grid'>
      <Field
        label='Start date'
        htmlFor='card-collection-start-date'
        error={errors.dates}
        slug='card-collection-start-date'
      >
        <Input
          id='card-collection-start-date'
          data-testid='card-collection-start-date'
          value={value.startDate}
          type='date'
          onChange={(event) => onChange({ startDate: event.target.value })}
        />
      </Field>
      <Field label='End date' htmlFor='card-collection-end-date' error={errors.dates} slug='card-collection-end-date'>
        <Input
          id='card-collection-end-date'
          data-testid='card-collection-end-date'
          value={value.endDate}
          type='date'
          onChange={(event) => onChange({ endDate: event.target.value })}
        />
      </Field>
      <Field label='Banner image' htmlFor='card-collection-banner-image' slug='card-collection-banner-image'>
        <Input
          id='card-collection-banner-image'
          data-testid='card-collection-banner-image'
          value={value.bannerImage}
          onChange={(event) => onChange({ bannerImage: event.target.value })}
        />
      </Field>
      <Field label='Card back' htmlFor='card-collection-card-back' slug='card-collection-card-back'>
        <Input
          id='card-collection-card-back'
          data-testid='card-collection-card-back'
          value={value.cardBack}
          onChange={(event) => onChange({ cardBack: event.target.value })}
        />
      </Field>
      <Field label='Enabled packs' htmlFor='card-collection-pack-codes' slug='card-collection-pack-codes'>
        <Select
          id='card-collection-pack-codes'
          data-testid='card-collection-pack-codes'
          value={value.packCodes[0] ?? ''}
          options={PACK_OPTIONS}
          placeholder='Add first pack'
          onChange={(event) => {
            const packType = event.target.value
            onChange({ packCodes: isPackType(packType) ? [packType] : [] })
          }}
        />
      </Field>
      <Field label='Description' htmlFor='card-collection-description' slug='card-collection-description'>
        <Textarea
          id='card-collection-description'
          data-testid='card-collection-description'
          rows={3}
          value={value.description}
          onChange={(event) => onChange({ description: event.target.value })}
        />
      </Field>
    </FieldGrid>
  </EditorSection>
)

/** Renders album set rows and add/remove controls. */
export const SetsSection: FC<SectionProps> = ({ value, errors, onChange }) => {
  const updateSet = (index: number, patch: Partial<CardCollectionSetConfig>): void => {
    onChange({ sets: value.sets.map((set, i) => (i === index ? { ...set, ...patch } : set)) })
  }
  const addSet = (): void => {
    onChange({ sets: [...value.sets, createEmptyCardCollectionSet(value.sets.length)] })
  }
  const removeSet = (index: number): void => {
    onChange({ sets: value.sets.filter((_, i) => i !== index) })
  }
  return (
    <EditorSection
      title='Sets'
      subtitle='Album groups shown in player card collections.'
      data-testid='card-collection-sets'
      actions={
        <Button data-testid='card-collection-add-set' variant='ghost' size='sm' onClick={addSet}>
          + Add set
        </Button>
      }
    >
      {errors.sets !== undefined && (
        <Field label='Required' error={errors.sets} slug='card-collection-set-required'>
          <Input data-testid='card-collection-set-required' value='' error={errors.sets} readOnly />
        </Field>
      )}
      {value.sets.map((set, index) => {
        const setErrors = errors.perSet.get(index)
        const slug = `card-collection-set-${String(index)}`
        const hasSetError =
          setErrors !== undefined &&
          (setErrors.code !== undefined || setErrors.name !== undefined || setErrors.image !== undefined)
        const rowTitle = `Set ${String(index + 1)}: ${set.name.length > 0 ? set.name : set.code || 'New set'}`
        const rowSummary = `${set.code.length > 0 ? set.code : 'No code'} | ${String(set.cardCount)} cards`
        return (
          <CollapsibleCard
            key={`${set.code}-${String(index)}`}
            title={rowTitle}
            summary={rowSummary}
            hasError={hasSetError}
            errorText='Fix required set fields'
            defaultOpen={index < 3}
            data-testid={slug}
          >
            <FieldGrid data-testid={`${slug}-grid`}>
              <Field label='Set code' error={setErrors?.code} slug={`${slug}-code`}>
                <Input
                  data-testid={`${slug}-code`}
                  value={set.code}
                  error={setErrors?.code}
                  mono
                  onChange={(event) => updateSet(index, { code: event.target.value })}
                />
              </Field>
              <Field label='Name' error={setErrors?.name} slug={`${slug}-name`}>
                <Input
                  data-testid={`${slug}-name`}
                  value={set.name}
                  error={setErrors?.name}
                  onChange={(event) => updateSet(index, { name: event.target.value })}
                />
              </Field>
              <ImageUrlSlot
                label='Icon image'
                value={set.image}
                error={setErrors?.image}
                thumbSizePx={44}
                placeholder='/assets/images/...'
                onChange={(next) => updateSet(index, { image: next })}
                data-testid={`${slug}-image`}
              />
              <ImageUrlSlot
                label='Header image'
                value={set.headerImage}
                thumbSizePx={44}
                placeholder='/assets/images/...'
                onChange={(next) => updateSet(index, { headerImage: next })}
                data-testid={`${slug}-header-image`}
              />
              <Field label='Cards' slug={`${slug}-card-count`}>
                <Input
                  data-testid={`${slug}-card-count`}
                  value={String(set.cardCount)}
                  type='number'
                  min={1}
                  onChange={(event) => updateSet(index, { cardCount: Number(event.target.value) })}
                />
              </Field>
              <Field label='Remove' slug={`${slug}-remove`}>
                <Button
                  data-testid={`${slug}-remove`}
                  variant='danger'
                  size='sm'
                  disabled={value.sets.length <= 1}
                  onClick={() => removeSet(index)}
                >
                  Remove
                </Button>
              </Field>
            </FieldGrid>
          </CollapsibleCard>
        )
      })}
    </EditorSection>
  )
}
