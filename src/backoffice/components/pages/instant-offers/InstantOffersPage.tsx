import React, { useCallback, useState } from 'react'
import { InstantOfferCampaignEditor } from '@/backoffice/components/pages/instant-offers/InstantOfferCampaignEditor'
import { InstantOfferCampaignsListView } from '@/backoffice/components/pages/instant-offers/InstantOfferCampaignsListView'

/**
 * Renders the Instant Offers Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const InstantOffersPage: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const handleBack = useCallback(() => {
    setIsEditing(false)
    setEditingId(null)
  }, [])

  const handleAdd = useCallback(() => {
    setEditingId(null)
    setIsEditing(true)
  }, [])

  const handleEdit = useCallback((id: number) => {
    setEditingId(id)
    setIsEditing(true)
  }, [])

  if (isEditing) {
    return <InstantOfferCampaignEditor campaignId={editingId} onBack={handleBack} />
  }

  return <InstantOfferCampaignsListView onAdd={handleAdd} onEdit={handleEdit} />
}
