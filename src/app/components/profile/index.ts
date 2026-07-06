/**
 * Profile Components
 *
 * Components for profile pages matching PlayFame designs:
 * - User profile/settings page (native SettingsScreen)
 * - Creator profile page (web-only CreatorProfilePage)
 *
 * @see native/playfame-app/src/screens/SettingsScreen/
 * @see frontend/b2-playfame-ui/app/[locale]/(pages)/(creator)/creator/[handle]/(pages)/profile/
 */

// User Profile Components (Settings Screen)
export { ProfileSection, type ProfileSectionProps } from './ProfileSection/ProfileSection'
export { AccountIDSection, type AccountIDSectionProps } from './AccountIDSection/AccountIDSection'
export {
  PersonalInfoSection,
  type PersonalInfoSectionProps,
  type PersonalInfo,
} from './PersonalInfoSection/PersonalInfoSection'
export {
  CommunicationPrefsSection,
  type CommunicationPrefsSectionProps,
  type CommunicationPreferences,
} from './CommunicationPrefsSection/CommunicationPrefsSection'
export { CommPrefsItem, type CommPrefsItemProps } from './CommunicationPrefsSection/CommPrefsItem'
export { ChangePasswordSection, type ChangePasswordSectionProps } from './ChangePasswordSection/ChangePasswordSection'

// Creator Profile Components (Web-only)
// Based on: frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorProfilePage/
export { ImageUploadButton, type ImageUploadButtonProps } from './ImageUploadButton'
export { CreatorProfileBanner, type CreatorProfileBannerProps } from './CreatorProfileBanner'
export { CreatorProfileStats, type CreatorProfileStatsProps } from './CreatorProfileStats'

// Payment/Bank Account Components (Creator Profile)
// Based on: payment-ui/libs/shared/feature/aeropay-routes/
export { BankAccountCard, type BankAccountCardProps } from './BankAccountCard'
export { PaymentSection, type PaymentSectionProps } from './PaymentSection'
