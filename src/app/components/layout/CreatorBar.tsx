/**
 * CreatorBar Component
 *
 * Mock version of the Creator Bar shown to creators while streaming.
 * Based on production: frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorStreamState
 *
 * This component replaces the regular header elements when creator mode is enabled.
 * It displays:
 * - Live/Offline indicator with pulsing dot
 * - Copy stream link button
 * - Play Together whitelist indicator (shows game availability)
 * - Viewer count for Play Together
 *
 * @module playfame/components/layout/CreatorBar
 */

import { cn } from '@/app/utils/cn'
import { useCreatorBarState, useAssistantState, type WhitelistStatus } from '@/app/stores/features/useCreatorStore'
import { useIsFeatureAvailable } from '@/app/brands'
import { writeClipboardText } from '@/app/utils/clipboard'
import { m as MotionEl } from 'motion/react'

/* -----------------------------------------------------------------------------
 * Sub-components - Based on production components
 * -------------------------------------------------------------------------- */

/**
 * Live indicator with pulsing dot
 * Based on: CreatorStreamState/components/LiveIndicator
 */
function LiveIndicator({ isLive }: { isLive: boolean }) {
  return (
    <div
      className={cn(
        'creator-bar__live-indicator',
        isLive ? 'creator-bar__live-indicator--live' : 'creator-bar__live-indicator--offline',
      )}
    >
      <div className='creator-bar__live-dot' />
      <span className={cn('creator-bar__live-text', isLive && 'creator-bar__live-text--live')}>
        {isLive ? 'LIVE' : 'Offline'}
      </span>
    </div>
  )
}

/**
 * Copy stream link button
 * Based on: CreatorStreamState/components/CopyButton
 * Uses actual PlayFame icon from https://storage.googleapis.com/www.playfame.com/images/icons/copy.svg
 */
function CopyButton() {
  const handleCopy = () => {
    // Mock copy action
    const mockLink = `${window.location.origin}/mock-creator-stream`
    void writeClipboardText(mockLink)
  }

  return (
    <MotionEl.button
      data-testid='creator-bar-copy'
      type='button'
      className='creator-bar__copy-btn'
      onClick={handleCopy}
      aria-label='Copy stream link'
      title='Copy stream link'
    >
      <img width={24} height={24} src='/assets/images/icons/copy.svg' alt='Copy' />
    </MotionEl.button>
  )
}

/**
 * Play Together whitelist indicator
 * Based on: CreatorStreamState/components/WhiteListIndicator
 *
 * Shows the hardcoded SVG with color based on:
 * - Gray: Not on a game page or loading
 * - Green: Game is whitelisted for Play Together
 * - Red: Game is NOT whitelisted for Play Together
 *
 * Clicking opens the Play Together Assistant dialog.
 */
function WhitelistIndicator({ status, onClick }: { status: WhitelistStatus; onClick?: () => void }) {
  const getColor = (): string => {
    switch (status) {
      case 'allowed':
        return 'var(--color-success)' // Green - game is whitelisted
      case 'blocked':
        return 'var(--color-error)' // Red - game is not whitelisted
      case 'loading':
      case 'unknown':
      default:
        return 'var(--color-base-70)' // Muted - not a game page or loading
    }
  }

  const getTitle = (): string => {
    switch (status) {
      case 'allowed':
        return 'Play together - Click to open assistant'
      case 'blocked':
        return 'Play together - game is not whitelisted - Click to open assistant'
      case 'loading':
        return 'Loading...'
      default:
        return 'Play together - Click to open assistant'
    }
  }

  const color = getColor()

  // Hardcoded SVG from production WhiteListIndicator/Icon.tsx
  return (
    <MotionEl.button
      data-testid='creator-bar-open-play-together-assistant'
      type='button'
      title={getTitle()}
      className='creator-bar__whitelist'
      onClick={onClick}
      aria-label='Open Play Together Assistant'
    >
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 70 32' width={70} height={32} fill='none'>
        <rect width='69' height='31' x='.5' y='.5' stroke={color} rx='15.5' />
        <path
          fill={color}
          fillRule='evenodd'
          d='M16.1 5.184C10.075 5.184 5.193 10.028 5.193 16c0 2.19.657 4.23 1.787 5.934l-.16.361-.797.348A11.87 11.87 0 0 1 4 16C4 9.372 9.419 4 16.1 4c3.278 0 6.252 1.293 8.431 3.392a5 5 0 0 0-.54.165 3.4 3.4 0 0 0-.681.326 10.92 10.92 0 0 0-7.21-2.699M9.567 26.102A12.1 12.1 0 0 0 16.1 28c2.793 0 5.365-.938 7.413-2.515a5 5 0 0 1-.265-.058l-.013-.003-.013-.004q-.555-.15-1.043-.438a10.92 10.92 0 0 1-6.078 1.834c-2.126 0-4.109-.603-5.785-1.645l-.418.183-.332.748Zm2.395-2.905 2.094-3.65a5.4 5.4 0 0 1-.057-.84q-.002-.53.097-1.037l-4.547 3.835.35.79zm-3.599-4.37 6.203-2.283a1.7 1.7 0 0 1 .32-.308 1.6 1.6 0 0 1-.067-.25l-8.842.05a10 10 0 0 0 .628 3.438l1.749-.644.005-.012.004.008Zm12.722 5.216q-.015.162-.06.298l.19.322q.143-.084.285-.173a3.3 3.3 0 0 1-.415-.447m-5.478-2.886a1.5 1.5 0 0 1-.383-.06l-.824 4.799a10.2 10.2 0 0 0 3.517-.02l-.064-.35q-.288 0-.518-.015a2.7 2.7 0 0 1-.575-.09l-.049-.014-.047-.017a1.66 1.66 0 0 1-.692-.478 1.54 1.54 0 0 1-.365-.999zm6.652-4.645q.165-.096.337-.179a1.6 1.6 0 0 1-.104-.39l-1.198.006c.419.064.749.294.965.563m-1.152-9.26.008-.015a10.1 10.1 0 0 0-3.312-1.177l-.194 1.135c.461-.031.99-.045 1.578-.045.632 0 1.186.021 1.651.07q.134.014.269.032m-4.924 8.384v.056a.2.2 0 0 0 .024.103l.017-.03a.3.3 0 0 0 .062.059l-.035.029a.3.3 0 0 0 .066.046l.072-.026q.195.062.785.062.636 0 1.272-.083.636-.082.637-.216v-1.519l.25.01q.395 0 .71-.01.312-.01.542-.031.333-.031.552-.083.23-.062.574-.197.345-.135.688-.59.224-.29.343-.742.137-.522.137-1.258v-.021q0-.998-.334-1.635-.249-.494-.96-.782-.556-.236-2.234-.246h-.164q-3.004 0-3.004.493zm2.91-3.27v-2.093h.281l.008-.014h.034a.5.5 0 0 1 .23.051q.104.042.198.288.105.237.104.7 0 .451-.094.709-.082.246-.198.308a.8.8 0 0 1-.313.052h-.25ZM14.8 8.876l-.513-2.795a10.1 10.1 0 0 0-3.298 1.213l3.803 6.46V9.03q0-.08.008-.153Zm-.008 6.023L8.308 9.556a10 10 0 0 0-1.743 3.035l8.226 2.922zm13.41 1.036h-3.457q-.52 0-.698-.052-.178-.06-.178-.195V9.293q0-.227.605-.442a3.9 3.9 0 0 1 1.356-.227q.667 0 .876.278a.35.35 0 0 1 .073.206v4.554a33 33 0 0 1 1.92-.082q.218 0 .218.69 0 .678-.093 1.171-.094.495-.25.494H28.2Zm4.419-.114q.302-.113.323-.41l.052-.577h1.001l.073.669q.042.432 1.888.432.865 0 1.158-.227.125-.102.125-.205t-1.971-6.56q-.094-.309-1.002-.309-.896 0-1.69.093-.78.082-.834.216-.136.442-1.063 3.352-.93 2.9-.929 3.146 0 .216.511.36.523.134 1.294.134c.771 0 .869-.038 1.064-.114m1-4.79.157 1.85h-.563l.177-1.85zm7.338 4.821q.636-.082.636-.216v-1.789q2.097-4.441 2.096-4.637 0-.206-.25-.39-.25-.186-.897-.186a5.5 5.5 0 0 0-1.366.185q-.72.175-.74.463l-.199 2.694h-.115l-.281-2.766q-.063-.576-1.054-.576a4.6 4.6 0 0 0-1.47.237q-.7.236-.7.452.001.36 2.066 4.524v1.79q0 .165.188.236.188.062.813.062.636 0 1.273-.083m-21.86 8.228q.6-.066.6-.173V19.77h1.211q.185 0 .29-.453.107-.452.107-.962t-.058-.78q-.048-.269-.194-.269h-5.24q-.193 0-.31.433a3.6 3.6 0 0 0-.115.963q0 .529.077.798.078.27.184.27h1.346v4.137q0 .126.155.183.165.048.756.048.6 0 1.191-.058m4.488 0q.58.145 1.385.145 1.578 0 2.499-.876.92-.876.92-2.723 0-2.06-1.017-2.79a3.1 3.1 0 0 0-1.075-.491 5.8 5.8 0 0 0-1.327-.135q-1.482 0-2.412.77-.474.395-.745 1.068-.262.674-.262 1.578 0 2.155.978 2.916.485.384 1.056.538m1.385-1.366a.4.4 0 0 1-.32-.135q-.116-.144-.194-.596-.077-.462-.077-1.28c0-.818.026-.965.078-1.26q.077-.444.193-.578a.4.4 0 0 1 .32-.134.4.4 0 0 1 .32.134q.116.135.193.578.078.442.078 1.26c0 .818-.026.972-.078 1.28q-.078.452-.194.596a.4.4 0 0 1-.32.135Zm5.345 1.434q.28.067.61.067.561 0 .833-.298.28-.298.348-.712h.078l.068.568q.019.24.164.298.145.048.688.048.552 0 1.056-.077.513-.077.513-.202v-2.665q0-.135-.136-.308-.077-.105-.29-.164-.203-.057-.659-.058-.455 0-.949.202-.495.203-.494.443v.866q-.29-.038-.484-.375-.194-.346-.194-1.05 0-1.395.833-1.394.29 0 .872.154.581.144.658.144.32 0 .485-.51.165-.52.164-.962 0-.558-.474-.75-.475-.203-1.637-.203-.504 0-.95.077a3.5 3.5 0 0 0-.958.308q-.513.24-.881.626-.37.374-.61 1.058-.243.683-.243 1.578 0 1.627.485 2.434.213.357.513.578.31.21.59.279Zm5.644-.01h4.107q.145 0 .232-.346.087-.347.087-1.02 0-.675-.203-.674-.639 0-2.324.125v-.615l1.753.038q.174 0 .27-.308.108-.318.107-.924c-.001-.606-.087-.606-.261-.606q-.435 0-1.87.058v-.645q1.492.125 2.122.125.145 0 .232-.346.087-.355.087-1.02 0-.674-.203-.674h-3.893q-.591 0-.824.106a.365.365 0 0 0-.222.356v6.091q0 .144.164.212.165.067.64.067Zm8.43-.058q.6-.066.6-.173V19.77h1.21q.185 0 .291-.453.108-.452.107-.962 0-.51-.058-.78-.048-.269-.194-.269h-5.24q-.193 0-.31.433a3.7 3.7 0 0 0-.116.963q0 .529.078.798.078.27.184.27h1.346v4.137q0 .126.155.183.165.048.756.048.6 0 1.19-.058Zm4.71-.019q.591-.077.591-.202v-2.203h.862v2.203q0 .144.165.212.174.067.765.067a9 9 0 0 0 1.181-.077q.591-.077.591-.202v-6.12q0-.433-.91-.433-.66 0-1.23.203-.562.192-.562.433v1.914h-.862V17.74q0-.433-.92-.433a3.6 3.6 0 0 0-1.22.203q-.562.192-.562.433v5.917q0 .144.165.212.173.067.765.067.6 0 1.181-.077Zm5.536.077h4.106q.146 0 .233-.346.087-.347.087-1.02 0-.674-.203-.674-.64 0-2.325.125v-.615l1.753.038q.175 0 .271-.308.108-.318.107-.924c-.001-.606-.087-.606-.261-.606q-.436 0-1.87.058v-.645q1.492.125 2.121.125.146 0 .233-.346.087-.355.087-1.02 0-.674-.203-.674h-3.894q-.59 0-.823.106a.365.365 0 0 0-.223.356v6.091q0 .144.165.212.165.067.639.067m7.035-.077q.59-.077.59-.202v-1.972l.165.01.63 1.981q.058.165.27.212.214.048.766.048 1.908 0 1.908-.471 0-.472-1.114-2.213.426-.27.678-.79.262-.528.262-1.289 0-.77-.262-1.183a2.5 2.5 0 0 0-.3-.395 1.1 1.1 0 0 0-.436-.279 6 6 0 0 0-.504-.173 3 3 0 0 0-.61-.096 9 9 0 0 0-.678-.03 48 48 0 0 0-1.249-.009q-.969 0-1.608.106-.63.106-.63.356v6.187q0 .144.165.212.175.067.766.067.6 0 1.19-.077Zm.842-3.656h-.252V18.73h.32q.194 0 .34.183.153.183.154.626 0 .866-.562.866m-54.127-.03.91 2.398 2.07 1.055-2.07 1.056-.91 2.398-.91-2.398-2.07-1.056 2.07-1.055.91-2.399ZM49.76 5.301l1.458 3.166 3.316 1.392-3.316 1.392-1.459 3.166-1.458-3.166-3.316-1.392L48.3 8.468zm6.039 7.336-.75-1.693-.749 1.693-1.703.744 1.703.745.75 1.692.749-1.692 1.704-.745z'
          clipRule='evenodd'
        />
      </svg>
    </MotionEl.button>
  )
}

/**
 * Play Together viewer count
 * Based on: CreatorStreamState/components/PlayersCount
 * Uses actual PlayFame icon from https://storage.googleapis.com/www.playfame.com/images/menu/profile.svg
 */
function PlayersCount({ count }: { count: number }) {
  return (
    <div className='creator-bar__players'>
      <img width={20} height={20} src='/assets/images/icons/profile.svg' alt='Viewers count' />
      <span className='creator-bar__players-count'>{new Intl.NumberFormat().format(count)}</span>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Main CreatorBar Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Creator Bar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CreatorBar() {
  const { isCreatorMode, streamStatus, playTogetherViewers, whitelistStatus, streamingMethod } = useCreatorBarState()
  const { toggleAssistant } = useAssistantState()
  const hasCreators = useIsFeatureAvailable('creators-swimlane')

  // Only show if creator mode is enabled
  if (!hasCreators || !isCreatorMode) {
    return null
  }

  const isLive = streamStatus === 'live'
  // Play Together info only shown for WebRTC streaming method
  const showPlayTogetherInfo = streamingMethod === 'webrtc'

  return (
    <div className='creator-bar'>
      {/* Live/Offline indicator */}
      <LiveIndicator isLive={isLive} />

      {/* Copy stream link */}
      <CopyButton />

      {/* Play Together whitelist + viewer count (only for WebRTC) */}
      {showPlayTogetherInfo && (
        <>
          <WhitelistIndicator
            data-testid='creator-bar-toggle-assistant'
            status={whitelistStatus}
            onClick={toggleAssistant}
          />
          <PlayersCount count={playTogetherViewers} />
        </>
      )}
    </div>
  )
}

export default CreatorBar
