/**
 * TrailJournalDrawerIcon
 *
 * Drawer icon for the Trail Journal nav entry: a book glyph with a small
 * waiting dot whenever unopened packs sit in the queue (single semantic —
 * packs waiting, nothing else).
 */

import { BookOpen } from 'lucide-react'
import { useCardPackQueueCount } from '@/app/stores/cards/useCardPackStore'

/** Renders the Trail Journal drawer glyph with a packs-waiting dot. */
export function TrailJournalDrawerIcon() {
  const packCount = useCardPackQueueCount()

  return (
    <span className='trail-journal-drawer-icon'>
      <BookOpen size={20} />
      {packCount > 0 && <span className='trail-journal-drawer-icon__dot' aria-hidden='true' />}
    </span>
  )
}
