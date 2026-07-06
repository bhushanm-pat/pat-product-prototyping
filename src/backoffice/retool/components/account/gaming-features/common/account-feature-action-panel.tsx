import type { FC, ReactNode } from 'react'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import styles from './account-gaming-features.module.css'

/** Props for an account-scoped mutation panel above a feature table. */
export interface AccountFeatureActionPanelProps {
  title: string
  subtitle: string
  action: ReactNode
  flushTop?: boolean
  children: ReactNode
  'data-testid': string
}

/** AccountFeatureActionPanel frames account mutation controls separately from table filters. */
export const AccountFeatureActionPanel: FC<AccountFeatureActionPanelProps> = ({
  title,
  subtitle,
  action,
  flushTop = false,
  children,
  'data-testid': testid,
}) => (
  <EditorSection flushTop={flushTop} title={title} subtitle={subtitle} actions={action} data-testid={testid}>
    <div className={styles.actionPanelFields} data-testid={`${testid}-fields`}>
      {children}
    </div>
  </EditorSection>
)
