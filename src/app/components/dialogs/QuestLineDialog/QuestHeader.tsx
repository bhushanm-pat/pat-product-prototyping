import { cn } from '@/app/utils/cn'

export interface QuestHeaderProps {
  title: string
  description?: string
  progress: number
  isLocked?: boolean
}

export interface QuestHeaderContentProps {
  title: string
  description?: string
  isLocked?: boolean
}

/**
 * Renders the Quest Header Content mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const QuestHeaderContent = ({ title, description, isLocked = false }: QuestHeaderContentProps) => {
  return (
    <div className='quest-header__info'>
      <h3 className='quest-header__title'>{title}</h3>
      {description && !isLocked && <p className='quest-header__description'>{description}</p>}
    </div>
  )
}

/**
 * Renders the Quest Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const QuestHeader = ({ title, description, progress, isLocked = false }: QuestHeaderProps) => {
  const progressValue = Math.min(100, Math.max(0, Math.round(progress)))
  const progressClass = `quest-header__progress-fill--${String(progressValue)}`

  return (
    <div className='quest-header'>
      <div className='quest-header__content'>
        <QuestHeaderContent title={title} description={description} isLocked={isLocked} />
      </div>
      <div className='quest-header__progress-bar'>
        <div className={cn('quest-header__progress-fill', progressClass)} />
      </div>
      <span className='quest-header__progress-text'>{String(progressValue)}%</span>
    </div>
  )
}
