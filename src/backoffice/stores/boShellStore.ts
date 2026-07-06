import { useShallow } from 'zustand/react/shallow'
import { BO_HEADER_CATEGORIES, type BOCategory } from '@/backoffice/config/boCategories'
import { useLayoutStore } from '@/stores/layoutStore'

export { BO_HEADER_CATEGORIES }
export type { BOCategory }

/** Reads the active BO shell category from the demo harness layout store. */
export function useBOCategory(): BOCategory {
  return useLayoutStore((state) => state.boCategory)
}

/** Reads BO shell category state/actions through a backoffice-owned adapter. */
export function useBOCategorySelection() {
  return useLayoutStore(
    useShallow((state) => ({
      boCategory: state.boCategory,
      setBOCategory: state.setBOCategory,
    })),
  )
}
