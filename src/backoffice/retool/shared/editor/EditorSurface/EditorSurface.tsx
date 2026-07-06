import type { FC, ReactNode } from 'react'
import styles from './EditorSurface.module.css'

/** Props for the EditorSurface primitive. */
export interface EditorSurfaceProps {
  /** Content — typically EmbeddedHeader + EditorSection(s) + EditorFooter. */
  children: ReactNode
  /** Root test id. */
  'data-testid': string
}

/**
 * EditorSurface — flush, full-width outer container for editor components.
 * Unlike `<Card>`, it has no outer border, no outer border-radius, and no
 * outer padding: the enclosing Retool canvas owns page chrome, and the
 * component fills the slot it lives in. Children compose top-down:
 * an `EmbeddedHeader`, one or more `EditorSection`s, and an `EditorFooter`.
 */
export const EditorSurface: FC<EditorSurfaceProps> = ({ children, 'data-testid': testid }) => (
  <section className={styles.editorSurface} data-testid={testid}>
    {children}
  </section>
)
