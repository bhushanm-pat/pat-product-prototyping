import { test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce, openApp } from './helpers'

const DIR = 'logs/prototype-20260610_152200/audit'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MB_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }

async function shotScaler(page: Page, name: string) {
  const scaler = page.locator('.app-scaler').first()
  await scaler.screenshot({ path: `${DIR}/${name}.png` }).catch(async () => {
    await page.screenshot({ path: `${DIR}/${name}.png` })
  })
}

test.describe('MB audit captures', () => {
  test('lobby top, scrolled, sidebar', async ({ page }) => {
    await openApp(page, '/home?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await dismissTownEventAnnounce(page)
    await shotScaler(page, '01-lobby-top')
    const scroll = page.locator('[data-app-scroll]').first()
    await scroll.evaluate((el) => el.scrollTo(0, 900))
    await page.waitForTimeout(400)
    await shotScaler(page, '02-lobby-mid')
    await scroll.evaluate((el) => el.scrollTo(0, 2200))
    await page.waitForTimeout(400)
    await shotScaler(page, '03-lobby-deep')
    await scroll.evaluate((el) => el.scrollTo(0, 0))
    await page.getByTestId('mbbottom-bar-menu').click()
    await page.waitForTimeout(500)
    await shotScaler(page, '04-sidebar')
  })

  test('game page and header', async ({ page }) => {
    await openApp(page, '/game/fruit-frenzy?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await page.waitForTimeout(1_500)
    await shotScaler(page, '05-game-page')
  })

  test('promotions list and detail', async ({ page }) => {
    await openApp(page, '/promotions?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await dismissTownEventAnnounce(page)
    await shotScaler(page, '06-promotions-top')
    const scroll = page.locator('[data-app-scroll]').first()
    await scroll.evaluate((el) => el.scrollTo(0, 800))
    await page.waitForTimeout(300)
    await shotScaler(page, '07-promotions-mid')
    await openApp(page, '/promotions/power-chance-jackpot?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await shotScaler(page, '08-promotion-detail')
  })

  test('shop gold coins', async ({ page }) => {
    await openApp(page, '/gold-coins?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await shotScaler(page, '09-shop-top')
    const scroll = page.locator('[data-app-scroll]').first()
    await scroll.evaluate((el) => el.scrollTo(0, 900))
    await page.waitForTimeout(300)
    await shotScaler(page, '10-shop-mid')
  })

  test('profile, redeem, search', async ({ page }) => {
    await openApp(page, '/new-profile?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await shotScaler(page, '11-profile')
    await openApp(page, '/redeem?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await shotScaler(page, '12-redeem')
    await openApp(page, '/search?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await shotScaler(page, '13-search')
  })

  test('daily login dialog and loyalty', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&r=/home&d=dailyreward&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(1_200)
    await shotScaler(page, '14-daily-login')
  })

  test('star exchange and journal baseline', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await page.getByTestId('journal-rail-stars').click()
    await page.waitForTimeout(800)
    await shotScaler(page, '15-star-exchange')
  })

  test('loyalty lounge page', async ({ page }) => {
    await openApp(page, '/home?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MB_OPEN_OPTIONS)
    await page.waitForTimeout(600)
    await dismissTownEventAnnounce(page)
    const loyalty = page.getByRole('button', { name: /loyalty lounge/i }).first()
    if (await loyalty.isVisible().catch(() => false)) {
      await loyalty.click()
      await page.waitForTimeout(900)
      await shotScaler(page, '16-loyalty')
    }
  })
})
