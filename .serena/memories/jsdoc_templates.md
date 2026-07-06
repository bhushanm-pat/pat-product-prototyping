# JSDoc Documentation Templates

100% JSDoc coverage required for all exported components, hooks, and public APIs.

## Component Template

````tsx
/**
 * Brief one-line description of the component's purpose.
 *
 * Detailed description explaining:
 * - What the component does
 * - Key features or behaviors
 * - Important implementation details
 * - Performance characteristics (if relevant)
 *
 * @param props - Component props
 * @param props.propName - Description of each prop
 *
 * @returns Brief description of what the component renders
 *
 * @example
 * ```tsx
 * <MyComponent
 *   propName="value"
 *   onEvent={() => console.log('event')}
 * />
 * ```
 *
 * @example
 * Complex usage with multiple scenarios:
 * ```tsx
 * <MyComponent
 *   propName="advanced"
 *   config={{ option: true }}
 * >
 *   <ChildComponent />
 * </MyComponent>
 * ```
 *
 * @remarks
 * - Additional notes about edge cases
 * - Dependencies on external systems
 * - Performance considerations
 *
 * @see {@link RelatedComponent} for similar functionality
 */
export function MyComponent({ propName, onEvent }: MyComponentProps) {
  // Implementation
}
````

## Hook Template

````tsx
/**
 * Brief one-line description of the hook's purpose.
 *
 * Detailed explanation of:
 * - What problem the hook solves
 * - Side effects (API calls, subscriptions, timers)
 * - State management approach
 * - Performance characteristics
 *
 * @param config - Hook configuration object
 * @param config.option - Description of each config property
 *
 * @returns Hook return value description
 * @returns {Object} returnValue - Return value object
 * @returns {Type} returnValue.property - Each returned property
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { data, loading, error } = useMyHook({ option: 'value' })
 *
 *   if (loading) return <Spinner />
 *   if (error) return <Error message={error} />
 *
 *   return <div>{data}</div>
 * }
 * ```
 *
 * @remarks
 * - Cleanup is handled automatically
 * - Uses internal caching for performance
 * - Requires XProvider in component tree
 *
 * @throws {Error} When used outside of provider context
 */
export function useMyHook(config: HookConfig) {
  // Implementation
}
````

## Utility Function Template

````tsx
/**
 * Brief one-line description of the function's purpose.
 *
 * Detailed explanation of:
 * - Algorithm or approach used
 * - Edge cases handled
 * - Performance characteristics (O(n), etc.)
 *
 * @param input - Description of parameter
 * @param options - Optional configuration object
 * @returns Description of return value
 *
 * @example
 * ```tsx
 * const result = myUtility('input', { option: true })
 * console.log(result) // Expected output
 * ```
 *
 * @throws {TypeError} When input is invalid
 * @throws {RangeError} When value out of bounds
 */
export function myUtility(input: string, options?: Options): Result {
  // Implementation
}
````

## Coverage Goals

- Exported Components: 100% required
- Exported Hooks: 100% required
- Public APIs: 100% required
- Utility Functions: 80%+ recommended
- Internal/Private: Optional but encouraged for complex logic

## Best Practices

1. **Be Specific**: Avoid "handles data" — explain what data and how
2. **Include Examples**: Show real-world usage, not trivial examples
3. **Document Side Effects**: API calls, subscriptions, timers, DOM manipulation
4. **Explain "Why"**: If implementation is non-obvious, explain reasoning
5. **Keep Updated**: Update JSDoc when changing component behavior
6. **Link Related Docs**: Use `@see` tags to connect related components
