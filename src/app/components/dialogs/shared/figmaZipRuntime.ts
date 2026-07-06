import JSZip from 'jszip'

export type FigmaZipImageEntry<TKey extends string> = {
  key: TKey
  filename?: string
  context?: string
}

export type FigmaZipImageState<TState extends string> = {
  state: TState
  filename?: string
}

export type FigmaZipImageStateGroup<TKey extends string, TState extends string> = {
  key: TKey
  context: string
  states: Array<FigmaZipImageState<TState>>
}

export type MissingFigmaZipImageHandler = (filename: string, context: string) => void

export interface FigmaZipRuntime {
  zipContent: JSZip
  createTrackedObjectUrl: (blob: Blob) => string
  revokeCreatedUrls: () => void
}

/**
 * Loads a Figma ZIP and revokes any object URLs created by the callback if it throws.
 *
 * @param zipFile - ZIP file or blob selected by the user.
 * @param extract - Callback that reads JSON and extracts assets from the loaded ZIP.
 * @returns Callback result.
 */
export async function withFigmaZipRuntime<TResult>(
  zipFile: File | Blob,
  extract: (runtime: FigmaZipRuntime) => Promise<TResult>,
): Promise<TResult> {
  const zip = new JSZip()
  const zipContent = await zip.loadAsync(zipFile)
  const runtime = createFigmaZipRuntime(zipContent)

  try {
    return await extract(runtime)
  } catch (error) {
    runtime.revokeCreatedUrls()
    throw error
  }
}

/**
 * Reads positions_full.json or positions.json from a loaded Figma ZIP.
 *
 * @param zipContent - Loaded JSZip instance.
 * @param missingMessage - Optional error message builder for legacy extractor wording.
 * @returns Parsed positions data.
 */
export async function readFigmaPositionsJson<TData>(
  zipContent: JSZip,
  missingMessage: (availableFiles: string[]) => string = defaultMissingPositionsMessage,
): Promise<TData> {
  const dataFile = zipContent.file('positions_full.json') ?? zipContent.file('positions.json')

  if (!dataFile) {
    throw new Error(missingMessage(Object.keys(zipContent.files)))
  }

  return JSON.parse(await dataFile.async('string')) as TData
}

/**
 * Extracts one optional image from a Figma ZIP and creates a tracked object URL.
 *
 * @param runtime - Loaded ZIP runtime with object URL tracking.
 * @param filename - Image filename from positions data.
 * @param context - Human-readable image context for missing-file warnings.
 * @param onMissing - Optional missing image warning callback.
 * @returns Tracked object URL when the image exists.
 */
export async function extractOptionalFigmaZipImage(
  runtime: FigmaZipRuntime,
  filename: string | undefined,
  context: string,
  onMissing?: MissingFigmaZipImageHandler,
): Promise<string | undefined> {
  if (!filename) return undefined

  const file = runtime.zipContent.file(filename)
  if (!file) {
    onMissing?.(filename, context)
    return undefined
  }

  const blob = await file.async('blob')
  return runtime.createTrackedObjectUrl(blob)
}

/**
 * Extracts keyed image entries into a record of tracked object URLs.
 *
 * @param runtime - Loaded ZIP runtime with object URL tracking.
 * @param entries - Keyed image filenames to extract.
 * @param onMissing - Optional missing image warning callback.
 * @returns Record containing only images found in the ZIP.
 */
export async function extractFigmaZipImageRecord<TKey extends string>(
  runtime: FigmaZipRuntime,
  entries: Array<FigmaZipImageEntry<TKey>>,
  onMissing?: MissingFigmaZipImageHandler,
): Promise<Partial<Record<TKey, string>>> {
  const images: Partial<Record<TKey, string>> = {}

  for (const entry of entries) {
    const url = await extractOptionalFigmaZipImage(runtime, entry.filename, entry.context ?? entry.key, onMissing)
    if (url) images[entry.key] = url
  }

  return images
}

/**
 * Extracts an optional filename record into tracked object URLs.
 *
 * @param runtime - Loaded ZIP runtime with object URL tracking.
 * @param source - Source filenames keyed by domain-specific asset id.
 * @param contextPrefix - Human-readable prefix for missing-file warnings.
 * @param onMissing - Optional missing image warning callback.
 * @returns Record containing only images found in the ZIP, or an empty record when source is absent.
 */
export async function extractOptionalFigmaZipImageRecord<TKey extends string>(
  runtime: FigmaZipRuntime,
  source: Record<TKey, string> | undefined,
  contextPrefix: string,
  onMissing?: MissingFigmaZipImageHandler,
): Promise<Record<TKey, string>> {
  if (source === undefined) return {} as Record<TKey, string>

  return extractFigmaZipImageRecord(
    runtime,
    (Object.keys(source) as TKey[]).map((key) => ({
      key,
      filename: source[key],
      context: `${contextPrefix} ${key}`,
    })),
    onMissing,
  ) as Promise<Record<TKey, string>>
}

/**
 * Extracts state-keyed image entries into a record of tracked object URLs.
 *
 * @param runtime - Loaded ZIP runtime with object URL tracking.
 * @param states - State image filenames to extract.
 * @param context - Human-readable image group context.
 * @param onMissing - Optional missing image warning callback.
 * @returns Record containing only images found in the ZIP.
 */
export async function extractFigmaZipStateImageSet<TState extends string>(
  runtime: FigmaZipRuntime,
  states: Array<FigmaZipImageState<TState>>,
  context: string,
  onMissing?: MissingFigmaZipImageHandler,
): Promise<Partial<Record<TState, string>>> {
  const images: Partial<Record<TState, string>> = {}

  for (const { state, filename } of states) {
    const url = await extractOptionalFigmaZipImage(runtime, filename, `${context} ${state}`, onMissing)
    if (url) images[state] = url
  }

  return images
}

/**
 * Extracts keyed groups of state images into nested records of tracked object URLs.
 *
 * @param runtime - Loaded ZIP runtime with object URL tracking.
 * @param groups - Domain-owned groups with state image filenames.
 * @param onMissing - Optional missing image warning callback.
 * @returns Nested record containing only images found in the ZIP for each group.
 */
export async function extractFigmaZipStateImageGroups<TKey extends string, TState extends string>(
  runtime: FigmaZipRuntime,
  groups: Array<FigmaZipImageStateGroup<TKey, TState>>,
  onMissing?: MissingFigmaZipImageHandler,
): Promise<Record<TKey, Partial<Record<TState, string>>>> {
  const images: Record<TKey, Partial<Record<TState, string>>> = {} as Record<TKey, Partial<Record<TState, string>>>

  for (const group of groups) {
    images[group.key] = await extractFigmaZipStateImageSet(runtime, group.states, group.context, onMissing)
  }

  return images
}

/**
 * Returns undefined for empty image records while preserving non-empty records.
 *
 * @param record - Optional image record.
 * @returns Original record when it has entries, otherwise undefined.
 */
export function undefinedIfEmptyFigmaZipRecord<TRecord extends object>(record: TRecord): TRecord | undefined {
  return Object.keys(record).length > 0 ? record : undefined
}

/**
 * Revokes an optional object URL.
 *
 * @param url - Object URL to revoke.
 */
export function revokeOptionalUrl(url: string | undefined): void {
  if (url) URL.revokeObjectURL(url)
}

/**
 * Revokes all object URLs in a flat record.
 *
 * @param record - Record of object URLs.
 */
export function revokeRecordUrls(record: Record<string, string | undefined> | undefined): void {
  if (!record) return
  Object.values(record).forEach(revokeOptionalUrl)
}

/**
 * Revokes all object URLs in a nested record.
 *
 * @param record - Nested record of object URLs.
 */
export function revokeNestedRecordUrls(
  record: Record<string, Record<string, string | undefined> | undefined> | undefined,
): void {
  if (!record) return

  Object.values(record).forEach(revokeRecordUrls)
}

/**
 * Revokes all object URLs in an array.
 *
 * @param urls - Array of object URLs.
 */
export function revokeUrlArray(urls: readonly (string | undefined)[] | undefined): void {
  urls?.forEach(revokeOptionalUrl)
}

function createFigmaZipRuntime(zipContent: JSZip): FigmaZipRuntime {
  const createdUrls: string[] = []

  return {
    zipContent,
    createTrackedObjectUrl(blob) {
      const objectUrl = URL.createObjectURL(blob)
      createdUrls.push(objectUrl)
      return objectUrl
    },
    revokeCreatedUrls() {
      createdUrls.forEach(revokeOptionalUrl)
    },
  }
}

function defaultMissingPositionsMessage(availableFiles: string[]): string {
  return 'No positions_full.json or positions.json file found in ZIP. Available files: ' + availableFiles.join(', ')
}
