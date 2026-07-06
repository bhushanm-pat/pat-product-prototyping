import {
  DEFAULT_AVATAR_ID,
  DEFAULT_AVATAR_SRC,
  findAvatarOptionById,
  useAvailableAvatarSets,
  useResolvableAvatarSets,
  type AvatarOption,
} from '@/app/data/userAvatarPresets'
import { useUserAvatarActions, useUserAvatarData } from '@/app/stores/features/useUserAvatarStore'
import { cn } from '@/app/utils/cn'
import { type HTMLAttributes, useMemo, useState } from 'react'
import { AvatarPickerModal } from './AvatarPickerModal'
import { AvatarView, type AvatarAlign } from './AvatarView'
import { m as MotionEl } from 'motion/react'

export interface AvatarEditProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Display name used for avatar alt text */
  displayName: string
  /** Whether upload controls should be shown in the modal */
  canUpload?: boolean
  /** Avatar size in px */
  size?: number
  /** Horizontal alignment in container */
  align?: AvatarAlign
}

const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read uploaded image.'))
        return
      }
      resolve(reader.result)
    }
    reader.onerror = () => {
      reject(new Error('Could not read uploaded image.'))
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Owner-facing avatar editor.
 * Shows current avatar with edit affordance and opens picker/upload modal.
 */
export function AvatarEdit({
  displayName,
  canUpload = false,
  size = 112,
  align = 'center',
  className,
  style,
  ...props
}: AvatarEditProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { selectedAvatarId, uploadedAvatars, unlockedAvatarIds } = useUserAvatarData()
  const { setSelectedAvatar, addUploadedAvatar } = useUserAvatarActions()

  const uploadedOptions = useMemo<AvatarOption[]>(
    () =>
      uploadedAvatars.map((avatar) => ({
        id: avatar.id,
        label: avatar.label,
        src: avatar.src,
      })),
    [uploadedAvatars],
  )

  // Picker shows only available packs; resolution searches the whole catalog so
  // a previously-selected avatar from a retired pack still renders.
  const pickerSets = useAvailableAvatarSets(uploadedOptions, unlockedAvatarIds)
  const resolveSets = useResolvableAvatarSets(uploadedOptions, unlockedAvatarIds)
  const activeAvatar =
    findAvatarOptionById(resolveSets, selectedAvatarId) ?? findAvatarOptionById(resolveSets, DEFAULT_AVATAR_ID)
  const activeSelectableAvatar = activeAvatar?.locked
    ? findAvatarOptionById(resolveSets, DEFAULT_AVATAR_ID)
    : activeAvatar

  const handleUploadAvatar = async (file: File): Promise<string> => {
    if (!file.type.startsWith('image/')) {
      throw new Error('Please select an image file.')
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      throw new Error('Image is too large. Max size is 5 MB.')
    }

    const dataUrl = await readFileAsDataUrl(file)
    const cleanLabel = file.name.replace(/\.[^/.]+$/, '').trim()
    const label = cleanLabel.length > 0 ? cleanLabel : 'Uploaded'
    return addUploadedAvatar({ label, src: dataUrl })
  }

  return (
    <div className={cn('pf-avatar-edit', className)} style={style} {...props}>
      <MotionEl.button
        data-testid='avatar-edit-is-modal-open'
        type='button'
        className='pf-avatar-edit__trigger'
        onClick={() => {
          setIsModalOpen(true)
        }}
        aria-label='Edit avatar'
        title='Edit avatar'
      >
        <AvatarView
          src={activeSelectableAvatar?.src ?? DEFAULT_AVATAR_SRC}
          alt={`${displayName} avatar`}
          size={size}
          align={align}
          badge={
            <span className='pf-avatar-edit__badge' aria-hidden='true'>
              <img
                src='/assets/images/icons/pencil.svg'
                alt=''
                aria-hidden='true'
                className='pf-avatar-edit__badge-icon'
              />
            </span>
          }
        />
      </MotionEl.button>

      <AvatarPickerModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
        }}
        avatarSets={pickerSets}
        currentAvatarId={activeSelectableAvatar?.id ?? DEFAULT_AVATAR_ID}
        canUpload={canUpload}
        onUploadAvatar={canUpload ? handleUploadAvatar : undefined}
        onConfirm={(avatarId) => {
          const selectedOption = findAvatarOptionById(pickerSets, avatarId)
          if (selectedOption === null || selectedOption.locked) return
          setSelectedAvatar(avatarId)
        }}
      />
    </div>
  )
}

export default AvatarEdit
