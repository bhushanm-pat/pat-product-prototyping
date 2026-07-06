import type { ReactElement } from 'react'
import {
  ChainOfferInstancesList,
  ChainOfferTemplateEditor,
  ChainOfferTemplatesList,
  ChainOfferThemeEditor,
  ChainOfferThemesList,
} from '@/backoffice/retool'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import {
  chainOfferTemplateTranslationAdapter,
  chainOfferThemeTranslationAdapter,
} from '@/backoffice/retool/integration/translationAdapters'
import {
  chainOfferRows,
  loadedChainOfferTemplate,
  loadedChainOfferTheme,
} from '@/backoffice/retool/integration/mockData'
import {
  renderFeatureHost,
  selectFeatureHostDefinition,
  staticLoaded,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

type ChainOfferHostRows = ReturnType<typeof chainOfferRows>

const CHAIN_OFFER_THEME_HOST = {
  kind: 'list-editor',
  listComponent: ChainOfferThemesList,
  editorComponent: ChainOfferThemeEditor,
  selectRows: (rows) => rows.themes,
  loadedStateKey: 'loadedTheme',
  getLoaded: staticLoaded(loadedChainOfferTheme),
  getTranslationAdapter: chainOfferThemeTranslationAdapter,
} satisfies FeatureHostDefinition<ChainOfferHostRows>

const CHAIN_OFFER_HOSTS = {
  ChainOffersInstancesView: {
    kind: 'list-only',
    component: ChainOfferInstancesList,
    selectRows: (rows) => rows.instances,
  },
  ChainOffersTemplatesView: {
    kind: 'list-editor',
    listComponent: ChainOfferTemplatesList,
    editorComponent: ChainOfferTemplateEditor,
    selectRows: (rows) => rows.templates,
    loadedStateKey: 'loadedTemplate',
    getLoaded: staticLoaded(loadedChainOfferTemplate),
    getTranslationAdapter: chainOfferTemplateTranslationAdapter,
  },
  ChainOffersThemesView: CHAIN_OFFER_THEME_HOST,
} satisfies Partial<Record<FeatureView, FeatureHostDefinition<ChainOfferHostRows>>>

/** Retool-backed Chain Offers page replacement. */
export function RetoolChainOffersPage({ view }: { view: FeatureView }): ReactElement {
  const rows = chainOfferRows()
  const definition = selectFeatureHostDefinition(CHAIN_OFFER_HOSTS, view, CHAIN_OFFER_THEME_HOST)
  return renderFeatureHost(definition, rows)
}
