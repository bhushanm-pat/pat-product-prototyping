/**
 * MBBigWinSwimlane — Recent big winners horizontal card row
 *
 * Production: native/megabonanza/src/theme/theme/bigWinSwimlane.ts
 * Shows recent winners with GC/SC-specific card styling.
 *
 * Card structure:
 * - Currency badge (GC gold / SC green) at top-left
 * - Winner name (masked) + game title
 * - Win amount with currency icon
 *
 * @see native/megabonanza/src/sdk/core/api/query/types/bigWinInfo.ts
 * @see native/megabonanza/src/theme/theme/bigWinSwimlane.ts
 */

import { useDragScroll } from '@/app/hooks/useDragScroll'

interface BigWinEntry {
  id: string
  currency: 'GC' | 'SC'
  winner: string
  amount: number
  gameTitle: string
}

/** Mock big win data matching production BigWinInfo structure */
const MOCK_BIG_WINS: BigWinEntry[] = [
  { id: 'bw1', currency: 'GC', winner: 'J***n S.', amount: 2500000, gameTitle: 'Viking Crusade' },
  { id: 'bw2', currency: 'SC', winner: 'M***a R.', amount: 1250, gameTitle: 'Book of Cats Megaways' },
  { id: 'bw3', currency: 'GC', winner: 'D***d L.', amount: 1800000, gameTitle: 'Aztec Fire' },
  { id: 'bw4', currency: 'SC', winner: 'S***h K.', amount: 890, gameTitle: 'Hit More Gold!' },
  { id: 'bw5', currency: 'GC', winner: 'R***t P.', amount: 3200000, gameTitle: 'Black Wolf 2' },
  { id: 'bw6', currency: 'SC', winner: 'A***e W.', amount: 2100, gameTitle: 'Bonanza Billion Xtreme' },
]

function formatAmount(amount: number, currency: 'GC' | 'SC'): string {
  if (currency === 'SC') {
    return `SC ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `GC ${amount.toLocaleString('en-US')}`
}

function BigWinCard({ entry }: { entry: BigWinEntry }) {
  const isGC = entry.currency === 'GC'

  return (
    <div className={`mb-bigwin-card mb-bigwin-card--${isGC ? 'gc' : 'sc'}`}>
      {/* Currency badge */}
      <div className={`mb-bigwin-card__badge mb-bigwin-card__badge--${isGC ? 'gc' : 'sc'}`}>{entry.currency}</div>

      {/* Winner info */}
      <div className='mb-bigwin-card__info'>
        <span className='mb-bigwin-card__winner'>{entry.winner}</span>
        <span className='mb-bigwin-card__game'>{entry.gameTitle}</span>
      </div>

      {/* Amount */}
      <div className={`mb-bigwin-card__amount mb-bigwin-card__amount--${isGC ? 'gc' : 'sc'}`}>
        {formatAmount(entry.amount, entry.currency)}
      </div>
    </div>
  )
}

/**
 * Renders the MBBig Win Swimlane mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBBigWinSwimlane() {
  const { ref: dragScrollRef } = useDragScroll()

  return (
    <section className='mb-bigwin-section'>
      <h3 className='mb-bigwin-section__title'>Recent Big Wins</h3>
      <div ref={dragScrollRef} className='mb-bigwin-section__scroll'>
        {MOCK_BIG_WINS.map((entry) => (
          <BigWinCard key={entry.id} entry={entry} />
        ))}
      </div>
    </section>
  )
}
