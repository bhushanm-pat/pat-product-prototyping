import { type ChangeEvent, type FC } from 'react'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { Field, FieldGrid, Input, Select, Textarea, type SelectOption } from '@/backoffice/retool/shared/ui'
import {
  CARD_LIFECYCLE_STATUS_OPTIONS,
  isCardLifecycleStatus,
} from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardLifecycleStatus'
import {
  getCardPackOptions,
  isPackType,
  type CardPackConfig,
  type CardPackStatus,
  type PackType,
  type StarProbabilities,
} from '@/shared/gamification/cardCollections'
import { probabilityTotal, type CardPackErrors } from './CardPackEditor.model'

interface SectionProps {
  value: CardPackConfig
  errors: CardPackErrors
  onChange: (patch: Partial<CardPackConfig>) => void
}

const PACK_TYPE_OPTIONS: readonly SelectOption[] = getCardPackOptions()

/** Renders card-pack identity, lifecycle, owner, and reward mapping fields. */
export const GeneralSection: FC<SectionProps> = ({ value, errors, onChange }) => {
  const onText = (field: 'displayName' | 'owner' | 'collectionCode') => (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ [field]: event.target.value })
  }
  return (
    <EditorSection
      title='General'
      subtitle='Pack identity, ownership, and publishing state.'
      flushTop
      data-testid='card-pack-general'
    >
      <FieldGrid data-testid='card-pack-general-grid'>
        <Field label='Code' htmlFor='card-pack-code' error={errors.code} slug='card-pack-code'>
          <Select
            id='card-pack-code'
            data-testid='card-pack-code'
            value={value.code}
            options={PACK_TYPE_OPTIONS}
            onChange={(event) => {
              const packType = event.target.value
              if (!isPackType(packType)) return
              onChange({ code: packType, type: packType })
            }}
          />
        </Field>
        <Field label='Name' htmlFor='card-pack-name' error={errors.displayName} slug='card-pack-name'>
          <Input
            id='card-pack-name'
            data-testid='card-pack-name'
            value={value.displayName}
            onChange={onText('displayName')}
          />
        </Field>
        <Field label='Status' htmlFor='card-pack-status' slug='card-pack-status'>
          <Select
            id='card-pack-status'
            data-testid='card-pack-status'
            value={value.status}
            options={CARD_LIFECYCLE_STATUS_OPTIONS}
            onChange={(event) => {
              const status = event.target.value
              if (!isCardLifecycleStatus(status)) return
              onChange({ status })
            }}
          />
        </Field>
        <Field label='Owner' htmlFor='card-pack-owner' error={errors.owner} slug='card-pack-owner'>
          <Input id='card-pack-owner' data-testid='card-pack-owner' value={value.owner} onChange={onText('owner')} />
        </Field>
        <Field
          label='Collection code'
          htmlFor='card-pack-collection-code'
          error={errors.collectionCode}
          slug='card-pack-collection-code'
        >
          <Input
            id='card-pack-collection-code'
            data-testid='card-pack-collection-code'
            value={value.collectionCode}
            mono
            onChange={onText('collectionCode')}
          />
        </Field>
        <Field label='Reward code' htmlFor='card-pack-reward-code' slug='card-pack-reward-code'>
          <Input
            id='card-pack-reward-code'
            data-testid='card-pack-reward-code'
            value={value.rewardCode}
            mono
            onChange={(event) => onChange({ rewardCode: event.target.value })}
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}

/** Renders draw rule, price, art, guarantee, and description fields. */
export const DrawSection: FC<SectionProps> = ({ value, errors, onChange }) => (
  <EditorSection
    title='Draw Rules'
    subtitle='Cards per pack, probabilities, and guarantees.'
    data-testid='card-pack-draw-rules'
  >
    <FieldGrid data-testid='card-pack-draw-rules-grid'>
      <Field label='Pack image' htmlFor='card-pack-image' error={errors.image} slug='card-pack-image'>
        <Input
          id='card-pack-image'
          data-testid='card-pack-image'
          value={value.image}
          onChange={(event) => onChange({ image: event.target.value })}
        />
      </Field>
      <Field label='Cards per pack' htmlFor='card-pack-card-count' error={errors.cardCount} slug='card-pack-card-count'>
        <Input
          id='card-pack-card-count'
          data-testid='card-pack-card-count'
          value={String(value.cardCount)}
          type='number'
          min={1}
          onChange={(event) => onChange({ cardCount: Number(event.target.value) })}
        />
      </Field>
      <Field label='Star price' htmlFor='card-pack-star-price' slug='card-pack-star-price'>
        <Input
          id='card-pack-star-price'
          data-testid='card-pack-star-price'
          value={value.starPrice === null ? '' : String(value.starPrice)}
          type='number'
          min={0}
          onChange={(event) =>
            onChange({ starPrice: event.target.value.length === 0 ? null : Number(event.target.value) })
          }
        />
      </Field>
      <Field label='Minimum star' htmlFor='card-pack-guaranteed-min-star' slug='card-pack-guaranteed-min-star'>
        <Input
          id='card-pack-guaranteed-min-star'
          data-testid='card-pack-guaranteed-min-star'
          value={String(value.guaranteedMinStar)}
          type='number'
          min={0}
          max={5}
          onChange={(event) => onChange({ guaranteedMinStar: Number(event.target.value) })}
        />
      </Field>
      <Field label='Guaranteed new' htmlFor='card-pack-guaranteed-new-cards' slug='card-pack-guaranteed-new-cards'>
        <Input
          id='card-pack-guaranteed-new-cards'
          data-testid='card-pack-guaranteed-new-cards'
          value={String(value.guaranteedNewCards)}
          type='number'
          min={0}
          onChange={(event) => onChange({ guaranteedNewCards: Number(event.target.value) })}
        />
      </Field>
      <Field label='Description' htmlFor='card-pack-description' slug='card-pack-description'>
        <Textarea
          id='card-pack-description'
          data-testid='card-pack-description'
          rows={3}
          value={value.description}
          onChange={(event) => onChange({ description: event.target.value })}
        />
      </Field>
    </FieldGrid>
  </EditorSection>
)

/** Renders star-probability controls with a live total. */
export const ProbabilitySection: FC<SectionProps> = ({ value, errors, onChange }) => {
  const updateProbability = (key: keyof StarProbabilities, raw: string): void => {
    onChange({ probabilities: { ...value.probabilities, [key]: Number(raw) } })
  }
  return (
    <EditorSection
      title='Probability Table'
      subtitle={`Current total: ${probabilityTotal(value.probabilities).toFixed(3)}`}
      data-testid='card-pack-probabilities'
    >
      <FieldGrid data-testid='card-pack-probabilities-grid'>
        <Field label='1 star' error={errors.probabilities} slug='card-pack-probability-star1'>
          <Input
            data-testid='card-pack-probability-star1'
            value={String(value.probabilities.star1)}
            type='number'
            step='0.01'
            min={0}
            max={1}
            onChange={(event) => updateProbability('star1', event.target.value)}
          />
        </Field>
        <Field label='2 star' error={errors.probabilities} slug='card-pack-probability-star2'>
          <Input
            data-testid='card-pack-probability-star2'
            value={String(value.probabilities.star2)}
            type='number'
            step='0.01'
            min={0}
            max={1}
            onChange={(event) => updateProbability('star2', event.target.value)}
          />
        </Field>
        <Field label='3 star' error={errors.probabilities} slug='card-pack-probability-star3'>
          <Input
            data-testid='card-pack-probability-star3'
            value={String(value.probabilities.star3)}
            type='number'
            step='0.01'
            min={0}
            max={1}
            onChange={(event) => updateProbability('star3', event.target.value)}
          />
        </Field>
        <Field label='4 star' error={errors.probabilities} slug='card-pack-probability-star4'>
          <Input
            data-testid='card-pack-probability-star4'
            value={String(value.probabilities.star4)}
            type='number'
            step='0.01'
            min={0}
            max={1}
            onChange={(event) => updateProbability('star4', event.target.value)}
          />
        </Field>
        <Field label='5 star' error={errors.probabilities} slug='card-pack-probability-star5'>
          <Input
            data-testid='card-pack-probability-star5'
            value={String(value.probabilities.star5)}
            type='number'
            step='0.01'
            min={0}
            max={1}
            onChange={(event) => updateProbability('star5', event.target.value)}
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}
