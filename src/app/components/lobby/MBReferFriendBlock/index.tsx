/**
 * MBReferFriendBlock — MegaBonanza lobby RAF swimlane
 *
 * Adapted from production:
 * @see frontend/b2-megabonanza-ui/src/containers/ReferFriendSwimlane/SCInviteFriends/
 * @see frontend/b2-megabonanza-ui/src/containers/ReferFriendSwimlane/SCInviteFriends/styles.module.scss
 *
 * Mobile layout (taking mobile styles directly, no media queries):
 * - root: margin-top 200px (for cowboy overlap), overflow visible, relative
 * - imgHolder: absolute, right 0, top 0, translate(12px, -85%)
 * - information: bg raf-bg-m.png center/130% 100%, padding 55px 12px 30px
 * - label: var(--secondary) bg, box-shadow 5px 5px #000, border 2px #000, r10,
 *          position absolute, transform rotate(-4deg) translate(20%, -40%)
 * - infoTextHolder: flex, justify-between (two columns)
 * - invitedFriendBlock: flex nowrap, gap 0, li width 25%, border-right separator
 * - value pill: bg gradient border-box trick, border-radius 999px, width 65px
 * - copyClipboardInput: bg #fff, border 3px solid #000, r10, box-shadow 5px 5px
 * - termsLink: color var(--primary), 14px
 */

import { Link } from 'react-router-dom'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'
import { writeClipboardText } from '@/app/utils/clipboard'
import { mockMBReferralData, MB_REFERRAL_INFO_TEXT, MB_STAT_LABELS } from './mockMBReferralData'

const IMG_BASE = 'https://storage.googleapis.com/www.megabonanza.com/megabonanza-images'
const REFER_FRIEND_ROUTE = '/refer-friend'

/**
 * Renders the MBRefer Friend Block mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const MBReferFriendBlock = () => {
  const { isActive: isCopied, activate: showCopied } = useTemporaryFlag()
  const { statistics, referralUrl } = mockMBReferralData

  const handleCopyLink = () => {
    void writeClipboardText(referralUrl)
    showCopied()
  }

  return (
    <section className='mb-raf'>
      {/* Cowboy image — floats above the card */}
      <div className='mb-raf__img-holder'>
        <img src={`${IMG_BASE}/refer-a-friend/raf-img-m.png`} alt='Refer a Friend' />
      </div>

      {/* Main card with brown bg image */}
      <div className='mb-raf__info' style={{ backgroundImage: `url(${IMG_BASE}/refer-a-friend/raf-bg-m.png)` }}>
        {/* "Refer a Friend" label — rotated pill */}
        <div className='mb-raf__label'>Refer a Friend</div>

        {/* Two-column reward info */}
        <div className='mb-raf__info-text-holder'>
          <p className='mb-raf__info-text'>
            <img src='/assets/images/megabonanza/menu/gc_coin.webp' alt='GC' />
            <span>
              {MB_REFERRAL_INFO_TEXT.gcPrefix} <strong>{MB_REFERRAL_INFO_TEXT.gcAmount}</strong>
            </span>
          </p>
          <p className='mb-raf__info-text'>
            <img src='/assets/images/megabonanza/menu/sc_coin.svg' alt='SC' />
            <span>
              {MB_REFERRAL_INFO_TEXT.scPrefix} <strong>{MB_REFERRAL_INFO_TEXT.scAmount}</strong>
            </span>
          </p>
        </div>

        {/* Stat columns */}
        <ul className='mb-raf__stats'>
          <li className='mb-raf__stat-item'>
            <p className='mb-raf__stat-title'>{MB_STAT_LABELS.invited}</p>
            <p className='mb-raf__stat-value'>{statistics.invited}</p>
          </li>
          <li className='mb-raf__stat-item'>
            <p className='mb-raf__stat-title'>{MB_STAT_LABELS.qualifiedLevel1}</p>
            <p className='mb-raf__stat-value'>{statistics.qualifiedLevel1}</p>
          </li>
          <li className='mb-raf__stat-item'>
            <p className='mb-raf__stat-title'>{MB_STAT_LABELS.qualifiedLevel2}</p>
            <p className='mb-raf__stat-value'>{statistics.qualifiedLevel2}</p>
          </li>
          <li className='mb-raf__stat-item'>
            <p className='mb-raf__stat-title'>{MB_STAT_LABELS.scRewards}</p>
            <p className='mb-raf__stat-value'>SC {statistics.scRewards}</p>
          </li>
        </ul>

        {/* "Recommend us:" + copy/share box */}
        <h3 className='mb-raf__recommend-title'>Recommend us:</h3>

        <div className='mb-raf__copy-box'>
          <div className='mb-raf__copy-buttons'>
            <button
              data-testid='mbrefer-friend-block-copy-link'
              type='button'
              className='mb-raf__copy-btn'
              onClick={handleCopyLink}
            >
              {isCopied ? '✓ Copied' : 'Copy Link'}
            </button>
            <button type='button' className='mb-raf__share-btn'>
              Share Link
            </button>
          </div>
          <div className='mb-raf__link-holder'>{referralUrl}</div>
        </div>

        {/* Terms link */}
        <Link to={REFER_FRIEND_ROUTE} className='mb-raf__terms-link' data-testid='mb-raf-terms-link'>
          {MB_REFERRAL_INFO_TEXT.termsLink}
        </Link>
      </div>
    </section>
  )
}
