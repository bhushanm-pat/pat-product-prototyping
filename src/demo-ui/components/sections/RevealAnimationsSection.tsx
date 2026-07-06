/**
 * RevealAnimationsSection Component
 * Controls for the reveal animations in the PlayFame mock.
 */

import React, { useRef, useState, useEffect } from 'react'
import { Download, Play, RotateCcw, Upload } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { Section } from './Section'
import { Button } from '../ui/Button'
import { Slider } from '../ui/forms/Slider'
import { Select } from '../ui/forms/Select'
import { Banner } from '@/demo-ui/components/ui/feedback/Banner'
import { useAnimationParametersStore } from '@/app/stores/core/useAnimationParametersStore'
import { useAnimationState } from '@/app/stores/core/useUIStore'
import type { AnimationParameters } from '@/app/types/animationParameters'
import { m as MotionEl } from 'motion/react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'
import {
  ANIMATION_TYPE_OPTIONS,
  FALLBACK_ANIMATION_TYPE,
  REVEAL_ANIMATION_PRESETS,
  animationParamsMatchPreset,
  createRevealAnimationExportFilename,
  createRevealAnimationExportPayload,
  parseRevealAnimationImport,
  type RevealAnimationPreset,
} from './revealAnimationsModel'

/**
 * Renders the Reveal Animations Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const RevealAnimationsSection: React.FC = () => {
  const { selectedType, setSelectedAnimation, triggerReplay } = useAnimationState()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const importRequestRef = useRef(0)
  const [importError, setImportError] = useState<string | null>(null)
  const { clearTimeouts: clearImportErrorTimer, scheduleTimeout: scheduleImportErrorTimer } = useTimeoutRegistry()

  // Get parameters for the selected animation type
  const selectedAnimationKey = selectedType as string
  const selectedParams = useAnimationParametersStore((state) => {
    const parametersMap = state.parametersMap as Partial<Record<string, AnimationParameters>>
    return parametersMap[selectedAnimationKey]
  })
  const fallbackParams = useAnimationParametersStore((state) => state.parametersMap[FALLBACK_ANIMATION_TYPE])
  const activeAnimationType = selectedParams !== undefined ? selectedType : FALLBACK_ANIMATION_TYPE
  const params = selectedParams ?? fallbackParams

  // Combine all action functions into a single subscription using useShallow
  const {
    updateParameter,
    updateSpringParameter,
    updateWobbleParameter,
    updateOrbitalParameter,
    resetToDefaults,
    getParameters,
  } = useAnimationParametersStore(
    useShallow((state) => ({
      updateParameter: state.updateParameter,
      updateSpringParameter: state.updateSpringParameter,
      updateWobbleParameter: state.updateWobbleParameter,
      updateOrbitalParameter: state.updateOrbitalParameter,
      resetToDefaults: state.resetToDefaults,
      getParameters: state.getParameters,
    })),
  )

  useEffect(() => {
    if (selectedType !== activeAnimationType) {
      setSelectedAnimation(activeAnimationType)
    }
  }, [activeAnimationType, selectedType, setSelectedAnimation])

  const handleExport = () => {
    const exportData = createRevealAnimationExportPayload(activeAnimationType, getParameters(activeAnimationType))
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = createRevealAnimationExportFilename(activeAnimationType)
    try {
      link.click()
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  const handleImport = () => fileInputRef.current?.click()

  const applyReviewPreset = (preset: RevealAnimationPreset) => {
    setSelectedAnimation(preset.type)
    resetToDefaults(preset.type)
    if (preset.durationScale !== undefined) updateParameter(preset.type, 'durationScale', preset.durationScale)
    if (preset.staggerChildren !== undefined) updateParameter(preset.type, 'staggerChildren', preset.staggerChildren)
    if (preset.delayChildren !== undefined) updateParameter(preset.type, 'delayChildren', preset.delayChildren)
    if (preset.wobbleIntensity !== undefined) {
      updateWobbleParameter(preset.type, 'wobbleIntensity', preset.wobbleIntensity)
    }
    triggerReplay()
  }

  const handleResetToDefaults = () => {
    resetToDefaults(activeAnimationType)
    triggerReplay()
  }

  useEffect(() => {
    clearImportErrorTimer()
    if (importError === null) return

    scheduleImportErrorTimer(() => {
      setImportError(null)
    }, 5000)

    return clearImportErrorTimer
  }, [importError, clearImportErrorTimer, scheduleImportErrorTimer])

  useEffect(() => {
    return () => {
      importRequestRef.current += 1
    }
  }, [])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const requestId = importRequestRef.current + 1
    importRequestRef.current = requestId

    // Clear any previous error
    setImportError(null)

    const reader = new FileReader()

    reader.onerror = () => {
      if (importRequestRef.current !== requestId) return
      setImportError('Failed to read file')
    }

    reader.onload = (e) => {
      if (importRequestRef.current !== requestId) return

      try {
        const content = e.target?.result
        if (typeof content !== 'string') {
          setImportError('Invalid file content')
          return
        }

        const importResult = parseRevealAnimationImport(content)
        if (!importResult.ok) {
          setImportError(importResult.error)
          return
        }

        // Switch to the imported animation type if different
        const target = importResult.config.animationType
        if (target !== selectedType) {
          setSelectedAnimation(target)
        }

        // Apply parameters
        const importedParams = importResult.config.parameters
        if (importedParams.durationScale !== undefined) {
          updateParameter(target, 'durationScale', importedParams.durationScale)
        }
        if (importedParams.staggerChildren !== undefined) {
          updateParameter(target, 'staggerChildren', importedParams.staggerChildren)
        }
        if (importedParams.delayChildren !== undefined) {
          updateParameter(target, 'delayChildren', importedParams.delayChildren)
        }
        if (importedParams.spring?.stiffness !== undefined) {
          updateSpringParameter(target, 'stiffness', importedParams.spring.stiffness)
        }
        if (importedParams.spring?.damping !== undefined) {
          updateSpringParameter(target, 'damping', importedParams.spring.damping)
        }
        if (importedParams.spring?.mass !== undefined) updateSpringParameter(target, 'mass', importedParams.spring.mass)
        if (importedParams.wobble?.wobbleIntensity !== undefined) {
          updateWobbleParameter(target, 'wobbleIntensity', importedParams.wobble.wobbleIntensity)
        }
        if (importedParams.orbital?.orbitDistance !== undefined) {
          updateOrbitalParameter(target, 'orbitDistance', importedParams.orbital.orbitDistance)
        }
        triggerReplay()
      } catch {
        setImportError('Failed to import animation config')
      }
    }

    reader.readAsText(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Check which additional controls to show
  const hasSpringParams = params.spring !== undefined
  const hasWobbleParams = params.wobble !== undefined
  const hasOrbitalParams = params.orbital !== undefined

  return (
    <Section title='Reveal Animations' defaultOpen={true} data-testid='reveal-animations-section'>
      <div className='space-y-4'>
        {/* Action Buttons */}
        <div aria-label='Reveal animation actions' className='flex gap-2' role='group'>
          <Button
            data-testid='reveal-animations-section-trigger-replay'
            onClick={triggerReplay}
            title='Replay Animation'
            variant='secondary'
            className='flex-1'
          >
            <Play size={14} fill='currentColor' aria-hidden='true' />
            Replay
          </Button>
          <Button
            ariaLabel='Reset reveal animation to defaults'
            data-testid='reveal-animations-section-reset-to-defaults'
            onClick={handleResetToDefaults}
            title='Reset to Defaults'
            variant='ghost'
            size='icon'
          >
            <RotateCcw size={14} aria-hidden='true' />
          </Button>
          <Button
            ariaLabel='Export reveal animation parameters'
            data-testid='reveal-animations-section-export'
            onClick={handleExport}
            title='Export Parameters'
            variant='ghost'
            size='icon'
          >
            <Download size={14} aria-hidden='true' />
          </Button>
          <Button
            ariaLabel='Import reveal animation parameters'
            data-testid='reveal-animations-section-import'
            onClick={handleImport}
            title='Import Parameters'
            variant='ghost'
            size='icon'
          >
            <Upload size={14} aria-hidden='true' />
          </Button>
        </div>
        <MotionEl.input
          ref={fileInputRef}
          type='file'
          accept='.json'
          onChange={handleFileChange}
          className='hidden'
          data-testid='reveal-animations-section-file-input'
        />

        <div className='space-y-2'>
          <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Review Presets</div>
          <div aria-label='Reveal animation review presets' className='grid grid-cols-2 gap-2' role='group'>
            {REVEAL_ANIMATION_PRESETS.map((preset) => {
              const isActive = activeAnimationType === preset.type && animationParamsMatchPreset(params, preset)
              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`reveal-animation-preset-${preset.id}`}
                  key={preset.id}
                  onClick={() => {
                    applyReviewPreset(preset)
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

        {/* Import Error Message */}
        {importError && (
          <Banner variant='danger' className='text-xs' data-testid='reveal-animations-section-import-error'>
            {importError}
          </Banner>
        )}

        {/* Animation Type Selector */}
        <Select
          label='TYPE'
          value={activeAnimationType}
          onChange={(val) => {
            setSelectedAnimation(val)
          }}
          options={ANIMATION_TYPE_OPTIONS}
        />

        {/* Duration Scale */}
        <Slider
          label='DURATION'
          min={0.5}
          max={3}
          step={0.1}
          value={params.durationScale}
          onChange={(val) => {
            updateParameter(activeAnimationType, 'durationScale', val)
          }}
          unit='x'
        />

        {/* Stagger Children */}
        <Slider
          label='STAGGER'
          min={0}
          max={0.5}
          step={0.01}
          value={params.staggerChildren}
          onChange={(val) => {
            updateParameter(activeAnimationType, 'staggerChildren', val)
          }}
          unit='s'
        />

        {/* Delay Children */}
        <Slider
          label='DELAY'
          min={0}
          max={2}
          step={0.05}
          value={params.delayChildren}
          onChange={(val) => {
            updateParameter(activeAnimationType, 'delayChildren', val)
          }}
          unit='s'
        />

        {/* Spring Physics Parameters */}
        {hasSpringParams && params.spring && (
          <>
            <div className='h-px my-2' style={sx({ backgroundColor: 'var(--border-subtle)' })} />

            <Slider
              label='STIFFNESS'
              min={50}
              max={500}
              step={10}
              value={params.spring.stiffness}
              onChange={(val) => {
                updateSpringParameter(activeAnimationType, 'stiffness', val)
              }}
            />

            <Slider
              label='DAMPING'
              min={5}
              max={50}
              step={1}
              value={params.spring.damping}
              onChange={(val) => {
                updateSpringParameter(activeAnimationType, 'damping', val)
              }}
            />

            <Slider
              label='MASS'
              min={0.1}
              max={3}
              step={0.1}
              value={params.spring.mass}
              onChange={(val) => {
                updateSpringParameter(activeAnimationType, 'mass', val)
              }}
            />
          </>
        )}

        {/* Wobble Parameters */}
        {hasWobbleParams && params.wobble && (
          <>
            <div className='h-px my-2' style={sx({ backgroundColor: 'var(--border-subtle)' })} />

            <Slider
              label='WOBBLE'
              min={0.5}
              max={2}
              step={0.1}
              value={params.wobble.wobbleIntensity}
              onChange={(val) => {
                updateWobbleParameter(activeAnimationType, 'wobbleIntensity', val)
              }}
              unit='x'
            />
          </>
        )}

        {/* Orbital Parameters */}
        {hasOrbitalParams && params.orbital && (
          <>
            <div className='h-px my-2' style={sx({ backgroundColor: 'var(--border-subtle)' })} />

            <Slider
              label='ORBIT DISTANCE'
              min={50}
              max={200}
              step={10}
              value={params.orbital.orbitDistance}
              onChange={(val) => {
                updateOrbitalParameter(activeAnimationType, 'orbitDistance', val)
              }}
              unit='px'
            />
          </>
        )}
      </div>
    </Section>
  )
}
