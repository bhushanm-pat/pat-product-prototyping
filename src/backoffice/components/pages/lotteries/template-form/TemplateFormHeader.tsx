import { Button } from '@/backoffice/components/ui'

interface TemplateFormHeaderProps {
  displayName: string
  isEdit: boolean
  onBack: () => void
}

/**
 * Keeps the primary back action and edit/create heading together above the tabbed form chrome.
 */
export function TemplateFormHeader({ displayName, isEdit, onBack }: TemplateFormHeaderProps) {
  return (
    <div className='flex items-center gap-4'>
      <Button
        data-testid='template-form-back'
        variant='ghost'
        onClick={onBack}
        className='text-bo-text-secondary hover:text-bo-text-primary transition-colors text-sm font-medium'
      >
        ← Back to Templates
      </Button>
      <h2 className='text-xl font-semibold text-bo-text-primary'>
        {isEdit ? `Edit Lottery: ${displayName}` : 'Add New Lottery Template'}
      </h2>
    </div>
  )
}
