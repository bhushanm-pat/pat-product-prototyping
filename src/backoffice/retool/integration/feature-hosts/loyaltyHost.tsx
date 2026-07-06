import type { ReactElement } from 'react'
import { LoyaltySystemEditor, LoyaltySystemsList, XpVariantEditor, XpVariantsList } from '@/backoffice/retool'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import {
  loyaltySystemTranslationAdapter,
  loyaltyVariantTranslationAdapter,
} from '@/backoffice/retool/integration/translationAdapters'
import { loadedLoyaltySystem, loadedXpVariant, loyaltyRows } from '@/backoffice/retool/integration/mockData'
import {
  renderFeatureHost,
  selectFeatureHostDefinition,
  staticLoaded,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

type LoyaltyHostRows = ReturnType<typeof loyaltyRows>

const LOYALTY_SYSTEM_HOST = {
  kind: 'list-editor',
  listComponent: LoyaltySystemsList,
  editorComponent: LoyaltySystemEditor,
  selectRows: (rows) => rows.systems,
  loadedStateKey: 'loadedSystem',
  getLoaded: staticLoaded(loadedLoyaltySystem),
  getTranslationAdapter: loyaltySystemTranslationAdapter,
} satisfies FeatureHostDefinition<LoyaltyHostRows>

const LOYALTY_HOSTS = {
  LoyaltyXPVariantsView: {
    kind: 'list-editor',
    listComponent: XpVariantsList,
    editorComponent: XpVariantEditor,
    selectRows: (rows) => rows.xpVariants,
    loadedStateKey: 'loadedVariant',
    getLoaded: staticLoaded(loadedXpVariant),
    getTranslationAdapter: loyaltyVariantTranslationAdapter,
  },
  LoyaltySystemsView: LOYALTY_SYSTEM_HOST,
} satisfies Partial<Record<FeatureView, FeatureHostDefinition<LoyaltyHostRows>>>

/** Retool-backed Loyalty Club page replacement. */
export function RetoolLoyaltyClubPage({ view }: { view: FeatureView }): ReactElement {
  const rows = loyaltyRows()
  const definition = selectFeatureHostDefinition(LOYALTY_HOSTS, view, LOYALTY_SYSTEM_HOST)
  return renderFeatureHost(definition, rows)
}
