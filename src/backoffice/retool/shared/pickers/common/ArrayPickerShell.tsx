import { useCallback, useMemo, type ReactElement } from 'react'
import { Banner } from '@/backoffice/retool/shared/ui'
import { makeBuildSummary } from './helpers'
import { PickerShell, type PickerShellBaseProps } from './PickerShell'
import type { BasePickerParams } from './types'

/** How an array-shaped picker behaves when its effective max is one. */
export type ArrayPickerSingleMode = 'block' | 'replace'

/** Props for the array-shaped picker adapter shared by domain pickers. */
export type ArrayPickerShellProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> = Omit<
  PickerShellBaseProps<TOption, TCol, TParams, TFilter>,
  'selectedEmptyLabel' | 'selectedCapacityLabel' | 'availableCapacityBanner' | 'summarise'
> & {
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  getSummaryLabel: (option: TOption) => string
  selectedEmptyLabel?: (max: number | undefined) => string
  singlePlaceholder?: string
  singleMode?: ArrayPickerSingleMode
  showCapacityCopy?: boolean
}

/**
 * Array-valued adapter over `PickerShell`. Domain pickers keep one public
 * `readonly string[]` value shape while this component chooses single or
 * multi shell behavior and wires standard summary/capacity copy.
 */
export function ArrayPickerShell<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: ArrayPickerShellProps<TOption, TCol, TParams, TFilter>): ReactElement {
  const {
    max,
    value,
    onChange,
    getSummaryLabel,
    selectedEmptyLabel,
    singlePlaceholder,
    singleMode = 'block',
    showCapacityCopy = false,
    ...shellProps
  } = props
  const cap = Math.max(1, max)
  const placeholder =
    shellProps.placeholder ??
    (cap === 1 ? (singlePlaceholder ?? `Select a ${shellProps.nounSingular}…`) : `Select ${shellProps.nounPlural}…`)
  const emptyLabel = selectedEmptyLabel ?? makeSelectedEmptyLabel(shellProps.nounSingular, shellProps.nounPlural)
  const selectedCapacityLabel = showCapacityCopy
    ? makeSelectedCapacityLabel(shellProps.nounSingular, shellProps.nounPlural)
    : undefined
  const availableCapacityBanner = showCapacityCopy
    ? makeAvailableCapacityBanner(shellProps.nounSingular, shellProps.nounPlural)
    : undefined
  const summarise = useMemo(() => {
    const buildSummary = makeBuildSummary<TOption>({
      getLabel: getSummaryLabel,
      nounSingular: shellProps.nounSingular,
      nounPlural: shellProps.nounPlural,
    })
    return (selected: readonly string[], known: ReadonlyMap<string, TOption>): string =>
      buildSummary(selected, known, cap)
  }, [cap, getSummaryLabel, shellProps.nounPlural, shellProps.nounSingular])

  if (cap === 1 && singleMode === 'replace') {
    return (
      <SingleArrayPickerShell<TOption, TCol, TParams, TFilter>
        {...shellProps}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        selectedEmptyLabel={emptyLabel}
        selectedCapacityLabel={selectedCapacityLabel}
        availableCapacityBanner={availableCapacityBanner}
        summarise={summarise}
      />
    )
  }

  return (
    <PickerShell<TOption, TCol, TParams, TFilter>
      {...shellProps}
      mode='multi'
      max={cap}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      selectedEmptyLabel={emptyLabel}
      selectedCapacityLabel={selectedCapacityLabel}
      availableCapacityBanner={availableCapacityBanner}
      summarise={summarise}
    />
  )
}

/** Internal props for the replace-on-stage single-select adapter. */
type SingleArrayPickerShellProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> = Omit<PickerShellBaseProps<TOption, TCol, TParams, TFilter>, 'summarise'> & {
  value: readonly string[]
  onChange: (next: string[]) => void
  summarise: (selected: readonly string[], knownByCode: ReadonlyMap<string, TOption>) => string
}

/** Props forwarded to `PickerShell` when array values use replace-on-stage UX. */
function SingleArrayPickerShell<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: SingleArrayPickerShellProps<TOption, TCol, TParams, TFilter>): ReactElement {
  const { value, onChange, ...shellProps } = props
  const single = value[0] ?? ''
  const handleChange = useCallback((next: string) => onChange(next.length > 0 ? [next] : []), [onChange])
  return (
    <PickerShell<TOption, TCol, TParams, TFilter>
      {...shellProps}
      mode='single'
      value={single}
      onChange={handleChange}
    />
  )
}

/** Build standard selected-pane empty copy from domain nouns. */
function makeSelectedEmptyLabel(nounSingular: string, nounPlural: string): (max: number | undefined) => string {
  return (max) => {
    if (max === 1) return `No ${nounSingular} selected yet. Pick from the list on the right.`
    const cap = max ?? 0
    return `No ${nounPlural} selected yet. Pick up to ${String(cap)} from the list on the right.`
  }
}

/** Build standard selected-pane capacity copy from domain nouns. */
function makeSelectedCapacityLabel(nounSingular: string, nounPlural: string): (max: number) => string {
  return (max) =>
    max === 1
      ? `Only one ${nounSingular} can be selected. Remove the current one to pick a different ${nounSingular}.`
      : `Limit reached — ${String(max)} of ${String(max)} ${nounPlural} selected. Remove one to add another.`
}

/** Build standard available-pane capacity banner copy from domain nouns. */
function makeAvailableCapacityBanner(nounSingular: string, nounPlural: string): (max: number) => ReactElement {
  return (max) => (
    <Banner tone='info'>
      {max === 1
        ? `Only one ${nounSingular} can be selected — remove the current one to pick a different ${nounSingular}.`
        : `Limit reached — ${String(max)} of ${String(max)} ${nounPlural} selected. Remove one to add another.`}
    </Banner>
  )
}
