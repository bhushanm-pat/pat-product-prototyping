import type { FC, ReactNode } from 'react'
import type { SchemaModel, SchemaNode } from './JsonEditorField.helpers'
import styles from './JsonEditorField.module.css'

/** Props for <SchemaPanel>. */
export interface SchemaPanelProps {
  model: SchemaModel | null
  emptyHint?: ReactNode
  testId: string
}

/**
 * SchemaPanel — right-hand column of `<JsonEditorField>`. Renders the
 * pruned recursive overview of the pasted JSON — top-level sections
 * plus arbitrarily nested sub-groups and leaves. The parent only
 * refreshes the underlying source on load + paste + Clear, so this
 * component is a pure renderer and never parses on keystrokes.
 */
export const SchemaPanel: FC<SchemaPanelProps> = ({ model, emptyHint, testId }) => (
  <aside className={styles.schemaCard} data-testid={testId}>
    <div className={styles.schemaHeader}>SCHEMA</div>
    {model === null || model.sections.length === 0 ? (
      <div className={styles.schemaEmpty} data-testid={`${testId}-empty`}>
        {emptyHint ?? 'Paste a JSON config to see its schema.'}
      </div>
    ) : (
      <div className={styles.schemaBody}>
        {model.sections.map((section) => (
          <SchemaSection key={section.path} node={section} testId={`${testId}-section-${section.name}`} />
        ))}
      </div>
    )}
  </aside>
)

/** Props for one top-level schema section in the right-rail panel. */
interface SchemaSectionProps {
  node: SchemaNode
  testId: string
}

/** Top-level section header + nested tree body. */
const SchemaSection: FC<SchemaSectionProps> = ({ node, testId }) => (
  <section className={styles.schemaSection} data-testid={testId}>
    <h4 className={styles.schemaSectionTitle}>{node.title ?? node.name}</h4>
    {node.description !== undefined && <p className={styles.schemaSectionDesc}>{node.description}</p>}
    {node.nodes !== undefined && node.nodes.length > 0 && (
      <ul className={styles.schemaTree}>
        {node.nodes.map((child) => (
          <SchemaTreeNode key={child.path} node={child} testId={`${testId}-${child.name}`} />
        ))}
      </ul>
    )}
  </section>
)

/** Props for a single schema-tree node (leaf or group). */
interface SchemaTreeNodeProps {
  node: SchemaNode
  testId: string
}

/** Recursive row — either a leaf with a type label or a group with nested children. */
const SchemaTreeNode: FC<SchemaTreeNodeProps> = ({ node, testId }) => {
  if (node.kind === 'leaf') {
    return (
      <li className={styles.schemaField} data-testid={testId}>
        <div className={styles.schemaFieldRow}>
          <span className={styles.schemaFieldName}>{node.name}</span>
          <span className={styles.schemaFieldType}>{node.typeLabel}</span>
        </div>
        {node.description !== undefined && <p className={styles.schemaFieldDesc}>{node.description}</p>}
      </li>
    )
  }
  const hasChildren = node.nodes !== undefined && node.nodes.length > 0
  return (
    <li className={styles.schemaGroup} data-testid={testId}>
      <div className={styles.schemaGroupHead}>
        <span className={styles.schemaGroupName}>{node.name}</span>
        {!hasChildren && <span className={styles.schemaFieldType}>(object)</span>}
      </div>
      {node.description !== undefined && <p className={styles.schemaFieldDesc}>{node.description}</p>}
      {hasChildren && (
        <ul className={styles.schemaTree}>
          {node.nodes?.map((child) => (
            <SchemaTreeNode key={child.path} node={child} testId={`${testId}-${child.name}`} />
          ))}
        </ul>
      )}
    </li>
  )
}
