/* eslint-disable @eslint-react/no-clone-element -- Demo UI composition sometimes must attach ARIA and events to caller-provided controls. */
import { cloneElement, type Attributes, type ReactElement } from 'react'

/**
 * Clones a validated React element with extra props.
 */
export function cloneElementWithProps<Props extends object>(
  element: ReactElement<Props>,
  props: Partial<Props> & Attributes,
): ReactElement<Props> {
  return cloneElement(element, props)
}
