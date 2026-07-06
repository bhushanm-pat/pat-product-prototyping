import React from 'react'
import { Input } from '@/backoffice/components/ui'
import { TranslatableField } from '@/backoffice/components/pages/FieldTranslationButton'
import type { FieldTranslationButtonProps } from '@/backoffice/components/pages/FieldTranslationButton'

interface ChainOfferThemeUrlFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  translation?: FieldTranslationButtonProps | null
  'data-testid'?: string
}

/**
 * Renders a chain-offer theme URL input with validation and translation affordances.
 *
 * @param props - URL field label, value, change handler, validation state, and optional translation metadata.
 * @returns The labeled URL input used by global and offer image panels.
 */
export const ChainOfferThemeUrlField: React.FC<ChainOfferThemeUrlFieldProps> = ({
  label,
  value,
  onChange,
  error,
  required,
  translation,
  'data-testid': testId,
}) => {
  const field = (
    <div className='flex flex-col gap-1'>
      <label className='text-sm font-medium text-bo-text-primary'>
        {label}
        {required && ' *'}
      </label>
      <Input
        data-testid={testId}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
        }}
        placeholder='https://...'
        className={error ? 'border-bo-danger' : ''}
      />
      {error && <span className='text-xs text-bo-danger'>{error}</span>}
    </div>
  )

  return <TranslatableField translation={translation}>{field}</TranslatableField>
}
