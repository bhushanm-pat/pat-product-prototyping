/**
 * URL Parameters Utility
 *
 * Parses URL parameters and applies them to stores for shareable deep-linking.
 * Allows sharing URLs that automatically configure the mock into specific states.
 *
 * Uses short parameter names for compact URLs:
 * @example
 * Short: ?m=fe&cm=1&cs=1
 * Long:  ?mode=fe&creatorMode=true&streaming=true
 *
 * @module utils/urlParams
 */

import type { ParamDefinition, UrlParams } from './urlParamTypes'
import { LEFT_PANEL_TABS, PROFILE_SECTION_IDS, RIGHT_PANEL_TABS } from './urlParamConstants'

export type {
  BoAccountTabParam,
  BoCategoryParam,
  BoEditorParam,
  BoMapTypeParam,
  BoViewParam,
  BrandParam,
  DialogParam,
  FigmaThemeParam,
  LeftPanelTabParam,
  ProfileSectionParam,
  RightPanelTabParam,
  UrlParams,
  ViewportModeParam,
  WheelThemeParam,
} from './urlParamTypes'

export {
  BO_ACCOUNT_TAB_IDS,
  BO_EDITOR_IDS,
  BO_MAP_TYPES,
  BO_VIEW_IDS,
  BO_CATEGORY_IDS,
  BRAND_IDS,
  DIALOG_IDS,
  FIGMA_THEME_IDS,
  LEFT_PANEL_TABS,
  PROFILE_SECTION_IDS,
  RIGHT_PANEL_TABS,
  WHEEL_THEME_IDS,
  isBoAccountTabId,
  isBoCategoryId,
  isBoEditorId,
  isBoMapType,
  isBoViewId,
  isBrandId,
  isDialogId,
  isFigmaThemeId,
  isLeftPanelTab,
  isProfileSectionId,
  isRightPanelTab,
  isViewportModeId,
  isWheelThemeId,
  VIEWPORT_MODE_IDS,
} from './urlParamConstants'

/** Parameter definitions with type info and aliases (SHORT keys, LONG aliases) */
const PARAM_DEFINITIONS: Record<keyof UrlParams, ParamDefinition> = {
  b: { type: 'string', aliases: ['brand'] },
  m: { type: 'string', aliases: ['mode', 'view', 'me'] },
  lp: { type: 'booleanOrString', aliases: ['leftPanel', 'left'] },
  rp: { type: 'booleanOrString', aliases: ['rightPanel', 'right'] },
  t: { type: 'string', aliases: ['theme'] },
  w: { type: 'number', aliases: ['width', 'vw'] },
  vm: { type: 'string', aliases: ['viewportMode', 'viewport'] },
  cm: { type: 'boolean', aliases: ['creatorMode', 'creator'] },
  cs: { type: 'boolean', aliases: ['streaming', 'stream', 'creatorStreaming'] },
  sm: { type: 'string', aliases: ['streamingMethod', 'method'] },
  v: { type: 'number', aliases: ['viewers', 'ptv'] },
  r: { type: 'string', aliases: ['route', 'path'] },
  d: { type: 'string', aliases: ['dialog'] },
  wt: { type: 'string', aliases: ['wheelTheme'] },
  ft: { type: 'string', aliases: ['figmaTheme'] },
  fot: { type: 'number', aliases: ['flashOfferTier'] },
  boc: { type: 'string', aliases: ['boCategory', 'backofficeCategory'] },
  bov: { type: 'string', aliases: ['boView', 'backofficeView'] },
  bop: { type: 'string', aliases: ['boPaymentView', 'paymentView'] },
  boe: { type: 'string', aliases: ['boEditor', 'editor'] },
  bomt: { type: 'string', aliases: ['boMapType', 'mapType'] },
  boat: { type: 'string', aliases: ['boAccountTab', 'accountTab'] },
  boag: {
    type: 'string',
    aliases: ['boAccountGeneralInfoSubTab', 'accountGeneralInfoSubTab', 'generalInfoSubTab'],
  },
  boai: {
    type: 'string',
    aliases: ['boAccountIntegrationsSubTab', 'accountIntegrationsSubTab', 'integrationsSubTab'],
  },
  section: { type: 'string' },
  guest: { type: 'boolean' },
}
const ALIAS_MAP = buildAliasMap()

/* -----------------------------------------------------------------------------
 * Parsing Functions
 * -------------------------------------------------------------------------- */

/**
 * Parse a boolean value from string
 */
function parseBoolean(value: string): boolean | undefined {
  const lower = value.toLowerCase()
  if (lower === 'true' || lower === '1' || lower === 'yes' || lower === 'on') {
    return true
  }
  if (lower === 'false' || lower === '0' || lower === 'no' || lower === 'off') {
    return false
  }
  return undefined
}

/**
 * Parse a number value from string
 */
function parseNumber(value: string): number | undefined {
  const num = parseInt(value, 10)
  return isNaN(num) ? undefined : num
}

function buildAliasMap(): Map<string, keyof UrlParams> {
  const aliasMap = new Map<string, keyof UrlParams>()
  for (const [key, def] of Object.entries(PARAM_DEFINITIONS)) {
    const paramKey = key as keyof UrlParams
    aliasMap.set(key.toLowerCase(), paramKey)
    def.aliases?.forEach((alias) => {
      aliasMap.set(alias.toLowerCase(), paramKey)
    })
  }
  return aliasMap
}

function parseParamValue(definition: ParamDefinition, value: string): boolean | number | string | undefined {
  switch (definition.type) {
    case 'boolean':
      return parseBoolean(value)
    case 'booleanOrString':
      return parseBoolean(value) ?? (value || undefined)
    case 'number':
      return parseNumber(value)
    case 'string':
      return value || undefined
  }
}

function assignParamValue(result: Partial<UrlParams>, key: keyof UrlParams, value: string): void {
  const parsed = parseParamValue(PARAM_DEFINITIONS[key], value)
  if (parsed === undefined) return
  ;(result as Record<string, unknown>)[key] = parsed
}

/**
 * Parse URL parameters from the current URL
 */
export function parseUrlParams(): Partial<UrlParams> {
  const searchParams = new URLSearchParams(window.location.search)
  const result: Partial<UrlParams> = {}

  for (const [rawKey, value] of searchParams.entries()) {
    const canonicalKey = ALIAS_MAP.get(rawKey.toLowerCase())
    if (!canonicalKey) continue

    assignParamValue(result, canonicalKey, value)
  }

  return result
}

/* -----------------------------------------------------------------------------
 * Documentation
 * -------------------------------------------------------------------------- */

/**
 * Get documentation for all available URL parameters
 */
export function getUrlParamsDocumentation(): string {
  const leftPanelTabs = LEFT_PANEL_TABS.join(', ')
  const profileSections = PROFILE_SECTION_IDS.join(', ')
  const rightPanelTabs = RIGHT_PANEL_TABS.join(', ')

  return `
# URL Parameters

Share URLs that automatically configure the mock into specific states.
Uses SHORT parameter names for compact URLs.

## Layout Parameters
| Short | Long Alias | Values | Description |
|-------|------------|--------|-------------|
| m | mode, view, me | fe, bo | Active view mode |
| lp | leftPanel, left | 0, 1, or tab ID | Left panel: 0=hide, 1=show, or tab ID to show+select |
| rp | rightPanel, right | 0, 1, or tab ID | Right panel: 0=hide, 1=show, or tab ID to show+select |
| t | theme | d, l | Theme (dark/light) |
| w | width, vw | number | Viewport width in px |
| vm | viewportMode, viewport | mobile, desktop | Viewport mode (desktop only on supported routes) |

### Left Panel Tab IDs
${leftPanelTabs}

### Right Panel Tab IDs
${rightPanelTabs}

## Dialog Parameters
| Short | Long Alias | Values | Description |
|-------|------------|--------|-------------|
| d | dialog | lottery, figmachainoffer, wheel, flashoffer, dailyreward, sequentialslimquest | Dialog to open on load |
| wt | wheelTheme | default, loyalty_wheel, playfame_birthday, figma_wheel | Wheel theme (used with d=wheel) |
| fot | flashOfferTier | 0, 1, 2 | Flash offer tier (used with d=flashoffer, default: random) |

## Backoffice Parameters
| Short | Long Alias | Values | Description |
|-------|------------|--------|-------------|
| boc | boCategory | gaming, account, payment | Backoffice category to show |
| bov | boView, backofficeView | randomrewardtemplates, chainofferstemplates, qltemplates, tournamenttemplates, loyaltysystems, gamificationachievements, rewardtemplates, ... | Backoffice view to navigate to |
| bop | boPaymentView, paymentView | RiskRedemptionView, OfferTemplateView, ... | Payment backoffice view to navigate to |
| boe | boEditor, editor | chainoffer | Backoffice editor to open |
| bomt | boMapType, mapType | list, figma_map, dynamic_figma | Map type to preselect |
| boat | boAccountTab, accountTab | creator, generalinfo, ... | Account tab to navigate to |
| boag | boAccountGeneralInfoSubTab | Overview, Address, ... | Account General Info sub-tab to navigate to |
| boai | boAccountIntegrationsSubTab | Zendesk, TrustPilot | Account Integrations sub-tab to navigate to |

## Creator Mode Parameters
| Short | Long Alias | Values | Description |
|-------|------------|--------|-------------|
| cm | creatorMode, creator | 1, 0 | Enable creator mode |
| cs | streaming, stream | 1, 0 | Enable streaming |
| sm | streamingMethod | w, r | Method (webrtc/rtmp) |
| v | viewers, ptv | number | Play Together viewers |

## Profile Parameters
| Short | Long Alias | Values | Description |
|-------|------------|--------|-------------|
| section | — | ${profileSections} | Focus a profile account section: routes brand profile pages to the Account tab; a valid value also scrolls the prototype profile to that section |
| guest | — | 1, 0 | Render the prototype profile in logged-out (guest) mode |

## Route Parameters
| Short | Long Alias | Values | Description |
|-------|------------|--------|-------------|
| r | route, path | string | Initial route path |

## Examples

### Creator streaming: \`?m=fe&cm=1&cs=1\` (long: \`?mode=fe&creatorMode=true&streaming=true\`)
### Creator + 50 viewers: \`?cm=1&cs=1&v=50&t=d\`
### Game page + creator: \`?r=/game/sweet-bonanza&cm=1&cs=1\`
### Full screen: \`?lp=0&rp=0\`
### Panel tabs: \`?lp=features&rp=lottery\`
### Lottery dialog: \`?m=fe&rp=lottery&d=lottery\`
### Chain Offer dialog: \`?m=fe&lp=0&rp=0&d=figmachainoffer\`
### Wheel (loyalty theme): \`?m=fe&lp=0&rp=0&d=wheel&wt=loyalty_wheel\`
### Flash Offer (tier 2): \`?m=fe&lp=0&rp=0&d=flashoffer&fot=2\`
### Daily reward (MegaBonanza): \`?m=fe&b=megabonanza&lp=0&rp=0&d=dailyreward\`
### Sequential slim questline (MegaBonanza): \`?m=fe&b=megabonanza&lp=0&rp=0&d=sequentialslimquest\`
### Backoffice: \`?m=bo&boc=account&boat=creator&lp=0&rp=0\`
### BO Account Address: \`?m=bo&boc=account&boat=generalinfo&boag=Address&lp=0&rp=0\`
### BO Payment Risk Queue: \`?m=bo&boc=payment&bop=RiskRedemptionView&lp=0&rp=0\`
### BO Chain Offer editor: \`?m=bo&lp=0&rp=0&boc=gaming&bov=chainofferstemplates&boe=chainoffer&bomt=figma_map\`
### BO Gamification Suite: \`?m=bo&lp=0&rp=0&boc=gaming&bov=gamificationachievements\`
### Profile (desktop): \`?r=/new-profile&vm=desktop&lp=0&rp=0\`
### Profile (mobile): \`?r=/new-profile&vm=mobile\`
### Profile account section: \`?r=/profile&section=verification-status\`
### Profile guest view: \`?r=/new-profile&guest=1\`
`.trim()
}
