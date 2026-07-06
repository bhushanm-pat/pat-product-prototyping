import React, { useState } from 'react'
import { Input, Divider, Button } from '@/backoffice/components/ui'

/**
 * Section header with optional hint text for form sections.
 */
export const SectionHeader: React.FC<{ title: string; hint?: string }> = ({ title, hint }) => (
  <div className='flex flex-col gap-1'>
    <div className='flex flex-col gap-4'>
      <h3 className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>{title}</h3>
      <Divider variant='info' />
    </div>
    {hint && <p className='text-xs text-bo-text-muted'>{hint}</p>}
  </div>
)

export interface UrlInputWithPreviewProps {
  label: string
  value: string
  onChange: (value: string) => void
}

/**
 * URL input field with an optional image preview toggle.
 */
export const UrlInputWithPreview: React.FC<UrlInputWithPreviewProps> = ({ label, value, onChange }) => {
  const [showPreview, setShowPreview] = useState(false)

  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-center justify-between'>
        <label className='text-sm font-medium text-bo-text-primary'>{label}</label>
        {value && (
          <Button
            data-testid='template-form-components-show-preview'
            variant='link'
            size='sm'
            onClick={() => {
              setShowPreview(!showPreview)
            }}
            className='text-xs'
          >
            {showPreview ? 'Hide' : 'Preview'}
          </Button>
        )}
      </div>
      <Input
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
        }}
        placeholder='https://...'
      />
      {showPreview && value && (
        <div className='mt-2 p-2 bg-bo-gray-100 rounded border border-bo-border-default'>
          <img
            src={value}
            alt={label}
            className='max-h-24 object-contain mx-auto'
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.display = 'none'
            }}
          />
        </div>
      )}
    </div>
  )
}
