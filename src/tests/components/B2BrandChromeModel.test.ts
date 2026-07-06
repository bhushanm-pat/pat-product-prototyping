import { describe, expect, it } from 'vitest'

import { isActivePath } from '@/app/brands/_shared/b2/slots/B2BrandChromeModel'

describe('B2BrandChromeModel', () => {
  it.each([
    { pathname: '/', href: '/home', expected: true },
    { pathname: '/home', href: '/home', expected: true },
    { pathname: '/home/promotions', href: '/home', expected: true },
    { pathname: '/games/slots', href: '/games/slots', expected: true },
    { pathname: '/games/slots/popular', href: '/games/slots', expected: true },
    { pathname: '/games/slotsish', href: '/games/slots', expected: false },
    { pathname: '/gold-coins', href: '/home', expected: false },
  ])('returns $expected for pathname "$pathname" and href "$href"', ({ pathname, href, expected }) => {
    expect(isActivePath(pathname, href)).toBe(expected)
  })
})
