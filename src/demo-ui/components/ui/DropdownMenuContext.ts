import { createContext } from 'react'

/** Portal target shared by nested dropdown submenus. */
export const SubmenuPortalContext = createContext<React.RefObject<HTMLDivElement | null> | null>(null)
