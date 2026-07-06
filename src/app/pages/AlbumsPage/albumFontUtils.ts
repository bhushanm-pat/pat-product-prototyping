/**
 * Album font loading utilities — shared between AlbumsPage and PastAlbumCard.
 */

import { useEffect } from 'react'
import type { Album } from '@/app/stores/albums/useAlbumStore'

/** Load a custom font via FontFace API (idempotent — skips if already loaded) */
export function useLoadAlbumFont(album: Album | undefined) {
  useEffect(() => {
    if (!album?.customFont) return
    const { family, src } = album.customFont
    for (const face of document.fonts) {
      if (face.family === family) return
    }
    const font = new FontFace(family, `url(${src})`, { display: 'swap' })
    void font.load().then((loaded) => {
      document.fonts.add(loaded)
    })
  }, [album?.customFont])
}

/** Get the CSS font-family string for an album (or undefined for default) */
export function getAlbumFont(album: Album | undefined): string | undefined {
  const family = album?.customFont?.family
  return family ? `'${family}', system-ui, sans-serif` : undefined
}
