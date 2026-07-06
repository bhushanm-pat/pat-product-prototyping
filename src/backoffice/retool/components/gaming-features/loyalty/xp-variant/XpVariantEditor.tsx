import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Badge, Banner } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type FC, useMemo } from 'react'
import { buildXpVariantIssues } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/validation/issues'
import {
  type EditorState,
  useEditorState,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/bridge/useEditorState'
import {
  ExpirationAndTagsCard,
  IconsCard,
  IdentityCard,
  StatusCard,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/sections/XpVariantEditorCards'

const ENTITY_LABEL = 'XP variant'
const CREATE_LABEL = 'Create variant'

/**
 * XpVariantEditor — standalone admin form to create or edit one loyalty
 * XP variant. Mirrors prod /v1/admin/variant/save + /update payloads
 * byte-for-byte; see `docs/reports/xp-variant-schema.md`.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping four cards. Contract:
 * docs/reports/editor-state-contract.md.
 */
export const XpVariantEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 56 })
  const state = useEditorState()
  // Show validation errors immediately in edit mode (before any user edit) so
  // a user re-saving an existing record can't silently re-publish a record
  // that's already invalid against current rules. Also surface the checklist
  // in pristine *create* mode when save is blocked — otherwise a brand-new
  // invalid variant offers a disabled Save with no guidance. Do NOT relax to
  // `dirty || submitAttempted` — that would mask drift between a record and
  // tightened validators.
  const showErrors = state.entity.dirty || state.entity.isEdit || !state.entity.isValid
  const issues = useMemo(() => buildXpVariantIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='xp-variant-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading XP variant…'
      notFoundLabel='No XP variant with that code.'
      subtitleOf={textFieldSubtitle('name')}
      headerExtras={
        state.inputs.isLocked && (
          <Badge tone='warning' data-testid='xp-locked-badge' title='Variant has loyalty systems attached.'>
            Locked
          </Badge>
        )
      }
      hints={{
        newMode: 'Name the variant, pick icons, and set an expiration to create it.',
        dirtyNew: 'Save to create the variant.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'xpv-checklist',
      }}
    >
      <EditorBody state={state} />
    </EditorChrome>
  )
}

/** Props for the XP-variant editor body. */
interface EditorBodyProps {
  state: EditorState
}

/** Renders the XP-variant editor cards (identity / status / icons / expiration). */
const EditorBody: FC<EditorBodyProps> = ({ state }) => {
  const { entity, errors, inputs } = state
  const isLocked = inputs.isLocked
  return (
    <>
      {isLocked && (
        <Banner tone='info' data-testid='xp-locked-banner'>
          This variant is live — at least one loyalty system references it. XP expiration and activation are locked to
          keep downstream systems consistent.
        </Banner>
      )}
      <IdentityCard variant={entity.value} errors={errors} locked={isLocked} onChange={entity.patch} />
      <StatusCard variant={entity.value} locked={isLocked} onChange={entity.patch} />
      <IconsCard variant={entity.value} errors={errors} onChange={entity.patch} />
      <ExpirationAndTagsCard
        variant={entity.value}
        errors={errors}
        locked={isLocked}
        tagsDictionary={inputs.tagsDictionary}
        onChange={entity.patch}
      />
    </>
  )
}
