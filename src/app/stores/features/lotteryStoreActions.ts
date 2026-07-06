import type { UnclaimedReward } from '@/app/types/lottery'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import {
  generatePeriodId,
  INITIAL_LOTTERY_STATE,
  sendLotteryDrawNotification,
  triggerLotteryWinFirework,
} from './lotteryHelpers'
import type { LotteryActions, LotteryStore } from './lotteryHelpers'
import {
  buildDrawFromState,
  createCurrentPeriod,
  createHistoryEntry,
  createUnclaimedReward,
} from './lottery/lotteryDrawModel'
import {
  buildActivePreviewPatch,
  buildClaimPreviewPatch,
  buildDrawPreviewPatch,
  buildFailPreviewPatch,
  buildWinPreviewPatch,
} from './lottery/lotteryPreviewModel'
import { calculateTicketUpdate, carryGoldenTickets, normalizeTicketAmount } from './lottery/lotteryTicketModel'

type LotterySet = (partial: Partial<LotteryStore> | ((state: LotteryStore) => Partial<LotteryStore>)) => void
type LotteryGet = () => LotteryStore

/**
 * Creates lottery store actions for period lifecycle, tickets, draw viewing, and preview modes.
 *
 * @returns Lottery action methods consumed by the Zustand store.
 */
export function createLotteryActions(set: LotterySet, get: LotteryGet): LotteryActions {
  return {
    initialize: createInitializeAction(set, get),
    cleanup: createCleanupAction(set, get),
    earnTickets: createEarnTicketsAction(set, get),
    simulateWager: (amount) => {
      const { config } = get()
      get().earnTickets(amount * config.ticketsPerSC)
    },
    setTickets: (amount) => {
      set((state) => ({ tickets: { ...state.tickets, regularTickets: normalizeTicketAmount(amount) } }))
    },
    resetTickets: () => {
      set((state) => ({
        tickets: { ...state.tickets, regularTickets: 0, sessionTickets: 0, progressToNextTicket: 0 },
      }))
    },
    startViewingDraw: createStartViewingDrawAction(set, get),
    skipAnimation: createSkipAnimationAction(set, get),
    finishViewingDraw: createFinishViewingDrawAction(set, get),
    openDialog: createOpenDialogAction(set, get),
    closeDialog: createCloseDialogAction(set, get),
    claimReward: createClaimRewardAction(set, get),
    setConfig: (config) => {
      set((state) => ({ config: { ...state.config, ...config } }))
    },
    setForceWin: (position) => {
      set({ forceWinPosition: position, forceLose: false })
    },
    setForceLose: (value) => {
      set({ forceLose: value, forceWinPosition: null })
    },
    triggerImmediatePeriodEnd: createTriggerImmediatePeriodEndAction(set, get),
    simulateTicketEarning: (amount) => {
      get().earnTickets(amount)
    },
    setCountdownTo: createSetCountdownToAction(set, get),
    preparePreviewMode: createPreparePreviewModeAction(set, get),
    reset: createResetAction(set, get),
  }
}

function createInitializeAction(set: LotterySet, get: LotteryGet): LotteryActions['initialize'] {
  return () => {
    const state = get()
    if (state._intervalId) return

    const period = createCurrentPeriod(state.config, generatePeriodId(), Date.now())
    const intervalId = setInterval(() => {
      completePeriodIfDue(set, get)
    }, 1000)

    set({ currentPeriod: period, _intervalId: intervalId })
  }
}

function completePeriodIfDue(set: LotterySet, get: LotteryGet): void {
  const state = get()
  if (!state.currentPeriod || Date.now() < state.currentPeriod.endTime) return

  const draw = buildDrawFromState(state, state.currentPeriod.endTime, state.currentPeriod.id)
  const newPeriod = createCurrentPeriod(state.config, generatePeriodId(), Date.now())
  const wasDialogOpen = state.isDialogOpen

  set({
    currentPeriod: newPeriod,
    pendingDraw: draw.pendingDraw,
    tickets: carryGoldenTickets(state.tickets),
    forceWinPosition: null,
    forceLose: false,
  })

  if (wasDialogOpen) get().startViewingDraw()
  sendLotteryDrawNotification(draw.pendingDraw, draw.userResult, draw.totalTicketsForDraw)
}

function createCleanupAction(set: LotterySet, get: LotteryGet): LotteryActions['cleanup'] {
  return () => {
    const state = get()
    if (state._intervalId) clearInterval(state._intervalId)
    if (state._animationTimeoutId) clearTimeout(state._animationTimeoutId)
    set({ _intervalId: null, _animationTimeoutId: null })
  }
}

function createEarnTicketsAction(set: LotterySet, get: LotteryGet): LotteryActions['earnTickets'] {
  return (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return
    const state = get()
    const ticketUpdate = calculateTicketUpdate(state.tickets, state.config, amount)
    set({ tickets: ticketUpdate })
  }
}

function createStartViewingDrawAction(set: LotterySet, get: LotteryGet): LotteryActions['startViewingDraw'] {
  return () => {
    const state = get()
    if (!state.pendingDraw) return

    clearAnimationTimeout(state)
    set({ isViewingDraw: true, drawAnimationPhase: 'animating', isAnimationSkipped: false })
    set({ _animationTimeoutId: scheduleAnimationResults(set, get, state.config.animationDurationMs) })
  }
}

function createSkipAnimationAction(set: LotterySet, get: LotteryGet): LotteryActions['skipAnimation'] {
  return () => {
    const state = get()
    if (state.drawAnimationPhase !== 'animating') return

    clearAnimationTimeout(state)
    set({ isAnimationSkipped: true, drawAnimationPhase: 'results', _animationTimeoutId: null })
  }
}

function createFinishViewingDrawAction(set: LotterySet, get: LotteryGet): LotteryActions['finishViewingDraw'] {
  return () => {
    const state = get()
    if (state.pendingDraw) finishPendingDraw(set, state)
    set({
      pendingDraw: null,
      isViewingDraw: false,
      drawAnimationPhase: 'idle',
      isAnimationSkipped: false,
      _animationTimeoutId: null,
    })
  }
}

function finishPendingDraw(set: LotterySet, state: LotteryStore): void {
  if (!state.pendingDraw) return

  set({ drawHistory: [createHistoryEntry(state.pendingDraw), ...state.drawHistory].slice(0, 20) })
  if (state.pendingDraw.result.type === 'won') {
    set({
      unclaimedReward: createUnclaimedReward(
        state.pendingDraw,
        state.pendingDraw.result,
        state.config.claimExpirationMinutes,
        Date.now(),
      ),
    })
  }
}

function createOpenDialogAction(set: LotterySet, get: LotteryGet): LotteryActions['openDialog'] {
  return () => {
    const state = get()
    set({ isDialogOpen: true })
    if (state.pendingDraw && !state.isViewingDraw) get().startViewingDraw()
  }
}

function createCloseDialogAction(set: LotterySet, get: LotteryGet): LotteryActions['closeDialog'] {
  return () => {
    const state = get()
    set({ isDialogOpen: false })
    if (state.drawAnimationPhase === 'results') get().finishViewingDraw()
  }
}

function createClaimRewardAction(set: LotterySet, get: LotteryGet): LotteryActions['claimReward'] {
  return () => {
    const reward = get().unclaimedReward
    if (!reward) return

    creditLotteryReward(reward)
    set({ unclaimedReward: null })
  }
}

/**
 * Credits a claimed lottery reward into the owning currency and offer stores.
 *
 * The main prize (`result.amount`) is paid in the reward's currency (GC or SC).
 * Any secondary SC prize and free spins are credited only when positive.
 *
 * @param reward - The unclaimed reward whose winning result is being paid out.
 */
function creditLotteryReward(reward: UnclaimedReward): void {
  const { amount, scAmount, freeSpins } = reward.result
  const wallet = useWalletStore.getState()

  if (reward.currency === 'GC') {
    wallet.addGC(amount)
  } else {
    wallet.addSC(amount)
  }

  if (scAmount > 0) wallet.addSC(scAmount)
  if (freeSpins > 0) useFreeSpinsStore.getState().grantSpins(`fs-lottery-${reward.periodId}`, freeSpins)
}

function createTriggerImmediatePeriodEndAction(
  set: LotterySet,
  get: LotteryGet,
): LotteryActions['triggerImmediatePeriodEnd'] {
  return () => {
    const state = get()
    if (!state.currentPeriod) return

    const draw = buildDrawFromState(state, Date.now(), state.currentPeriod.id)
    set({
      currentPeriod: createCurrentPeriod(state.config, generatePeriodId(), Date.now()),
      pendingDraw: draw.pendingDraw,
      tickets: carryGoldenTickets(state.tickets),
      forceWinPosition: null,
      forceLose: false,
    })
    sendLotteryDrawNotification(draw.pendingDraw, draw.userResult, draw.totalTicketsForDraw)
  }
}

function createSetCountdownToAction(set: LotterySet, get: LotteryGet): LotteryActions['setCountdownTo'] {
  return (seconds) => {
    const state = get()
    if (!state.currentPeriod) return

    set({ currentPeriod: { ...state.currentPeriod, endTime: Date.now() + seconds * 1000 } })
  }
}

function createPreparePreviewModeAction(set: LotterySet, get: LotteryGet): LotteryActions['preparePreviewMode'] {
  return (mode) => {
    const state = get()
    switch (mode) {
      case 'active':
        prepareActivePreview(set)
        break
      case 'draw':
        prepareDrawPreview(set, get, state)
        break
      case 'win':
        prepareWinPreview(set, get, state)
        break
      case 'fail':
        prepareFailPreview(set, get, state)
        break
      case 'claim':
        prepareClaimPreview(set, state)
        break
    }
  }
}

function createResetAction(set: LotterySet, get: LotteryGet): LotteryActions['reset'] {
  return () => {
    const state = get()
    state.cleanup()
    set(INITIAL_LOTTERY_STATE)
    get().initialize()
  }
}

function clearAnimationTimeout(state: LotteryStore): void {
  if (state._animationTimeoutId) clearTimeout(state._animationTimeoutId)
}

function scheduleAnimationResults(set: LotterySet, get: LotteryGet, durationMs: number): ReturnType<typeof setTimeout> {
  return setTimeout(() => {
    if (get().drawAnimationPhase === 'animating') {
      set({ drawAnimationPhase: 'results' })
    }
  }, durationMs)
}

function prepareActivePreview(set: LotterySet): void {
  set(buildActivePreviewPatch())
}

function prepareDrawPreview(set: LotterySet, get: LotteryGet, state: LotteryStore): void {
  if (!state.currentPeriod) return

  const patch = buildDrawPreviewPatch({
    config: state.config,
    tickets: state.tickets,
    currentPeriod: state.currentPeriod,
    nowMs: Date.now(),
  })
  if (!patch) return

  clearAnimationTimeout(state)
  set(patch)
  set({ _animationTimeoutId: scheduleAnimationResults(set, get, state.config.animationDurationMs) })
}

function prepareWinPreview(set: LotterySet, get: LotteryGet, state: LotteryStore): void {
  const ticketCount = ensurePreviewTickets(get, state)
  if (!state.currentPeriod || ticketCount === null) return

  const patch = buildWinPreviewPatch({
    config: state.config,
    tickets: state.tickets,
    currentPeriod: state.currentPeriod,
    nowMs: Date.now(),
    ticketCount,
  })
  if (!patch) return

  set(patch)
  triggerLotteryWinFirework()
}

function prepareFailPreview(set: LotterySet, get: LotteryGet, state: LotteryStore): void {
  const ticketCount = ensurePreviewTickets(get, state)
  if (!state.currentPeriod || ticketCount === null) return

  const patch = buildFailPreviewPatch({
    config: state.config,
    tickets: state.tickets,
    currentPeriod: state.currentPeriod,
    nowMs: Date.now(),
    ticketCount,
  })
  if (!patch) return

  set(patch)
}

function prepareClaimPreview(set: LotterySet, state: LotteryStore): void {
  set(
    buildClaimPreviewPatch({
      config: state.config,
      currentPeriod: state.currentPeriod,
      nowMs: Date.now(),
    }),
  )
}

function ensurePreviewTickets(get: LotteryGet, state: LotteryStore): number | null {
  if (state.tickets.regularTickets === 0) {
    state.earnTickets(10)
  }
  return get().tickets.regularTickets
}
