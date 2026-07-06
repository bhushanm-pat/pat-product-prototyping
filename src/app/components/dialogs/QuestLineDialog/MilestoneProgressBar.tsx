import { Text } from '@/app/components/ui'
import { sx } from '@/shared/utils/sx'

export interface MilestoneProgressBarProps {
  totalQuests: number
  completedQuests: number
}

/**
 * MilestoneProgressBar - Native ProgressBarSteps styling reference:
 *
 * EXACT NATIVE VALUES (from ProgressBarSteps/styles.ts):
 * - container: width: 100%, paddingVertical: 12, flexDirection: row, alignItems: center, justifyContent: space-between
 * - progressBarContainer: width: 86%, height: 8, position: relative
 * - progressBarBackground: bg: questLineProgressBarBackground (#4e187c), borderRadius: 4
 * - progressBarFill: gradient from questLineGradientStart (#64697F) to questLineGradientEnd (#02FC42)
 * - step: width: 14, height: 14, borderRadius: 10, bg: questLineProgressBarBackground (#4e187c)
 * - stepCompleted: bg: questlineCompletedStep (#02FC42)
 * - percentageText: fontWeight: 400, fontSize: 14, marginLeft: 6
 */

export const MilestoneProgressBar = ({ totalQuests, completedQuests }: MilestoneProgressBarProps) => {
  const progressPercent = (completedQuests / totalQuests) * 100
  const STEP_WIDTH = 14

  return (
    <div
      className='flex flex-row items-center justify-between w-full'
      style={sx({ paddingTop: '12px', paddingBottom: '12px' })}
      role='progressbar'
      aria-valuenow={completedQuests}
      aria-valuemin={0}
      aria-valuemax={totalQuests}
      aria-label={`Quest completion progress: ${String(completedQuests)} of ${String(totalQuests)} quests completed`}
    >
      {/* Progress bar container - Native: width: 86%, height: 8 */}
      <div className='relative' style={sx({ width: '86%', height: '8px' })}>
        {/* Background - Uses theme token for progress bar bg */}
        <div
          className='w-full h-full overflow-hidden'
          style={sx({
            backgroundColor: 'var(--color-questline-progress-bg)',
            borderRadius: '4px',
          })}
        >
          {/* Fill - Uses theme gradient tokens */}
          <div
            className='h-full transition-[width] duration-500 ease-out'
            style={sx({
              width: `${String(progressPercent)}%`,
              background: `linear-gradient(90deg, var(--color-questline-gradient-start) 0%, var(--color-questline-gradient-end) 100%)`,
            })}
          />
        </div>

        {/* Step indicators - Native: circles at intervals */}
        {Array.from({ length: totalQuests }).map((_, index) => {
          const isCompleted = index < completedQuests
          const leftPosition = ((index + 1) / totalQuests) * 100

          return (
            <div
              key={`step-${String(index)}`}
              className='absolute flex items-center'
              style={sx({
                left: `${String(leftPosition)}%`,
                top: '-3px',
                transform: `translateX(-${String(STEP_WIDTH / 2)}px)`,
              })}
            >
              <div
                style={sx({
                  width: `${String(STEP_WIDTH)}px`,
                  height: `${String(STEP_WIDTH)}px`,
                  borderRadius: '10px',
                  backgroundColor: isCompleted
                    ? 'var(--color-questline-step-completed)'
                    : 'var(--color-questline-progress-bg)',
                  borderWidth: '2px',
                  borderStyle: 'solid',
                  borderColor: isCompleted
                    ? 'var(--color-questline-step-completed)'
                    : 'var(--color-questline-progress-bg)',
                })}
              />
            </div>
          )
        })}
      </div>

      {/* Percentage text - Uses theme text secondary color */}
      <Text
        variant='body'
        style={sx({
          fontWeight: 400,
          fontSize: '14px',
          marginLeft: '6px',
          color: 'var(--color-text-secondary)',
        })}
        aria-hidden='true'
      >
        {Math.round(progressPercent)}%
      </Text>
    </div>
  )
}
