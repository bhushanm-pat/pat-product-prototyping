/**
 * ViewTab Component
 *
 * Container for the View tab content in the left editor panel.
 * Groups view-related sections for viewport sizing:
 * - Mobile/Desktop toggle (when current page supports desktop preview)
 * - Phone Size: Device simulation with aspect ratio and content scaling
 * - Fixed Widths: Exact pixel widths with no scaling
 *
 * @remarks
 * Mobile sub-sections (Phone Size, Fixed Widths) are hidden when desktop
 * preview is active. The toggle only appears on pages listed in
 * DESKTOP_PREVIEW_ROUTES.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import { PhoneSizeSection } from './PhoneSizeSection'
import { FixedWidthSection } from './FixedWidthSection'
import { DiagnosticsSection } from './diagnostics/DiagnosticsSection'
import { ToggleGroup } from '../ui/forms/ToggleGroup'
import { useLayoutStore } from '@/stores/layoutStore'
import { DESKTOP_PREVIEW_ROUTES } from '@/app/config/routes'
import { syncCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'

type PreviewMode = 'mobile' | 'desktop'

const PREVIEW_MODE_OPTIONS: { value: PreviewMode; label: string }[] = [
  { value: 'mobile', label: 'Mobile' },
  { value: 'desktop', label: 'Desktop' },
]

/**
 * Renders the View Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ViewTab: React.FC = () => {
  const {
    viewportMode,
    currentPathname,
    selectedDeviceId,
    selectedFixedWidth,
    setDesktopPreview,
    setFixedWidth,
    setSelectedDevice,
  } = useLayoutStore(
    useShallow((state) => ({
      viewportMode: state.viewportMode,
      currentPathname: state.currentPathname,
      selectedDeviceId: state.selectedDeviceId,
      selectedFixedWidth: state.selectedFixedWidth,
      setDesktopPreview: state.setDesktopPreview,
      setFixedWidth: state.setFixedWidth,
      setSelectedDevice: state.setSelectedDevice,
    })),
  )

  const desktopAvailable = DESKTOP_PREVIEW_ROUTES.has(currentPathname)
  const isDesktop = viewportMode === 'desktopPreview'
  const showDesktopPreview = desktopAvailable && isDesktop
  const restoreMobilePreview = React.useCallback(() => {
    if (selectedFixedWidth !== null) {
      setFixedWidth(selectedFixedWidth)
      syncCurrentDemoShareUrl()
    } else {
      setSelectedDevice(selectedDeviceId)
      syncCurrentDemoShareUrl()
    }
  }, [selectedDeviceId, selectedFixedWidth, setFixedWidth, setSelectedDevice])

  React.useEffect(() => {
    if (!desktopAvailable && isDesktop) {
      restoreMobilePreview()
    }
  }, [desktopAvailable, isDesktop, restoreMobilePreview])

  const handlePreviewModeChange = (mode: PreviewMode) => {
    if (mode === 'desktop') {
      setDesktopPreview()
      syncCurrentDemoShareUrl()
    } else {
      restoreMobilePreview()
    }
  }

  return (
    <div className='h-full' data-testid='view-tab'>
      {desktopAvailable && (
        <div className='px-3 pt-3 pb-1'>
          <ToggleGroup
            options={PREVIEW_MODE_OPTIONS}
            value={showDesktopPreview ? 'desktop' : 'mobile'}
            onChange={handlePreviewModeChange}
            ariaLabel='Preview mode'
            data-testid='preview-mode-toggle'
          />
        </div>
      )}

      {!showDesktopPreview && (
        <>
          <PhoneSizeSection />
          <FixedWidthSection />
        </>
      )}

      <DiagnosticsSection />
    </div>
  )
}
