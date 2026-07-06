/**
 * Zip extractor for Figma wheel theme files
 *
 * Extracts and processes a wheel theme ZIP file exported from the Figma plugin.
 * Converts image files to object URLs for use in React components.
 */

import type { ExtractedAssets, WheelExport } from '../types'
import {
  extractFigmaZipImageRecord,
  extractFigmaZipStateImageSet,
  extractOptionalFigmaZipImage,
  readFigmaPositionsJson,
  revokeOptionalUrl,
  revokeRecordUrls,
  withFigmaZipRuntime,
  type FigmaZipRuntime,
} from '@/app/components/dialogs/shared/figmaZipRuntime'

type HeaderImageState = 'active' | 'success' | 'fail'
type ButtonSpinState = 'default' | 'spinning'

async function readWheelExport(runtime: FigmaZipRuntime): Promise<WheelExport> {
  return readFigmaPositionsJson<WheelExport>(
    runtime.zipContent,
    (availableFiles) =>
      'No positions.json or positions_full.json file found in ZIP. Available files: ' + availableFiles.join(', '),
  )
}

async function extractHeaderImages(
  runtime: FigmaZipRuntime,
  wheelData: WheelExport,
): Promise<ExtractedAssets['headerImages'] | undefined> {
  if (!wheelData.header) return undefined

  const images = await extractFigmaZipStateImageSet<HeaderImageState>(
    runtime,
    [
      { state: 'active', filename: wheelData.header.activeImg },
      { state: 'success', filename: wheelData.header.successImg },
      { state: 'fail', filename: wheelData.header.failImg },
    ],
    'header',
  )

  return images
}

async function extractButtonSpinImages(
  runtime: FigmaZipRuntime,
  wheelData: WheelExport,
): Promise<ExtractedAssets['buttonSpinImages'] | undefined> {
  if (!wheelData.buttonSpin) return undefined

  const images = await extractFigmaZipStateImageSet<ButtonSpinState>(
    runtime,
    [
      { state: 'default', filename: wheelData.buttonSpin.defaultImg },
      { state: 'spinning', filename: wheelData.buttonSpin.spinningImg },
    ],
    'button spin',
  )

  return images
}

async function extractRewardsPrizeImages(
  runtime: FigmaZipRuntime,
  wheelData: WheelExport,
): Promise<ExtractedAssets['rewardsPrizeImages'] | undefined> {
  const prizeImages = wheelData.rewards?.prizes?.images
  if (!prizeImages) return undefined

  const rewardsPrizeImages = await extractFigmaZipImageRecord(
    runtime,
    Object.entries(prizeImages).map(([key, imageData]) => ({
      key,
      filename: imageData?.img,
    })),
  )

  return rewardsPrizeImages
}

/**
 * Extracts and processes a wheel theme ZIP file
 *
 * @param zipFile - The ZIP file to extract
 * @returns Extracted assets including wheel data and image URLs
 */
export async function extractWheelZip(zipFile: File): Promise<ExtractedAssets> {
  return withFigmaZipRuntime(zipFile, async (runtime) => {
    const wheelData = await readWheelExport(runtime)

    return {
      wheelData,
      backgroundImage: await extractOptionalFigmaZipImage(runtime, wheelData.background.exportUrl, ''),
      headerImages: await extractHeaderImages(runtime, wheelData),
      wheelBgImage: await extractOptionalFigmaZipImage(runtime, wheelData.wheelBg?.img, ''),
      wheelTop1Image: await extractOptionalFigmaZipImage(runtime, wheelData.wheelTop1?.img, ''),
      wheelTop2Image: await extractOptionalFigmaZipImage(runtime, wheelData.wheelTop2?.img, ''),
      buttonSpinImages: await extractButtonSpinImages(runtime, wheelData),
      pointerImage: await extractOptionalFigmaZipImage(runtime, wheelData.pointer?.img, ''),
      rewardsPrizeImages: await extractRewardsPrizeImages(runtime, wheelData),
    }
  })
}

/**
 * Revokes all object URLs in extracted assets to free memory
 *
 * @param assets - The extracted assets to clean up
 */
export function revokeAssetUrls(assets: ExtractedAssets): void {
  revokeOptionalUrl(assets.backgroundImage)
  revokeRecordUrls(assets.headerImages)
  revokeOptionalUrl(assets.wheelBgImage)
  revokeOptionalUrl(assets.wheelTop1Image)
  revokeOptionalUrl(assets.wheelTop2Image)
  revokeRecordUrls(assets.buttonSpinImages)
  revokeOptionalUrl(assets.pointerImage)
  revokeRecordUrls(assets.rewardsPrizeImages)
}
