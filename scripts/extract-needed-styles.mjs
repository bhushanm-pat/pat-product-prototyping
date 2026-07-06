#!/usr/bin/env node
/**
 * Extract only the CSS rules needed by PlayFame mock components from public/css
 * Output: src/playfame/styles/production/extracted.css (scoped to [data-playfame])
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = join(__dirname, '..')
const publicCssDir = join(projectRoot, 'public', 'css')
const outputDir = join(projectRoot, 'src', 'playfame', 'styles', 'production')

// All CSS module class names used by PlayFame mock components
const NEEDED_CLASSES = [
  // Header
  'Header_root__t1iyN',
  'Header_solidAppbar__GgDp9',
  'Header_headerWrapper__5GHns',
  'Header_mobileHeader__Jh8Ni',
  'Header_logoColumn__zJ_9i',
  'Header_mobileHeaderRightCol__MNhAo',
  'Header_searchButton__1DxVY',
  'BrandLogoLink_logo__DmhPX',

  // Cash Balance / Currency
  'styles_root__mCTjK',
  'styles_cashBalanceWrap__dpZ0n',
  'styles_root__yxf9b',
  'styles_headerMode__4pypJ',
  'styles_labels__DcaxE',
  'styles_reversedText__K3fjq',
  'styles_link__1ezVS',
  'styles_label__9sAzS',
  'styles_labelMobile__A4kyI',
  'styles_currencyText__vrOmj',
  'styles_currencyGCText__tbYPp',
  'styles_currencySCText__SfUqM',
  'styles_currencyTextWithBg__sxFdY',
  'styles_icon__lMiVC',
  'styles_currencyName__3N9eT',

  // Layout
  'Layout_fullContent',
  'Layout_isFullWidthContainer',
  'Layout_footer__cFYCg',
  'Layout_footerWithNoOffset___PDj_',

  // Features Icons / Swimlane Layout
  'FeaturesIcons_root__bTCHZ',
  'FeaturesIcons_root__H45hJ',
  'BackgroungImage_vars__WiRUP',
  'BackgroungImage_root__f3757',
  'BackgroungImage_coverContainer__Aa4N1',
  'BackgroungImage_cover__ZAkC9',
  'SwimlaneLayout_vars__9Bu1Y',
  'SwimlaneLayout_iconsSwimlane__ohefI',
  'SwimlaneLayout_swimlaneContainerRoot__3_lrd',
  'SwimlaneLayout_bottom__fGfHZ',
  'SwimlaneLayout_mobile__jqEAO',
  'SwimlaneLayout_iconsSwimlaneContainer__3e_Q6',
  'SwimlaneLayout_swimlaneItem__T471I',

  // Widget Container
  'WidgetContainer_vars__5xkTP',
  'WidgetContainer_widgetWrapper___GVpc',
  'WidgetContainer_bottom__SuNn_',
  'WidgetContainer_swimlane__piJeN',
  'WidgetContainer_samePlacement__QG_gF',
  'WidgetContainer_widgetContainer__C77Iu',
  'WidgetContainer_timerWrapper__677co',

  // Widget V1
  'WidgetV1_root__JlI6g',
  'WidgetV1_namedProgress__U8z19',
  'WidgetV1_progressBar__J4tw_',

  // Progress Bar
  'ProgressBarWithLevel_wrapper__TmLRK',
  'ProgressBarWithLevel_levelIconContainer__ktokE',
  'ProgressBarWithLevel_currentLevel__7XWpc',
  'ProgressBarWithLevel_nextLevel__CZ921',
  'ProgressBar_root__00qoq',
  'ProgressBar_progressBar__5YY32',
  'ProgressBar_progressText__DcXRn',
  'IconAwareProgressBar_progressBar__l1GWF',
  'IconAwareProgressBar_namedProgress__miLiN',

  // Scroll containers
  'styles_scrollWrap__rOHSF',
  'styles_scrollContainer__SPCjI',
  'styles_scrollWrap',
  'styles_scrollContainer',

  // Categories / Pills
  'CategoriesStickyWrapper_stickyBorderWrapper__f9VRk',
  'CategoriesStickyWrapper_root__m05aG',
  'CategoriesStickyWrapper_stickyRoot__upTa0',
  'CategoriesStickyWrapper_pageContent__gc_S0',
  'HomeStickyCategories_categoriesStickyWrapper__i1Yhe',
  'HomeStickyCategories_decorativeBackground__fxKbb',
  'Categories_root__3uEw5',
  'Categories_categories__pG6vs',
  'Categories_pill__cIW57',
  'Pill_pillRoot__JLx0P',
  'Pill_selectedPill__mhp3S',
  'Pill_pillLabel__jFAZB',

  // Home Content
  'HomeContent_pageContent',
  'HomeContent_pageContentRow',
  'HomeContent_slotsRowContainerstyles_root',
  'HomeContent_title',

  // Game Swimlane / Tiles
  'styles_root',
  'styles_root',
  'styles_titleWithLink',
  'styles_link',
  'styles_tilesGrid',
  'styles_tilesContainer',
  'ProductTile_root',
  'ProductTile_rootVisible',
  'ProductTile_imageContainer',
  'ProductTile_image',
  'ProductTileTags_tags',
  'styles_image',

  // Swimlane V1 (Loyalty)
  'SwimlaneV1_root',
  'SwimlaneV1_logo',
  'SwimlaneV1_backgroundLogo',
  'SwimlaneV1_textsContainer',
  'SwimlaneV1_title',
  'SwimlaneV1_description',
  'SwimlaneV1_detailsLink',
  'SwimlaneV1_progressCard',
  'Loyalty_widget__CyXWY',
  'Loyalty_swimlane',
  'LoyaltyLogo_root__Z5jN1',
  'LoyaltyLogo_background__3u9Sn',
  'LoyaltyLogo_logo__Cji_Q',
  'LevelBackground_root__ByQhM',
  'LevelBackground_image__0nWaH',
  'LevelIcon_root__4eWIY',
  'DetailsLink_root__ZKSG2',
  'Card_root__NiHwD',
  'Card_primary__lSnRy',
  'ProgressCard_root__UvQdL',
  'ProgressCard_backgroundImage__SFeGs',
  'ProgressCard_headerRow__QRpNo',
  'ProgressCard_levelIcon__EFkrF',
  'ProgressCard_titleContainer__4u9c0',
  'ProgressCard_generalText__nxqbr',
  'ProgressCard_levelName__MUFfY',

  // Footer
  'styles_root__iAhT_',
  'styles_footerLogoHolder__VoVBR',
  'styles_logo__wk5aS',
  'styles_text__g2Fxh',

  // Bottom Navigation
  'MenuMobile_mainActionWrapper__3dS4f',
  'MenuMobile_bottomNavigation__DhLlg',
  'MenuMobile_navigationButton__K7JoC',
  'MenuMobile_navigationButtonActive__x1vbx',
  'MenuMobile_cashShop__7UDkx',
  'MenuBackground_root__RQY0Y',
  'NotificationIcon_root__ZpRzb',
  'NotificationIcon_badge__osWhY',
  'NotificationIcon_image__zWV_x',
  'CountBadge_badge__CYC4L',
  'CountBadge_sizeSm__BPbNg',
  'OpenDrawerIcon_menuBox__V7cU8',
  'OpenDrawerIcon_badge__JVLm6',
  'OpenDrawerIcon_menu__O8EhV',
  'OpenDrawerIcon_bar__edn7l',
  'styles_root__YiphY',
  'styles_size-md__t_xLu',
]

// mt-* utility classes (these are not CSS modules, just class names)
const MT_CLASSES = [
  'mt-appbar',
  'mt-bottom-navigation-root',
  'mt-bottom-navigation-action-root',
  'mt-bottom-navigation-action-wrapper',
  'mt-bottom-navigation-action-icon',
  'mt-bottom-navigation-action-label',
  'mt-button-base-root',
  'mt-button-contained',
  'mt-icon-button-root',
  'mt-icon-button-root-sizeMedium',
  'mt-icon-button-label',
  'mt-typography-caption',
]

// Ensure output directory exists
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true })
}

/**
 * Extract CSS rules that match the needed class selectors
 */
function extractRules(css, classNames) {
  const extracted = new Set()

  // Create regex patterns for each class
  for (const className of classNames) {
    // Escape special regex chars in class name
    const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

    // Match the class selector and its rule block
    // Handles: .ClassName { ... } and .ClassName.OtherClass { ... } and .Parent .ClassName { ... }
    const patterns = [
      // Standalone class or at start: .ClassName { ... }
      new RegExp(`\\.${escaped}\\s*\\{[^}]+\\}`, 'g'),
      // Class with pseudo/modifier: .ClassName:hover { ... }, .ClassName.modifier { ... }
      new RegExp(`\\.${escaped}[:.][^{]+\\{[^}]+\\}`, 'g'),
      // Descendant selector: .Parent .ClassName { ... }
      new RegExp(`[^}]+\\.${escaped}\\s*\\{[^}]+\\}`, 'g'),
    ]

    for (const pattern of patterns) {
      const matches = css.match(pattern)
      if (matches) {
        for (const match of matches) {
          // Clean up the match - only include if it actually contains our class
          if (match.includes(`.${className}`)) {
            extracted.add(match.trim())
          }
        }
      }
    }
  }

  return Array.from(extracted)
}

/**
 * Process all CSS files and extract needed rules
 */
function processAllFiles() {
  const cssFiles = readdirSync(publicCssDir)
    .filter((f) => f.endsWith('.css') && f.startsWith('style-'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] || '0')
      const numB = parseInt(b.match(/\d+/)?.[0] || '0')
      return numA - numB
    })

  console.log(`Processing ${cssFiles.length} CSS files...`)
  console.log(`Looking for ${NEEDED_CLASSES.length + MT_CLASSES.length} class names...`)

  const allClasses = [...NEEDED_CLASSES, ...MT_CLASSES]
  const allExtracted = new Map() // Use map to dedupe by rule content

  for (const file of cssFiles) {
    const filePath = join(publicCssDir, file)
    const content = readFileSync(filePath, 'utf-8')

    const extracted = extractRules(content, allClasses)
    if (extracted.length > 0) {
      console.log(`  ${file}: found ${extracted.length} rules`)
      for (const rule of extracted) {
        // Use a hash of the rule as key to dedupe
        const key = rule.replace(/\s+/g, ' ')
        if (!allExtracted.has(key)) {
          allExtracted.set(key, { rule, file })
        }
      }
    }
  }

  console.log(`\nTotal unique rules extracted: ${allExtracted.size}`)

  // Build output CSS with [data-playfame] scoping
  let output = `/**
 * PlayFame Production Styles - Extracted and Scoped
 *
 * Auto-generated from public/css/*.css
 * Contains only the CSS rules actually used by PlayFame mock components
 * All selectors scoped to [data-playfame] for isolation from Demo UI
 *
 * DO NOT EDIT - regenerate with: node scripts/extract-needed-styles.mjs
 */

`

  // Group by source file for organization
  const byFile = new Map()
  for (const [, { rule, file }] of allExtracted) {
    if (!byFile.has(file)) byFile.set(file, [])
    byFile.get(file).push(rule)
  }

  for (const [file, rules] of byFile) {
    output += `/* === ${file} === */\n`
    for (const rule of rules) {
      // Scope each rule to [data-playfame]
      // Simple approach: prepend [data-playfame] to each selector
      const scoped = scopeRule(rule)
      output += scoped + '\n\n'
    }
  }

  // Write output
  const outputPath = join(outputDir, 'extracted.css')
  writeFileSync(outputPath, output)
  console.log(`\nWritten to: ${outputPath}`)
  console.log(`Size: ${(output.length / 1024).toFixed(2)} KB`)
}

/**
 * Scope a CSS rule to [data-playfame]
 */
function scopeRule(rule) {
  // Find the selector part (before the {)
  const braceIndex = rule.indexOf('{')
  if (braceIndex === -1) return rule

  const selector = rule.slice(0, braceIndex).trim()
  const body = rule.slice(braceIndex)

  // Don't double-scope if already scoped
  if (selector.includes('[data-playfame]')) {
    return rule
  }

  // Handle multiple selectors (comma-separated)
  const selectors = selector.split(',').map((s) => s.trim())
  const scopedSelectors = selectors.map((s) => `[data-playfame] ${s}`)

  return scopedSelectors.join(',\n') + ' ' + body
}

processAllFiles()
