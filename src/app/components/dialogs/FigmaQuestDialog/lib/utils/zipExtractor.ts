import type { ExtractedAssets, QuestlineExport } from '../types'
import {
  extractFigmaZipStateImageGroups,
  extractFigmaZipStateImageSet,
  extractOptionalFigmaZipImage,
  readFigmaPositionsJson,
  revokeNestedRecordUrls,
  revokeOptionalUrl,
  revokeRecordUrls,
  withFigmaZipRuntime,
  type FigmaZipImageStateGroup,
  type FigmaZipRuntime,
} from '@/app/components/dialogs/shared/figmaZipRuntime'
import { logger } from '@/shared/logger'

type QuestImageState = 'locked' | 'active' | 'unclaimed' | 'completed'
type OptionalImageState = 'active' | 'success' | 'fail' | 'claimed' | 'unclaimed'

function warnMissingImage(filename: string, context: string): void {
  logger.warn(`${context} image not found:`, filename)
}

async function readQuestlineExport(runtime: FigmaZipRuntime): Promise<QuestlineExport> {
  return readFigmaPositionsJson<QuestlineExport>(runtime.zipContent)
}

async function extractQuestImages(
  runtime: FigmaZipRuntime,
  questlineData: QuestlineExport,
): Promise<ExtractedAssets['questImages']> {
  const groups: Array<FigmaZipImageStateGroup<string, QuestImageState>> = questlineData.quests.map((quest) => ({
    key: quest.questKey,
    context: `quest ${quest.questKey}`,
    states: [
      { state: 'locked', filename: quest.lockedImg },
      { state: 'active', filename: quest.activeImg },
      { state: 'unclaimed', filename: quest.unclaimedImg },
      { state: 'completed', filename: quest.completedImg },
    ],
  }))

  return extractFigmaZipStateImageGroups(runtime, groups, warnMissingImage)
}

async function extractHeaderImages(
  runtime: FigmaZipRuntime,
  questlineData: QuestlineExport,
): Promise<ExtractedAssets['headerImages'] | undefined> {
  if (!questlineData.header) return undefined

  const images = await extractFigmaZipStateImageSet<Extract<'active' | 'success' | 'fail', OptionalImageState>>(
    runtime,
    [
      { state: 'active', filename: questlineData.header.activeImg },
      { state: 'success', filename: questlineData.header.successImg },
      { state: 'fail', filename: questlineData.header.failImg },
    ],
    'header',
    warnMissingImage,
  )

  return images
}

async function extractRewardsImages(
  runtime: FigmaZipRuntime,
  questlineData: QuestlineExport,
): Promise<ExtractedAssets['rewardsImages'] | undefined> {
  if (!questlineData.rewards) return undefined

  const images = await extractFigmaZipStateImageSet<
    Extract<'active' | 'fail' | 'claimed' | 'unclaimed', OptionalImageState>
  >(
    runtime,
    [
      { state: 'active', filename: questlineData.rewards.activeImg },
      { state: 'fail', filename: questlineData.rewards.failImg },
      { state: 'claimed', filename: questlineData.rewards.claimedImg },
      { state: 'unclaimed', filename: questlineData.rewards.unclaimedImg },
    ],
    'rewards',
    warnMissingImage,
  )

  return images
}

/**
 * Provides the extract Questline Zip runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export async function extractQuestlineZip(zipFile: File): Promise<ExtractedAssets> {
  return withFigmaZipRuntime(zipFile, async (runtime) => {
    const questlineData = await readQuestlineExport(runtime)

    return {
      questlineData,
      backgroundImage: await extractOptionalFigmaZipImage(
        runtime,
        questlineData.background.exportUrl,
        'background',
        warnMissingImage,
      ),
      questImages: await extractQuestImages(runtime, questlineData),
      headerImages: await extractHeaderImages(runtime, questlineData),
      rewardsImages: await extractRewardsImages(runtime, questlineData),
    }
  })
}

/**
 * Revokes all object URLs extracted for a Questline Figma theme.
 *
 * @param assets - Extracted Questline assets containing object URLs.
 */
export function revokeQuestlineAssetUrls(assets: ExtractedAssets): void {
  revokeOptionalUrl(assets.backgroundImage)
  revokeNestedRecordUrls(assets.questImages)
  revokeRecordUrls(assets.headerImages)
  revokeRecordUrls(assets.rewardsImages)
}
