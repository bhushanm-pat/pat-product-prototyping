import { Button, Modal } from '@/app/components/ui'
import type { AvatarSet } from '@/app/data/userAvatarPresets'
import { Check, Lock } from 'lucide-react'
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react'
import { m as MotionEl } from 'motion/react'

export interface AvatarPickerModalProps {
  /** Whether modal is visible */
  isOpen: boolean
  /** Close handler */
  onClose: () => void
  /** All avatar sets available to the user */
  avatarSets: ReadonlyArray<AvatarSet>
  /** Current active avatar id */
  currentAvatarId: string
  /** Whether upload controls should be shown */
  canUpload: boolean
  /** Handles uploaded image files and returns newly created avatar id */
  onUploadAvatar?: (file: File) => Promise<string | null>
  /** Confirm selected avatar id */
  onConfirm: (avatarId: string) => void
}

/**
 * Standard PlayFame modal for selecting (and optionally uploading) avatars.
 */
export function AvatarPickerModal({
  isOpen,
  onClose,
  avatarSets,
  currentAvatarId,
  canUpload,
  onUploadAvatar,
  onConfirm,
}: AvatarPickerModalProps) {
  const [draftAvatarId, setDraftAvatarId] = useState(currentAvatarId)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const avatarCount = useMemo(
    () => avatarSets.reduce((accumulator, avatarSet) => accumulator + avatarSet.options.length, 0),
    [avatarSets],
  )
  const lockedAvatarCount = useMemo(
    () =>
      avatarSets.reduce(
        (accumulator, avatarSet) =>
          accumulator + avatarSet.options.filter((avatarOption) => avatarOption.locked === true).length,
        0,
      ),
    [avatarSets],
  )
  const draftAvatar = useMemo(
    () => avatarSets.flatMap((avatarSet) => avatarSet.options).find((option) => option.id === draftAvatarId) ?? null,
    [avatarSets, draftAvatarId],
  )
  const draftIsLocked = draftAvatar?.locked === true

  useEffect(() => {
    if (!isOpen) return
    setDraftAvatarId(currentAvatarId)
    setUploadError(null)
  }, [isOpen, currentAvatarId])

  const handleUploadButtonClick = () => {
    fileInputRef.current?.click()
  }

  const handleUploadInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!onUploadAvatar) return

    const selectedFile = event.target.files?.[0]
    event.currentTarget.value = ''
    if (!selectedFile) return

    setIsUploading(true)
    setUploadError(null)

    try {
      const newAvatarId = await onUploadAvatar(selectedFile)
      if (newAvatarId) {
        setDraftAvatarId(newAvatarId)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Avatar upload failed.'
      setUploadError(message)
    } finally {
      setIsUploading(false)
    }
  }

  const handleConfirm = () => {
    if (draftIsLocked) return
    onConfirm(draftAvatarId)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' closeOnBackdropClick closeOnEscape>
      <Modal.Content className='avatar-picker-modal__content'>
        <div className='avatar-picker-modal'>
          <div className='avatar-picker-modal__surface'>
            <Modal.Header className='avatar-picker-modal__header'>
              <h3 className='avatar-picker-modal__title'>Choose Avatar</h3>
              <p className='avatar-picker-modal__meta'>
                {avatarCount - lockedAvatarCount} available / {lockedAvatarCount} unlockable
              </p>
            </Modal.Header>

            <div className='avatar-picker-modal__body app-scrollbar-themed'>
              {canUpload && onUploadAvatar && (
                <section className='avatar-picker-modal__upload'>
                  <h4 className='avatar-picker-modal__set-title'>Upload your own</h4>
                  <Button
                    data-testid='avatar-picker-modal-upload-button-click'
                    variant='outline-muted'
                    size='sm'
                    onClick={handleUploadButtonClick}
                    disabled={isUploading}
                  >
                    {isUploading ? 'Uploading...' : 'Upload Avatar'}
                  </Button>
                  <MotionEl.input
                    ref={fileInputRef}
                    type='file'
                    accept='image/png,image/jpeg,image/webp,image/svg+xml'
                    onChange={(event) => {
                      void handleUploadInputChange(event)
                    }}
                    hidden
                  />
                  {uploadError && <p className='avatar-picker-modal__error'>{uploadError}</p>}
                </section>
              )}

              {avatarSets.map((avatarSet) => (
                <section key={avatarSet.id} className='avatar-picker-modal__set'>
                  <h4 className='avatar-picker-modal__set-title'>{avatarSet.label}</h4>

                  <div className='avatar-picker-modal__grid'>
                    {avatarSet.options.map((avatarOption) => {
                      const isDraftSelected = draftAvatarId === avatarOption.id
                      const isCurrent = currentAvatarId === avatarOption.id
                      const isLocked = avatarOption.locked === true

                      return (
                        <MotionEl.button
                          data-testid='avatar-picker-modal-draft-avatar-id'
                          key={avatarOption.id}
                          type='button'
                          onClick={() => {
                            if (isLocked) return
                            setDraftAvatarId(avatarOption.id)
                          }}
                          aria-label={
                            isLocked
                              ? `${avatarOption.label}, locked. ${avatarOption.unlockLabel ?? 'Unlock required'}`
                              : `Select ${avatarOption.label} from ${avatarSet.label}`
                          }
                          className={`avatar-picker-modal__tile ${isLocked ? 'avatar-picker-modal__tile--locked' : ''}`}
                          disabled={isLocked}
                        >
                          <div className='avatar-picker-modal__avatar-wrap'>
                            <img
                              src={avatarOption.src}
                              alt=''
                              aria-hidden='true'
                              className={`avatar-picker-modal__avatar-image ${
                                isDraftSelected
                                  ? 'avatar-picker-modal__avatar-image--selected'
                                  : isCurrent
                                    ? 'avatar-picker-modal__avatar-image--current'
                                    : ''
                              }`}
                            />
                            {isCurrent && !isDraftSelected && (
                              <span
                                className='avatar-picker-modal__marker avatar-picker-modal__marker--current'
                                aria-hidden='true'
                              >
                                <Check size={12} strokeWidth={3} />
                              </span>
                            )}
                            {isDraftSelected && (
                              <span
                                className='avatar-picker-modal__marker avatar-picker-modal__marker--selected'
                                aria-hidden='true'
                              >
                                <Check size={12} strokeWidth={3} />
                              </span>
                            )}
                            {isLocked && (
                              <span
                                className='avatar-picker-modal__marker avatar-picker-modal__marker--locked'
                                aria-hidden='true'
                              >
                                <Lock size={11} strokeWidth={2.5} />
                              </span>
                            )}
                          </div>
                          {isLocked && (
                            <span className='avatar-picker-modal__lock-label'>
                              {avatarOption.unlockLabel ?? 'Unlock required'}
                            </span>
                          )}
                        </MotionEl.button>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>

            <Modal.Footer className='avatar-picker-modal__footer'>
              <div className='avatar-picker-modal__actions'>
                <Button
                  data-testid='avatar-picker-select'
                  variant='outline-muted'
                  size='sm'
                  onClick={onClose}
                  fullWidth
                >
                  Cancel
                </Button>
                <Button
                  data-testid='avatar-picker-modal-confirm'
                  variant='action'
                  size='sm'
                  onClick={handleConfirm}
                  disabled={draftIsLocked}
                  fullWidth
                >
                  OK
                </Button>
              </div>
            </Modal.Footer>
          </div>
        </div>
      </Modal.Content>
    </Modal>
  )
}

export default AvatarPickerModal
