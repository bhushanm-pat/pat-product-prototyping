import { useNavigate } from 'react-router-dom'
import { useBrand } from '@/app/brands'
import { buildGameRoute } from '@/app/config/routes'

interface ProductTileProps {
  code: string
  title: string
  supplierCode: string
  tags?: string[]
  styleVariant?: 'small' | 'large' | 'default'
  thumbnailPath?: string
}

/**
 * Tag configuration per brand.
 *
 * PlayFame: "HOT" for top games, skewed tags (handled by CSS)
 * MegaBonanza: No "HOT" tag, "EXCLUSIVE"/"NEW" with flat bordered tags
 *
 * @see frontend/b2-megabonanza-ui mixins: tag-new-colors, tag-exclusive-colors
 * @see frontend/b2-playfame-ui ProductTileTags
 */
const PF_TAG_CONFIG: Record<string, { label: string; className: string }> = {
  new: { label: 'NEW', className: 'game-tile__tag--secondary' },
  GCT: { label: 'EXCLUSIVE', className: 'game-tile__tag--exclusive' },
  exclusive: { label: 'EXCLUSIVE', className: 'game-tile__tag--exclusive' },
  top: { label: 'HOT', className: 'game-tile__tag--secondary' },
  jackpot: { label: 'JACKPOT', className: 'game-tile__tag--primary' },
  HAW: { label: 'H&W', className: 'game-tile__tag--primary' },
}

const MB_TAG_CONFIG: Record<string, { label: string; className: string }> = {
  new: { label: 'NEW', className: 'game-tile__tag--secondary' },
  GCT: { label: 'EXCLUSIVE', className: 'game-tile__tag--exclusive' },
  exclusive: { label: 'EXCLUSIVE', className: 'game-tile__tag--exclusive' },
  JPTEXCL: { label: 'EXCLUSIVE', className: 'game-tile__tag--exclusive' },
  TOURNAMENT: { label: 'TOURNAMENT', className: 'game-tile__tag--tournament' },
  jackpot: { label: 'JACKPOT', className: 'game-tile__tag--primary' },
  HAW: { label: 'H&W', className: 'game-tile__tag--primary' },
  // No "top" → "HOT" mapping — MB doesn't show HOT tags
}

const TAG_CONFIG_BY_BRAND: Record<string, Record<string, { label: string; className: string }>> = {
  playfame: PF_TAG_CONFIG,
  megabonanza: MB_TAG_CONFIG,
  jackpota: MB_TAG_CONFIG,
  spindoo: MB_TAG_CONFIG,
  ace: MB_TAG_CONFIG,
}

const TAG_PRIORITY_BY_BRAND: Record<string, string[]> = {
  playfame: ['new', 'exclusive', 'GCT', 'jackpot', 'top', 'HAW'],
  megabonanza: ['new', 'TOURNAMENT', 'exclusive', 'GCT', 'jackpot', 'HAW'],
  jackpota: ['new', 'JPTEXCL', 'exclusive', 'GCT', 'jackpot', 'HAW'],
  spindoo: ['new', 'exclusive', 'GCT', 'PJP', 'jackpot', 'HAW'],
  ace: ['new', 'SLINGO', 'exclusive', 'GCT', 'jackpot', 'HAW'],
}

/**
 * ProductTile - Game tile component for swimlanes
 *
 * Brand-aware: uses different tag configs and image paths per brand.
 */
export const ProductTile = ({ code, title, tags = [], thumbnailPath }: ProductTileProps) => {
  const navigate = useNavigate()
  const brand = useBrand()

  const tagConfig = TAG_CONFIG_BY_BRAND[brand.id] ?? PF_TAG_CONFIG
  const tagPriority = TAG_PRIORITY_BY_BRAND[brand.id] ?? TAG_PRIORITY_BY_BRAND['playfame'] ?? []

  // Use local images, brand-specific thumbnail path
  const basePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'
  const imageUrl = thumbnailPath ?? `${basePath}/${code}.webp`
  const placeholderUrl = brand.placeholderImageUrl ?? 'https://placehold.co/112x150/1a1038/666?text=Game'
  const imageLoading = brand.gameTileImageLoading ?? 'lazy'

  // Find highest priority tag to display
  const displayTag = tagPriority.find((tag) => tags.includes(tag))
  const displayTagConfig = displayTag ? tagConfig[displayTag] : null

  const handleClick = () => {
    void navigate(buildGameRoute(code, brand.id))
  }

  return (
    <div
      data-testid='product-tile-click'
      className='game-tile'
      onClick={handleClick}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }}
    >
      <div className='game-tile__image-container' data-test={`game-tile-${code}`}>
        {displayTagConfig && (
          <div className='game-tile__tags'>
            <span className={`game-tile__tag ${displayTagConfig.className}`}>
              <span>{displayTagConfig.label}</span>
            </span>
          </div>
        )}

        <img
          alt={title}
          className='game-tile__image'
          loading={imageLoading}
          decoding='async'
          src={imageUrl}
          onError={(e) => {
            e.currentTarget.src = placeholderUrl
          }}
        />
      </div>
    </div>
  )
}
