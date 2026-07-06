import React from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { LazyMotion, domMax } from 'motion/react'
import '@/styles/tailwind.css'
import { AppRouter } from '@/router'
import { EditorLayout, ErrorBoundary } from '@/demo-ui'
import { AppContainer, type AppContainerViewport } from '@/app/components/layout/AppContainer'
import { BrandProvider } from '@/app/brands'
import { applyUrlParamsSync } from '@/hooks/useUrlStateSync'
import { useLayoutStore } from '@/stores/layoutStore'
import { DEFAULT_DEVICE_ID, getDeviceById } from '@/app/data/phoneDevices'
import { useShallow } from 'zustand/react/shallow'

// Apply URL params BEFORE React renders to ensure correct initial state
applyUrlParamsSync()

function useAppContainerViewport(): AppContainerViewport {
  const { viewportMode, selectedDeviceId, selectedFixedWidth } = useLayoutStore(
    useShallow((state) => ({
      viewportMode: state.viewportMode,
      selectedDeviceId: state.selectedDeviceId,
      selectedFixedWidth: state.selectedFixedWidth,
    })),
  )

  const defaultDevice = getDeviceById(DEFAULT_DEVICE_ID)
  if (!defaultDevice) {
    throw new Error(`Default device not found: ${DEFAULT_DEVICE_ID}`)
  }

  const device = getDeviceById(selectedDeviceId) ?? defaultDevice

  if (viewportMode === 'desktopPreview') {
    return { mode: 'desktopPreview' }
  }

  if (viewportMode === 'fixedWidth' && selectedFixedWidth != null) {
    return {
      mode: 'fixedWidth',
      fixedWidth: selectedFixedWidth,
      deviceViewport: device.viewport,
    }
  }

  return {
    mode: 'device',
    deviceId: device.id,
    deviceViewport: device.viewport,
    deviceFrame: device.frame,
  }
}

function AppRuntime() {
  const viewport = useAppContainerViewport()

  return (
    <AppContainer viewport={viewport}>
      <Toaster
        position='top-right'
        toastOptions={{
          duration: 3000,
          style: { background: 'var(--color-surface-toast)', color: 'var(--color-text-primary)' },
          success: { iconTheme: { primary: 'var(--color-success)', secondary: 'var(--color-text-primary)' } },
          error: { iconTheme: { primary: 'var(--color-error)', secondary: 'var(--color-text-primary)' } },
        }}
      />
      <AppRouter />
    </AppContainer>
  )
}

/**
 * Renders the App Shell mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function AppShell() {
  return (
    <LazyMotion features={domMax} strict>
      <EditorLayout>
        <ErrorBoundary>
          <BrandProvider>
            <AppRuntime />
          </BrandProvider>
        </ErrorBoundary>
      </EditorLayout>
    </LazyMotion>
  )
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <React.StrictMode>
    <AppShell />
  </React.StrictMode>,
)
