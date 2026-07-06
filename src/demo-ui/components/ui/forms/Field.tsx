import { isValidElement, useId, type ReactElement, type ReactNode } from 'react'
import { cloneElementWithProps } from '@/demo-ui/components/ui/cloneElementWithProps'

export interface FieldProps {
  'data-testid'?: string
  children: ReactNode
  error?: string | null
  hint?: ReactNode
  htmlFor?: string
  label: ReactNode
  labelHelp?: ReactNode
  trailing?: ReactNode
}

export interface FieldGridProps {
  'data-testid'?: string
  children: ReactNode
  className?: string
}

/** Renders a labelled demo-ui field with help/error text wired to its first control. */
export function Field({
  children,
  error,
  hint,
  htmlFor,
  label,
  labelHelp,
  trailing,
  'data-testid': testId,
}: FieldProps) {
  const generatedId = useId()
  const labelId = `field-label-${generatedId}`
  const hintId = `field-hint-${generatedId}`
  const errorId = `field-error-${generatedId}`
  const hasHint = hasRenderableNode(hint)
  const hasError = typeof error === 'string' && error.length > 0
  const describedBy = [hasHint ? hintId : undefined, hasError ? errorId : undefined].filter(isDefined).join(' ')

  return (
    <div className='grid min-w-0 gap-1.5' data-testid={testId}>
      <div className='flex min-w-0 items-center justify-between gap-2'>
        <span className='inline-flex min-w-0 items-center gap-1.5'>
          {htmlFor !== undefined ? (
            <label className='ms-1 text-xs font-medium text-text-secondary select-none' htmlFor={htmlFor} id={labelId}>
              {label}
            </label>
          ) : (
            <span className='ms-1 text-xs font-medium text-text-secondary select-none' id={labelId}>
              {label}
            </span>
          )}
          {hasRenderableNode(labelHelp) ? <span className='text-xs text-text-tertiary'>{labelHelp}</span> : null}
        </span>
        {hasRenderableNode(trailing) ? <span className='text-xs text-text-tertiary'>{trailing}</span> : null}
      </div>
      {labelFieldControl(children, htmlFor === undefined ? labelId : undefined, describedBy)}
      {hasHint ? (
        <span id={hintId} className='text-xs text-text-tertiary'>
          {hint}
        </span>
      ) : null}
      {hasError ? (
        <span id={errorId} className='text-xs text-text-danger' data-testid='field-error' role='alert'>
          {error}
        </span>
      ) : null}
    </div>
  )
}

/** Renders a responsive grid for dense demo-ui forms. */
export function FieldGrid({ children, className = '', 'data-testid': testId }: FieldGridProps) {
  return (
    <div className={`grid min-w-0 gap-4 md:grid-cols-2 ${className}`} data-testid={testId}>
      {children}
    </div>
  )
}

interface LabelableControlProps {
  'aria-describedby'?: string
  'aria-labelledby'?: string
  role?: string
}

function labelFieldControl(children: ReactNode, labelId: string | undefined, describedBy: string): ReactNode {
  let labelled = false

  return mapReactNode(children, (node) => {
    if (labelled) return node
    if (!isValidElement<LabelableControlProps>(node)) return node
    if (!isFieldControlElement(node)) return node
    labelled = true
    return cloneElementWithProps(node, {
      'aria-describedby': mergeIdRefs(node.props['aria-describedby'], describedBy.length > 0 ? describedBy : undefined),
      'aria-labelledby': mergeIdRefs(node.props['aria-labelledby'], labelId),
    })
  })
}

function mapReactNode(node: ReactNode, transform: (node: ReactNode) => ReactNode): ReactNode {
  if (Array.isArray(node)) return (node as ReactNode[]).map((child) => mapReactNode(child, transform))
  return transform(node)
}

function isFieldControlElement(node: ReactElement): boolean {
  if (typeof node.type === 'string') {
    const props = node.props as { role?: unknown }
    return ['input', 'select', 'textarea'].includes(node.type) || (node.type === 'div' && props.role === 'group')
  }
  const componentName =
    'displayName' in node.type && typeof node.type.displayName === 'string'
      ? node.type.displayName
      : 'name' in node.type && typeof node.type.name === 'string'
        ? node.type.name
        : ''
  return componentName !== 'Button'
}

function mergeIdRefs(existing: string | undefined, next: string | undefined): string | undefined {
  if (next === undefined || next.length === 0) return existing
  if (existing === undefined || existing.length === 0) return next
  return `${existing} ${next}`
}

function hasRenderableNode(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false
}

function isDefined(value: string | undefined): value is string {
  return value !== undefined
}
