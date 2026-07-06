/**
 * StreamVideoPlayer Component
 *
 * Video player for the creator livestream page. Uses a local MP4 file
 * to simulate a live stream. Includes play/pause, mute, volume, and
 * fullscreen controls.
 *
 * @module livestream/StreamVideoPlayer
 */

import { useRef, useEffect, useCallback, useState } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { useStreamDuration } from '@/app/hooks/useStreamDuration'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { usePlayerState, usePlayerControls, useCurrentStream } from '@/app/stores/features/useLivestreamStore'
import { formatViewerCount } from '@/app/types/livestream'
import { PlayIcon } from '@/app/components/livestream/PlayTogetherIcons'

/* -----------------------------------------------------------------------------
 * Icons
 * -------------------------------------------------------------------------- */

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M6 19h4V5H6v14zm8-14v14h4V5h-4z' />
    </svg>
  )
}

function VolumeHighIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z' />
    </svg>
  )
}

function VolumeMutedIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z' />
    </svg>
  )
}

function FullscreenIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z' />
    </svg>
  )
}

function ExitFullscreenIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z' />
    </svg>
  )
}

/* -----------------------------------------------------------------------------
 * Live Badge Component
 * -------------------------------------------------------------------------- */

function LiveBadge() {
  return (
    <div className='stream-player__live-badge'>
      <span className='stream-player__live-dot' />
      <span className='stream-player__live-text'>LIVE</span>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Viewer Count Component
 * -------------------------------------------------------------------------- */

function ViewerCount({ count }: { count: number }) {
  return (
    <div className='stream-player__viewers'>
      <svg className='stream-player__viewers-icon' viewBox='0 0 24 24' fill='currentColor'>
        <path d='M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z' />
      </svg>
      <span>{formatViewerCount(count)}</span>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Stream Duration Component
 * -------------------------------------------------------------------------- */

function StreamDuration({ startedAt }: { startedAt: number }) {
  const duration = useStreamDuration(startedAt)
  return <div className='stream-player__duration'>{duration}</div>
}

/* -----------------------------------------------------------------------------
 * Main Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Stream Video Player mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function StreamVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [showControls, setShowControls] = useState(true)
  const { clearTimeouts: clearControlsTimer, scheduleTimeout: scheduleControlsTimer } = useTimeoutRegistry()

  const currentStream = useCurrentStream()
  const playerState = usePlayerState()
  const { togglePlay, setPlaying, toggleMute, setVolume, toggleFullscreen, setCurrentTime, setDuration, setBuffering } =
    usePlayerControls()

  // Handle video events
  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }, [setDuration])

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }, [setCurrentTime])

  const handleWaiting = useCallback(() => {
    setBuffering(true)
  }, [setBuffering])

  const handlePlaying = useCallback(() => {
    setBuffering(false)
  }, [setBuffering])

  const handleEnded = useCallback(() => {
    // Loop the video for mock stream
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }
  }, [])

  // Sync video element with player state
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (playerState.isPlaying) {
      video.play().catch(() => {
        // Autoplay blocked - set to paused state
        setPlaying(false)
      })
    } else {
      video.pause()
    }
  }, [playerState.isPlaying, setPlaying])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = playerState.isMuted
  }, [playerState.isMuted])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = playerState.volume
  }, [playerState.volume])

  // Handle fullscreen
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (playerState.isFullscreen && !document.fullscreenElement) {
      container.requestFullscreen().catch(() => {})
    } else if (!playerState.isFullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }
  }, [playerState.isFullscreen])

  // Auto-hide controls
  const handleMouseMove = useCallback(() => {
    setShowControls(true)
    clearControlsTimer()
    scheduleControlsTimer(() => {
      if (playerState.isPlaying) {
        setShowControls(false)
      }
    }, 3000)
  }, [playerState.isPlaying, clearControlsTimer, scheduleControlsTimer])

  // Handle click to toggle play
  const handleVideoClick = useCallback(() => {
    togglePlay()
  }, [togglePlay])

  // Handle volume slider
  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setVolume(parseFloat(e.target.value))
    },
    [setVolume],
  )

  if (!currentStream) {
    return (
      <div className='stream-player stream-player--loading'>
        <div className='stream-player__loading'>Loading stream...</div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className='stream-player'
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        if (playerState.isPlaying) setShowControls(false)
      }}
    >
      {/* Video element */}
      <video
        data-testid='stream-video-player-video-click'
        ref={videoRef}
        className='stream-player__video'
        src={currentStream.videoUrl}
        playsInline
        onClick={handleVideoClick}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onWaiting={handleWaiting}
        onPlaying={handlePlaying}
        onEnded={handleEnded}
      />

      {/* Overlay - Live badge and viewer count */}
      <div className='stream-player__overlay'>
        <div className='stream-player__overlay-top'>
          <LiveBadge />
          <ViewerCount count={currentStream.viewerCount} />
          <StreamDuration startedAt={currentStream.startedAt} />
        </div>
      </div>

      {/* Buffering indicator */}
      <AnimatePresence>
        {playerState.isBuffering && (
          <m.div
            className='stream-player__buffering'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className='stream-player__buffering-spinner' />
          </m.div>
        )}
      </AnimatePresence>

      {/* Big play button when paused */}
      <AnimatePresence>
        {!playerState.isPlaying && (
          <m.button
            data-testid='stream-video-player-toggle-play'
            className='stream-player__big-play'
            onClick={togglePlay}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            aria-label='Play'
          >
            <PlayIcon className='stream-player__big-play-icon' />
          </m.button>
        )}
      </AnimatePresence>

      {/* Controls bar */}
      <AnimatePresence>
        {showControls && (
          <m.div
            className='stream-player__controls'
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Play/Pause */}
            <m.button
              data-testid='stream-video-player-toggle-play-2'
              type='button'
              className='stream-player__control-btn'
              onClick={togglePlay}
              aria-label={playerState.isPlaying ? 'Pause' : 'Play'}
            >
              {playerState.isPlaying ? (
                <PauseIcon className='stream-player__control-icon' />
              ) : (
                <PlayIcon className='stream-player__control-icon' />
              )}
            </m.button>

            {/* Volume */}
            <div className='stream-player__volume'>
              <m.button
                data-testid='stream-video-player-toggle-mute'
                type='button'
                className='stream-player__control-btn'
                onClick={toggleMute}
                aria-label={playerState.isMuted ? 'Unmute' : 'Mute'}
              >
                {playerState.isMuted ? (
                  <VolumeMutedIcon className='stream-player__control-icon' />
                ) : (
                  <VolumeHighIcon className='stream-player__control-icon' />
                )}
              </m.button>
              <m.input
                type='range'
                className='stream-player__volume-slider'
                min='0'
                max='1'
                step='0.05'
                value={playerState.isMuted ? 0 : playerState.volume}
                onChange={handleVolumeChange}
                aria-label='Volume'
              />
            </div>

            {/* Spacer */}
            <div className='stream-player__controls-spacer' />

            {/* Quality indicator */}
            <span className='stream-player__quality'>HD</span>

            {/* Fullscreen */}
            <m.button
              data-testid='stream-video-player-toggle-fullscreen'
              type='button'
              className='stream-player__control-btn'
              onClick={toggleFullscreen}
              aria-label={playerState.isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {playerState.isFullscreen ? (
                <ExitFullscreenIcon className='stream-player__control-icon' />
              ) : (
                <FullscreenIcon className='stream-player__control-icon' />
              )}
            </m.button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
