import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import {
  ApproveOfferTemplatesView,
  OfferRewardTriggersView,
  OfferTemplatesListView,
  UploadOfferTemplatesView,
} from '@/backoffice/components/pages/payment/OfferTemplatesPage.views'

interface OfferTemplatesPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Offer Templates Page mock UI surface.
 *
 * @param props - Active offer-template subview to render.
 * @returns JSX for the selected offer-template view.
 */
export function OfferTemplatesPage({ view }: OfferTemplatesPageProps) {
  switch (view) {
    case 'OfferTemplateView':
      return <OfferTemplatesListView />
    case 'UploadOfferTemplatesView':
      return <UploadOfferTemplatesView />
    case 'ApproveOfferTemplatesView':
      return <ApproveOfferTemplatesView />
    case 'OfferRewardTriggersView':
      return <OfferRewardTriggersView />
    default:
      return <OfferTemplatesListView />
  }
}
