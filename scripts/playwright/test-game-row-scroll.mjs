/**
 * Test: Game Row Scroll Behavior
 *
 * Verifies that game tiles start with left padding but can scroll to x=0
 */

import { chromium } from 'playwright'

async function testGameRowScroll() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('http://localhost:3003/')
  await page.waitForLoadState('networkidle')

  // Find the first game row tiles container
  const tilesContainer = page.locator('.game-row__tiles').first()
  const firstTile = tilesContainer.locator('.game-tile').first()

  // Get initial position of first tile
  const initialRect = await firstTile.boundingBox()
  console.log('Initial first tile position:', initialRect)
  console.log('Initial X offset:', initialRect.x)

  // Get the container's position and scroll width
  const containerRect = await tilesContainer.boundingBox()
  const containerInfo = await tilesContainer.evaluate((el) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    scrollLeft: el.scrollLeft,
    offsetWidth: el.offsetWidth,
    overflowX: getComputedStyle(el).overflowX,
    display: getComputedStyle(el).display,
    className: el.className,
  }))
  console.log('Container info:', containerInfo)

  const scrollWidth = containerInfo.scrollWidth
  const clientWidth = containerInfo.clientWidth
  const scrollLeft = containerInfo.scrollLeft

  console.log('Container rect:', containerRect)
  console.log('Scroll width:', scrollWidth, 'Client width:', clientWidth)
  console.log('Initial scroll left:', scrollLeft)

  // Calculate relative X position of first tile within container
  const relativeX = initialRect.x - containerRect.x
  console.log('Relative X of first tile:', relativeX)

  // Expected: tile should start at ~16px from container start (padding)
  if (relativeX > 10 && relativeX < 25) {
    console.log('✅ Initial position correct: tile starts with padding (~16px)')
  } else {
    console.log('❌ Initial position incorrect: expected ~16px, got', relativeX)
  }

  // Scroll the container to reveal more content (scroll right)
  // This moves content left, bringing first tile closer to container edge
  const maxScroll = scrollWidth - clientWidth
  console.log('Max scroll possible:', maxScroll)

  // Use scrollTo with behavior: 'instant' for immediate scroll
  await tilesContainer.evaluate((el) => {
    el.scrollTo({ left: 50, behavior: 'instant' })
  })
  await page.waitForTimeout(300)

  // Double-check with direct assignment
  const scrolledCorrectly = await tilesContainer.evaluate((el) => {
    if (el.scrollLeft === 0) {
      el.scrollLeft = 50
      return { tried: 'direct', result: el.scrollLeft }
    }
    return { tried: 'scrollTo', result: el.scrollLeft }
  })
  console.log('Scroll attempt result:', scrolledCorrectly)

  // Get position after scroll
  const afterScrollRect = await firstTile.boundingBox()
  const scrollLeftAfter = await tilesContainer.evaluate((el) => el.scrollLeft)

  console.log('\nAfter scrolling to scrollLeft=50:')
  console.log('First tile X:', afterScrollRect.x)
  console.log('Scroll left value:', scrollLeftAfter)

  const newRelativeX = afterScrollRect.x - containerRect.x
  console.log('New relative X:', newRelativeX)

  // The tile should have moved left (relative X decreased)
  if (scrollLeftAfter > 0) {
    console.log('✅ Scroll works: container scrollLeft =', scrollLeftAfter)

    // Check if content can scroll past the padding
    if (newRelativeX < 16) {
      console.log('✅ Content scrolled past initial padding position')
      console.log('   First tile now at', newRelativeX, 'px (started at 16px)')
    }
  } else {
    console.log('❌ Scroll not working - scrollLeft still 0')
  }

  // Now scroll back to start
  await tilesContainer.evaluate((el) => {
    el.scrollLeft = 0
  })
  await page.waitForTimeout(200)

  const resetRect = await firstTile.boundingBox()
  const resetRelativeX = resetRect.x - containerRect.x
  console.log('\nAfter reset to scrollLeft=0:')
  console.log('First tile relative X:', resetRelativeX)

  if (resetRelativeX >= 14 && resetRelativeX <= 18) {
    console.log('✅ First tile returns to initial padded position (~16px)')
  }

  await browser.close()
  console.log('\n✅ Test complete')
}

testGameRowScroll().catch(console.error)
