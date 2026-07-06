import JSZip from 'jszip'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  extractFigmaZipStateImageSet,
  extractOptionalFigmaZipImage,
  readFigmaPositionsJson,
  withFigmaZipRuntime,
} from '@/app/components/dialogs/shared/figmaZipRuntime'

async function createZipFile(data: Record<string, string>): Promise<File> {
  const zip = new JSZip()
  Object.entries(data).forEach(([path, content]) => {
    zip.file(path, content)
  })
  const blob = await zip.generateAsync({ type: 'blob' })
  return new File([blob], 'figma-theme.zip', { type: 'application/zip' })
}

describe('figmaZipRuntime', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reads positions_full.json before positions.json', async () => {
    const file = await createZipFile({
      'positions.json': JSON.stringify({ source: 'compact' }),
      'positions_full.json': JSON.stringify({ source: 'full' }),
    })

    const data = await withFigmaZipRuntime(file, (runtime) =>
      readFigmaPositionsJson<{ source: string }>(runtime.zipContent),
    )

    expect(data).toEqual({ source: 'full' })
  })

  it('returns only found state images and reports missing files', async () => {
    const file = await createZipFile({
      'positions.json': '{}',
      'active.png': 'active-content',
    })
    const createObjectUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:active')
    const onMissing = vi.fn()

    const images = await withFigmaZipRuntime(file, (runtime) =>
      extractFigmaZipStateImageSet(
        runtime,
        [
          { state: 'active', filename: 'active.png' },
          { state: 'fail', filename: 'fail.png' },
        ],
        'header',
        onMissing,
      ),
    )

    expect(images).toEqual({ active: 'blob:active' })
    expect(createObjectUrl).toHaveBeenCalledTimes(1)
    expect(onMissing).toHaveBeenCalledWith('fail.png', 'header fail')
  })

  it('revokes tracked object URLs when extraction throws', async () => {
    const file = await createZipFile({
      'positions.json': '{}',
      'image.png': 'image-content',
    })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:image')
    const revokeObjectUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)

    await expect(
      withFigmaZipRuntime(file, async (runtime) => {
        await extractOptionalFigmaZipImage(runtime, 'image.png', 'image')
        throw new Error('extract failed')
      }),
    ).rejects.toThrow('extract failed')

    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:image')
  })
})
