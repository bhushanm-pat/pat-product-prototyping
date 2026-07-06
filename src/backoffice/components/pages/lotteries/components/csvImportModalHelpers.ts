import type { LotteryPrizeBucket } from '@/backoffice/data/games/lotteryTypes'
import type { ParsedRow, PreviewBucket } from './csvParsingUtils'

export interface CsvPreviewMeta {
  hasData: boolean
  totalErrors: number
  title: string
  errorLabel: string | null
  importButtonLabel: string
}

export interface CsvPreviewBucketRow {
  key: string
  positionRange: string
  displayName: string
  rewardTypes: string[]
  errors: string[]
  rowClassName: string
  isValid: boolean
}

export interface BuildPrizeBucketOptions {
  nowMs: () => number
  timestamp: () => string
}

const defaultBuildOptions = (): BuildPrizeBucketOptions => ({
  nowMs: Date.now,
  timestamp: () => new Date().toISOString(),
})

/**
 * Preserves legacy CSV extension validation for selected files.
 */
export function isCsvFileName(fileName: string): boolean {
  return fileName.endsWith('.csv')
}

/**
 * Builds preview summary labels for the CSV import modal.
 */
export function getCsvPreviewMeta(
  parsedRows: readonly ParsedRow[],
  previewBuckets: readonly PreviewBucket[],
): CsvPreviewMeta {
  const totalErrors = previewBuckets.reduce((sum, bucket) => sum + bucket.errors.length, 0)

  return {
    hasData: previewBuckets.length > 0,
    totalErrors,
    title: `Preview (${String(previewBuckets.length)} buckets, ${String(parsedRows.length)} rewards)`,
    errorLabel: totalErrors > 0 ? `${String(totalErrors)} validation error${totalErrors !== 1 ? 's' : ''}` : null,
    importButtonLabel: `Import ${String(previewBuckets.length)} Bucket${previewBuckets.length !== 1 ? 's' : ''}`,
  }
}

/**
 * Builds display rows for CSV preview buckets.
 */
export function getCsvPreviewBucketRows(previewBuckets: readonly PreviewBucket[]): CsvPreviewBucketRow[] {
  return previewBuckets.map((bucket) => ({
    key: `${String(bucket.positionFrom)}-${String(bucket.positionTo)}`,
    positionRange:
      bucket.positionFrom === bucket.positionTo
        ? `#${String(bucket.positionFrom)}`
        : `#${String(bucket.positionFrom)} - #${String(bucket.positionTo)}`,
    displayName: bucket.displayName,
    rewardTypes: bucket.rewards.map((reward) => reward.type),
    errors: bucket.errors,
    rowClassName: bucket.errors.length > 0 ? 'bg-bo-danger/5' : '',
    isValid: bucket.errors.length === 0,
  }))
}

/**
 * Converts validated preview buckets into mock lottery prize bucket records.
 */
export function buildPrizeBucketsFromPreview(
  previewBuckets: readonly PreviewBucket[],
  drawId: number,
  drawCode: string,
  options: BuildPrizeBucketOptions = defaultBuildOptions(),
): LotteryPrizeBucket[] {
  return previewBuckets.map((bucket, index) => ({
    id: options.nowMs() + index,
    code: `BUCKET_${String(bucket.positionFrom)}_${String(bucket.positionTo)}`,
    drawId,
    drawCode,
    positionFrom: bucket.positionFrom,
    positionTo: bucket.positionTo,
    displayName: bucket.displayName,
    rewards: bucket.rewards,
    sortOrder: index + 1,
    createdAt: options.timestamp(),
    modifiedAt: options.timestamp(),
  }))
}
