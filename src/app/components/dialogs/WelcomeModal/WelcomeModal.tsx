import { useCallback, useEffect, useMemo, useState } from 'react'
import { useBrand } from '@/app/brands'
import { Modal } from '@/app/components/ui'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { WelcomeModalContent } from './WelcomeModal.parts'
import {
  createWelcomeBonusSegments,
  getWelcomeBrandAbbrev,
  getWelcomeLegalLinks,
  type WelcomeBonus,
} from './welcomeModalModel'

export type { WelcomeBonus } from './welcomeModalModel'

export interface WelcomeModalProps {
  isOpen: boolean
  onClose: () => void
  userName?: string
  welcomeBonus?: WelcomeBonus[]
  onGetStarted: () => void
}

/**
 * Renders the Welcome Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const WelcomeModal = ({ isOpen, onClose, welcomeBonus = [], onGetStarted }: WelcomeModalProps) => {
  const brand = useBrand()
  const [rulesAccepted, setRulesAccepted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { clearTimeouts: clearLoadingTimer, scheduleTimeout: scheduleLoadingTimer } = useTimeoutRegistry()

  const brandAbbrev = getWelcomeBrandAbbrev(brand.abbreviation)
  const legalLinks = getWelcomeLegalLinks(brand.id)
  const bonusSegments = useMemo(() => createWelcomeBonusSegments(welcomeBonus), [welcomeBonus])

  useEffect(() => {
    clearLoadingTimer()
    setRulesAccepted(false)
    setIsLoading(false)
  }, [isOpen, clearLoadingTimer])

  const handleRulesAcceptedChange = useCallback((accepted: boolean) => {
    setRulesAccepted(accepted)
  }, [])

  const handleGetStarted = useCallback(() => {
    if (!rulesAccepted) return

    setIsLoading(true)
    clearLoadingTimer()
    scheduleLoadingTimer(() => {
      setIsLoading(false)
      onGetStarted()
      onClose()
    }, 500)
  }, [rulesAccepted, clearLoadingTimer, onGetStarted, onClose, scheduleLoadingTimer])

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton={false} closeOnBackdropClick={false}>
      <WelcomeModalContent
        brandAbbrev={brandAbbrev}
        brandLabel={brand.label}
        bonusSegments={bonusSegments}
        isLoading={isLoading}
        legalLinks={legalLinks}
        onGetStarted={handleGetStarted}
        onRulesAcceptedChange={handleRulesAcceptedChange}
        rulesAccepted={rulesAccepted}
      />
    </Modal>
  )
}

export default WelcomeModal
