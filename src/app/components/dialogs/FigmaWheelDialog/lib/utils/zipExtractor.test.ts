import JSZip from 'jszip'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { extractWheelZip } from './zipExtractor'

async function createZipFile(data: Record<string, string>): Promise<File> {
  const zip = new JSZip()
  Object.entries(data).forEach(([path, content]) => {
    zip.file(path, content)
  })
  const blob = await zip.generateAsync({ type: 'blob' })
  return new File([blob], 'wheel-theme.zip', { type: 'application/zip' })
}

describe('extractWheelZip', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('revokes previously created object URLs when extraction fails mid-way', async () => {
    const file = await createZipFile({
      'positions.json': JSON.stringify({
        background: { exportUrl: 'background.png' },
        header: {
          activeImg: 'header-active.png',
          successImg: '',
          failImg: '',
        },
      }),
      'background.png': 'bg-content',
      'header-active.png': 'header-content',
    })

    const createObjectUrl = vi
      .spyOn(URL, 'createObjectURL')
      .mockImplementationOnce(() => 'blob:bg-url')
      .mockImplementationOnce(() => {
        throw new Error('createObjectURL failed')
      })
    const revokeObjectUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    await expect(extractWheelZip(file)).rejects.toThrow('createObjectURL failed')
    expect(createObjectUrl).toHaveBeenCalledTimes(2)
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:bg-url')
  })
})
