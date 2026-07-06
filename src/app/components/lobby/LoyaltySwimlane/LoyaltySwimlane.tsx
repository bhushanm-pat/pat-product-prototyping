import '@/app/styles/lobby/loyalty-swimlane.css'

interface LoyaltySwimlaneProps {
  /** Callback when the swimlane is clicked */
  onClick?: () => void
}

/**
 * Loyalty swimlane component for the lobby.
 * Displays user's loyalty level progress and link to Fame Club.
 */
export const LoyaltySwimlane = ({ onClick }: LoyaltySwimlaneProps) => {
  const isClickable = Boolean(onClick)

  return (
    <section
      data-testid='loyalty-swimlane-section'
      className={`loyalty-swimlane ${isClickable ? 'loyalty-swimlane--clickable' : ''}`}
      onClick={onClick}
    >
      {/* Logo Section */}
      <div className='loyalty-swimlane__logo'>
        <div className='loyalty-swimlane__logo-background'>
          <img
            src='https://storage.googleapis.com/www.playfame.com/images/new-loyalty-program/loyalty-lounge-logo-background.png'
            alt='Loyalty Logo Background'
            className='loyalty-swimlane__logo-background-image'
          />
        </div>
        <img
          src='https://storage.googleapis.com/www.playfame.com/images/new-loyalty-program/loyalty-lounge-logo-v2.png'
          alt='Loyalty Logo'
          className='loyalty-swimlane__logo-image'
        />
      </div>

      {/* Text Section */}
      <div className='loyalty-swimlane__text-container'>
        <h2 className='loyalty-swimlane__title'>Welcome to Fame Club!</h2>
        <p className='loyalty-swimlane__description'>
          Keep racking up FamePoints to hit the next level and unlock even bigger rewards!
        </p>
        <a href='https://www.playfame.com/promotions/fameclub' className='loyalty-swimlane__details-link'>
          Learn More
        </a>
      </div>

      {/* Progress Card */}
      <div className='loyalty-swimlane__progress-card'>
        <img
          src='https://storage.googleapis.com/www.playfame.com/images/new-loyalty-program/progress-card-background.png'
          alt='Progress Card Background'
          className='loyalty-swimlane__progress-card-bg'
        />
        <div className='loyalty-swimlane__progress-card-header'>
          <img
            data-icon-type='named'
            src='https://storage.googleapis.com/www.playfame.com/images/RisingStar12-small-s.png'
            alt='Rising Star 12'
            className='loyalty-swimlane__level-icon'
          />
          <div className='loyalty-swimlane__progress-card-title-container'>
            <h5 className='loyalty-swimlane__progress-card-label'>Your loyalty level:</h5>
            <h6 className='loyalty-swimlane__progress-card-level-name'>Rising Star 12</h6>
          </div>
        </div>
        <div className='loyalty-swimlane__progress-bar-wrapper'>
          <div className='loyalty-swimlane__progress-bar'>
            <div className='loyalty-swimlane__progress-bar-fill'></div>
            <span className='loyalty-swimlane__progress-bar-text'>84%</span>
          </div>
          <div className='loyalty-swimlane__next-level-icon-container'>
            <img
              data-icon-type='named'
              src='https://storage.googleapis.com/www.playfame.com/images/RisingStar13-small-s.png'
              alt='Rising Star 13'
              className='loyalty-swimlane__next-level-icon'
            />
          </div>
        </div>
      </div>
    </section>
  )
}
