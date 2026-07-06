import { expect, test } from '@playwright/test'
import { dismissTownEventAnnounce, openApp } from './helpers'

test.describe('Sidebar drawer scroll lock', () => {
  test('keeps page scroll pinned while the drawer scroll reaches its bottom', async ({ page }) => {
    await openApp(page, '/home?m=fe&b=playfame&lp=0&rp=0&vm=mobile', {
      brand: 'playfame',
      viewport: { width: 1280, height: 520 },
    })
    await expect(page.getByTestId('bottom-nav-burger')).toBeVisible()

    const appRoot = page.locator('[data-app-root]').first()
    const appScroll = page.locator('[data-app-scroll]').first()
    await appScroll.evaluate((node) => {
      const sentinel = document.createElement('div')
      sentinel.dataset.testid = 'sidebar-scroll-sentinel'
      sentinel.style.blockSize = '1400px'
      sentinel.style.flex = '0 0 auto'
      sentinel.setAttribute('aria-hidden', 'true')
      node.append(sentinel)
    })
    const scrollMetrics = await appScroll.evaluate((node) => ({
      clientHeight: node.clientHeight,
      scrollHeight: node.scrollHeight,
    }))

    expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight)

    await appScroll.evaluate((node) => {
      node.scrollTop = Math.min(220, node.scrollHeight - node.clientHeight)
    })
    await appRoot.evaluate((node) => {
      node.scrollTop = Math.min(160, node.scrollHeight - node.clientHeight)
    })
    const scrollBeforeOpen = await appScroll.evaluate((node) => node.scrollTop)
    const appRootScrollBeforeOpen = await appRoot.evaluate((node) => node.scrollTop)
    expect(scrollBeforeOpen).toBeGreaterThan(0)
    expect(appRootScrollBeforeOpen).toBeGreaterThan(0)

    await page.getByTestId('bottom-nav-burger').click()
    await expect(page.getByTestId('sidebar-drawer-dialog')).toBeVisible()
    await expect(appRoot).toHaveAttribute('data-sidebar-open', 'true')
    await expect(appScroll).toHaveAttribute('data-sidebar-open', 'true')
    await expect.poll(() => appRoot.evaluate((node) => getComputedStyle(node).overflowY)).toBe('hidden')
    await expect.poll(() => appScroll.evaluate((node) => getComputedStyle(node).overflowY)).toBe('hidden')

    const drawerContent = page.locator('.sidebar-drawer__content').first()
    await drawerContent.evaluate((node) => {
      node.scrollTop = node.scrollHeight
    })
    const bottomNavBox = await page.getByTestId('bottom-navigation').boundingBox()
    const drawerBox = await drawerContent.boundingBox()
    const appScrollBox = await appScroll.boundingBox()
    expect(drawerBox).not.toBeNull()
    expect(bottomNavBox).not.toBeNull()
    expect(appScrollBox).not.toBeNull()

    if (drawerBox && bottomNavBox && appScrollBox) {
      expect(drawerBox.y).toBeGreaterThanOrEqual(appScrollBox.y - 1)
      const drawerToBottomNavGap = bottomNavBox.y - (drawerBox.y + drawerBox.height)
      expect(drawerToBottomNavGap).toBeLessThanOrEqual(1)
    }

    if (drawerBox) {
      await page.mouse.move(drawerBox.x + drawerBox.width / 2, drawerBox.y + drawerBox.height / 2)
    }

    const appRootScrollBeforeWheel = await appRoot.evaluate((node) => node.scrollTop)
    await page.mouse.wheel(0, 2400)

    await expect.poll(() => appScroll.evaluate((node) => node.scrollTop)).toBe(scrollBeforeOpen)
    await expect.poll(() => appRoot.evaluate((node) => node.scrollTop)).toBe(appRootScrollBeforeWheel)
  })

  test('keeps MegaBonanza drawer flush with its bottom bar', async ({ page }) => {
    await openApp(page, '/home?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', {
      brand: 'megabonanza',
      viewport: { width: 1280, height: 620 },
    })
    await dismissTownEventAnnounce(page)

    await page.getByTestId('mbbottom-bar-menu').click()
    await expect(page.getByTestId('mbsidebar-drawer-dialog')).toBeVisible()

    const drawerBox = await page.locator('.mb-drawer__content').boundingBox()
    const bottomBarBox = await page.getByTestId('mbbottom-bar-navigation').boundingBox()
    expect(drawerBox).not.toBeNull()
    expect(bottomBarBox).not.toBeNull()

    if (drawerBox && bottomBarBox) {
      const drawerToBottomBarGap = bottomBarBox.y - (drawerBox.y + drawerBox.height)
      expect(drawerToBottomBarGap).toBeLessThanOrEqual(1)
    }
  })

  test('opens Jackpota drawer in the visible viewport after page scroll', async ({ page }) => {
    await openApp(page, '/home?m=fe&b=jackpota&lp=0&rp=0&vm=mobile', {
      brand: 'jackpota',
      viewport: { width: 1280, height: 560 },
    })

    const appScroll = page.locator('[data-app-scroll]').first()
    await appScroll.evaluate((node) => {
      const sentinel = document.createElement('div')
      sentinel.dataset.testid = 'jackpota-sidebar-scroll-sentinel'
      sentinel.style.blockSize = '1400px'
      sentinel.style.flex = '0 0 auto'
      sentinel.setAttribute('aria-hidden', 'true')
      node.append(sentinel)
      node.scrollTop = Math.min(260, node.scrollHeight - node.clientHeight)
    })

    await expect.poll(() => appScroll.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)

    await page.getByTestId('jackpota-bottom-menu').click()
    await expect(page.getByTestId('jackpota-sidebar-drawer')).toBeVisible()

    const drawerBox = await page.getByTestId('jackpota-sidebar-drawer').boundingBox()
    const bottomBarBox = await page.getByTestId('jackpota-bottom-bar').boundingBox()
    const appScrollBox = await appScroll.boundingBox()
    expect(drawerBox).not.toBeNull()
    expect(bottomBarBox).not.toBeNull()
    expect(appScrollBox).not.toBeNull()

    if (drawerBox && bottomBarBox && appScrollBox) {
      expect(drawerBox.y).toBeGreaterThanOrEqual(appScrollBox.y - 1)
      const drawerToBottomBarGap = bottomBarBox.y - (drawerBox.y + drawerBox.height)
      expect(drawerToBottomBarGap).toBeLessThanOrEqual(1)
    }

    await page.getByTestId('jackpota-rewards-button').click()
    await expect(page.getByTestId('jackpota-reward-drawer')).toBeVisible()

    const rewardDrawerBox = await page.getByTestId('jackpota-reward-drawer').boundingBox()
    expect(rewardDrawerBox).not.toBeNull()

    if (rewardDrawerBox && appScrollBox) {
      expect(rewardDrawerBox.y).toBeGreaterThanOrEqual(appScrollBox.y - 1)
      expect(rewardDrawerBox.y + rewardDrawerBox.height).toBeLessThanOrEqual(appScrollBox.y + appScrollBox.height + 1)
    }
  })
})
