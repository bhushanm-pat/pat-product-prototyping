/**
 * ZIP Extraction Utility for Lottery Theme
 *
 * Extracts lottery theme assets from a ZIP file.
 * Pattern adapted from FigmaQuestDialog/lib/utils/zipExtractor.ts
 */

import type { ExtractedLotteryAssets, ExtractedModalAssets, LotteryExport, LotteryMode, TrophyState } from '../types'
import {
  extractFigmaZipImageRecord,
  extractOptionalFigmaZipImageRecord,
  extractOptionalFigmaZipImage,
  readFigmaPositionsJson,
  revokeNestedRecordUrls,
  revokeOptionalUrl,
  revokeRecordUrls,
  revokeUrlArray,
  undefinedIfEmptyFigmaZipRecord,
  withFigmaZipRuntime,
  type FigmaZipRuntime,
} from '@/app/components/dialogs/shared/figmaZipRuntime'
import { logger } from '@/shared/logger'

type TicketBackgroundKey = keyof ExtractedLotteryAssets['ticketBackgrounds']
type CountdownBackgroundKey = keyof ExtractedLotteryAssets['countdownBackgrounds']
type WinnersListMode = keyof ExtractedLotteryAssets['winnersListBackgrounds']
type WinnersListKey = keyof ExtractedLotteryAssets['winnersListBackgrounds']['win']
type PrizeIconKey = keyof NonNullable<ExtractedLotteryAssets['prizeIcons']>
type ModalSliceKey = keyof ExtractedModalAssets['slices']

const LOTTERY_MODES: LotteryMode[] = ['active', 'draw', 'win', 'fail']
const TROPHY_STATES: TrophyState[] = ['first', 'second', 'third', 'default']
const MODAL_SLICE_KEYS: ModalSliceKey[] = ['tl', 't', 'tr', 'l', 'c', 'r', 'bl', 'b', 'br']

/**
 * Helper to extract a single image file and create a blob URL
 */
async function extractImage(
  runtime: FigmaZipRuntime,
  filename: string | undefined,
  context: string,
): Promise<string | undefined> {
  return extractOptionalFigmaZipImage(runtime, filename, context, warnMissingImage)
}

function warnMissingImage(filename: string, context: string): void {
  logger.warn(`Missing ${context} image: ${filename}`)
}

async function readLotteryExport(runtime: FigmaZipRuntime): Promise<LotteryExport> {
  return readFigmaPositionsJson<LotteryExport>(runtime.zipContent)
}

async function extractImageRecord<TKey extends string>(
  runtime: FigmaZipRuntime,
  entries: Array<{ key: TKey; filename?: string; context: string }>,
): Promise<Partial<Record<TKey, string>>> {
  return extractFigmaZipImageRecord(runtime, entries, warnMissingImage)
}

async function extractModeBackgrounds(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<Record<LotteryMode, string>> {
  const entries = LOTTERY_MODES.map((mode) => ({
    key: mode,
    filename: lotteryData.modes[mode].background.exportUrl,
    context: `${mode} background`,
  }))
  return ensureRequiredModeBackgrounds(await extractImageRecord(runtime, entries))
}

function ensureRequiredModeBackgrounds(
  modeBackgrounds: Partial<Record<LotteryMode, string>>,
): Record<LotteryMode, string> {
  const completeModeBackgrounds: Partial<Record<LotteryMode, string>> = { ...modeBackgrounds }
  const missingModes = LOTTERY_MODES.filter((mode) => !completeModeBackgrounds[mode])

  if (missingModes.length > 0) {
    logger.warn(`Missing mode backgrounds: ${missingModes.join(', ')}. Using placeholder.`)
    for (const mode of missingModes) {
      completeModeBackgrounds[mode] = ''
    }
  }

  return completeModeBackgrounds as Record<LotteryMode, string>
}

async function extractTicketBackgrounds(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedLotteryAssets['ticketBackgrounds']> {
  const defaults: ExtractedLotteryAssets['ticketBackgrounds'] = {
    normal: '',
    golden: '',
    normalCompact: '',
    goldenCompact: '',
  }
  const entries: Array<{ key: TicketBackgroundKey; filename?: string; context: string }> = [
    {
      key: 'normal',
      filename: lotteryData.modes.active.ticketsNormal.background.exportUrl,
      context: 'tickets normal',
    },
    {
      key: 'golden',
      filename: lotteryData.modes.active.ticketsGolden.background.exportUrl,
      context: 'tickets golden',
    },
    {
      key: 'normalCompact',
      filename: lotteryData.modes.draw.ticketsNormalCompact.background.exportUrl,
      context: 'tickets normal compact',
    },
    {
      key: 'goldenCompact',
      filename: lotteryData.modes.draw.ticketsGoldenCompact.background.exportUrl,
      context: 'tickets golden compact',
    },
  ]

  return { ...defaults, ...(await extractImageRecord(runtime, entries)) }
}

async function extractCountdownBackgrounds(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedLotteryAssets['countdownBackgrounds']> {
  const defaults: ExtractedLotteryAssets['countdownBackgrounds'] = { active: '', fail: '' }
  const entries: Array<{ key: CountdownBackgroundKey; filename?: string; context: string }> = [
    {
      key: 'active',
      filename: lotteryData.modes.active.countdown.background.exportUrl,
      context: 'countdown active bg',
    },
    {
      key: 'fail',
      filename: lotteryData.modes.fail.countdown.background.exportUrl,
      context: 'countdown fail bg',
    },
  ]

  return { ...defaults, ...(await extractImageRecord(runtime, entries)) }
}

async function extractWinnersListBackgrounds(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedLotteryAssets['winnersListBackgrounds']> {
  const defaults: ExtractedLotteryAssets['winnersListBackgrounds'] = {
    win: { header: '', entry: '' },
    fail: { header: '', entry: '' },
  }
  const entries: Array<{ mode: WinnersListMode; key: WinnersListKey; filename?: string; context: string }> = [
    {
      mode: 'win',
      key: 'header',
      filename: lotteryData.modes.win.winnersList.background.exportUrl,
      context: 'winners list win header',
    },
    {
      mode: 'win',
      key: 'entry',
      filename: lotteryData.modes.win.winnersList.winner.background.exportUrl,
      context: 'winners list win entry',
    },
    {
      mode: 'fail',
      key: 'header',
      filename: lotteryData.modes.fail.winnersList.background.exportUrl,
      context: 'winners list fail header',
    },
    {
      mode: 'fail',
      key: 'entry',
      filename: lotteryData.modes.fail.winnersList.winner.background.exportUrl,
      context: 'winners list fail entry',
    },
  ]

  for (const entry of entries) {
    const url = await extractImage(runtime, entry.filename, entry.context)
    if (url) defaults[entry.mode][entry.key] = url
  }

  return defaults
}

async function extractHeaders(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedLotteryAssets['headers'] | undefined> {
  const headers = await extractImageRecord(
    runtime,
    LOTTERY_MODES.map((mode) => ({
      key: mode,
      filename: lotteryData.modes[mode].header?.exportUrl,
      context: `${mode} header`,
    })),
  )

  return undefinedIfEmptyFigmaZipRecord(headers)
}

async function extractPrizeIcons(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedLotteryAssets['prizeIcons'] | undefined> {
  const icons = lotteryData.meta?.icons
  if (!icons) return undefined

  const entries: Array<{ key: PrizeIconKey; filename?: string; context: string }> = [
    { key: 'sc', filename: icons.sc?.exportUrl, context: 'sc icon' },
    { key: 'gc', filename: icons.gc?.exportUrl, context: 'gc icon' },
    { key: 'freespins', filename: icons.freespins?.exportUrl, context: 'freespins icon' },
  ]
  const prizeIcons = await extractImageRecord(runtime, entries)

  return undefinedIfEmptyFigmaZipRecord(prizeIcons)
}

async function extractTrophyImages(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedLotteryAssets['trophyImages'] | undefined> {
  const trophy = lotteryData.modes.win.trophy
  if (!trophy) return undefined

  const trophyImages = await extractImageRecord(
    runtime,
    TROPHY_STATES.map((state) => ({
      key: state,
      filename: trophy[state].exportUrl,
      context: `trophy ${state}`,
    })),
  )

  return undefinedIfEmptyFigmaZipRecord(trophyImages)
}

async function extractModalAssets(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<ExtractedModalAssets | undefined> {
  const modal = lotteryData.meta?.modal
  if (!modal) return undefined

  const slices = await extractImageRecord(
    runtime,
    MODAL_SLICE_KEYS.map((key) => ({
      key,
      filename: modal[key].exportUrl,
      context: `modal slice ${key}`,
    })),
  )

  if (Object.keys(slices).length !== MODAL_SLICE_KEYS.length) {
    logger.warn('Modal assets incomplete - some 9-slice pieces missing')
    return undefined
  }

  return {
    slices: slices as ExtractedModalAssets['slices'],
    closeIcon: await extractImage(runtime, modal.close?.exportUrl, 'modal close icon'),
  }
}

async function extractParticleImages(
  runtime: FigmaZipRuntime,
  lotteryData: LotteryExport,
): Promise<string[] | undefined> {
  const particles = lotteryData.meta?.particles
  if (!particles || particles.length === 0) return undefined

  const particleImages: string[] = []
  for (const filename of particles) {
    const url = await extractImage(runtime, filename, `particle ${filename}`)
    if (url) particleImages.push(url)
  }

  return particleImages.length > 0 ? particleImages : undefined
}

/**
 * Extract lottery theme assets from a ZIP file
 */
export async function extractLotteryZip(zipFile: File | Blob): Promise<ExtractedLotteryAssets> {
  return withFigmaZipRuntime(zipFile, async (runtime) => {
    const lotteryData = await readLotteryExport(runtime)
    const drawBackground =
      (await extractImage(runtime, lotteryData.modes.draw.draw.background.exportUrl, 'draw bg')) ?? ''

    return {
      lotteryData,
      modeBackgrounds: await extractModeBackgrounds(runtime, lotteryData),
      countdownGlyphs: await extractOptionalFigmaZipImageRecord(
        runtime,
        lotteryData.countdownGlyphs,
        'countdown glyph',
        warnMissingImage,
      ),
      drawGlyphs: await extractOptionalFigmaZipImageRecord(
        runtime,
        lotteryData.drawGlyphs,
        'draw glyph',
        warnMissingImage,
      ),
      ticketBackgrounds: await extractTicketBackgrounds(runtime, lotteryData),
      countdownBackgrounds: await extractCountdownBackgrounds(runtime, lotteryData),
      drawBackground,
      winnersListBackgrounds: await extractWinnersListBackgrounds(runtime, lotteryData),
      headers: await extractHeaders(runtime, lotteryData),
      prizeitemBackground: await extractImage(
        runtime,
        lotteryData.meta?.prizeitem?.background.exportUrl,
        'prizeitem background',
      ),
      prizeIcons: await extractPrizeIcons(runtime, lotteryData),
      trophyImages: await extractTrophyImages(runtime, lotteryData),
      closeIcon: await extractImage(runtime, lotteryData.meta?.close?.exportUrl, 'close icon'),
      helpIcon: await extractImage(runtime, lotteryData.meta?.help?.exportUrl, 'help icon'),
      modalAssets: await extractModalAssets(runtime, lotteryData),
      particleImages: await extractParticleImages(runtime, lotteryData),
    }
  })
}

/**
 * Revoke all blob URLs to prevent memory leaks
 */
export function revokeLotteryAssetUrls(assets: ExtractedLotteryAssets): void {
  revokeRecordUrls(assets.modeBackgrounds)
  revokeRecordUrls(assets.countdownGlyphs)
  revokeRecordUrls(assets.drawGlyphs)
  revokeRecordUrls(assets.ticketBackgrounds)
  revokeRecordUrls(assets.countdownBackgrounds)
  revokeOptionalUrl(assets.drawBackground)
  revokeNestedRecordUrls(assets.winnersListBackgrounds)
  revokeRecordUrls(assets.headers)
  revokeOptionalUrl(assets.prizeitemBackground)
  revokeRecordUrls(assets.prizeIcons)
  revokeRecordUrls(assets.trophyImages)
  revokeOptionalUrl(assets.closeIcon)
  revokeOptionalUrl(assets.helpIcon)
  revokeRecordUrls(assets.modalAssets?.slices)
  revokeOptionalUrl(assets.modalAssets?.closeIcon)
  revokeUrlArray(assets.particleImages)
}
