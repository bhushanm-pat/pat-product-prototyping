/**
 * FE right-panel tab registry.
 *
 * Keeps the harness store, URL validation, and rendered tab metadata aligned.
 *
 * @module utils/rightPanelTabs
 */

/** Backoffice gaming views linked from simulator panels. */
export type RightPanelBackofficeShortcutView =
  | 'chainofferstemplates'
  | 'chainofferthemes'
  | 'qltemplates'
  | 'randomrewardtemplates'
  | 'rewardtemplates'
  | 'loyaltysystems'
  | 'lotteries'
  | 'tournamenttemplates'
  | 'tournamentinstances'
  | 'collectiblescollections'
  | 'collectiblespacks'

/** FE right-panel tab ids, display labels, and cross-surface metadata in rendered order. */
export const RIGHT_PANEL_TAB_DEFINITIONS = [
  {
    id: 'loyalty',
    label: 'Loyalty',
    appTour: {
      description: 'Inspect loyalty level, progress, and level-up feedback.',
      label: 'Loyalty preview',
      order: 6,
      proof: 'Panel + app module',
      shortLabel: 'Loyalty preview',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open loyalty system setup behind level progress and XP variants.',
      shortcutViews: ['loyaltysystems'],
    },
  },
  {
    id: 'chainoffer',
    label: 'Chain Offers',
    appTour: {
      description: 'Build free/purchase steps, expiry, and progress.',
      label: 'Chain offer simulator',
      order: 1,
      proof: 'Preview + panel',
      shortLabel: 'Chain offer lab',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open the template and theme setup that drives this chain offer prototype.',
      shortcutViews: ['chainofferstemplates', 'chainofferthemes'],
    },
  },
  {
    id: 'questline',
    label: 'Questlines',
    appTour: {
      description: 'Review quest progress, claim windows, and rewards.',
      label: 'Questline simulator',
      order: 2,
      proof: 'Panel + app icons',
      shortLabel: 'Questline lab',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open the questline template setup behind quest targets, rewards, and lifecycle.',
      shortcutViews: ['qltemplates'],
    },
  },
  {
    id: 'randomreward',
    label: 'Random Rewards',
    appTour: {
      description: 'Tune reward themes, prizes, availability, and claims.',
      label: 'Random rewards simulator',
      order: 3,
      proof: 'Panel + popup state',
      shortLabel: 'Rewards lab',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open the reward template setup behind prizes, themes, and popup availability.',
      shortcutViews: ['randomrewardtemplates'],
    },
  },
  {
    id: 'freereward-preview',
    label: 'Reward View',
    appTour: {
      description: 'Preview combined reward bundles across coins, spins, XP, packs, and avatars.',
      label: 'Reward view preview',
      order: 4,
      proof: 'Panel + reward dialog',
      shortLabel: 'Reward view',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open reusable reward template setup behind bundled reward review states.',
      shortcutViews: ['rewardtemplates'],
    },
  },
  {
    id: 'tournaments',
    label: 'Tournaments',
    appTour: {
      description: 'Join, activate, score, and finish mock tournaments.',
      label: 'Tournament simulator',
      order: 5,
      proof: 'Panel + tournament dialog',
      shortLabel: 'Tournament lab',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open tournament setup and live run state behind schedule, entrants, scoring, and prizes.',
      shortcutViews: ['tournamenttemplates', 'tournamentinstances'],
    },
  },
  {
    id: 'lottery',
    label: 'Lottery',
    appTour: {
      description: 'Drive ticket earning, draw timing, and results.',
      label: 'Lottery simulator',
      order: 7,
      proof: 'Panel + entry icon',
      shortLabel: 'Lottery lab',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open lottery setup behind ticket earning, draws, events, and players.',
      shortcutViews: ['lotteries'],
    },
  },
  {
    id: 'collectibles',
    label: 'Collectibles',
    appTour: {
      description: 'Prototype albums, pack openings, exchanges, and event triggers.',
      label: 'Collectibles simulator',
      order: 8,
      proof: 'Panel + album surfaces',
      shortLabel: 'Collectibles lab',
      surfaceLabel: 'App lab',
    },
    backofficeHandoff: {
      description: 'Open album collection and pack setup behind collectible progress, openings, and events.',
      shortcutViews: ['collectiblescollections', 'collectiblespacks'],
    },
  },
] as const

export type RightPanelTabDefinition = (typeof RIGHT_PANEL_TAB_DEFINITIONS)[number]

/** Valid FE right-panel tab id. */
export type RightPanelTabId = RightPanelTabDefinition['id']

/** App tour metadata derived from each right-panel tab. */
export type RightPanelAppTourDefinition = RightPanelTabDefinition['appTour']

/** Backoffice handoff metadata derived from each right-panel tab. */
export type RightPanelBackofficeHandoff = RightPanelTabDefinition['backofficeHandoff']

/** FE right-panel tab ids derived from the tab registry. */
export const RIGHT_PANEL_TAB_IDS = RIGHT_PANEL_TAB_DEFINITIONS.map((tab) => tab.id) as readonly RightPanelTabId[]

const RIGHT_PANEL_TAB_DEFINITION_BY_ID = new Map<RightPanelTabId, RightPanelTabDefinition>(
  RIGHT_PANEL_TAB_DEFINITIONS.map((tab) => [tab.id, tab]),
)

/**
 * Checks whether a value is a valid FE right-panel tab id.
 *
 * @param value - Candidate value to validate.
 * @returns Whether the value is a registered right-panel tab id.
 */
export function isRightPanelTabId(value: unknown): value is RightPanelTabId {
  return typeof value === 'string' && RIGHT_PANEL_TAB_IDS.includes(value as RightPanelTabId)
}

/**
 * Returns metadata for a registered FE right-panel tab.
 *
 * @param id - Right-panel tab id.
 * @returns The matching tab definition.
 */
export function getRightPanelTabDefinition(id: RightPanelTabId): RightPanelTabDefinition {
  const definition = RIGHT_PANEL_TAB_DEFINITION_BY_ID.get(id)
  if (definition === undefined) {
    throw new Error(`Missing right-panel tab definition for ${id}`)
  }
  return definition
}

/**
 * Returns Backoffice handoff metadata for a registered FE right-panel tab.
 *
 * @param id - Right-panel tab id.
 * @returns Handoff copy and linked Backoffice views for the tab.
 */
export function getRightPanelBackofficeHandoff(id: RightPanelTabId): RightPanelBackofficeHandoff {
  return getRightPanelTabDefinition(id).backofficeHandoff
}
