import { expect, test, type Locator } from '@playwright/test'
import { openApp } from './helpers'

/**
 * The Sequential Slim dialog primary action must reuse the brand's bottom-bar
 * "Get Coins" button style (fill, text colour, radius, weight, transform) — it
 * is NOT allowed to invent its own button style. Only figma-themed features
 * bring their own button from their figma theme.
 */

const BRANDS = ['jackpota', 'ace', 'spindoo'] as const
const STYLE_PROPS = [
  'backgroundColor',
  'backgroundImage',
  'color',
  'borderRadius',
  'fontWeight',
  'textTransform',
] as const

type ButtonStyle = Record<(typeof STYLE_PROPS)[number], string>

async function readButtonStyle(locator: Locator): Promise<ButtonStyle> {
  return locator.evaluate((el) => {
    const s = getComputedStyle(el)
    return {
      backgroundColor: s.backgroundColor,
      backgroundImage: s.backgroundImage,
      color: s.color,
      borderRadius: s.borderRadius,
      fontWeight: s.fontWeight,
      textTransform: s.textTransform,
    }
  })
}

test.describe('Sequential Slim primary button matches the brand Get Coins button', () => {
  for (const brand of BRANDS) {
    test(`${brand}: dialog CTA reuses the bottom-bar Get Coins style`, async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.clear()
      })
      await openApp(page, `/?m=fe&b=${brand}&lp=0&rp=0`, { brand })

      const getCoins = page.getByTestId(`${brand}-bottom-get-coins`)
      await expect(getCoins).toBeVisible({ timeout: 10_000 })
      const getCoinsStyle = await readButtonStyle(getCoins)

      await page.evaluate(async () => {
        const { reinitializePresets } = await import('/src/app/hooks/useAutoInitOffers.ts')
        reinitializePresets()
      })

      const icon = page.getByTestId('feature-icon-sequentialSlim-preset-sequential-slim-quest')
      await expect(icon).toBeVisible({ timeout: 10_000 })
      await icon.click()

      const cta = page.getByTestId('sequential-slim-primary-action')
      await expect(cta).toBeVisible({ timeout: 10_000 })
      const ctaStyle = await readButtonStyle(cta)

      for (const prop of STYLE_PROPS) {
        expect(ctaStyle[prop], `${brand} active CTA ${prop} should match Get Coins`).toBe(getCoinsStyle[prop])
      }

      // The terminal "Close" variant of the same button must ALSO use the Get Coins style
      // (it must not fall back to a neutral fill). Drive the modifier class directly so the
      // assertion targets the CSS, not the questline state machine.
      await cta.evaluate((el) => {
        el.classList.remove(
          'sequential-slim-dialog__primary-action--go',
          'sequential-slim-dialog__primary-action--claim_quests',
          'sequential-slim-dialog__primary-action--claim_bonus',
        )
        el.classList.add('sequential-slim-dialog__primary-action--close')
      })
      const closeStyle = await readButtonStyle(cta)
      for (const prop of STYLE_PROPS) {
        expect(closeStyle[prop], `${brand} Close CTA ${prop} should match Get Coins`).toBe(getCoinsStyle[prop])
      }
    })
  }
})
