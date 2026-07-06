import React from 'react'
import { Divider } from '@/backoffice/components/ui'

/**
 * Renders the Section Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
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

/**
 * Renders the Detail Field mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DetailField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className='flex flex-col gap-1'>
    <span className='text-xs font-medium text-bo-text-secondary'>{label}</span>
    <span className='text-sm text-bo-text-primary'>{value}</span>
  </div>
)
