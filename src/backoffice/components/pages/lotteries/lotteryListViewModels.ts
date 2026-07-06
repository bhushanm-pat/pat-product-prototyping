import { isLotteryLocked } from '@/backoffice/data'
import type {
  DrawStatus,
  Lottery,
  LotteryDraw,
  LotteryStatus,
  LotteryTheme,
} from '@/backoffice/data/games/lotteryTypes'
import type { TemplatesFilters } from './templateFormHelpers'
import type { ThemesFilters } from './themes/themeFormHelpers'

export interface LotteryTemplateRow {
  templateId: number
  id: string
  code: string
  displayName: string
  type: Lottery['type']
  status: LotteryStatus
  testMode: boolean
  isLocked: boolean
  isTerminalState: boolean
  startAt: string
  endAt: string
}

export interface LotteryThemeRow {
  themeId: number
  id: string
  name: string
  createdAt: string
  modifiedAt: string
}

export interface LotteryDrawFilters {
  templateName: string
  status: string
  dateRange: {
    start: string
    end: string
  }
}

export interface LotteryDrawOption {
  id: number
  code: string
  name: string
}

export interface LotteryDrawRow {
  drawId: number
  drawNumber: string
  lotteryId: string
  lotteryName: string
  drawAt: string
  status: DrawStatus
  totalParticipants: string
  totalWinners: string
  rowClassName: string
  mutedClassName: string
  drawNumberClassName: string
  totalWinnersClassName: string
}

/**
 * Applies lottery template list filters.
 */
export const filterLotteryTemplates = (lotteries: readonly Lottery[], filters: TemplatesFilters): Lottery[] => {
  const searchTerm = filters.searchTerm.trim().toLowerCase()

  return lotteries.filter((lottery) => {
    if (searchTerm.length > 0 && !matchesLotterySearch(lottery, searchTerm)) return false
    if (filters.type.length > 0 && lottery.type !== filters.type) return false
    if (filters.status.length > 0 && lottery.status !== filters.status) return false

    return true
  })
}

/**
 * Applies lottery theme list filters.
 */
export const filterLotteryThemes = (themes: readonly LotteryTheme[], filters: ThemesFilters): LotteryTheme[] => {
  const searchName = filters.searchName.trim().toLowerCase()
  if (searchName.length === 0) return [...themes]

  return themes.filter((theme) => theme.name.toLowerCase().includes(searchName))
}

const matchesLotterySearch = (lottery: Lottery, searchTerm: string): boolean =>
  lottery.name.toLowerCase().includes(searchTerm) ||
  lottery.displayName.toLowerCase().includes(searchTerm) ||
  lottery.code.toLowerCase().includes(searchTerm)

/**
 * Builds display-ready lottery template list rows.
 */
export const getLotteryTemplateRows = (lotteries: readonly Lottery[]): LotteryTemplateRow[] =>
  lotteries.map((lottery) => ({
    templateId: lottery.id,
    id: String(lottery.id),
    code: lottery.code,
    displayName: lottery.displayName,
    type: lottery.type,
    status: lottery.status,
    testMode: lottery.testMode,
    isLocked: isLotteryLocked(lottery),
    isTerminalState: lottery.status === 'ended' || lottery.status === 'cancelled',
    startAt: new Date(lottery.startAt).toLocaleDateString(),
    endAt: lottery.endAt ? new Date(lottery.endAt).toLocaleDateString() : '∞',
  }))

/**
 * Builds display-ready lottery theme list rows.
 */
export const getLotteryThemeRows = (themes: readonly LotteryTheme[]): LotteryThemeRow[] =>
  themes.map((theme) => ({
    themeId: theme.id,
    id: String(theme.id),
    name: theme.name,
    createdAt: formatLotteryThemeDate(theme.createdAt),
    modifiedAt: formatLotteryThemeDate(theme.modifiedAt),
  }))

const formatLotteryThemeDate = (date: string): string =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

/**
 * Returns true when the draw list has any active filter.
 */
export const hasLotteryDrawFilters = (filters: LotteryDrawFilters): boolean =>
  filters.templateName !== '' || filters.status !== '' || filters.dateRange.start !== '' || filters.dateRange.end !== ''

/**
 * Builds unique lottery options for the draw autocomplete.
 */
export const getLotteryDrawOptions = (draws: readonly LotteryDraw[]): LotteryDrawOption[] =>
  Array.from(
    new Map(
      draws.map((draw) => [draw.templateId, { id: draw.templateId, code: draw.templateCode, name: draw.templateName }]),
    ).values(),
  )

/**
 * Applies autocomplete search to lottery draw options.
 */
export const filterLotteryDrawOptions = (
  options: readonly LotteryDrawOption[],
  searchInput: string,
): LotteryDrawOption[] => {
  const search = searchInput.trim().toLowerCase()
  if (search.length === 0) return [...options]

  return options.filter(
    (option) =>
      option.name.toLowerCase().includes(search) ||
      option.code.toLowerCase().includes(search) ||
      String(option.id).includes(search),
  )
}

/**
 * Applies draw list filters. Returns no rows when no filter is active.
 */
export const filterLotteryDraws = (draws: readonly LotteryDraw[], filters: LotteryDrawFilters): LotteryDraw[] => {
  if (!hasLotteryDrawFilters(filters)) return []

  return draws.filter((draw) => {
    if (filters.templateName.length > 0 && draw.templateName !== filters.templateName) return false
    if (filters.status === 'completed' && draw.status !== 'COMPLETED' && draw.status !== 'CANCELLED') return false
    if (
      filters.status === 'upcoming' &&
      draw.status !== 'SCHEDULED' &&
      draw.status !== 'COLLECTING' &&
      draw.status !== 'DRAWING'
    ) {
      return false
    }
    if (filters.dateRange.start.length > 0 && new Date(draw.drawAt) < new Date(filters.dateRange.start)) return false
    if (filters.dateRange.end.length > 0 && new Date(draw.drawAt) > new Date(filters.dateRange.end)) return false

    return true
  })
}

/**
 * Sorts lottery draws newest first.
 */
export const sortLotteryDrawsNewestFirst = (draws: readonly LotteryDraw[]): LotteryDraw[] =>
  [...draws].sort((a, b) => new Date(b.drawAt).getTime() - new Date(a.drawAt).getTime())

/**
 * Builds display-ready lottery draw list rows.
 */
export const getLotteryDrawRows = (draws: readonly LotteryDraw[]): LotteryDrawRow[] =>
  draws.map((draw) => {
    const isPast = draw.status === 'COMPLETED' || draw.status === 'CANCELLED'
    const mutedClassName = isPast ? 'text-bo-text-muted' : ''

    return {
      drawId: draw.id,
      drawNumber: `#${String(draw.drawNumber)}`,
      lotteryId: String(draw.templateId),
      lotteryName: draw.templateName,
      drawAt: new Date(draw.drawAt).toLocaleString(),
      status: draw.status,
      totalParticipants: String(draw.totalParticipants),
      totalWinners: String(draw.winnersCount),
      rowClassName: isPast ? 'bg-bo-gray-50/50' : '',
      mutedClassName,
      drawNumberClassName: isPast ? mutedClassName : 'font-medium text-bo-primary',
      totalWinnersClassName: isPast ? mutedClassName : draw.winnersCount > 0 ? 'text-bo-success font-medium' : '',
    }
  })
