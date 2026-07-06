/**
 * Footer Component
 *
 * Complete footer matching native PlayFame ScreenFooter component.
 * Includes: LogoFooter, Legal text, FooterLinks, FollowUs, OnlineSupport, FooterNotice
 *
 * Native References:
 * - containers/Screen/components/ScreenFooter/index.tsx
 * - containers/Screen/components/ScreenFooter/LogoFooter/index.tsx
 * - containers/Screen/components/ScreenFooter/FooterLinks/index.tsx
 * - containers/Screen/components/ScreenFooter/FollowUs/index.tsx
 * - containers/Screen/components/ScreenFooter/OnlineSupport/index.tsx
 * - containers/Screen/components/ScreenFooter/FooterNotice/index.tsx
 */

import { useMemo } from 'react'

import '@/app/styles/footer.css'
import { useBrand } from '@/app/brands'
import { m as MotionEl } from 'motion/react'
import { getFooterData, getFooterPhoneHref, type FooterBrandData, type FooterLink } from './Footer.model'

interface FooterProps {
  /** Optional className for additional styling */
  className?: string
}

function useFooterData(): FooterBrandData {
  const brand = useBrand()
  return getFooterData(brand.id)
}

/**
 * LinkPill - Pill-shaped link button matching native LinkItem
 */
function LinkPill({ text, onClick }: { text: string; onClick?: () => void }) {
  return (
    <MotionEl.button data-testid='footer-link' type='button' className='pf-footer__link-pill' onClick={onClick}>
      <span className='pf-footer__link-pill-text'>{text}</span>
    </MotionEl.button>
  )
}

/**
 * LinksSection - Section with header and pill links
 */
function LinksSection({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div className='pf-footer__links-section'>
      <h4 className='pf-footer__links-header'>{title}</h4>
      <div className='pf-footer__links-container'>
        {links.map((link) => (
          <LinkPill key={link.id} text={link.text} />
        ))}
      </div>
    </div>
  )
}

/**
 * LogoFooter - Brand logo and copyright
 */
function LogoFooter() {
  const currentYear = useMemo(() => new Date().getFullYear(), [])
  const brand = useBrand()
  const data = useFooterData()

  return (
    <div className='pf-footer__logo-holder'>
      <img alt={brand.label} width={135} height={60} className='pf-footer__logo' src={brand.logo} />
      <p className='pf-footer__copyright'>
        © {currentYear} {data.brandName} | All rights reserved.
      </p>
    </div>
  )
}

/**
 * LegalText - SC description with legal links
 */
function LegalText() {
  const data = useFooterData()

  return (
    <>
      <p className='pf-footer__legal-text'>
        {data.legalText} {data.legalSuffix}
      </p>
      {data.legalText2 && <p className='pf-footer__legal-text'>{data.legalText2}</p>}
    </>
  )
}

/**
 * FooterLinks - About Us and Games link sections
 */
function FooterLinks() {
  const data = useFooterData()

  return (
    <>
      <LinksSection title='About Us' links={data.aboutLinks} />
      <LinksSection title='Games' links={data.gameCategoryLinks} />
    </>
  )
}

/**
 * FollowUs - Social media links section
 */
function FollowUs() {
  const brand = useBrand()
  const socialLinks = brand.socialLinks?.filter((social) => social.icon) ?? []

  if (socialLinks.length === 0) return null

  return (
    <div className='pf-footer__follow-us'>
      <h4 className='pf-footer__follow-us-header'>Follow Us</h4>
      <div className='pf-footer__social-links'>
        {socialLinks.map((social) => (
          <a
            key={social.id}
            href={social.url}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={social.label}
            title={social.label}
          >
            <img src={social.icon} alt={social.label} className='pf-footer__social-icon' />
          </a>
        ))}
      </div>
    </div>
  )
}

/**
 * OnlineSupport - Support contact info and phone numbers
 */
function SupportPills({ phoneNumbers }: { phoneNumbers: string[] }) {
  return (
    <div className='pf-footer__support pf-footer__support--mb'>
      <div className='pf-footer__support-pills'>
        <button type='button' className='pf-footer__support-pill'>
          Online support 24/7
        </button>
        {phoneNumbers.map((phone) => (
          <a key={phone} href={getFooterPhoneHref(phone)} className='pf-footer__support-pill'>
            {phone}
          </a>
        ))}
      </div>
    </div>
  )
}

function SupportRows({ phoneNumbers }: { phoneNumbers: string[] }) {
  return (
    <div className='pf-footer__support'>
      <div className='pf-footer__support-row'>
        <span className='pf-footer__support-header'>Online Support: </span>
        <span className='pf-footer__support-link'>Contact Us</span>
      </div>
      <div className='pf-footer__phone-section'>
        <p className='pf-footer__phone-title'>Payment Related (US):</p>
        <div className='pf-footer__phone-numbers'>
          {phoneNumbers.map((phone, index) => (
            <span key={phone}>
              <a href={getFooterPhoneHref(phone)} className='pf-footer__phone-link'>
                {phone}
              </a>
              {index < phoneNumbers.length - 1 && <span className='pf-footer__phone-divider'>|</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function OnlineSupport() {
  const data = useFooterData()

  return data.supportLayout === 'pills' ? (
    <SupportPills phoneNumbers={data.phoneNumbers} />
  ) : (
    <SupportRows phoneNumbers={data.phoneNumbers} />
  )
}

/**
 * FooterNotice - Legal ownership and copyright notice
 */
function FooterNotice() {
  const currentYear = useMemo(() => new Date().getFullYear(), [])
  const data = useFooterData()

  return (
    <div className='pf-footer__notice'>
      <p className='pf-footer__notice-text'>No purchase necessary.</p>
      <p className='pf-footer__notice-text'>{data.noticeOwner}</p>
      <p className='pf-footer__notice-text'>
        © {currentYear} {data.brandName} | All rights reserved.
      </p>
    </div>
  )
}

/**
 * Footer component displaying complete PlayFame footer.
 * Matches native ScreenFooter component structure.
 */
export function Footer({ className }: FooterProps) {
  return (
    <div className={`pf-footer ${className ?? ''}`}>
      {/* First container: Logo, Legal, Links, Social */}
      <div className='pf-footer__container'>
        <LogoFooter />
        <LegalText />
        <FooterLinks />
        <FollowUs />
      </div>

      {/* Second container: Support and Notice */}
      <div className='pf-footer__container'>
        <OnlineSupport />
        <FooterNotice />
      </div>
    </div>
  )
}

export default Footer
