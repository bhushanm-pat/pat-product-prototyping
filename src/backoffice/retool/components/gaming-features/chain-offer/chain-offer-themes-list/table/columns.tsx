import { dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { ChainOfferThemeRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/model/types'

/**
 * Column descriptors for the ChainOfferThemes list. Order mirrors prod's
 * `COThemesConfiguratorContainer.rsx`: id / name / offersCount / created /
 * modified. The demo also surfaces `code` (the UUID handed to the editor
 * via `url.searchParams.code`) so users can see and copy it. Sortable
 * columns match the ORDER BY whitelist in
 * `db/queries/chain_offer_themes_list.sql` (`id`, `name`, `modifiedAt`);
 * the rest render unsortable.
 */
export const CHAIN_OFFER_THEMES_COLUMNS: readonly ListColumn<ChainOfferThemeRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  { key: 'code', header: 'Code', width: '280px' },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'offersCount',
    header: 'Offers',
    align: 'right',
    width: '90px',
    render: (r) => String(r.offersCount),
  },
  dateColumn<ChainOfferThemeRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  dateColumn<ChainOfferThemeRow>({ key: 'createdAt', header: 'Created' }),
]
