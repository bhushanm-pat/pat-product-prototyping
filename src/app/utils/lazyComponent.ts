import {
  createElement,
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
  type ReactElement,
  type ReactNode,
} from 'react'

export type LazyComponentModule<TProps extends object> = {
  default: ComponentType<TProps>
}

function renderLazyComponent<TProps extends object>(
  LazyComponent: LazyExoticComponent<ComponentType<TProps>>,
  fallback: ReactNode,
  props: TProps,
): ReactElement {
  return createElement(Suspense, { fallback }, createElement(LazyComponent, props))
}

/**
 * Creates a stable component wrapper that lazy-loads its implementation on first render.
 *
 * @param load - Dynamic import returning the implementation component as `default`
 * @param fallback - Suspense fallback while loading
 * @returns Component type with the same props as the lazy implementation
 *
 * @example
 * ```tsx
 * const LazyPanel = lazyComponent(() =>
 *   import('@/app/components/Panel').then(({ Panel }) => ({ default: Panel })),
 * )
 * ```
 */
export function lazyComponent<TProps extends object>(
  load: () => Promise<LazyComponentModule<TProps>>,
  fallback: ReactNode = null,
): ComponentType<TProps> {
  const LazyLoadedComponent = lazy(load)
  const render = renderLazyComponent<TProps>

  return render.bind(null, LazyLoadedComponent, fallback)
}
