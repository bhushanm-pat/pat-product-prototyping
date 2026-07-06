import { useMemo, type ReactElement } from 'react'
import {
  AlbumPromoEditor,
  AlbumPromosList,
  CardCollectionEditor,
  CardCollectionsList,
  CardPackEditor,
  CardPacksList,
} from '@/backoffice/retool'
import {
  albumPromoRows,
  cardCollectionRows,
  cardPackRows,
  loadedAlbumPromo,
  loadedCardCollection,
  loadedCardPack,
} from '@/backoffice/data'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import {
  renderFeatureHost,
  selectFeatureHostDefinition,
  staticLoaded,
  type FeatureHostDefinition,
} from '@/backoffice/retool/integration/featureHostDefinitions'

interface CollectiblesHostRows {
  collections: ReturnType<typeof cardCollectionRows>
  packs: ReturnType<typeof cardPackRows>
  promos: ReturnType<typeof albumPromoRows>
}

const COLLECTIBLES_COLLECTION_HOST = {
  kind: 'list-editor',
  listComponent: CardCollectionsList,
  editorComponent: CardCollectionEditor,
  selectRows: (rows) => rows.collections,
  loadedStateKey: 'loadedCardCollection',
  getLoaded: staticLoaded(loadedCardCollection),
} satisfies FeatureHostDefinition<CollectiblesHostRows>

const COLLECTIBLES_HOSTS = {
  CollectiblesPacksView: {
    kind: 'list-editor',
    listComponent: CardPacksList,
    editorComponent: CardPackEditor,
    selectRows: (rows) => rows.packs,
    loadedStateKey: 'loadedCardPack',
    getLoaded: staticLoaded(loadedCardPack),
  },
  CollectiblesPromosView: {
    kind: 'list-editor',
    listComponent: AlbumPromosList,
    editorComponent: AlbumPromoEditor,
    selectRows: (rows) => rows.promos,
    loadedStateKey: 'loadedAlbumPromo',
    getLoaded: staticLoaded(loadedAlbumPromo),
  },
  CollectiblesCollectionsView: COLLECTIBLES_COLLECTION_HOST,
} satisfies Partial<Record<FeatureView, FeatureHostDefinition<CollectiblesHostRows>>>

/** Retool-backed Collectibles page replacement. */
export function RetoolCollectiblesPage({ view }: { view: FeatureView }): ReactElement {
  const collectionRows = useMemo(() => cardCollectionRows(), [])
  const packRows = useMemo(() => cardPackRows(), [])
  const promoRows = useMemo(() => albumPromoRows(), [])
  const rows: CollectiblesHostRows = {
    collections: collectionRows,
    packs: packRows,
    promos: promoRows,
  }
  const definition = selectFeatureHostDefinition(COLLECTIBLES_HOSTS, view, COLLECTIBLES_COLLECTION_HOST)
  return renderFeatureHost(definition, rows)
}
