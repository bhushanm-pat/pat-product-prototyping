import { m } from 'motion/react'
import type { RevealAnimation } from '@/app/animations/types'
import { sx } from '@/shared/utils/sx'
import type { ButtonState, ExtractedAssets, HeaderState, QuestlineExport, QuestState, RewardsState } from '../types'
import { ButtonRenderer } from './renderers/ButtonRenderer'
import { HeaderRenderer } from './renderers/HeaderRenderer'
import { QuestRenderer } from './renderers/QuestRenderer'
import { RewardsRenderer } from './renderers/RewardsRenderer'
import { TimerRenderer } from './renderers/TimerRenderer'

/** Component visibility flags for Figma questline layers. */
export type QuestlineComponentVisibility = {
  background: boolean
  header: boolean
  quests: boolean
  rewards: boolean
  timer: boolean
  button: boolean
}

interface QuestlineViewerLayersProps {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedAssets
  buttonState: ButtonState
  cycleHeaderState: () => void
  cycleQuestState: (questKey: string) => void
  cycleRewardsState: () => void
  handleButtonClick: (onClick?: () => void) => void
  handleButtonMouseEnter: () => void
  handleButtonMouseLeave: () => void
  headerState: HeaderState
  onButtonClick: (() => void) | undefined
  questlineData: QuestlineExport
  questStates: Record<string, QuestState>
  rewardsState: RewardsState
  scale: number
  showQuestKeys: boolean
  visibility: QuestlineComponentVisibility
}

/** Renders timer, header, rewards, quests, and button for the questline canvas. */
export function QuestlineViewerLayers({
  animationConfig,
  assets,
  buttonState,
  cycleHeaderState,
  cycleQuestState,
  cycleRewardsState,
  handleButtonClick,
  handleButtonMouseEnter,
  handleButtonMouseLeave,
  headerState,
  onButtonClick,
  questlineData,
  questStates,
  rewardsState,
  scale,
  showQuestKeys,
  visibility,
}: QuestlineViewerLayersProps) {
  return (
    <>
      <QuestlineTimerLayer
        animationConfig={animationConfig}
        questlineData={questlineData}
        scale={scale}
        visibility={visibility}
      />
      <QuestlineHeaderLayer
        animationConfig={animationConfig}
        assets={assets}
        cycleHeaderState={cycleHeaderState}
        headerState={headerState}
        questlineData={questlineData}
        scale={scale}
        visibility={visibility}
      />
      <QuestlineRewardsLayer
        animationConfig={animationConfig}
        assets={assets}
        cycleRewardsState={cycleRewardsState}
        questlineData={questlineData}
        rewardsState={rewardsState}
        scale={scale}
        visibility={visibility}
      />
      {visibility.quests && Array.isArray(questlineData.quests)
        ? questlineData.quests.map((quest) => {
            const currentState =
              quest.questKey in questStates ? (questStates[quest.questKey] ?? 'locked') : ('locked' as QuestState)
            return (
              <QuestlineQuestLayer
                key={quest.questKey}
                animationConfig={animationConfig}
                assets={assets}
                currentState={currentState}
                cycleQuestState={cycleQuestState}
                quest={quest}
                scale={scale}
                showQuestKeys={showQuestKeys}
              />
            )
          })
        : null}
      <QuestlineButtonLayer
        animationConfig={animationConfig}
        buttonState={buttonState}
        handleButtonClick={handleButtonClick}
        handleButtonMouseEnter={handleButtonMouseEnter}
        handleButtonMouseLeave={handleButtonMouseLeave}
        onButtonClick={onButtonClick}
        questlineData={questlineData}
        scale={scale}
        visibility={visibility}
      />
    </>
  )
}

function QuestlineQuestLayer({
  animationConfig,
  assets,
  currentState,
  cycleQuestState,
  quest,
  scale,
  showQuestKeys,
}: {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedAssets
  currentState: QuestState
  cycleQuestState: (questKey: string) => void
  quest: QuestlineExport['quests'][number]
  scale: number
  showQuestKeys: boolean
}) {
  const questImageSet = assets.questImages[quest.questKey]
  if (!questImageSet) return null
  const questImage = questImageSet[currentState]
  const bounds = quest.stateBounds[currentState]
  const transformOrigin = `${String(bounds.x * scale)}px ${String(bounds.y * scale)}px`

  return (
    <m.div
      variants={animationConfig?.layer2Variants}
      style={sx({
        position: 'relative',
        zIndex: 10,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <QuestRenderer
        quest={quest}
        currentState={currentState}
        scale={scale}
        questImage={questImage}
        showQuestKeys={showQuestKeys}
        onCycleState={cycleQuestState}
      />
    </m.div>
  )
}

function QuestlineTimerLayer({
  animationConfig,
  questlineData,
  scale,
  visibility,
}: {
  animationConfig: RevealAnimation | undefined
  questlineData: QuestlineExport
  scale: number
  visibility: QuestlineComponentVisibility
}) {
  if (!visibility.timer || !questlineData.timer) return null

  const { position } = questlineData.timer
  const transformOrigin = `${String(position.x * scale)}px ${String(position.y * scale)}px`

  return (
    <m.div
      variants={animationConfig?.layer1Variants}
      style={sx({
        position: 'relative',
        zIndex: 25,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <TimerRenderer timer={questlineData.timer} scale={scale} />
    </m.div>
  )
}

function QuestlineHeaderLayer({
  animationConfig,
  assets,
  cycleHeaderState,
  headerState,
  questlineData,
  scale,
  visibility,
}: {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedAssets
  cycleHeaderState: () => void
  headerState: HeaderState
  questlineData: QuestlineExport
  scale: number
  visibility: QuestlineComponentVisibility
}) {
  if (!visibility.header || !questlineData.header) return null

  const headerImage = assets.headerImages?.[headerState]
  const bounds = questlineData.header.stateBounds[headerState]
  const transformOrigin = `${String(bounds.x * scale)}px ${String(bounds.y * scale)}px`

  return (
    <m.div
      variants={animationConfig?.layer1Variants}
      style={sx({
        position: 'relative',
        zIndex: 20,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <HeaderRenderer
        header={questlineData.header}
        currentState={headerState}
        scale={scale}
        headerImage={headerImage}
        onCycleState={cycleHeaderState}
      />
    </m.div>
  )
}

function QuestlineRewardsLayer({
  animationConfig,
  assets,
  cycleRewardsState,
  questlineData,
  rewardsState,
  scale,
  visibility,
}: {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedAssets
  cycleRewardsState: () => void
  questlineData: QuestlineExport
  rewardsState: RewardsState
  scale: number
  visibility: QuestlineComponentVisibility
}) {
  if (!visibility.rewards || !questlineData.rewards) return null

  const rewardsImage = assets.rewardsImages?.[rewardsState]
  const bounds = questlineData.rewards.stateBounds[rewardsState]
  const transformOrigin = `${String(bounds.x * scale)}px ${String(bounds.y * scale)}px`

  return (
    <m.div
      variants={animationConfig?.layer1Variants}
      style={sx({
        position: 'relative',
        zIndex: 15,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <RewardsRenderer
        rewards={questlineData.rewards}
        currentState={rewardsState}
        scale={scale}
        rewardsImage={rewardsImage}
        onCycleState={cycleRewardsState}
      />
    </m.div>
  )
}

function QuestlineButtonLayer({
  animationConfig,
  buttonState,
  handleButtonClick,
  handleButtonMouseEnter,
  handleButtonMouseLeave,
  onButtonClick,
  questlineData,
  scale,
  visibility,
}: {
  animationConfig: RevealAnimation | undefined
  buttonState: ButtonState
  handleButtonClick: (onClick?: () => void) => void
  handleButtonMouseEnter: () => void
  handleButtonMouseLeave: () => void
  onButtonClick: (() => void) | undefined
  questlineData: QuestlineExport
  scale: number
  visibility: QuestlineComponentVisibility
}) {
  if (!visibility.button || !questlineData.button) return null

  const { position } = questlineData.button
  const transformOrigin = `${String(position.x * scale)}px ${String(position.y * scale)}px`

  return (
    <m.div
      variants={animationConfig?.layer2Variants}
      style={sx({
        position: 'relative',
        zIndex: 30,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <ButtonRenderer
        data-testid='questline-viewer-button-click'
        button={questlineData.button}
        currentState={buttonState}
        scale={scale}
        onMouseEnter={handleButtonMouseEnter}
        onMouseLeave={handleButtonMouseLeave}
        onClick={() => {
          handleButtonClick(onButtonClick)
        }}
      />
    </m.div>
  )
}
