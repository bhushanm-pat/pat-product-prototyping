import React from 'react'
import { cn } from '@/backoffice/theme'

interface FileInputProps {
  accept?: string
  className?: string
  id?: string
  inputRef?: React.RefObject<HTMLInputElement | null>
  onChange?: React.ChangeEventHandler<HTMLInputElement>
}

/**
 * Wraps file selection in the backoffice form primitive boundary.
 */
export const FileInput: React.FC<FileInputProps> = ({ accept, className, id, inputRef, onChange }) => {
  const generatedId = React.useId()

  return (
    <input
      ref={inputRef}
      id={id || generatedId}
      type='file'
      accept={accept}
      className={cn(className)}
      onChange={onChange}
    />
  )
}
