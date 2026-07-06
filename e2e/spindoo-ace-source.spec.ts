import { expect, test } from '@playwright/test'
import { openApp } from './helpers'

const SOURCE_CASES = [
  {
    brand: 'spindoo',
    logo: '/assets/images/spindoo/logo.png',
    banner: '/assets/images/spindoo/banners-vip.png',
    bottomIcons: {
      search: '/assets/images/spindoo/ui/search.svg',
      notifications: '/assets/images/spindoo/ui/bell.png',
      menu: '/assets/images/spindoo/ui/menu.png',
    },
    categoryLabels: [
      ['home', 'Social Casino'],
      ['recommend', 'Recommended Games'],
      ['top', 'Popular Games'],
    ],
    games: ['Power Sun', 'Lucky Penny'],
    screenshot: 'screenshots/spindoo-source-lobby.png',
    rejectedText: ['Spindoo Player', 'demo@spindoo.us', '100 Spin Drive'],
  },
  {
    brand: 'ace',
    logo: '/assets/images/ace/logo.png',
    banner: '/assets/images/ace/banner-main.jpg',
    bottomIcons: {
      search: '/assets/images/ace/ui/search.png',
      notifications: '/assets/images/ace/ui/bell.svg',
      menu: '/assets/images/ace/ui/menu.png',
    },
    categoryLabels: [
      ['home', 'Discover'],
      ['recommend', 'Recommended Games'],
      ['top', 'Popular Games'],
    ],
    games: ['3 Big Barrels Buffalo', 'Voltage Blitz Vortex Hold and Win 3x3'],
    screenshot: 'screenshots/ace-source-lobby.png',
    rejectedText: ['Ace Player', 'demo@ace.com', '200 Card Court', 'support@ace.com'],
  },
] as const

function srcEndsWith(path: string): RegExp {
  return new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)
}

test.describe('Spindoo and Ace source-backed lobby chrome', () => {
  for (const sourceCase of SOURCE_CASES) {
    test(`${sourceCase.brand} matches downloaded lobby evidence`, async ({ page }) => {
      await openApp(page, `/home?b=${sourceCase.brand}`, { brand: sourceCase.brand })
      await page.waitForSelector(`[data-testid="${sourceCase.brand}-lobby-banner"]`, { timeout: 10_000 })

      await expect(page.locator(`[data-app][data-brand="${sourceCase.brand}"]`)).toBeVisible()
      await expect(page.getByTestId(`${sourceCase.brand}-logo-link`).locator('img')).toHaveAttribute(
        'src',
        srcEndsWith(sourceCase.logo),
      )
      await expect(page.getByTestId(`${sourceCase.brand}-app-bar-loyalty`)).toHaveCount(0)
      await expect(page.getByTestId(`${sourceCase.brand}-app-bar-offers`)).toHaveCount(0)
      await expect(page.getByTestId(`${sourceCase.brand}-lobby-banner`).first().locator('img')).toHaveAttribute(
        'src',
        srcEndsWith(sourceCase.banner),
      )
      await expect(page.getByTestId('feature-swimlane-section')).toBeVisible()

      await expect(page.getByTestId(`${sourceCase.brand}-bottom-cash-shop`)).toBeVisible()
      await expect(page.getByTestId(`${sourceCase.brand}-bottom-get-coins`)).toHaveText('Get Coins')
      await expect(page.getByTestId(`${sourceCase.brand}-bottom-home`)).toHaveCount(0)
      await expect(page.getByTestId(`${sourceCase.brand}-bottom-games`)).toHaveCount(0)
      await expect(page.getByTestId(`${sourceCase.brand}-bottom-search`).locator('img')).toHaveAttribute(
        'src',
        srcEndsWith(sourceCase.bottomIcons.search),
      )
      await expect(page.getByTestId(`${sourceCase.brand}-bottom-notifications`).locator('img')).toHaveAttribute(
        'src',
        srcEndsWith(sourceCase.bottomIcons.notifications),
      )
      await expect(page.getByTestId(`${sourceCase.brand}-bottom-menu`).locator('img')).toHaveAttribute(
        'src',
        srcEndsWith(sourceCase.bottomIcons.menu),
      )

      for (const [id, label] of sourceCase.categoryLabels) {
        await expect(page.getByTestId(`${sourceCase.brand}-category-navigation-${id}`)).toContainText(label)
      }

      for (const gameTitle of sourceCase.games) {
        await expect(page.getByAltText(gameTitle).first()).toBeVisible()
      }

      const bodyText = await page.locator('body').innerText()
      for (const text of sourceCase.rejectedText) {
        expect(bodyText).not.toContain(text)
      }

      await page.screenshot({ path: sourceCase.screenshot, fullPage: true })
    })
  }
})
