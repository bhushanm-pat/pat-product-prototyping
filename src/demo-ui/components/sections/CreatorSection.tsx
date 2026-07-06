/**
 * CreatorSection Component
 *
 * Section for managing Creator Mode in the demo UI.
 * Allows toggling the Creator Bar on/off and controlling mock streaming state.
 *
 * When enabled, the Creator Bar replaces regular header elements in the mock UI,
 * simulating what a creator sees while streaming on PlayFame.
 *
 * @module demo-ui/components/sections/CreatorSection
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'

import { Button } from '../ui/Button'
import { Select, type SelectOption } from '../ui/forms/Select'
import { Slider } from '../ui/forms/Slider'
import { Switch } from '../ui/forms/Switch'
import { EmptyState } from '../ui/feedback/EmptyState'
import { Section } from './Section'

import { isBrandFeatureAvailable, useBrandSelection } from '@/app/brands'
import type { StreamingMethod, WhitelistStatus } from '@/app/stores/features/useCreatorStore'
import { useCreatorStore } from '@/app/stores/features/useCreatorStore'

/**
 * Whitelist status options
 */
const WHITELIST_STATUS_OPTIONS: SelectOption[] = [
  { value: 'allowed', label: 'Allowed (Green)' },
  { value: 'blocked', label: 'Blocked (Red)' },
  { value: 'loading', label: 'Loading (Gray)' },
  { value: 'unknown', label: 'Unknown (Gray)' },
]
interface CreatorReviewPreset {
  geoCoveragePercent: number
  id: string
  isCreatorMode: boolean
  isStreaming: boolean
  label: string
  playTogetherViewers: number
  streamingMethod: StreamingMethod
  whitelistStatus: WhitelistStatus
}

const CREATOR_OFF_PRESET: CreatorReviewPreset = {
  id: 'off',
  label: 'Off',
  isCreatorMode: false,
  isStreaming: false,
  streamingMethod: 'webrtc',
  whitelistStatus: 'unknown',
  geoCoveragePercent: 85,
  playTogetherViewers: 0,
}

const CREATOR_REVIEW_PRESETS: CreatorReviewPreset[] = [
  CREATOR_OFF_PRESET,
  {
    id: 'live-allowed',
    label: 'Live allowed',
    isCreatorMode: true,
    isStreaming: true,
    streamingMethod: 'webrtc',
    whitelistStatus: 'allowed',
    geoCoveragePercent: 95,
    playTogetherViewers: 240,
  },
  {
    id: 'blocked-market',
    label: 'Blocked market',
    isCreatorMode: true,
    isStreaming: true,
    streamingMethod: 'webrtc',
    whitelistStatus: 'blocked',
    geoCoveragePercent: 35,
    playTogetherViewers: 120,
  },
]

/**
 * CreatorSection Component
 *
 * @returns Creator mode controls section
 */
export const CreatorSection: React.FC = () => {
  const { activeBrandId } = useBrandSelection()
  const hasCreators = isBrandFeatureAvailable(activeBrandId, 'creators-swimlane')
  const {
    isCreatorMode,
    isStreaming,
    streamingMethod,
    whitelistStatus,
    geoCoveragePercent,
    playTogetherViewers,
    toggleStreaming,
    setCreatorMode,
    setStreaming,
    setStreamingMethod,
    setWhitelistStatus,
    setGeoCoveragePercent,
    setPlayTogetherViewers,
  } = useCreatorStore(
    useShallow((state) => ({
      isCreatorMode: state.isCreatorMode,
      isStreaming: state.isStreaming,
      streamingMethod: state.streamingMethod,
      whitelistStatus: state.whitelistStatus,
      geoCoveragePercent: state.geoCoveragePercent,
      playTogetherViewers: state.playTogetherViewers,
      toggleStreaming: state.toggleStreaming,
      setCreatorMode: state.setCreatorMode,
      setStreaming: state.setStreaming,
      setStreamingMethod: state.setStreamingMethod,
      setWhitelistStatus: state.setWhitelistStatus,
      setGeoCoveragePercent: state.setGeoCoveragePercent,
      setPlayTogetherViewers: state.setPlayTogetherViewers,
    })),
  )

  const showPlayTogetherControls = streamingMethod === 'webrtc'

  const applyCreatorPreset = React.useCallback(
    (preset: CreatorReviewPreset) => {
      setCreatorMode(preset.isCreatorMode)
      setStreamingMethod(preset.streamingMethod)
      setWhitelistStatus(preset.whitelistStatus)
      setGeoCoveragePercent(preset.geoCoveragePercent)
      setPlayTogetherViewers(preset.playTogetherViewers)
      setStreaming(preset.isStreaming)
    },
    [
      setCreatorMode,
      setGeoCoveragePercent,
      setPlayTogetherViewers,
      setStreaming,
      setStreamingMethod,
      setWhitelistStatus,
    ],
  )

  const isOffPresetActive =
    !isCreatorMode &&
    !isStreaming &&
    streamingMethod === CREATOR_OFF_PRESET.streamingMethod &&
    whitelistStatus === CREATOR_OFF_PRESET.whitelistStatus &&
    geoCoveragePercent === CREATOR_OFF_PRESET.geoCoveragePercent &&
    playTogetherViewers === CREATOR_OFF_PRESET.playTogetherViewers

  React.useEffect(() => {
    if (isOffPresetActive) return
    if (hasCreators && isCreatorMode) return

    applyCreatorPreset(CREATOR_OFF_PRESET)
  }, [applyCreatorPreset, hasCreators, isCreatorMode, isOffPresetActive])

  const handleCreatorModeChange = (enabled: boolean) => {
    if (!enabled) {
      applyCreatorPreset(CREATOR_OFF_PRESET)
      return
    }

    setCreatorMode(enabled)
  }

  return (
    <Section title='Creator' defaultOpen={false} data-testid='creator-section'>
      {!hasCreators && (
        <EmptyState
          data-testid='creator-section-unavailable'
          description='Switch to a brand with Creator support to review Creator Bar and streaming states.'
          title='Creator unavailable for this brand'
        />
      )}

      {hasCreators && (
        <div className='space-y-4'>
          <div className='space-y-2'>
            <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>
              Creator Review States
            </div>
            <div aria-label='Creator review states' className='grid grid-cols-2 gap-2' role='group'>
              {CREATOR_REVIEW_PRESETS.map((preset) => {
                const isActive =
                  isCreatorMode === preset.isCreatorMode &&
                  isStreaming === preset.isStreaming &&
                  streamingMethod === preset.streamingMethod &&
                  whitelistStatus === preset.whitelistStatus &&
                  geoCoveragePercent === preset.geoCoveragePercent &&
                  playTogetherViewers === preset.playTogetherViewers

                return (
                  <Button
                    aria-pressed={isActive}
                    data-testid={`creator-preset-${preset.id}`}
                    key={preset.id}
                    onClick={() => {
                      applyCreatorPreset(preset)
                    }}
                    size='sm'
                    variant={isActive ? 'primary' : 'secondary'}
                  >
                    {preset.label}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Creator Mode Toggle */}
          <div className='flex items-center justify-between'>
            <div className='space-y-0.5'>
              <span className='text-xs text-text-primary font-medium'>Creator Mode</span>
              <p className='text-[10px] text-text-tertiary'>Show the Creator Bar in header</p>
            </div>
            <Switch
              ariaLabel='Creator Mode'
              checked={isCreatorMode}
              onCheckedChange={handleCreatorModeChange}
              data-testid='creator-mode-toggle'
            />
          </div>

          {/* Only show streaming controls when creator mode is enabled */}
          {isCreatorMode && (
            <>
              {/* Streaming Toggle */}
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <span className='text-xs text-text-primary font-medium'>Streaming</span>
                  <p className='text-[10px] text-text-tertiary'>Simulate live streaming state</p>
                </div>
                <Switch
                  ariaLabel='Streaming'
                  checked={isStreaming}
                  onCheckedChange={toggleStreaming}
                  data-testid='streaming-toggle'
                />
              </div>

              {/* Play Together controls (only for WebRTC) */}
              {showPlayTogetherControls && (
                <>
                  <div className='border-t border-border-default pt-2' />
                  <div aria-label='Play Together controls' className='space-y-3' role='group'>
                    <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>
                      Play Together
                    </div>

                    {/* Whitelist Status */}
                    <Select
                      label='Whitelist Status'
                      options={WHITELIST_STATUS_OPTIONS}
                      value={whitelistStatus}
                      onChange={(value) => {
                        setWhitelistStatus(value as 'allowed' | 'blocked' | 'loading' | 'unknown')
                      }}
                      data-testid='whitelist-status-select'
                    />

                    {/* Geo Coverage */}

                    <Slider
                      min={0}
                      max={100}
                      step={5}
                      label='Geo Coverage'
                      value={geoCoveragePercent}
                      onChange={setGeoCoveragePercent}
                      data-testid='geo-coverage-slider'
                    />

                    {/* Viewer Count */}
                    <Slider
                      min={0}
                      max={1000}
                      step={10}
                      label='Viewers'
                      value={playTogetherViewers}
                      onChange={setPlayTogetherViewers}
                      data-testid='viewer-count-slider'
                    />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </Section>
  )
}
