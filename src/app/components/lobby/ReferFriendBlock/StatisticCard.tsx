import { Text } from '@/app/components/ui/Text/Text'
import { sx } from '@/shared/utils/sx'

interface StatisticCardProps {
  label: string
  value: string | number
  prefix?: string
}

/**
 * Renders the Statistic Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const StatisticCard = ({ label, value, prefix }: StatisticCardProps) => {
  return (
    <div
      className='flex-1 py-2 px-[7px] rounded-xl flex flex-col'
      style={sx({ backgroundColor: 'var(--color-raf-stat-background)' })}
    >
      {/* Label */}
      <Text
        variant='caption'
        color='inherit'
        className='text-xs leading-[140%] font-normal text-center mb-1'
        style={sx({ color: 'var(--color-raf-stat-label)' })}
      >
        {label}
      </Text>

      {/* Value */}
      <Text
        variant='bodySmall'
        color='inherit'
        className='text-base font-bold text-center flex-1 flex items-end justify-center'
        style={sx({ color: 'var(--color-base-60)' })}
      >
        {prefix && <span>{prefix} </span>}
        {value}
      </Text>
    </div>
  )
}
