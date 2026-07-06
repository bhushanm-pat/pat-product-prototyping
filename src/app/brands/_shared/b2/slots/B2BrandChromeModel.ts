/** Bottom navigation destinations that can be highlighted by B2 chrome. */
export type B2BrandBottomNavItem = 'home' | 'games' | 'shop' | 'search'

/**
 * Determines whether a B2 chrome link should render as active for the current route.
 *
 * @param pathname - Current React Router location pathname.
 * @param href - Route target configured for the B2 chrome link.
 * @returns True when the pathname is the target route or a nested child route.
 */
export function isActivePath(pathname: string, href: string): boolean {
  if ((pathname === '/' || pathname === '/home') && href === '/home') return true
  return pathname === href || pathname.startsWith(`${href}/`)
}
