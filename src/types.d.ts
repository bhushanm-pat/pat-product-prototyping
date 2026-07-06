declare module '*.json' {
  const value: unknown
  export default value
}

// EyeDropper API (Chrome 95+, Edge 95+)
// https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper_API
interface EyeDropperOpenResult {
  sRGBHex: string
}

interface EyeDropper {
  open(options?: { signal?: AbortSignal }): Promise<EyeDropperOpenResult>
}

interface EyeDropperConstructor {
  new (): EyeDropper
}

interface Window {
  EyeDropper?: EyeDropperConstructor
}
