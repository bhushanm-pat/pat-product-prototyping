/**
 * PlayerSafetyPage
 *
 * Logged-in SC-mode player safety mock. Production combines CMS legal content
 * with responsible gaming controls; this keeps the mobile route usable in the
 * sandbox without pulling remote CMS or account-limit modules.
 */

import { ExternalLink } from 'lucide-react'

import { useBrand, useBrandSlot } from '@/app/brands'

const LIMIT_ROWS = [
  { label: 'Daily purchase limit', value: '$250.00' },
  { label: 'Weekly purchase limit', value: '$1,000.00' },
  { label: 'Session reminder', value: '60 minutes' },
]

const SAFETY_TOOLS = [
  {
    title: 'Time Out',
    status: 'Not active',
    copy: 'Take a short break from purchases and gameplay when you need time away.',
  },
  {
    title: 'Self Exclusion',
    status: 'Not active',
    copy: 'Request longer account restrictions through support if play no longer feels right.',
  },
]

/**
 * Renders the Player Safety Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlayerSafetyPage() {
  const brand = useBrand()
  const PageShellSlot = useBrandSlot('page-shell')

  if (!PageShellSlot) return null

  return (
    <PageShellSlot title='Player Safety' showBack playfameHeader='title'>
      <div className='account-page player-safety-page' data-testid='player-safety-page'>
        <h1 className='sr-only'>Player Safety</h1>

        <section className='account-page__panel account-page__panel--hero'>
          <p className='account-page__eyebrow'>Responsible Gaming</p>
          <h2 className='account-page__title'>Player Safety</h2>
          <p className='account-page__copy'>
            {brand.label} is designed for social casino entertainment. Set limits, take breaks, and use support tools
            when you want more control over your play.
          </p>
        </section>

        <section className='account-page__panel'>
          <div className='account-page__section-heading'>
            <h2>Spend Limits</h2>
            <span>Active</span>
          </div>
          <dl className='account-page__definition-list'>
            {LIMIT_ROWS.map((row) => (
              <div key={row.label} className='account-page__definition-row'>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className='account-page__tool-grid' aria-label='Player safety tools'>
          {SAFETY_TOOLS.map((tool) => (
            <article key={tool.title} className='account-page__panel account-page__tool-card'>
              <div className='account-page__section-heading'>
                <h2>{tool.title}</h2>
                <span>{tool.status}</span>
              </div>
              <p className='account-page__copy'>{tool.copy}</p>
            </article>
          ))}
        </section>

        <section className='account-page__panel'>
          <h2 className='account-page__compact-title'>Need Help?</h2>
          <p className='account-page__copy'>
            Support can help with account limits, verification questions, and responsible gaming requests.
          </p>
          <a className='account-page__support-link' href={brand.supportUrl} target='_blank' rel='noreferrer'>
            Visit Help Centre
            <ExternalLink size={16} aria-hidden='true' />
          </a>
        </section>
      </div>
    </PageShellSlot>
  )
}

export default PlayerSafetyPage
