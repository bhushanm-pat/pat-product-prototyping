import { useCallback, useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from 'react'
import type { AlbumActions } from '@/app/stores/albums/albumStoreActions'
import { useCardSelectionStore } from '@/app/stores/cards/useCardSelectionStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import {
  createFlyingStars,
  getRecycleCounterValues,
  getRecycleFlightPathFromRects,
  resolveRecycleDisplayValues,
  type FlyingStar,
  type RecycleFlightPath,
} from './useStarRecycleAnimation.model'

interface RecyclableSummary {
  totalCards: number
  totalStars: number
  sets: readonly unknown[]
}

interface UseStarRecycleAnimationArgs {
  balance: number
  isOpen: boolean
  recycleCards: AlbumActions['recycleCards']
  recycleSummary: RecyclableSummary
}

interface NumberPop {
  id: number
  value: number
}

interface UseStarRecycleAnimationResult {
  dialogRef: RefObject<HTMLDivElement | null>
  starTargetRef: RefObject<HTMLDivElement | null>
  recycleValueRef: RefObject<HTMLSpanElement | null>
  isRecycling: boolean
  hasRecycled: boolean
  flyingStars: FlyingStar[]
  numberPops: NumberPop[]
  displayStars: number
  displayCards: number
  displaySets: number
  displayBalance: number
  handleRecycleAll: () => void
  resetRecycleAnimationState: () => void
}

type NumberStateSetter = Dispatch<SetStateAction<number | null>>
type BooleanStateSetter = Dispatch<SetStateAction<boolean>>
type FlyingStarsSetter = Dispatch<SetStateAction<FlyingStar[]>>
type NumberPopsSetter = Dispatch<SetStateAction<NumberPop[]>>

/** Owns Star Exchange's timer-heavy recycle animation and store side effect. */
export function useStarRecycleAnimation({
  balance,
  isOpen,
  recycleCards,
  recycleSummary,
}: UseStarRecycleAnimationArgs): UseStarRecycleAnimationResult {
  const {
    animHeaderValue,
    animRecycleValue,
    flyingStars,
    hasRecycled,
    isRecycling,
    numberPops,
    reset: resetUi,
    setAnimHeaderValue,
    setAnimRecycleValue,
    setFlyingStars,
    setHasRecycled,
    setIsRecycling,
    setNumberPops,
  } = useRecycleUiState()
  const { clearRecycleTimers, rafRef, scheduleRecycleTimeout } = useRecycleTimers()
  const dialogRef = useRef<HTMLDivElement>(null)
  const starTargetRef = useRef<HTMLDivElement>(null)
  const recycleValueRef = useRef<HTMLSpanElement>(null)
  const nextIdRef = useRef(0)
  const recycleSnapshot = useRecycleSnapshot(recycleSummary, isRecycling, hasRecycled)

  const resetRecycleAnimationState = useCallback(() => {
    clearRecycleTimers()
    resetUi()
  }, [clearRecycleTimers, resetUi])

  useEffect(() => {
    if (isOpen) return
    resetRecycleAnimationState()
  }, [isOpen, resetRecycleAnimationState])

  const handleRecycleAll = useRecycleAllHandler({
    balance,
    dialogRef,
    hasRecycled,
    isRecycling,
    nextIdRef,
    rafRef,
    recycleCards,
    recycleValueRef,
    scheduleRecycleTimeout,
    setAnimHeaderValue,
    setAnimRecycleValue,
    setFlyingStars,
    setHasRecycled,
    setIsRecycling,
    setNumberPops,
    starsRef: recycleSnapshot.starsRef,
    starTargetRef,
  })

  const displayValues = resolveRecycleDisplayValues({
    animHeaderValue,
    animRecycleValue,
    balance,
    hasRecycled,
    isRecycling,
    snapshotCards: recycleSnapshot.cardsRef.current,
    snapshotSets: recycleSnapshot.setsRef.current,
    summaryCards: recycleSummary.totalCards,
    summarySets: recycleSummary.sets.length,
    summaryStars: recycleSummary.totalStars,
  })

  return {
    dialogRef,
    starTargetRef,
    recycleValueRef,
    isRecycling,
    hasRecycled,
    flyingStars,
    numberPops,
    ...displayValues,
    handleRecycleAll,
    resetRecycleAnimationState,
  }
}

function useRecycleUiState() {
  const [isRecycling, setIsRecycling] = useState(false)
  const [hasRecycled, setHasRecycled] = useState(false)
  const [flyingStars, setFlyingStars] = useState<FlyingStar[]>([])
  const [numberPops, setNumberPops] = useState<NumberPop[]>([])
  const [animRecycleValue, setAnimRecycleValue] = useState<number | null>(null)
  const [animHeaderValue, setAnimHeaderValue] = useState<number | null>(null)

  const reset = useCallback(() => {
    setIsRecycling(false)
    setHasRecycled(false)
    setFlyingStars([])
    setNumberPops([])
    setAnimRecycleValue(null)
    setAnimHeaderValue(null)
  }, [])

  return {
    animHeaderValue,
    animRecycleValue,
    flyingStars,
    hasRecycled,
    isRecycling,
    numberPops,
    reset,
    setAnimHeaderValue,
    setAnimRecycleValue,
    setFlyingStars,
    setHasRecycled,
    setIsRecycling,
    setNumberPops,
  }
}

function useRecycleTimers() {
  const rafRef = useRef(0)
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()

  const clearRecycleTimers = useCallback(() => {
    clearTimeouts()

    if (rafRef.current !== 0) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [clearTimeouts])

  const scheduleRecycleTimeout = useCallback(
    (callback: () => void, delay: number) => {
      scheduleTimeout(callback, delay)
    },
    [scheduleTimeout],
  )

  useEffect(() => clearRecycleTimers, [clearRecycleTimers])

  return { clearRecycleTimers, rafRef, scheduleRecycleTimeout }
}

function useRecycleSnapshot(summary: RecyclableSummary, isRecycling: boolean, hasRecycled: boolean) {
  const starsRef = useRef(0)
  const cardsRef = useRef(0)
  const setsRef = useRef(0)

  if (!isRecycling && !hasRecycled && summary.totalCards > 0) {
    starsRef.current = summary.totalStars
    cardsRef.current = summary.totalCards
    setsRef.current = summary.sets.length
  }

  return { cardsRef, setsRef, starsRef }
}

interface UseRecycleAllHandlerArgs {
  balance: number
  dialogRef: RefObject<HTMLDivElement | null>
  hasRecycled: boolean
  isRecycling: boolean
  nextIdRef: { current: number }
  rafRef: { current: number }
  recycleCards: AlbumActions['recycleCards']
  recycleValueRef: RefObject<HTMLSpanElement | null>
  scheduleRecycleTimeout: (callback: () => void, delay: number) => void
  setAnimHeaderValue: NumberStateSetter
  setAnimRecycleValue: NumberStateSetter
  setFlyingStars: FlyingStarsSetter
  setHasRecycled: BooleanStateSetter
  setIsRecycling: BooleanStateSetter
  setNumberPops: NumberPopsSetter
  starsRef: { current: number }
  starTargetRef: RefObject<HTMLDivElement | null>
}

function useRecycleAllHandler({
  balance,
  dialogRef,
  hasRecycled,
  isRecycling,
  nextIdRef,
  rafRef,
  recycleCards,
  recycleValueRef,
  scheduleRecycleTimeout,
  setAnimHeaderValue,
  setAnimRecycleValue,
  setFlyingStars,
  setHasRecycled,
  setIsRecycling,
  setNumberPops,
  starsRef,
  starTargetRef,
}: UseRecycleAllHandlerArgs): () => void {
  return useCallback(() => {
    if (isRecycling || hasRecycled) return

    const dialog = dialogRef.current
    const starTarget = starTargetRef.current
    const recycleValue = recycleValueRef.current
    if (!dialog || !starTarget || !recycleValue) return

    const starsEarned = starsRef.current
    const { startX, startY, endX, endY } = getRecycleFlightPath(dialog, starTarget, recycleValue)

    setIsRecycling(true)
    startRecycleCounter({ rafRef, setAnimHeaderValue, setAnimRecycleValue, startBalance: balance, starsEarned })
    setFlyingStars(createFlyingStars({ startX, startY, endX, endY }, nextIdRef))
    scheduleRecycleTimeout(() => {
      recycleSelectedAlbumDuplicates(recycleCards)
    }, 300)
    scheduleRecycleTimeout(() => {
      scheduleNumberPop(nextIdRef, starsEarned, setNumberPops, scheduleRecycleTimeout)
    }, 600)
    scheduleRecycleTimeout(() => {
      finishRecycleAnimation({
        rafRef,
        setAnimHeaderValue,
        setAnimRecycleValue,
        setFlyingStars,
        setHasRecycled,
        setIsRecycling,
      })
    }, 1200)
  }, [
    balance,
    dialogRef,
    hasRecycled,
    isRecycling,
    nextIdRef,
    rafRef,
    recycleCards,
    recycleValueRef,
    scheduleRecycleTimeout,
    setAnimHeaderValue,
    setAnimRecycleValue,
    setFlyingStars,
    setHasRecycled,
    setIsRecycling,
    setNumberPops,
    starsRef,
    starTargetRef,
  ])
}

interface CounterAnimationArgs {
  rafRef: { current: number }
  setAnimHeaderValue: NumberStateSetter
  setAnimRecycleValue: NumberStateSetter
  startBalance: number
  starsEarned: number
}

function startRecycleCounter({
  rafRef,
  setAnimHeaderValue,
  setAnimRecycleValue,
  startBalance,
  starsEarned,
}: CounterAnimationArgs): void {
  const counterStart = performance.now()
  function tickCounters() {
    const elapsed = performance.now() - counterStart
    const { headerValue, isComplete, recycleValue } = getRecycleCounterValues({
      elapsedMs: elapsed,
      startBalance,
      starsEarned,
    })

    setAnimRecycleValue(recycleValue)
    setAnimHeaderValue(headerValue)

    if (!isComplete) {
      rafRef.current = requestAnimationFrame(tickCounters)
    } else {
      setAnimRecycleValue(null)
      setAnimHeaderValue(null)
    }
  }
  rafRef.current = requestAnimationFrame(tickCounters)
}

function scheduleNumberPop(
  nextIdRef: { current: number },
  starsEarned: number,
  setNumberPops: NumberPopsSetter,
  scheduleRecycleTimeout: (callback: () => void, delay: number) => void,
): void {
  const popId = nextIdRef.current++
  setNumberPops((prev) => [...prev, { id: popId, value: starsEarned }])
  scheduleRecycleTimeout(() => {
    setNumberPops((prev) => prev.filter((p) => p.id !== popId))
  }, 1200)
}

interface FinishAnimationArgs {
  rafRef: { current: number }
  setAnimHeaderValue: NumberStateSetter
  setAnimRecycleValue: NumberStateSetter
  setFlyingStars: FlyingStarsSetter
  setHasRecycled: BooleanStateSetter
  setIsRecycling: BooleanStateSetter
}

function finishRecycleAnimation({
  rafRef,
  setAnimHeaderValue,
  setAnimRecycleValue,
  setFlyingStars,
  setHasRecycled,
  setIsRecycling,
}: FinishAnimationArgs): void {
  setFlyingStars([])
  setIsRecycling(false)
  setHasRecycled(true)
  cancelAnimationFrame(rafRef.current)
  rafRef.current = 0
  setAnimRecycleValue(null)
  setAnimHeaderValue(null)
}

function getRecycleFlightPath(
  dialog: HTMLElement,
  starTarget: HTMLElement,
  recycleValue: HTMLElement,
): RecycleFlightPath {
  return getRecycleFlightPathFromRects({
    dialogRect: dialog.getBoundingClientRect(),
    sourceRect: recycleValue.getBoundingClientRect(),
    targetRect: starTarget.getBoundingClientRect(),
  })
}

function recycleSelectedAlbumDuplicates(recycleCards: AlbumActions['recycleCards']): void {
  const store = useCardSelectionStore.getState()
  store.enterMode('recycle')
  store.selectAllInAlbum()
  const { selections } = useCardSelectionStore.getState()
  if (selections.size > 0) {
    recycleCards(selections)
  }
  store.exitMode()
}
