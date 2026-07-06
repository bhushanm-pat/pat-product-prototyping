import JSZip from 'jszip'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ExtractedAssets, ImageBounds, QuestlineExport } from '../types'
import { extractQuestlineZip, revokeQuestlineAssetUrls } from './zipExtractor'

const imageBounds: ImageBounds = {
  x: 0,
  y: 0,
  width: 1,
  height: 1,
}

function createQuestlineData(overrides: Partial<QuestlineExport> = {}): QuestlineExport {
  return {
    questlineId: 'questline-1',
    frameSize: {
      width: 390,
      height: 844,
    },
    background: {
      exportUrl: 'background.png',
    },
    quests: [],
    exportedAt: '2026-06-05T00:00:00.000Z',
    metadata: {
      totalQuests: 0,
      version: '1',
    },
    ...overrides,
  }
}

async function createZipFile(data: Record<string, string>): Promise<File> {
  const zip = new JSZip()
  Object.entries(data).forEach(([path, content]) => {
    zip.file(path, content)
  })
  const blob = await zip.generateAsync({ type: 'blob' })
  return new File([blob], 'questline-theme.zip', { type: 'application/zip' })
}

describe('revokeQuestlineAssetUrls', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('revokes background, quest state, header, and reward object URLs', () => {
    const revokeObjectUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const expectedUrls = [
      'blob:bg',
      'blob:quest-locked',
      'blob:quest-active',
      'blob:quest-unclaimed',
      'blob:quest-completed',
      'blob:quest-2-active',
      'blob:header-active',
      'blob:header-fail',
      'blob:reward-claimed',
      'blob:reward-unclaimed',
    ]
    const assets: ExtractedAssets = {
      questlineData: createQuestlineData(),
      backgroundImage: 'blob:bg',
      questImages: {
        'quest-1': {
          locked: 'blob:quest-locked',
          active: 'blob:quest-active',
          unclaimed: 'blob:quest-unclaimed',
          completed: 'blob:quest-completed',
        },
        'quest-2': {
          active: 'blob:quest-2-active',
        },
      },
      headerImages: {
        active: 'blob:header-active',
        fail: 'blob:header-fail',
      },
      rewardsImages: {
        claimed: 'blob:reward-claimed',
        unclaimed: 'blob:reward-unclaimed',
      },
    }

    revokeQuestlineAssetUrls(assets)

    expect(revokeObjectUrl.mock.calls).toEqual(expectedUrls.map((url) => [url]))
  })
})

describe('extractQuestlineZip', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('revokes previously created object URLs when extraction fails mid-way', async () => {
    const file = await createZipFile({
      'positions.json': JSON.stringify(
        createQuestlineData({
          metadata: {
            totalQuests: 1,
            version: '1',
          },
          quests: [
            {
              questKey: 'quest-1',
              stateBounds: {
                locked: imageBounds,
                active: imageBounds,
                unclaimed: imageBounds,
                completed: imageBounds,
              },
              lockedImg: 'quest-locked.png',
            },
          ],
        }),
      ),
      'background.png': 'background-content',
      'quest-locked.png': 'quest-content',
    })

    const createObjectUrl = vi
      .spyOn(URL, 'createObjectURL')
      .mockImplementationOnce(() => 'blob:bg-url')
      .mockImplementationOnce(() => {
        throw new Error('createObjectURL failed')
      })
    const revokeObjectUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    await expect(extractQuestlineZip(file)).rejects.toThrow('createObjectURL failed')
    expect(createObjectUrl).toHaveBeenCalledTimes(2)
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:bg-url')
  })
})
