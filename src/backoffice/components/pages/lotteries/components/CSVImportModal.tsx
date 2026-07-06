import React, { useState, useCallback, useRef } from 'react'
import { Button, FileInput, Table, type ColumnConfig } from '@/backoffice/components/ui'
import { Modal } from '@/backoffice/retool/shared/ui'
import type { LotteryPrizeBucket } from '@/backoffice/data/games/lotteryTypes'
import { TEMPLATE_CSV, parseCSVContent, groupRowsIntoBuckets } from './csvParsingUtils'
import type { ParsedRow, PreviewBucket } from './csvParsingUtils'
import {
  buildPrizeBucketsFromPreview,
  getCsvPreviewBucketRows,
  getCsvPreviewMeta,
  isCsvFileName,
} from './csvImportModalHelpers'

interface CSVImportModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (buckets: LotteryPrizeBucket[]) => void
  drawId: number
  drawCode: string
}

const CSV_PREVIEW_COLUMNS: ColumnConfig[] = [
  { key: 'positionRange', label: 'Positions', sortable: false },
  { key: 'displayName', label: 'Display Name', sortable: false },
  { key: 'rewards', label: 'Rewards', sortable: false },
  { key: 'status', label: 'Status', sortable: false },
]

/**
 * Renders the CSVImport Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CSVImportModal: React.FC<CSVImportModalProps> = ({ isOpen, onClose, onImport, drawId, drawCode }) => {
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([])
  const [previewBuckets, setPreviewBuckets] = useState<PreviewBucket[]>([])
  const [fileName, setFileName] = useState<string>('')
  const [parseError, setParseError] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewMeta = getCsvPreviewMeta(parsedRows, previewBuckets)
  const previewRows = getCsvPreviewBucketRows(previewBuckets)

  const parseCSV = (content: string) => {
    setParseError('')
    const result = parseCSVContent(content)

    if (result.error) {
      setParseError(result.error)
      return
    }

    setParsedRows(result.rows)
    setPreviewBuckets(groupRowsIntoBuckets(result.rows))
  }

  const handleFileSelect = useCallback((file: File) => {
    if (!isCsvFileName(file.name)) {
      setParseError('Please select a CSV file')
      return
    }

    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      parseCSV(content)
    }
    reader.onerror = () => {
      setParseError('Failed to read file')
    }
    reader.readAsText(file)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      if (e.dataTransfer.files.length === 0) {
        return
      }
      const file = e.dataTransfer.files[0]
      if (!file) return
      handleFileSelect(file)
    },
    [handleFileSelect],
  )

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [handleFileSelect],
  )

  const handleDownloadTemplate = useCallback(() => {
    const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'prize-table-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  const handleClose = useCallback(() => {
    setParsedRows([])
    setPreviewBuckets([])
    setFileName('')
    setParseError('')
    onClose()
  }, [onClose])

  const handleImport = useCallback(() => {
    if (previewMeta.totalErrors > 0) {
      return
    }

    onImport(buildPrizeBucketsFromPreview(previewBuckets, drawId, drawCode))
    handleClose()
  }, [drawCode, drawId, handleClose, onImport, previewBuckets, previewMeta.totalErrors])

  return (
    <Modal
      open={isOpen}
      onDismiss={handleClose}
      title='Import Prize Table from CSV'
      size='xl'
      data-testid='csvimport-modal'
      actions={
        <>
          <Button data-testid='csvimport-modal-close' variant='secondary' onClick={handleClose}>
            Cancel
          </Button>
          <Button
            data-testid='csvimport-modal-import'
            variant='primary'
            onClick={handleImport}
            disabled={!previewMeta.hasData || previewMeta.totalErrors > 0}
          >
            {previewMeta.importButtonLabel}
          </Button>
        </>
      }
    >
      <div className='flex flex-col gap-6'>
        {/* Header info */}
        <div className='text-sm text-bo-text-secondary'>
          Import prize buckets from a CSV file. Each row represents one reward. Rows with the same
          positionFrom/positionTo are grouped into the same bucket.
        </div>

        {/* Download Template */}
        <div className='flex items-center gap-4 p-4 bg-bo-surface-secondary rounded-lg'>
          <div className='flex-1'>
            <div className='text-sm font-medium text-bo-text-primary'>Need a template?</div>
            <div className='text-xs text-bo-text-secondary'>
              Download our CSV template with example data and all required columns.
            </div>
          </div>
          <Button data-testid='csvimport-modal-download-template' variant='secondary' onClick={handleDownloadTemplate}>
            Download Template
          </Button>
        </div>

        {/* File Upload Area */}
        <div
          data-testid='csvimport-modal-div'
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${isDragging ? 'border-bo-primary bg-bo-primary/5' : 'border-bo-border hover:border-bo-primary/50'}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <FileInput inputRef={fileInputRef} accept='.csv' className='hidden' onChange={handleFileInputChange} />
          <div className='flex flex-col items-center gap-2'>
            <svg className='w-12 h-12 text-bo-text-muted' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={1.5}
                d='M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12'
              />
            </svg>
            {fileName ? (
              <div className='text-sm font-medium text-bo-text-primary'>{fileName}</div>
            ) : (
              <>
                <div className='text-sm font-medium text-bo-text-primary'>
                  Drop your CSV file here, or click to browse
                </div>
                <div className='text-xs text-bo-text-secondary'>Supports .csv files</div>
              </>
            )}
          </div>
        </div>

        {/* Parse Error */}
        {parseError && (
          <div className='p-4 bg-bo-danger/10 border border-bo-danger/20 rounded-lg text-sm text-bo-danger'>
            {parseError}
          </div>
        )}

        {/* Preview Table */}
        {previewMeta.hasData && (
          <>
            <div className='flex items-center justify-between'>
              <h3 className='text-sm font-medium text-bo-text-primary'>{previewMeta.title}</h3>
              {previewMeta.errorLabel && (
                <span className='text-xs font-medium text-bo-danger'>{previewMeta.errorLabel}</span>
              )}
            </div>

            <div className='max-h-64 overflow-auto'>
              <Table
                columns={CSV_PREVIEW_COLUMNS}
                data={previewRows.map((bucket) => ({
                  id: bucket.key,
                  rowClassName: bucket.rowClassName,
                  positionRange: bucket.positionRange,
                  displayName: bucket.displayName,
                  rewards: (
                    <div className='flex flex-wrap gap-1'>
                      {bucket.rewardTypes.map((rewardType, rIdx) => (
                        <span
                          key={`${rewardType}-${String(rIdx)}`}
                          className='px-2 py-0.5 text-xs bg-bo-surface-secondary rounded'
                        >
                          {rewardType}
                        </span>
                      ))}
                    </div>
                  ),
                  status: bucket.isValid ? (
                    <span className='text-xs text-bo-success'>Valid</span>
                  ) : (
                    <div className='text-xs text-bo-danger'>
                      {bucket.errors.map((err) => (
                        <div key={err}>{err}</div>
                      ))}
                    </div>
                  ),
                }))}
                getRowClassName={(row) => (typeof row.rowClassName === 'string' ? row.rowClassName : undefined)}
                pageSize={previewRows.length}
                showFooter={false}
              />
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
