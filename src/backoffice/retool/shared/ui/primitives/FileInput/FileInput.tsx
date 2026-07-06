import type { ChangeEventHandler, FC } from 'react'
import styles from './FileInput.module.css'

/** Props for the shared <FileInput> primitive. */
export interface FileInputProps {
  /** Comma-separated MIME / extension filter (e.g. ".csv,text/csv"). */
  accept?: string
  /** True to allow selecting multiple files. */
  multiple?: boolean
  disabled?: boolean
  onChange: ChangeEventHandler<HTMLInputElement>
  'data-testid': string
}

/**
 * FileInput primitive — wraps a raw <input type="file"> with the project's
 * styling. The only place where a raw file input is permitted; needed for
 * CSV import flows that mirror Retool's native FileButton.
 */
export const FileInput: FC<FileInputProps> = ({ accept, multiple, disabled, onChange, 'data-testid': testid }) => (
  <input
    data-testid={testid}
    type='file'
    accept={accept}
    multiple={multiple === true}
    disabled={disabled === true}
    onChange={onChange}
    className={styles.fileInput}
  />
)
