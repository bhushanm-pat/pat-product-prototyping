import { describe, expect, it } from 'vitest'
import type { ParsedRow, PreviewBucket } from '@/backoffice/components/pages/lotteries/components/csvParsingUtils'
import {
  buildPrizeBucketsFromPreview,
  getCsvPreviewBucketRows,
  getCsvPreviewMeta,
  isCsvFileName,
} from '@/backoffice/components/pages/lotteries/components/csvImportModalHelpers'

const makeParsedRow = (overrides: Partial<ParsedRow> = {}): ParsedRow => ({
  rowNumber: 1,
  positionFrom: 1,
  positionTo: 1,
  displayName: 'First',
  rewardType: 'gc_coin',
  amount: 1000,
  errors: [],
  ...overrides,
})

const makePreviewBucket = (overrides: Partial<PreviewBucket> = {}): PreviewBucket => ({
  positionFrom: 1,
  positionTo: 1,
  displayName: 'First',
  rewards: [{ type: 'gc_coin', amount: 1000 }],
  errors: [],
  ...overrides,
})

describe('csvImportModalHelpers', () => {
  it('preserves CSV filename validation behavior', () => {
    expect({
      csv: isCsvFileName('prizes.csv'),
      uppercase: isCsvFileName('prizes.CSV'),
      text: isCsvFileName('prizes.txt'),
    }).toEqual({
      csv: true,
      uppercase: false,
      text: false,
    })
  })

  it('builds preview metadata labels', () => {
    expect({
      empty: getCsvPreviewMeta([], []),
      withErrors: getCsvPreviewMeta(
        [makeParsedRow({ rowNumber: 1 }), makeParsedRow({ rowNumber: 2 }), makeParsedRow({ rowNumber: 3 })],
        [
          makePreviewBucket({ errors: ['Invalid amount'] }),
          makePreviewBucket({ positionFrom: 2, positionTo: 3, errors: ['Missing reward', 'Bad range'] }),
        ],
      ),
    }).toEqual({
      empty: {
        hasData: false,
        totalErrors: 0,
        title: 'Preview (0 buckets, 0 rewards)',
        errorLabel: null,
        importButtonLabel: 'Import 0 Buckets',
      },
      withErrors: {
        hasData: true,
        totalErrors: 3,
        title: 'Preview (2 buckets, 3 rewards)',
        errorLabel: '3 validation errors',
        importButtonLabel: 'Import 2 Buckets',
      },
    })
  })

  it('builds preview bucket rows', () => {
    expect(
      getCsvPreviewBucketRows([
        makePreviewBucket(),
        makePreviewBucket({
          positionFrom: 2,
          positionTo: 5,
          displayName: 'Runner up',
          rewards: [
            { type: 'sc_coin', amount: 5 },
            { type: 'lottery_ticket', lotteryCode: 'daily', regularTickets: 2 },
          ],
          errors: ['Bad row'],
        }),
      ]),
    ).toEqual([
      {
        key: '1-1',
        positionRange: '#1',
        displayName: 'First',
        rewardTypes: ['gc_coin'],
        errors: [],
        rowClassName: '',
        isValid: true,
      },
      {
        key: '2-5',
        positionRange: '#2 - #5',
        displayName: 'Runner up',
        rewardTypes: ['sc_coin', 'lottery_ticket'],
        errors: ['Bad row'],
        rowClassName: 'bg-bo-danger/5',
        isValid: false,
      },
    ])
  })

  it('converts preview buckets to lottery prize buckets', () => {
    expect(
      buildPrizeBucketsFromPreview(
        [makePreviewBucket(), makePreviewBucket({ positionFrom: 2, positionTo: 3, displayName: 'Runner up' })],
        77,
        'draw-77',
        {
          nowMs: () => 1000,
          timestamp: () => '2026-06-07T12:00:00.000Z',
        },
      ),
    ).toEqual([
      {
        id: 1000,
        code: 'BUCKET_1_1',
        drawId: 77,
        drawCode: 'draw-77',
        positionFrom: 1,
        positionTo: 1,
        displayName: 'First',
        rewards: [{ type: 'gc_coin', amount: 1000 }],
        sortOrder: 1,
        createdAt: '2026-06-07T12:00:00.000Z',
        modifiedAt: '2026-06-07T12:00:00.000Z',
      },
      {
        id: 1001,
        code: 'BUCKET_2_3',
        drawId: 77,
        drawCode: 'draw-77',
        positionFrom: 2,
        positionTo: 3,
        displayName: 'Runner up',
        rewards: [{ type: 'gc_coin', amount: 1000 }],
        sortOrder: 2,
        createdAt: '2026-06-07T12:00:00.000Z',
        modifiedAt: '2026-06-07T12:00:00.000Z',
      },
    ])
  })
})
