import { useImperativeHandle, type RefObject } from 'react'
import { sx } from '@/shared/utils/sx'
import { SlotControls } from './SlotControls'
import { SlotGridView } from './SlotGridView'
import { SlotStatusPanel } from './SlotStatusPanel'
import type { SlotMachineHandle, SlotMachineProps } from './slotTypes'
import { useSlotMachineController } from './useSlotMachineController'

/**
 * Renders the migrated Fruit Frenzy slot machine shell.
 *
 * @param props - Slot machine callbacks, balance controls, and styling.
 * @returns JSX for the playable mobile slot machine mock.
 */
export const SlotMachine = function SlotMachine({
  ref,
  className,
  onSpinComplete,
  onSpinStart,
  externalBalance,
  onBalanceChange,
  onBetSnapshotChange,
}: SlotMachineProps & { ref?: RefObject<SlotMachineHandle | null> }) {
  const controller = useSlotMachineController({
    onSpinComplete,
    onSpinStart,
    externalBalance,
    onBalanceChange,
    onBetSnapshotChange,
  })

  useImperativeHandle(
    ref,
    () => ({
      spin: controller.spin,
      isSpinning: controller.gameState.isSpinning,
    }),
    [controller.spin, controller.gameState.isSpinning],
  )

  return (
    <div
      className={`flex flex-col gap-4 ${className || ''}`}
      style={sx({
        fontFamily: 'var(--font-display)',
      })}
    >
      <SlotStatusPanel
        effectiveBalance={controller.effectiveBalance}
        jackpot={controller.gameState.jackpot}
        lastWin={controller.lastWin}
      />

      <SlotGridView
        currentBet={controller.gameState.currentBet}
        grid={controller.grid}
        gridRef={controller.gridRef}
        highlightLines={controller.highlightLines}
        isSpinning={controller.gameState.isSpinning}
        showPaylines={controller.showPaylines}
        spinningReels={controller.spinningReels}
        winningCells={controller.winningCells}
      />

      <SlotControls
        gameState={controller.gameState}
        totalBet={controller.totalBet}
        effectiveBalance={controller.effectiveBalance}
        showPaylines={controller.showPaylines}
        onTogglePaylines={controller.togglePaylines}
        onSetLines={controller.setLines}
        onSetBetPerLine={controller.setBetPerLine}
        onToggleSound={controller.toggleSound}
        onSpin={() => {
          void controller.spin()
        }}
      />
    </div>
  )
}
