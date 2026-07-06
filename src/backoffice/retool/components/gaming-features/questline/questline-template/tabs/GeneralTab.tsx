/**
 * GeneralTab — top-level metadata for a questline template. Name, display
 * strings, type discriminator, and the user-facing flags (active / test /
 * opt-in required / initially unlocked).
 */

import { type QuestlineTemplate } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { FC } from 'react'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'
import { CopyCard, FlagsCard, IdentityCard } from './GeneralTab.sections'

const EMPTY_TAGS_DICTIONARY: readonly { name: string }[] = []

/** Props for the general tab. */
export interface GeneralTabProps {
  value: QuestlineTemplate
  errors: TemplateErrors
  tagsDictionary?: readonly { name: string }[]
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

/** Top-level metadata for a questline template. */
export const GeneralTab: FC<GeneralTabProps> = ({
  value,
  errors,
  tagsDictionary = EMPTY_TAGS_DICTIONARY,
  onChange,
}) => (
  <div className={styles.cardStack}>
    <IdentityCard value={value} errors={errors} onChange={onChange} />
    <CopyCard value={value} errors={errors} onChange={onChange} />
    <FlagsCard value={value} errors={errors} tagsDictionary={tagsDictionary} onChange={onChange} />
  </div>
)
