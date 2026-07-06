import React, { useRef, useState } from 'react'
import { m, type HTMLMotionProps } from 'motion/react'
import { LoadingSpinner } from './feedback/LoadingSpinner'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { Tooltip } from '@/demo-ui/components/ui/feedback/Tooltip'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'

interface Ripple {
  id: number
  x: number
  y: number
}

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  children: React.ReactNode
  disabled?: boolean
  loading?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
  ariaLabel?: string
  tooltip?: React.ReactNode
  'data-testid'?: string
  glow?: boolean
}

/**
 * Renders the Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled = false,
  loading = false,
  className = '',
  type = 'button',
  ariaLabel,
  tooltip,
  'data-testid': testId,
  glow = false,
  ...props
}) => {
  const ref = useRef<HTMLButtonElement>(null)

  // Ripple State
  const [ripples, setRipples] = useState<Ripple[]>([])
  const nextRippleIdRef = useRef(0)
  const { scheduleTimeout: scheduleRippleTimeout } = useTimeoutRegistry()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return

    // Sound
    soundManager.playClick()

    // Ripple
    const rect = e.currentTarget.getBoundingClientRect()
    const rippleX = e.clientX - rect.left
    const rippleY = e.clientY - rect.top
    nextRippleIdRef.current += 1
    const newRipple = { x: rippleX, y: rippleY, id: nextRippleIdRef.current }

    setRipples((prev) => [...prev, newRipple])
    scheduleRippleTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id))
    }, 600)

    onClick?.(e)
  }

  // Map props to new CSS component classes
  const variantClass = `btn-${variant}`
  const sizeClass = `btn-${size}`

  // Optional glow effect
  const glowClass = glow ? 'shadow-[0_0_15px_var(--theme-accent)]' : ''

  const button = (
    <m.button
      ref={ref}
      type={type}
      onClick={handleClick}
      onMouseEnter={() => {
        if (!disabled && !loading) {
          soundManager.playHover()
        }
      }}
      disabled={disabled || loading}
      className={`btn ${variantClass} ${sizeClass} ${glowClass} ${className}`}
      aria-label={ariaLabel}
      aria-busy={loading ? true : undefined}
      data-testid={testId}
      whileHover={!disabled && !loading ? { scale: 1.02 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.98 } : undefined}
      {...props}
    >
      {/* Loading State Overlay */}
      {loading && (
        <div className='absolute inset-0 flex items-center justify-center bg-inherit backdrop-blur-[1px] z-20 rounded-[inherit]'>
          <LoadingSpinner ariaLabel={null} size={size === 'sm' ? 12 : 16} />
        </div>
      )}

      {/* Ripples */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className='absolute rounded-full bg-[var(--text-primary)]/10 animate-ping pointer-events-none'
          data-testid={testId !== undefined ? `${testId}-ripple` : undefined}
          style={sx({
            left: ripple.x,
            top: ripple.y,
            width: '20px',
            height: '20px',
            transform: 'translate(-50%, -50%)',
            animationDuration: '0.6s',
          })}
        />
      ))}

      {/* Content - faded when loading */}
      <div
        className={`flex items-center justify-center gap-2 ${loading ? 'opacity-0' : 'opacity-100'} transition-opacity relative z-10`}
      >
        {children}
      </div>
    </m.button>
  )

  if (!hasRenderableNode(tooltip)) return button

  return (
    <Tooltip content={tooltip} className={buttonTooltipWrapperClassName(className)}>
      {disabled || loading ? (
        <span
          aria-disabled='true'
          aria-label={ariaLabel ?? textContentFromNode(children)}
          className={buttonTooltipProxyClassName(className)}
          data-testid={testId !== undefined ? `${testId}-tooltip-trigger` : undefined}
          tabIndex={0}
        >
          {button}
        </span>
      ) : (
        button
      )}
    </Tooltip>
  )
}

function hasRenderableNode(node: React.ReactNode): boolean {
  return node !== null && node !== undefined && node !== false
}

function buttonTooltipWrapperClassName(className: string): string {
  return className.includes('w-full') ? 'w-full block' : 'inline-flex'
}

function buttonTooltipProxyClassName(className: string): string {
  return className.includes('w-full') ? 'inline-flex w-full' : 'inline-flex'
}

function textContentFromNode(node: React.ReactNode): string | undefined {
  const parts = collectTextContent(node)
  const text = parts.join(' ').replace(/\s+/g, ' ').trim()
  return text.length > 0 ? text : undefined
}

function collectTextContent(node: React.ReactNode): string[] {
  if (node === null || node === undefined || typeof node === 'boolean') return []
  if (typeof node === 'string' || typeof node === 'number') return [String(node)]
  if (Array.isArray(node)) return node.flatMap(collectTextContent)
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return collectTextContent(node.props.children)
  return []
}
