/**
 * ThemesSection — Game theme tiles for MegaBonanza lobby
 *
 * Production renders theme SVG tiles (171×75, dark bg with gold icon + text)
 * in a horizontal scroll, same GameGroupsList pattern as providers.
 * SVGs are self-contained — the image IS the tile visual.
 *
 * @see frontend/b2-megabonanza-ui/src/features/providers-list/config.ts
 * @see GameGroupsList-module-scss — listItem, imgWrapper, img classes
 */

interface Theme {
  code: string
  label: string
}

/** Only themes that have SVGs on production CDN (irish, norse-mythology missing) */
const THEMES: Theme[] = [
  { code: 'wild-west', label: 'Wild-West' },
  { code: 'mythology', label: 'Mythology' },
  { code: 'mexican', label: 'Mexican' },
  { code: 'ancient-egypt', label: 'Ancient Egypt' },
  { code: 'pirates', label: 'Pirates' },
  { code: 'asian', label: 'Asian' },
  { code: 'fantasy', label: 'Fantasy' },
  { code: 'fruits', label: 'Fruits' },
  { code: 'animals', label: 'Animals' },
  { code: 'space', label: 'Space' },
]

/**
 * Renders the Themes Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ThemesSection() {
  return (
    <div className='mb-themes-section'>
      <div className='mb-themes-section__header'>
        <h3 className='mb-themes-section__title'>Themes</h3>
        <button type='button' className='mb-themes-section__show-all'>
          Show all
        </button>
      </div>
      <div className='mb-themes-section__tiles'>
        {THEMES.map((theme) => (
          <button key={theme.code} type='button' className='mb-theme-tile' aria-label={theme.label}>
            <img
              src={`/assets/images/megabonanza/game_themes/${theme.code}.svg`}
              alt={theme.label}
              className='mb-theme-tile__img'
              loading='lazy'
            />
          </button>
        ))}
      </div>
    </div>
  )
}
