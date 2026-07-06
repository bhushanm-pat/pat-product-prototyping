import type { FC } from 'react'

/**
 * Inline pencil glyph — used by every list page's `rowActions` Edit icon.
 * 14 px square, single path, currentColor stroke so the icon takes the
 * surrounding `<Button variant="ghost">` ink colour. Inline SVG instead of
 * an icon library so the bundle stays tiny (Retool ships 10 MB / 30 MB
 * deploy / dev caps).
 */
export const EditIcon: FC = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <path d='M12 20h9' />
    <path d='M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z' />
  </svg>
)

/**
 * Inline two-rectangle "copy" glyph — paired with `CopyCode` row actions
 * that delegate clipboard work to the Retool host (see
 * `useRetoolCopyBridge`). Same 14 px / currentColor convention as
 * {@link EditIcon}.
 */
export const CopyIcon: FC = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <rect x='9' y='9' width='11' height='11' rx='2' ry='2' />
    <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
  </svg>
)

/**
 * Inline eye glyph — used by list pages with a "View Details" row action
 * (e.g. ChainOfferInstancesList) that mirrors prod's pencil-eye Action.
 * Same 14 px / currentColor convention as {@link EditIcon}.
 */
export const ViewDetailsIcon: FC = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' />
    <circle cx='12' cy='12' r='3' />
  </svg>
)

/** Inline trash glyph for destructive row actions. Same 14 px/currentColor
 *  convention as the other list action icons. */
export const TrashIcon: FC = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <path d='M3 6h18' />
    <path d='M8 6V4h8v2' />
    <path d='M19 6l-1 14H6L5 6' />
    <path d='M10 11v5' />
    <path d='M14 11v5' />
  </svg>
)
