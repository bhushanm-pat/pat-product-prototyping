import { useMemo, useState, type FC } from 'react'
import { Banner, Button, EmptyState } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { useConfirmDialog } from '@/backoffice/retool/shared/retool'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/ChainOfferThemeEditor.module.css'
import {
  createEmptyOffer,
  isOfferConfigured,
  patchOffer,
  removeOffer,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/helpers'
import { OfferEditor } from './OfferEditor'
import type {
  ChainOfferTheme,
  ChainOfferThemeOffer,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import type {
  OfferErrors,
  ThemeErrors,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

/** Props for the Offers tab. */
export interface OffersTabProps {
  value: ChainOfferTheme
  errors: ThemeErrors
  onChange: (patch: Partial<ChainOfferTheme>) => void
}

/** Offers tab — list + detail master/detail layout with add/delete. */
export const OffersTab: FC<OffersTabProps> = ({ value, errors, onChange }) => {
  const m = useOffersTabState(value.offers, onChange)
  if (value.offers.length === 0) {
    return (
      <EditorSection flushTop title='Offers' data-testid='editor-section-offers'>
        <EmptyState data-testid='theme-offers-empty'>
          <p>No offers configured yet.</p>
          <p>
            Go to the Basic & JSON tab and click &quot;Generate Offers&quot; to bulk-create offers, or add one manually
            below.
          </p>
          <Button data-testid='theme-add-offer-empty' variant='primary' onClick={m.handleAdd}>
            + Add Offer
          </Button>
        </EmptyState>
        {m.deleteDialog.dialog}
      </EditorSection>
    )
  }
  return (
    <EditorSection flushTop title='Offers' data-testid='editor-section-offers'>
      {errors.offersEmpty !== null && (
        <Banner tone='warning' data-testid='theme-offers-empty-banner'>
          {errors.offersEmpty}
        </Banner>
      )}
      <div className={styles.offersLayout}>
        <OfferList
          offers={value.offers}
          selectedKey={m.selectedKey}
          errors={errors.offers}
          onSelect={m.setSelectedKey}
          onDelete={m.handleDelete}
          onAdd={m.handleAdd}
        />
        <div className={styles.offerDetailPane}>
          {m.selected !== null && (
            <OfferEditor
              offer={m.selected}
              errors={selectedErrorsOf(errors, value.offers, m.selected)}
              onChange={(p) => {
                m.handlePatch(m.selected?.code ?? '', p)
              }}
            />
          )}
        </div>
      </div>
      {m.deleteDialog.dialog}
    </EditorSection>
  )
}

/** Return shape for the Offers tab local selection and mutation hook. */
interface OffersTabStateReturn {
  selectedKey: string | null
  setSelectedKey: (k: string | null) => void
  selected: ChainOfferThemeOffer | null
  handleAdd: () => void
  handleDelete: (code: string) => void
  handlePatch: (code: string, patch: Partial<ChainOfferThemeOffer>) => void
  deleteDialog: ReturnType<typeof useConfirmDialog>
}

/** Manage theme-offer selection, add/delete, and patch operations. */
function useOffersTabState(
  offers: readonly ChainOfferThemeOffer[],
  onChange: (patch: Partial<ChainOfferTheme>) => void,
): OffersTabStateReturn {
  const [selectedKey, setSelectedKey] = useState<string | null>(offers[0]?.code ?? null)
  const deleteDialog = useConfirmDialog('theme-delete-offer-dialog')
  const selected = useMemo(() => {
    if (selectedKey === null) return null
    return offers.find((o) => o.code === selectedKey) ?? null
  }, [offers, selectedKey])

  const handleAdd = (): void => {
    const next = createEmptyOffer(offers)
    onChange({ offers: [...offers, next] })
    setSelectedKey(next.code)
  }

  const removeNow = (code: string): void => {
    const remaining = removeOffer(offers, code)
    onChange({ offers: remaining })
    if (selectedKey === code) {
      setSelectedKey(remaining[0]?.code ?? null)
    }
  }

  const handleDelete = (code: string): void => {
    const target = offers.find((o) => o.code === code)
    if (target === undefined || !isOfferConfigured(target)) {
      removeNow(code)
      return
    }
    void deleteDialog
      .ask({
        title: `Delete ${code}?`,
        message: 'This offer has image URLs configured. Deleting it cannot be undone from this screen.',
        confirmLabel: 'Delete offer',
        cancelLabel: 'Keep offer',
        tone: 'danger',
      })
      .then((ok) => {
        if (ok) removeNow(code)
      })
  }

  const handlePatch = (code: string, patch: Partial<ChainOfferThemeOffer>): void => {
    onChange({ offers: patchOffer(offers, code, patch) })
  }

  return {
    selectedKey,
    setSelectedKey,
    selected,
    handleAdd,
    handleDelete,
    handlePatch,
    deleteDialog,
  }
}

/** Resolve validation errors for the currently selected offer. */
function selectedErrorsOf(
  errors: ThemeErrors,
  offers: readonly ChainOfferThemeOffer[],
  selected: ChainOfferThemeOffer,
): OfferErrors | null {
  const idx = offers.findIndex((o) => o.code === selected.code)
  return idx >= 0 ? (errors.offers.get(idx) ?? null) : null
}

/** Props for the master offer list pane. */
interface OfferListProps {
  offers: readonly ChainOfferThemeOffer[]
  selectedKey: string | null
  errors: Map<number, OfferErrors>
  onSelect: (key: string) => void
  onDelete: (key: string) => void
  onAdd: () => void
}

/** Master offer list with select, delete, and add controls. */
const OfferList: FC<OfferListProps> = ({ offers, selectedKey, errors, onSelect, onDelete, onAdd }) => (
  <div className={styles.offerList}>
    <div className={styles.offerListHeading}>Offers ({String(offers.length)})</div>
    {offers.map((o, i) => {
      const isActive = o.code === selectedKey
      const hasError = errors.has(i)
      return (
        <div key={o.code} className={styles.offerRow}>
          <Button
            data-testid='offer-select-button'
            variant={isActive ? 'primary' : 'ghost'}
            size='sm'
            onClick={() => {
              onSelect(o.code)
            }}
          >
            {o.code}
            {hasError ? ' !' : ''}
          </Button>
          <Button
            data-testid={`offer-delete-${o.code}`}
            variant='ghost'
            size='icon'
            onClick={() => {
              onDelete(o.code)
            }}
            aria-label={`Delete ${o.code}`}
          >
            ✕
          </Button>
        </div>
      )
    })}
    <Button data-testid='theme-add-offer' variant='secondary' size='sm' onClick={onAdd}>
      + Add Offer
    </Button>
  </div>
)
