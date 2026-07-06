/**
 * PlayTogether Icon Components
 *
 * SVG icons used by Play Together widget and its sub-components.
 *
 * @module livestream/PlayTogetherIcons
 */

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M8 5v14l11-7z' />
    </svg>
  )
}

/**
 * Renders the Stop Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function StopIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M6 6h12v12H6z' />
    </svg>
  )
}

/**
 * Renders the Chevron Up Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ChevronUpIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z' />
    </svg>
  )
}

/**
 * Renders the Chevron Down Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z' />
    </svg>
  )
}

/**
 * Renders the Coin GCIcon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CoinGCIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='none' aria-hidden='true'>
      <circle cx='12' cy='12' r='10' fill='var(--color-gc)' />
      <text x='12' y='16' textAnchor='middle' fill='var(--color-base-0)' fontSize='10' fontWeight='bold'>
        GC
      </text>
    </svg>
  )
}

/**
 * Renders the Coin SCIcon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CoinSCIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='none' aria-hidden='true'>
      <circle cx='12' cy='12' r='10' fill='var(--color-sc)' />
      <text x='12' y='16' textAnchor='middle' fill='var(--color-base-0)' fontSize='10' fontWeight='bold'>
        SC
      </text>
    </svg>
  )
}

/**
 * Renders the Trophy Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z' />
    </svg>
  )
}
