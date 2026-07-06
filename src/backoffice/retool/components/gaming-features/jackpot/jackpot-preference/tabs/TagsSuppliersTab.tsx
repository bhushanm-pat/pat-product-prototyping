import { type FC } from 'react'
import { Banner, Field, Multiselect, Stack } from '@/backoffice/retool/shared/ui'
import type { CatalogBridge } from '@/backoffice/retool/shared/retool'
import type { JackpotPreference } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import styles from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/JackpotPreferenceEditor.module.css'

const TESTID = 'jackpot-preference'

/** Props for the JackpotPreference editor's Tags & Suppliers tab. */
interface Props {
  value: JackpotPreference
  tagsCatalog: CatalogBridge<string>
  suppliersCatalog: CatalogBridge<string>
  onChange: (patch: Partial<JackpotPreference>) => void
}

/**
 * Tags & Suppliers tab — multiselects backed by orphan catalog queries
 * (`jackpotProductsTagsList` / `jackpotProductsSuppliersList`). Allow
 * custom values per prod's `Multiselect allowCustomValue={true}`.
 */
export const TagsSuppliersTab: FC<Props> = ({ value, tagsCatalog, suppliersCatalog, onChange }) => (
  <Stack direction='column' gap='lg'>
    {tagsCatalog.error !== null && (
      <Banner tone='warning' data-testid={`${TESTID}-tags-catalog-error`}>
        {tagsCatalog.error}
      </Banner>
    )}
    {suppliersCatalog.error !== null && (
      <Banner tone='warning' data-testid={`${TESTID}-suppliers-catalog-error`}>
        {suppliersCatalog.error}
      </Banner>
    )}
    <div className={styles.fieldGrid2}>
      <Field
        label='Tags'
        hint='Games whose tags include any of these are eligible for jackpot contributions.'
        data-testid={`${TESTID}-tags`}
      >
        <Multiselect
          value={value.tags}
          onChange={(next) => onChange({ tags: next })}
          options={tagsCatalog.data.map((tag) => ({ value: tag, label: tag }))}
          allowCustom
          placeholder='Add tag...'
          data-testid={`${TESTID}-tags-input`}
        />
      </Field>
      <Field
        label='Suppliers'
        hint='Suppliers whose games are eligible for jackpot contributions.'
        data-testid={`${TESTID}-suppliers`}
      >
        <Multiselect
          value={value.suppliers}
          onChange={(next) => onChange({ suppliers: next })}
          options={suppliersCatalog.data.map((s) => ({ value: s, label: s }))}
          allowCustom
          placeholder='Add supplier...'
          data-testid={`${TESTID}-suppliers-input`}
        />
      </Field>
    </div>
  </Stack>
)
