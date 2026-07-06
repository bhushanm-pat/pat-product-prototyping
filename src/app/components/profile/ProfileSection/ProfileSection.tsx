/**
 * ProfileSection
 *
 * Collapsible accordion wrapper for profile page sections.
 * Matches native PlayFame SettingsScreen ProfileSection component.
 *
 * @see native/playfame-app/src/screens/SettingsScreen/components/ProfileSection/
 */

import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export interface ProfileSectionProps {
  /** Section title text */
  title?: string
  /** Whether the section can be expanded/collapsed. Default: true */
  openable?: boolean
  /** Whether to start in expanded state. Default: false (native behavior) */
  defaultOpen?: boolean
  /** Optional icon/element to show on the right side of the header */
  rightIcon?: ReactNode
  /** Section content */
  children: ReactNode
  /** Additional class name */
  className?: string
}

/**
 * Renders the Profile Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ProfileSection({
  title,
  openable = true,
  defaultOpen = false, // Native: sections start collapsed
  rightIcon,
  children,
  className = '',
}: ProfileSectionProps) {
  // Native behavior: if not openable, always show content; else respect defaultOpen
  const [isOpen, setIsOpen] = useState(!openable ? true : defaultOpen)
  const sectionId = useId()
  const headerId = title ? `${sectionId}-header` : undefined
  const contentId = title ? `${sectionId}-content` : undefined

  const handleToggle = () => {
    if (openable) {
      setIsOpen((prev) => !prev)
    }
  }

  // If not openable and no title, render content directly in section wrapper
  if (!openable && !title) {
    return <div className={`profile-section ${className}`}>{children}</div>
  }

  return (
    <div className={`profile-section ${className}`}>
      {title && (
        <div
          id={headerId}
          data-testid='profile-section-toggle'
          className={`profile-section__header ${!openable ? 'profile-section__header--non-expandable' : ''}`}
          onClick={handleToggle}
          role={openable ? 'button' : undefined}
          tabIndex={openable ? 0 : undefined}
          aria-expanded={openable ? isOpen : undefined}
          aria-controls={openable ? contentId : undefined}
          onKeyDown={
            openable
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleToggle()
                  }
                }
              : undefined
          }
        >
          <h2 className='profile-section__title'>{title}</h2>

          {Boolean(rightIcon) && <div className='profile-section__right-icon'>{rightIcon}</div>}

          {openable && (
            <div className={`profile-section__arrow ${isOpen ? 'profile-section__arrow--expanded' : ''}`}>
              <ChevronDown size={20} />
            </div>
          )}
        </div>
      )}

      <div
        id={contentId}
        role={title ? 'region' : undefined}
        aria-labelledby={headerId}
        className={`profile-section__content ${!isOpen ? 'profile-section__content--collapsed' : ''}`}
      >
        {children}
      </div>
    </div>
  )
}
