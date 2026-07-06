/**
 * Deal History Mock Data
 *
 * Mock deal history periods for the backoffice account management page.
 * Periods are contiguous and ordered oldest-first.
 * The most recent period has endDate: null (ongoing).
 */

import type { DealPeriod } from '@/shared/types/deal'

export const MOCK_DEAL_HISTORY: DealPeriod[] = [
  {
    id: 'deal-001',
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    revSharePercent: 10,
    fixedFee: 250,
  },
  {
    id: 'deal-002',
    startDate: '2024-07-01',
    endDate: '2024-12-31',
    revSharePercent: 12.5,
    fixedFee: 350,
  },
  {
    id: 'deal-003',
    startDate: '2025-01-01',
    endDate: '2025-09-30',
    revSharePercent: 15,
    fixedFee: 500,
  },
  {
    id: 'deal-004',
    startDate: '2025-10-01',
    endDate: null,
    revSharePercent: 18,
    fixedFee: 600,
  },
]
