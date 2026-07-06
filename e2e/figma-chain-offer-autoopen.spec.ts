import { test, expect } from '@playwright/test'

test('auto-opened dialog viewer should use container dimensions, not frame size', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear()
  })
  await page.goto('/?m=fe&lp=0&rp=0&d=figmachainoffer&ft=dynamic')

  // Wait for the chain offer viewer to appear
  const viewer = page.locator('[data-testid="chain-offer-viewer"]')
  await expect(viewer).toBeVisible({ timeout: 10000 })

  await expect
    .poll(
      async () => {
        const currentStyle = (await viewer.getAttribute('style')) ?? ''
        const currentWidth = /--wrapper-width:\s*(\d+)px/.exec(currentStyle)
        return currentWidth ? Number(currentWidth[1]) : 0
      },
      { timeout: 10_000 },
    )
    .toBeGreaterThan(0)

  const style = (await viewer.getAttribute('style')) ?? ''
  const container = page.locator('[data-testid="modal-content"] > div')
  const box = await container.first().boundingBox()

  // Parse wrapper-width from style
  const widthMatch = /--wrapper-width:\s*(\d+)px/.exec(style)
  const wrapperWidth = widthMatch ? Number(widthMatch[1]) : 0

  // The viewer width should match the container, NOT the ZIP's native frame (414)
  expect(wrapperWidth).not.toBe(414)
  expect(wrapperWidth).toBeGreaterThan(0)
  if (box) {
    expect(wrapperWidth).toBeLessThanOrEqual(box.width)
  }
})
