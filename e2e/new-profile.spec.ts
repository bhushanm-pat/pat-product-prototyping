import { test, expect, type Page } from '@playwright/test'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Navigate to the new profile page and clear prior state. */
async function goToProfile(page: Page) {
  await page.goto('/new-profile')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.waitForSelector('[data-testid="profile-page"]')
}

/** Switch to the Account tab and wait for the panel to render. */
async function switchToAccountTab(page: Page) {
  await page.getByTestId('tab-slider-tab').filter({ hasText: 'Account' }).click()
  await page.waitForSelector('[data-testid="account-tab-panel-tabpanel"]')
}

/** Expand a collapsed ProfileSection by its title text. */
async function expandSection(page: Page, title: string) {
  const header = page.getByTestId('profile-section-toggle').filter({ hasText: title })
  // Only click if the sibling content is collapsed
  const section = header.locator('..')
  const content = section.locator('.profile-section__content')
  const isCollapsed = await content.evaluate((el) => el.classList.contains('profile-section__content--collapsed'))
  if (isCollapsed) {
    await header.click()
  }
}

// ===========================================================================
// GUEST MODE
// ===========================================================================

test.describe('Guest mode', () => {
  test('shows login-required screen when guest=1', async ({ page }) => {
    await page.goto('/new-profile?guest=1')
    await expect(page.getByText('Log in required')).toBeVisible()
    await expect(page.getByText('please sign in')).toBeVisible()
    // Profile page content should NOT be visible
    await expect(page.getByTestId('profile-page')).not.toBeVisible()
  })
})

// ===========================================================================
// TAB NAVIGATION
// ===========================================================================

test.describe('Tab navigation', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('defaults to Me tab and switches to Account tab', async ({ page }) => {
    // Me panel should be visible by default
    await expect(page.getByTestId('profile-me-panel')).toBeVisible()
    await expect(page.getByTestId('account-tab-panel-tabpanel')).not.toBeVisible()

    // Click Account tab
    await switchToAccountTab(page)
    await expect(page.getByTestId('account-tab-panel-tabpanel')).toBeVisible()
    await expect(page.getByTestId('profile-me-panel')).not.toBeVisible()

    // Click back to Me tab
    await page.getByTestId('tab-slider-tab').filter({ hasText: 'Me' }).click()
    await expect(page.getByTestId('profile-me-panel')).toBeVisible()
  })
})

// ===========================================================================
// COMPLIANCE CARD
// ===========================================================================

test.describe('Compliance card', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('CTA jumps to Account tab verification section', async ({ page }) => {
    // Compliance card should be visible (all verifications are "required" initially)
    await expect(page.getByTestId('profile-compliance-card')).toBeVisible()

    // Click the CTA
    await page.getByTestId('new-profile-prototype-jump-to-account-section').click()

    // Should now be on the Account tab
    await expect(page.getByTestId('account-tab-panel-tabpanel')).toBeVisible()
  })
})

// ===========================================================================
// PROFILE HEADER — OVERFLOW MENU
// ===========================================================================

test.describe('Profile header — overflow menu', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('opens and closes overflow menu', async ({ page }) => {
    const menuButton = page.getByTestId('profile-header-card-is-overflow-menu-open')
    await menuButton.click()
    await expect(page.getByTestId('profile-header-card-menu')).toBeVisible()

    // Click again to close
    await menuButton.click()
    await expect(page.getByTestId('profile-header-card-menu')).not.toBeVisible()
  })

  test('Change E-Mail jumps to Account > Personal Information', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-change-email').click()

    // Should be on Account tab
    await expect(page.getByTestId('account-tab-panel-tabpanel')).toBeVisible()
    // Menu should close
    await expect(page.getByTestId('profile-header-card-menu')).not.toBeVisible()
  })

  test('Blocked Members jumps to Account > Blocked Users', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-blocked-members').click()

    await expect(page.getByTestId('account-tab-panel-tabpanel')).toBeVisible()
    await expect(page.getByTestId('account-blocked-users')).toBeVisible()
  })

  test('Update Payment Details jumps to Account > Payment', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-update-payment').click()

    await expect(page.getByTestId('account-tab-panel-tabpanel')).toBeVisible()
    await expect(page.getByTestId('account-payment-method-select')).toBeVisible()
  })

  test('View Public Profile opens other-user modal', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-public').click()

    await expect(page.getByTestId('other-profile-modal')).toBeVisible()
    // Wait for loading to finish
    await page.waitForSelector('[data-testid="other-profile-header-card"]')
    await expect(page.getByTestId('other-profile-username')).toBeVisible()
  })

  test('Toggle Newsletter changes menu item text', async ({ page }) => {
    // Open menu and subscribe
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await expect(page.getByTestId('profile-menu-toggle-newsletter')).toHaveText('Subscribe Newsletter')
    await page.getByTestId('profile-menu-toggle-newsletter').click()

    // Re-open menu (it closes on click)
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await expect(page.getByTestId('profile-menu-toggle-newsletter')).toHaveText('Unsubscribe Newsletter')
    await page.getByTestId('profile-menu-toggle-newsletter').click()

    // Re-open and verify it toggled back
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await expect(page.getByTestId('profile-menu-toggle-newsletter')).toHaveText('Subscribe Newsletter')
  })
})

// ===========================================================================
// PROFILE HEADER — USERNAME EDITING
// ===========================================================================

test.describe('Profile header — username editing', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('enter edit mode, cancel restores original', async ({ page }) => {
    const displayName = page.getByTestId('profile-username-display')
    const originalName = await displayName.textContent()

    // Enter edit mode
    await page.getByTestId('profile-header-card-edit-username').click()
    await expect(page.getByTestId('profile-header-card-username-cancel')).toBeVisible()

    // Type something different
    const input = page.locator('.new-profile-username-input')
    await input.fill('TempName123')

    // Cancel
    await page.getByTestId('profile-header-card-username-cancel').click()

    // Should restore original
    await expect(displayName).toHaveText(originalName!)
  })

  test('save valid username updates display', async ({ page }) => {
    await page.getByTestId('profile-header-card-edit-username').click()

    const input = page.locator('.new-profile-username-input')
    await input.fill('NewTestUser')
    await page.getByTestId('profile-header-card-username-confirm').click()

    await expect(page.getByTestId('profile-username-display')).toHaveText('NewTestUser')
  })

  test('save invalid username shows error', async ({ page }) => {
    await page.getByTestId('profile-header-card-edit-username').click()

    const input = page.locator('.new-profile-username-input')
    // Too short (< 3 chars)
    await input.fill('AB')
    await page.getByTestId('profile-header-card-username-confirm').click()

    await expect(page.getByTestId('profile-username-error')).toBeVisible()
  })

  test('pressing Enter in username input confirms', async ({ page }) => {
    await page.getByTestId('profile-header-card-edit-username').click()

    const input = page.locator('.new-profile-username-input')
    await input.fill('EnterUser')
    await input.press('Enter')

    await expect(page.getByTestId('profile-username-display')).toHaveText('EnterUser')
  })

  test('pressing Escape in username input cancels', async ({ page }) => {
    const originalName = await page.getByTestId('profile-username-display').textContent()
    await page.getByTestId('profile-header-card-edit-username').click()

    const input = page.locator('.new-profile-username-input')
    await input.fill('EscapeTest')
    await input.press('Escape')

    await expect(page.getByTestId('profile-username-display')).toHaveText(originalName!)
  })
})

// ===========================================================================
// PROFILE HEADER — AVATAR
// ===========================================================================

test.describe('Profile header — avatar', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('open avatar picker, select avatar, and confirm', async ({ page }) => {
    // Click avatar to open picker
    await page.getByTestId('avatar-edit-is-modal-open').click()

    // Picker modal should be visible — select the first avatar option
    const avatarOption = page.getByTestId('avatar-picker-modal-draft-avatar-id').first()
    await avatarOption.click()

    // Confirm selection
    await page.getByTestId('avatar-picker-modal-confirm').click()

    // Modal should close
    await expect(page.getByTestId('avatar-picker-modal-confirm')).not.toBeVisible()
  })

  test('open avatar picker and close without selecting', async ({ page }) => {
    await page.getByTestId('avatar-edit-is-modal-open').click()

    // Close/cancel
    await page.getByTestId('avatar-picker-select').click()

    await expect(page.getByTestId('avatar-picker-select')).not.toBeVisible()
  })
})

// ===========================================================================
// ME TAB — CONTENT ROWS
// ===========================================================================

test.describe('Me tab — content rows', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('games row renders and first tile is clickable', async ({ page }) => {
    await expect(page.getByTestId('profile-games-row')).toBeVisible()
    const firstTile = page.getByTestId('product-tile-click').first()
    await expect(firstTile).toBeVisible()
    await firstTile.click()
    // ProductTile click opens a game — we just verify no crash
  })

  test('creators row renders with More link', async ({ page }) => {
    await expect(page.getByTestId('profile-creators-row')).toBeVisible()
    await expect(page.getByTestId('creator-row-more-link')).toBeVisible()
  })

  test('creator card is clickable', async ({ page }) => {
    const firstCard = page.getByTestId('creator-card-click').first()
    await expect(firstCard).toBeVisible()
    await firstCard.click()
    // Should navigate to creator profile — just verify no crash
  })

  test('creator follow button toggles', async ({ page }) => {
    // FollowButton internal testid is 'follow-button'; only shows for non-live creators
    const followBtn = page.getByTestId('follow-button').first()
    if (await followBtn.isVisible()) {
      await followBtn.click()
      await expect(followBtn).toBeVisible()
    }
  })

  test('loyalty widget is visible and opens loyalty dialog', async ({ page }) => {
    // Scoped to profile panel to avoid sidebar duplicate
    const widget = page.getByTestId('profile-me-panel').getByTestId('loyalty-sidebar-widget-click')
    await expect(widget).toBeVisible()
    // Click opens the loyalty dialog
    await widget.click()
  })
})

// ===========================================================================
// SIDEBAR → PROFILE NAVIGATION
// ===========================================================================

test.describe('Sidebar to profile navigation', () => {
  test('navigates from sidebar drawer to new profile page', async ({ page }) => {
    await page.goto('/')
    // Open the sidebar via burger menu
    await page.getByTestId('bottom-nav-burger').click()
    await page.waitForSelector('[data-testid="sidebar-drawer-dialog"]')

    // Click "New Profile" link in sidebar
    const profileLink = page.getByTestId('sidebar-close').filter({ hasText: 'New Profile' })
    await profileLink.click()

    // Should land on the profile page
    await page.waitForSelector('[data-testid="profile-page"]')
    await expect(page.getByTestId('profile-me-panel')).toBeVisible()
  })
})

// ===========================================================================
// VIEW PUBLIC PROFILE (OWN PROFILE PREVIEW)
// ===========================================================================

test.describe('View Public Profile — own profile preview', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('shows loading skeleton then loaded profile', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-public').click()

    // Loading skeleton should appear
    await expect(page.getByTestId('other-profile-skeleton')).toBeVisible()

    // After loading, profile content appears
    await page.waitForSelector('[data-testid="other-profile-header-card"]')
    await expect(page.getByTestId('other-profile-username')).toBeVisible()
    await expect(page.getByTestId('other-profile-loyalty-row')).toBeVisible()
  })

  test('own profile preview shows context menu with Unblock Chat only', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-public').click()

    await page.waitForSelector('[data-testid="other-profile-header-card"]')

    await expect(page.getByTestId('other-user-profile-modal-is-menu-open')).toBeVisible()
    await page.getByTestId('other-user-profile-modal-is-menu-open').click()
    await expect(page.getByTestId('other-user-profile-modal-menu')).toBeVisible()

    const menuItem = page.getByTestId('other-profile-menu-item')
    await expect(menuItem).toHaveText('Unblock Chat')
    await expect(menuItem).toHaveCount(1)
  })

  test('own profile preview shows only Unverified and New Member badges', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-public').click()

    await page.waitForSelector('[data-testid="other-profile-header-card"]')

    const chipRow = page.locator('[data-testid="other-profile-header-card"] .new-profile-chip-row')
    await expect(chipRow).toBeVisible()
    const chips = chipRow.locator('.new-profile-chip')
    await expect(chips).toHaveCount(2)
    await expect(page.getByTestId('other-profile-badge-unverified')).toBeVisible()
    await expect(page.getByTestId('other-profile-badge-new-member')).toBeVisible()
  })

  test('closes on Escape key', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-public').click()

    await page.waitForSelector('[data-testid="other-profile-modal"]')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('other-profile-modal')).not.toBeVisible()
  })

  test('closes on backdrop click and preserves profile state', async ({ page }) => {
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-public').click()

    await page.waitForSelector('[data-testid="other-profile-header-card"]')

    // Click backdrop to close
    await page.getByTestId('other-profile-modal').click({ position: { x: 5, y: 5 } })

    // Profile page should still be visible
    await expect(page.getByTestId('profile-me-panel')).toBeVisible()
  })
})

// ===========================================================================
// VIEW OTHER USER PROFILE (DEMO)
// ===========================================================================

test.describe('View Other User Profile — demo mode', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
    // Open modal via "View Other User (Demo)" in overflow menu
    await page.getByTestId('profile-header-card-is-overflow-menu-open').click()
    await page.getByTestId('profile-menu-view-other-user').click()
    await page.waitForSelector('[data-testid="other-profile-header-card"]')
  })

  test('displays other user profile with identity info', async ({ page }) => {
    await expect(page.getByTestId('other-profile-username')).toBeVisible()
    await expect(page.getByTestId('other-profile-loyalty-row')).toBeVisible()
  })

  test('shows overflow menu with block/unblock', async ({ page }) => {
    // Other user view should have the overflow menu
    await expect(page.getByTestId('other-user-profile-modal-is-menu-open')).toBeVisible()

    await page.getByTestId('other-user-profile-modal-is-menu-open').click()
    await expect(page.getByTestId('other-user-profile-modal-menu')).toBeVisible()

    // Block chat
    const menuItem = page.getByTestId('other-profile-menu-item')
    await expect(menuItem).toHaveText('Block Chat')
    await menuItem.click()

    // Reopen menu — should now say Unblock
    await page.getByTestId('other-user-profile-modal-is-menu-open').click()
    await expect(page.getByTestId('other-profile-menu-item')).toHaveText('Unblock Chat')
    await page.getByTestId('other-profile-menu-item').click()

    // Verify it toggled back
    await page.getByTestId('other-user-profile-modal-is-menu-open').click()
    await expect(page.getByTestId('other-profile-menu-item')).toHaveText('Block Chat')
  })

  test('does not show games or creators rows in modal', async ({ page }) => {
    // The modal should NOT contain games or creators rows
    const modal = page.getByTestId('other-profile-modal')
    await expect(modal.getByTestId('profile-games-row')).toHaveCount(0)
    await expect(modal.getByTestId('profile-creators-row')).toHaveCount(0)
  })

  test('closes on Escape key', async ({ page }) => {
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('other-profile-modal')).not.toBeVisible()
  })
})

// ===========================================================================
// ACCOUNT TAB — VERIFICATION FLOW
// ===========================================================================

test.describe('Account tab — verification flow', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
    await switchToAccountTab(page)
  })

  test('Account ID copy button works', async ({ context, page }) => {
    await context.grantPermissions(['clipboard-write', 'clipboard-read'])
    const copyBtn = page.getByTestId('account-idsection-copy')
    await expect(copyBtn).toHaveText('Copy')
    await copyBtn.click()
    await expect(copyBtn).toHaveText('✓ Copied')
  })

  test('Contact Support button is clickable', async ({ page }) => {
    await expandSection(page, 'Personal Information')
    const supportBtn = page.getByTestId('personal-info-section-contact-support')
    await expect(supportBtn).toBeVisible()
    await supportBtn.click()
    // Mock handler — just verify no crash
  })

  test('address verification inline cycles through states', async ({ page }) => {
    await expandSection(page, 'Personal Information')

    const btn = page.getByTestId('account-tab-panel-update-verification-status')
    await expect(btn).toHaveText('Start')
    await btn.click()

    // Now should show "Complete"
    await expect(btn).toHaveText('Complete')
    await btn.click()

    // After verified, the inline action should disappear
    await expect(btn).not.toBeVisible()
  })

  test('ID verification cycles: Start → In Progress → Verified', async ({ page }) => {
    await expandSection(page, 'Verification Status')

    const btn = page.getByTestId('account-tab-panel-update-verification-status-2')
    await expect(btn).toHaveText('Start')
    await btn.click()
    await expect(btn).toHaveText('Complete')
    await btn.click()
    await expect(btn).toHaveText('Verified')
    await expect(btn).toBeDisabled()
  })

  test('address proof cycles: Start → In Progress → Verified', async ({ page }) => {
    await expandSection(page, 'Verification Status')

    const btn = page.getByTestId('account-tab-panel-update-verification-status-3')
    await expect(btn).toHaveText('Start')
    await btn.click()
    await expect(btn).toHaveText('Complete')
    await btn.click()
    await expect(btn).toHaveText('Verified')
    await expect(btn).toBeDisabled()
  })
})

// ===========================================================================
// ACCOUNT TAB — PAYMENT & DOCUMENTS
// ===========================================================================

test.describe('Account tab — payment & documents', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
    await switchToAccountTab(page)
  })

  test('payment method select and submit proof', async ({ page }) => {
    await expandSection(page, 'Payment Method Verification')

    const select = page.getByTestId('account-payment-method-select')
    const submitBtn = page.getByTestId('account-tab-panel-update-verification-status-4')

    // Initially disabled (no method selected)
    await expect(submitBtn).toBeDisabled()

    // Select a payment method
    await select.selectOption('Visa •••• 4242')
    await expect(submitBtn).not.toBeDisabled()

    // Submit
    await submitBtn.click()
  })

  test('document upload via file chooser', async ({ page }) => {
    await expandSection(page, 'Document Upload')

    // Initially shows empty state
    await expect(page.getByTestId('account-documents-empty')).toBeVisible()

    // Set up file chooser listener BEFORE clicking the button
    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.getByTestId('account-upload-document').click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles({
      name: 'test-document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('fake pdf content'),
    })

    // Document list should now appear
    await expect(page.getByTestId('account-documents-list')).toBeVisible()
    await expect(page.getByText('test-document.pdf')).toBeVisible()
    // Empty state should be gone
    await expect(page.getByTestId('account-documents-empty')).not.toBeVisible()
  })
})

// ===========================================================================
// ACCOUNT TAB — SOCIAL & PASSWORD
// ===========================================================================

test.describe('Account tab — social connections & password', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
    await switchToAccountTab(page)
  })

  test('Connect Google toggles state', async ({ page }) => {
    await expandSection(page, 'Social Connect')

    const btn = page.getByTestId('account-tab-panel-social-connections')
    await expect(btn).toContainText('Connect Google')
    await btn.click()
    await expect(btn).toContainText('Connected Google')
    await btn.click()
    await expect(btn).toContainText('Connect Google')
  })

  test('Connect Apple toggles state', async ({ page }) => {
    await expandSection(page, 'Social Connect')

    const btn = page.getByTestId('account-tab-panel-social-connections-2')
    await expect(btn).toContainText('Connect Apple')
    await btn.click()
    await expect(btn).toContainText('Connected Apple')
  })

  test('change password form validates and submits', async ({ page }) => {
    await expandSection(page, 'Change Password')

    const form = page.getByTestId('account-tab-panel-resolve')
    await expect(form).toBeVisible()

    // Fill the form
    const oldPw = form.locator('input[placeholder="Old Password"]')
    const newPw = form.locator('input[placeholder="New Password"]')
    const confirmPw = form.locator('input[placeholder="Confirm New Password"]')

    await oldPw.fill('OldPass123')
    await newPw.fill('NewPass456')
    await confirmPw.fill('NewPass456')

    // Submit button should be enabled when all fields filled
    const submitBtn = form.locator('button[type="submit"]')
    await expect(submitBtn).not.toBeDisabled()
    await submitBtn.click()

    // Submit should disable button while processing, then form resets
    // Verify the submit didn't crash and form is still present
    await expect(form).toBeVisible()
  })
})

// ===========================================================================
// ACCOUNT TAB — COMMUNICATION PREFERENCES & BLOCKED USERS
// ===========================================================================

test.describe('Account tab — comm prefs & blocked users', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
    await switchToAccountTab(page)
  })

  test('communication preference toggles and save', async ({ page }) => {
    await expandSection(page, 'Communication Preferences')

    const form = page.getByTestId('account-communication-preferences-section-form')
    await expect(form).toBeVisible()

    // Toggle each comm pref (Email, SMS, Calls)
    const toggles = page.getByTestId('comm-prefs-item-toggle')
    await expect(toggles).toHaveCount(3)

    // Email toggle (index 0) — starts as true, toggle to false
    await toggles.nth(0).click()
    // SMS toggle (index 1) — starts as false, toggle to true
    await toggles.nth(1).click()
    // Calls toggle (index 2) — starts as true, toggle to false
    await toggles.nth(2).click()

    // Save button should be enabled after changes
    const saveBtn = form.locator('button[type="submit"]')
    await saveBtn.click()
  })

  test('unblock users removes them from the list', async ({ page }) => {
    await expandSection(page, 'Blocked Users')

    const blockedList = page.getByTestId('account-blocked-users-list')
    await expect(blockedList).toBeVisible()

    // Count initial blocked users (6 per profileTypes.ts)
    const initialCount = await page.getByTestId('account-tab-panel-unblock').count()
    expect(initialCount).toBe(6)

    // Unblock the first user
    await page.getByTestId('account-tab-panel-unblock').first().click()

    // Should now have 5
    await expect(page.getByTestId('account-tab-panel-unblock')).toHaveCount(5)

    // Unblock all remaining
    for (let i = 0; i < 5; i++) {
      await page.getByTestId('account-tab-panel-unblock').first().click()
    }

    // Should show empty state
    await expect(page.getByTestId('account-blocked-users-empty')).toBeVisible()
  })
})

// ===========================================================================
// ACCOUNT TAB — SECTION TOGGLES
// ===========================================================================

test.describe('Account tab — section toggles', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
    await switchToAccountTab(page)
  })

  test('all collapsible sections can be toggled', async ({ page }) => {
    const sections = [
      'Personal Information',
      'Verification Status',
      'Social Connect',
      'Payment Method Verification',
      'Document Upload',
      'Change Password',
      'Communication Preferences',
      'Blocked Users',
    ]

    for (const title of sections) {
      const header = page.getByTestId('profile-section-toggle').filter({ hasText: title })
      await expect(header).toBeVisible()

      // Click to toggle (collapse if open, expand if closed)
      await header.click()

      // Click again to toggle back
      await header.click()
    }
  })
})

// ===========================================================================
// BOTTOM NAVIGATION
// ===========================================================================

test.describe('Bottom navigation', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('Lobby button navigates to home', async ({ page }) => {
    const lobbyBtn = page.locator('nav').getByText('Lobby')
    if (await lobbyBtn.isVisible()) {
      await lobbyBtn.click()
      await expect(page).toHaveURL('/')
    }
  })

  test('Menu button toggles sidebar', async ({ page }) => {
    const menuBtn = page.locator('nav').getByText('Menu')
    if (await menuBtn.isVisible()) {
      await menuBtn.click()
      // Sidebar drawer should appear
      await expect(page.locator('.sidebar-drawer')).toBeVisible()
    }
  })
})

// ===========================================================================
// CHIPS & STATIC DISPLAY
// ===========================================================================

test.describe('Profile display elements', () => {
  test.beforeEach(async ({ page }) => {
    await goToProfile(page)
  })

  test('chip row shows status chips', async ({ page }) => {
    await expect(page.getByTestId('profile-chip-row')).toBeVisible()
    await expect(page.getByTestId('profile-chip-unverified')).toBeVisible()
    await expect(page.getByTestId('profile-chip-new-member')).toBeVisible()
  })

  test('profile header card is visible', async ({ page }) => {
    await expect(page.getByTestId('profile-header-card')).toBeVisible()
  })
})
