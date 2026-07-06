import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button/Button'
import { Text } from '@/app/components/ui/Text/Text'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'
import { writeClipboardText } from '@/app/utils/clipboard'
import { shareOrFallback } from '@/app/utils/share'
import { StatisticCard } from './StatisticCard'
import { getReferralDataForBrand, REFERRAL_INFO_TEXT, STAT_LABELS } from './mockReferralData'
import { sx } from '@/shared/utils/sx'

// Copy icon component
const CopyIcon = () => (
  <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
    <path d='M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z' />
  </svg>
)

// Share icon component
const ShareIcon = () => (
  <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
    <path d='M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z' />
  </svg>
)

/**
 * Renders the Refer Friend Block mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ReferFriendBlock = () => {
  const brand = useBrand()
  const { isActive: isCopied, activate: showCopied } = useTemporaryFlag()
  const { statistics, referralUrl, referralCode } = getReferralDataForBrand(brand.id)
  const shareMessage = `Join ${brand.label} using my code ${referralCode}!\n${referralUrl}`

  const handleCopyLink = () => {
    void writeClipboardText(shareMessage)
    showCopied()
  }

  const handleShare = () => {
    shareOrFallback(
      {
        title: `Refer a Friend - ${brand.label}`,
        text: shareMessage,
        url: referralUrl,
      },
      handleCopyLink,
    )
  }

  return (
    <div
      className='relative mx-3 my-8 rounded-xl overflow-visible min-h-[330px]'
      style={sx({
        background: 'var(--gradient-raf)',
        padding: '24px 14px',
      })}
    >
      {/* Title Section with Image */}
      <div className='flex flex-row justify-between items-end relative mb-1'>
        {/* Title - 50% width */}
        <Text variant='h4' color='inherit' className='w-1/2 mb-4 text-xl font-medium text-white'>
          {REFERRAL_INFO_TEXT.title}
        </Text>

        {/* RAF Promotional Image */}
        <img
          src='/assets/images/lobby/raf-swimlane.webp'
          alt='Refer a Friend'
          className='absolute right-0 z-[1] object-contain w-[136px] h-[87px]'
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/136x87/48276c/ffffff?text=RAF'
          }}
        />
      </div>

      {/* Information Text with highlighted currencies */}
      <Text variant='bodySmall' color='inherit' className='text-white mb-1'>
        {REFERRAL_INFO_TEXT.description} {/* GC Amount - Native uses cyan (accentPrimary) */}
        <span className='text-[var(--color-cyan-bright)] font-semibold'>{REFERRAL_INFO_TEXT.gcAmount}</span>
        {' + '}
        {/* SC Amount - Native uses light green */}
        <span className='text-[var(--color-green-400)] font-semibold'>{REFERRAL_INFO_TEXT.scAmount}</span>{' '}
        {REFERRAL_INFO_TEXT.suffix}
      </Text>

      {/* Terms Link */}
      <Button
        data-testid='refer-friend-block-button'
        variant='link'
        size='sm'
        className='text-xs font-semibold text-white underline mb-3 p-0 h-auto'
        onClick={() => {
          /* Navigate to terms */
        }}
      >
        {REFERRAL_INFO_TEXT.termsLink}
      </Button>

      {/* Statistics Row */}
      <div className='flex flex-row justify-between gap-2'>
        <StatisticCard label={STAT_LABELS.invited} value={statistics.invited} />
        <StatisticCard label={STAT_LABELS.qualifiedLevel1} value={statistics.qualifiedLevel1} />
        <StatisticCard label={STAT_LABELS.qualifiedLevel2} value={statistics.qualifiedLevel2} />
        <StatisticCard label={STAT_LABELS.scRewards} value={statistics.scRewards.toFixed(2)} prefix='SC' />
      </div>

      {/* Referral URL Display */}
      <div className='mt-4 mb-6'>
        <Button
          data-testid='refer-friend-share'
          variant='link'
          onClick={handleCopyLink}
          className='w-full text-center text-sm underline font-medium'
          style={sx({ color: 'var(--color-cyan-bright)' })}
        >
          {referralUrl}
        </Button>
      </div>

      {/* Action Buttons */}
      <div className='flex flex-row justify-center gap-2'>
        {/* Copy Link Button - action (pink gradient) style */}
        <Button
          data-testid='refer-friend-copy-link'
          variant='action'
          size='md'
          fullWidth
          leftIcon={!isCopied ? <CopyIcon /> : undefined}
          onClick={handleCopyLink}
        >
          {isCopied ? 'Copied' : 'Copy Link'}
        </Button>

        {/* Share Link Button - outline style */}
        <Button
          data-testid='refer-friend-block-share'
          variant='outline'
          size='md'
          fullWidth
          leftIcon={<ShareIcon />}
          onClick={handleShare}
        >
          Share Link
        </Button>
      </div>
    </div>
  )
}
