/**
 * CategoryPill Component
 *
 * Individual pill/tab in the category navigation.
 * Supports optional icon (used by MB brand categories).
 */

interface CategoryPillProps {
  label: string
  href: string
  isSelected?: boolean
  onClick?: () => void
  /** Optional icon URL (SVG/PNG). When provided, renders with icon+text layout. */
  iconUrl?: string
}

/**
 * Renders the Category Pill mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CategoryPill({ label, href, isSelected = false, onClick, iconUrl }: CategoryPillProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    onClick?.()
  }

  const pillClass = iconUrl
    ? `category-pill category-pill--with-icon ${isSelected ? 'category-pill--selected' : ''}`
    : `category-pill ${isSelected ? 'category-pill--selected' : ''}`

  return (
    <div data-pill={href}>
      <a data-testid='category-pill-click' href={href} className={pillClass} onClick={handleClick}>
        {iconUrl && (
          <span className='category-pill__icon'>
            <img src={iconUrl} alt='' width={16} height={16} />
          </span>
        )}
        <span className='category-pill__label'>{label}</span>
      </a>
    </div>
  )
}

export default CategoryPill
