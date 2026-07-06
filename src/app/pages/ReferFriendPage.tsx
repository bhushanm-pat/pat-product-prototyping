/**
 * ReferFriendPage
 *
 * Route-level refer-a-friend page. Keeps the production MB `/refer-friend`
 * navigation path working while reusing existing prototype RAF components.
 */

import { useBrandId, useBrandSlot } from '@/app/brands'
import { mockMBReferralData, MB_STAT_LABELS } from '@/app/components/lobby/MBReferFriendBlock/mockMBReferralData'
import { ReferFriendBlock } from '@/app/components/lobby/ReferFriendBlock'
import { Button } from '@/app/components/ui/Button'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'
import { writeClipboardText } from '@/app/utils/clipboard'

const MB_ASSET_BASE = '/assets/images/megabonanza'

const MB_REFER_COPY = {
  title: 'Get up to 65 Sweepstakes Coins!',
  subtitleStart: 'Get up to',
  gcReward: '130,000 Gold Coins',
  subtitleMiddle: 'and an additional',
  scReward: '65 Sweepstakes Coins',
  subtitleEnd: 'when you refer a friend to play at Mega Bonanza.',
  howTitle: 'How does it work?',
  shareText:
    "Don't keep our awesome games and promos to yourself. Share the Megabonanza link with a friend and grab your rewards.",
  termsTitle: 'Promotion Terms Apply',
  termsCopy: 'Rewards are issued after referred friends complete the qualifying purchase and verification steps.',
}

const MB_HOW_IT_WORKS = [
  'Recommend us by sending them your unique link',
  'Get 30,000 Gold Coins and 15 Sweepstakes Coins free when they make purchases over $30 with a verified account.',
  'Get another 100,000 Gold Coins and 50 Sweepstakes Coins free when they make additional purchases worth $500 or more.',
]

function MegaBonanzaReferFriendContent() {
  const { isActive: isCopied, activate: showCopied } = useTemporaryFlag()
  const { referralUrl, referralCode, statistics } = mockMBReferralData

  const handleCopyLink = () => {
    const message = `Join Mega Bonanza using my code ${referralCode}!\n${referralUrl}`
    void writeClipboardText(message)
    showCopied()
  }

  return (
    <div className='mb-refer-page' data-testid='mb-refer-friend-page'>
      <h1 className='sr-only'>Refer a Friend</h1>

      <div className='mb-refer-page__hero'>
        <img
          src={`${MB_ASSET_BASE}/promotions/refer_friend_v2_mobile.png`}
          alt='Refer Friend'
          width={360}
          height={180}
        />
      </div>

      <section className='mb-refer-page__card'>
        <h2 className='mb-refer-page__card-title'>{MB_REFER_COPY.title}</h2>
        <p className='mb-refer-page__copy'>
          {MB_REFER_COPY.subtitleStart} <strong>{MB_REFER_COPY.gcReward}</strong> {MB_REFER_COPY.subtitleMiddle}{' '}
          <em>{MB_REFER_COPY.scReward}</em> {MB_REFER_COPY.subtitleEnd}
        </p>
      </section>

      <section className='mb-refer-page__card'>
        <h2 className='mb-refer-page__card-title'>{MB_REFER_COPY.howTitle}</h2>
        <ol className='mb-refer-page__steps'>
          {MB_HOW_IT_WORKS.map((step, index) => (
            <li key={step} className='mb-refer-page__step'>
              <span className='mb-refer-page__step-icon'>
                <img src={`${MB_ASSET_BASE}/refer-a-friend/star.svg`} alt='' width={70} height={70} />
                <span>{index + 1}</span>
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className='mb-refer-page__link-banner'>
        <img src={`${MB_ASSET_BASE}/refer-a-friend/Link-banner-mobile.png`} alt='' />
        <div className='mb-refer-page__link-content'>
          <div className='mb-refer-page__link-box'>
            <span className='mb-refer-page__url'>{referralUrl}</span>
            <div className='mb-refer-page__actions'>
              <Button
                data-testid='mb-refer-friend-copy-link'
                type='button'
                variant='ghost'
                size='sm'
                className='mb-refer-page__copy-button'
                onClick={handleCopyLink}
              >
                {isCopied ? 'Copied' : 'Copy Link'}
              </Button>
            </div>
          </div>
          <p className='mb-refer-page__share-text'>{MB_REFER_COPY.shareText}</p>
        </div>
      </section>

      <section className='mb-refer-page__card'>
        <h2 className='mb-refer-page__card-title'>My Referrals</h2>
        <dl className='mb-refer-page__stats'>
          <div className='mb-refer-page__stat'>
            <dt>{MB_STAT_LABELS.invited}</dt>
            <dd>{statistics.invited}</dd>
          </div>
          <div className='mb-refer-page__stat'>
            <dt>{MB_STAT_LABELS.qualifiedLevel1}</dt>
            <dd>{statistics.qualifiedLevel1}</dd>
          </div>
          <div className='mb-refer-page__stat'>
            <dt>{MB_STAT_LABELS.qualifiedLevel2}</dt>
            <dd>{statistics.qualifiedLevel2}</dd>
          </div>
          <div className='mb-refer-page__stat'>
            <dt>{MB_STAT_LABELS.scRewards}</dt>
            <dd>SC {statistics.scRewards}</dd>
          </div>
        </dl>
      </section>

      <section className='mb-refer-page__card mb-refer-page__terms'>
        <h2 className='mb-refer-page__card-title'>{MB_REFER_COPY.termsTitle}</h2>
        <p className='mb-refer-page__copy'>{MB_REFER_COPY.termsCopy}</p>
      </section>
    </div>
  )
}

/**
 * Displays the active brand's logged-in SC-mode refer-a-friend view.
 */
export function ReferFriendPage() {
  const brandId = useBrandId()
  const PageShellSlot = useBrandSlot('page-shell')

  if (!PageShellSlot) return null

  const content =
    brandId === 'megabonanza' ? (
      <MegaBonanzaReferFriendContent />
    ) : (
      <div className='py-2'>
        <ReferFriendBlock />
      </div>
    )

  return (
    <PageShellSlot title='Refer a Friend' showBack playfameHeader='title'>
      {content}
    </PageShellSlot>
  )
}
