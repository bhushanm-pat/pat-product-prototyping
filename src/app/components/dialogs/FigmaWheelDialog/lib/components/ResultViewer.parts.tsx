import { useState, type CSSProperties, type ReactNode } from 'react'
import type { ExtractedAssets, ResultViewMode, RewardRowData, RewardsBackgroundStyle } from '../types'
import { getBackgroundStyle, getButtonStateStyle, getPrizeTextStyle } from '../styles/resultViewerStyles'
import { sx } from '@/shared/utils/sx'

const prizeBoxStyle: CSSProperties = {
  width: '100%',
  padding: '16px 20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  minHeight: '60px',
  transition: 'all 0.2s ease',
  boxSizing: 'border-box',
  overflow: 'hidden',
}

const prizeContentStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '12px',
  flexWrap: 'wrap',
  width: '100%',
}

const prizeRowStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '12px',
}

const prizeColumnStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0,
}

const prizeTextBase: CSSProperties = {
  fontSize: '20px',
  fontWeight: 'bold',
  letterSpacing: '0.5px',
}

function PrizeBox({ background, children }: { background?: RewardsBackgroundStyle; children: ReactNode }) {
  return (
    <div style={{ ...prizeBoxStyle, ...getBackgroundStyle(background) }}>
      <div style={prizeContentStyle}>{children}</div>
    </div>
  )
}

interface ThemedButtonProps {
  buttonStyles?: ExtractedAssets['wheelData']['rewards']
  onClick?: () => void
  children: string
  'data-testid'?: string
}

function ThemedButton({ buttonStyles, onClick, children }: ThemedButtonProps) {
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState(false)

  const stateStyles = buttonStyles?.button?.stateStyles
  const getStyle = (): CSSProperties => {
    if (!stateStyles) {
      return {
        border: 'none',
        borderRadius: '12px',
        padding: '10px 20px',
        fontSize: '14px',
        fontWeight: 700,
        cursor: 'pointer',
        background: 'var(--color-surface-base)',
        color: 'var(--color-text-primary)',
      }
    }
    if (active) return getButtonStateStyle(stateStyles.active)
    if (hovered) return getButtonStateStyle(stateStyles.hover)
    return getButtonStateStyle(stateStyles.default)
  }

  return (
    <button
      data-testid='wheel-result-viewer-action'
      type='button'
      style={{
        ...getStyle(),
        textTransform: 'uppercase',
        letterSpacing: '1px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        marginTop: '8px',
        outline: 'none',
        userSelect: 'none',
      }}
      onClick={onClick}
      onMouseEnter={() => {
        setHovered(true)
      }}
      onMouseLeave={() => {
        setHovered(false)
        setActive(false)
      }}
      onMouseDown={() => {
        setActive(true)
      }}
      onMouseUp={() => {
        setActive(false)
      }}
    >
      {children}
    </button>
  )
}

interface ResultRewardContentProps {
  assets: ExtractedAssets
  discountPercent: number
  finalButtonText: string
  hasWon: boolean
  onButtonClick?: () => void
  rewardRows: RewardRowData[]
  viewMode: ResultViewMode
}

/** Renders result prize rows and action button for the wheel result screen. */
export function ResultRewardContent({
  assets,
  discountPercent,
  finalButtonText,
  hasWon,
  onButtonClick,
  rewardRows,
  viewMode,
}: ResultRewardContentProps) {
  const rewards = assets.wheelData.rewards

  return (
    <>
      {!hasWon ? (
        <>
          <PrizeBox background={rewards?.backgrounds?.default}>
            <p
              style={{
                ...prizeTextBase,
                fontSize: '16px',
                fontWeight: 500,
                textAlign: 'center',
                margin: 0,
                lineHeight: 1.5,
                ...getPrizeTextStyle(rewards?.prizes?.texts?.fail),
              }}
            >
              Better luck next time!
            </p>
          </PrizeBox>
          <ThemedButton data-testid='result-viewer-button-click' buttonStyles={rewards} onClick={onButtonClick}>
            {finalButtonText}
          </ThemedButton>
        </>
      ) : null}

      {viewMode === 'Win Purchase' ? (
        <>
          <PrizeBox background={rewards?.backgrounds?.default}>
            <div style={prizeRowStyle}>
              {assets.rewardsPrizeImages?.purchase ? (
                <img
                  src={assets.rewardsPrizeImages.purchase}
                  alt='Purchase Offer'
                  style={sx({ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 })}
                />
              ) : null}
              <div style={prizeColumnStyle}>
                <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.purchase) }}>
                  Purchase Offer
                </span>
                <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.purchase) }}>
                  {discountPercent}% EXTRA
                </span>
              </div>
              {assets.rewardsPrizeImages?.purchase ? (
                <img
                  src={assets.rewardsPrizeImages.purchase}
                  alt='Purchase Offer'
                  style={sx({ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 })}
                />
              ) : null}
            </div>
          </PrizeBox>
          <ThemedButton data-testid='result-viewer-button-click-2' buttonStyles={rewards} onClick={onButtonClick}>
            {finalButtonText}
          </ThemedButton>
        </>
      ) : null}

      {viewMode === 'Win Free' ? (
        <>
          {renderFreePrizes(rewardRows, rewards, assets)}
          <ThemedButton data-testid='result-viewer-button-click-3' buttonStyles={rewards} onClick={onButtonClick}>
            {finalButtonText}
          </ThemedButton>
        </>
      ) : null}
    </>
  )
}

function renderFreePrizes(
  rows: RewardRowData[],
  rewards: ExtractedAssets['wheelData']['rewards'],
  assets: ExtractedAssets,
): ReactNode {
  const elements: ReactNode[] = []

  const gcscRow = rows.find((row) => row.type === 'gcsc')
  const gcRow = rows.find((row) => row.type === 'gc')
  const scRow = rows.find((row) => row.type === 'sc')
  const hasMainPrize = gcscRow || gcRow || scRow

  if (hasMainPrize) {
    elements.push(
      <PrizeBox key='main' background={rewards?.backgrounds?.highlight}>
        {gcscRow ? (
          <>
            <CoinPrizeRow
              imageUrl={assets.rewardsPrizeImages?.gc}
              imageAlt='GC'
              title='Gold Coins'
              value={gcscRow.gcValue ?? '0'}
              titleStyle={rewards?.prizes?.texts?.gcTitle}
              valueStyle={rewards?.prizes?.texts?.gcValue}
            />
            <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.plus) }}>+</span>
            <CoinPrizeRow
              imageUrl={assets.rewardsPrizeImages?.sc}
              imageAlt='SC'
              title='Free Sweepstake Coins'
              value={gcscRow.scValue ?? '0'}
              titleStyle={rewards?.prizes?.texts?.scTitle}
              valueStyle={rewards?.prizes?.texts?.scValue}
            />
          </>
        ) : null}
        {!gcscRow && gcRow ? (
          <CoinPrizeRow
            imageUrl={assets.rewardsPrizeImages?.gc}
            imageAlt='GC'
            title='Gold Coins'
            value={gcRow.gcValue ?? '0'}
            titleStyle={rewards?.prizes?.texts?.gcTitle}
            valueStyle={rewards?.prizes?.texts?.gcValue}
          />
        ) : null}
        {!gcscRow && scRow ? (
          <CoinPrizeRow
            imageUrl={assets.rewardsPrizeImages?.sc}
            imageAlt='SC'
            title='Free Sweepstake Coins'
            value={scRow.scValue ?? '0'}
            titleStyle={rewards?.prizes?.texts?.scTitle}
            valueStyle={rewards?.prizes?.texts?.scValue}
          />
        ) : null}
      </PrizeBox>,
    )
  }

  const fsRow = rows.find((row) => row.type === 'freeSpins')
  if (fsRow) {
    elements.push(
      <PrizeBox key='fs' background={rewards?.backgrounds?.default}>
        <div style={prizeRowStyle}>
          <span
            style={{
              ...prizeTextBase,
              maxWidth: '7ch',
              textAlign: 'center',
              ...getPrizeTextStyle(rewards?.prizes?.texts?.freeSpins),
            }}
          >
            Free Spins
          </span>
          <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.freeSpins) }}>
            {fsRow.value}
          </span>
        </div>
      </PrizeBox>,
    )
  }

  const xpRow = rows.find((row) => row.type === 'xp')
  if (xpRow) {
    elements.push(
      <PrizeBox key='xp' background={rewards?.backgrounds?.default}>
        <div style={prizeRowStyle}>
          <div style={prizeColumnStyle}>
            <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.xp) }}>
              {xpRow.label ?? 'XP'}
            </span>
            <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.xp) }}>{xpRow.value}</span>
          </div>
        </div>
      </PrizeBox>,
    )
  }

  const packRow = rows.find((row) => row.type === 'pack')
  if (packRow) {
    elements.push(
      <PrizeBox key='pack' background={rewards?.backgrounds?.default}>
        <div style={prizeRowStyle}>
          <span style={{ ...prizeTextBase, ...getPrizeTextStyle(rewards?.prizes?.texts?.xp) }}>
            {packRow.value ?? '1'} {packRow.label ?? 'Card Pack'}
          </span>
        </div>
      </PrizeBox>,
    )
  }

  return elements
}

function CoinPrizeRow({
  imageAlt,
  imageUrl,
  title,
  titleStyle,
  value,
  valueStyle,
}: {
  imageAlt: string
  imageUrl: string | undefined
  title: string
  titleStyle: Parameters<typeof getPrizeTextStyle>[0]
  value: string
  valueStyle: Parameters<typeof getPrizeTextStyle>[0]
}) {
  return (
    <div style={prizeRowStyle}>
      {imageUrl ? (
        <img src={imageUrl} alt={imageAlt} style={sx({ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 })} />
      ) : null}
      <div style={prizeColumnStyle}>
        <span style={{ ...prizeTextBase, ...getPrizeTextStyle(titleStyle) }}>{title}</span>
        <span style={{ ...prizeTextBase, ...getPrizeTextStyle(valueStyle) }}>{value}</span>
      </div>
    </div>
  )
}
