/// <reference types="vite/client" />

import type { JSX as ReactJSX } from 'react'

declare global {
  namespace JSX {
    type Element = ReactJSX.Element
  }
}

declare module '*.module.css' {
  // Copied Retool CSS modules are generated outside this repo and do not have
  // per-file class maps. Keep class lookup permissive for integration.
  const classes: Readonly<Record<string, string>>
  export default classes
}

declare module '*.css' {}

// Image module declarations
declare module '*.png' {
  const value: string
  export default value
}

declare module '*.jpg' {
  const value: string
  export default value
}

declare module '*.jpeg' {
  const value: string
  export default value
}

declare module '*.gif' {
  const value: string
  export default value
}

declare module '*.svg' {
  const value: string
  export default value
}

declare module '*.webp' {
  const value: string
  export default value
}
