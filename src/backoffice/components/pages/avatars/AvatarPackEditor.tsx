import React, { useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DateTimePicker,
  Divider,
  Input,
  Select,
} from '@/backoffice/components/ui'
import {
  useAvatarPackActions,
  type AvatarCatalogEntry,
  type AvatarSetConfig,
  type AvatarUnlockMode,
} from '@/shared/gamification/avatarCatalog'
import { createTimestampId } from '@/shared/utils/ids'

const AVATAR_TYPE_OPTIONS = [
  { value: 'free', label: 'Free' },
  { value: 'locked', label: 'Locked' },
]

interface AvatarPackEditorProps {
  /** Pack to edit, or null to create a new pack. */
  pack: AvatarSetConfig | null
  /** Returns to the pack list. */
  onBack: () => void
}

/** Builds an editable draft from an existing pack or a blank new pack. */
function createDraft(pack: AvatarSetConfig | null): AvatarSetConfig {
  if (pack !== null) return { ...pack, avatars: pack.avatars.map((avatar) => ({ ...avatar })) }
  return {
    code: '',
    name: '',
    status: 'active',
    owner: 'Backoffice',
    unlockPolicy: 'Free pack configured in the backoffice.',
    description: '',
    availableFrom: '',
    modified_at: '',
    avatars: [],
  }
}

/**
 * Editor for a single avatar pack: internal name, display name, available-from
 * datetime, and its avatars. Every avatar is created with type "Free".
 *
 * @param props - Editor props
 * @returns Avatar pack editor form
 */
export const AvatarPackEditor: React.FC<AvatarPackEditorProps> = ({ pack, onBack }) => {
  const isNew = pack === null
  const { savePack, removePack } = useAvatarPackActions()
  const [draft, setDraft] = useState<AvatarSetConfig>(() => createDraft(pack))
  const [error, setError] = useState<string | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const isRetired = draft.status === 'retired'
  const isProtected = draft.protected === true

  const setField = <Key extends keyof AvatarSetConfig>(key: Key, value: AvatarSetConfig[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const addAvatar = () => {
    const avatar: AvatarCatalogEntry = {
      id: createTimestampId('avatar'),
      label: '',
      src: '',
      unlockMode: 'free',
      rewardCode: null,
    }
    setDraft((current) => ({ ...current, avatars: [...current.avatars, avatar] }))
  }

  const updateAvatar = (id: string, patch: Partial<AvatarCatalogEntry>) => {
    setDraft((current) => ({
      ...current,
      avatars: current.avatars.map((avatar) => (avatar.id === id ? { ...avatar, ...patch } : avatar)),
    }))
  }

  const removeAvatar = (id: string) => {
    setDraft((current) => ({ ...current, avatars: current.avatars.filter((avatar) => avatar.id !== id) }))
  }

  const handleSave = () => {
    const code = draft.code.trim()
    const name = draft.name.trim()
    if (code === '') {
      setError('Internal name is required.')
      return
    }
    if (name === '') {
      setError('Display name is required.')
      return
    }
    savePack({
      ...draft,
      code,
      name,
      modified_at: new Date().toISOString(),
      avatars: draft.avatars.map((avatar) => ({ ...avatar })),
    })
    onBack()
  }

  const handleRetireToggle = () => {
    savePack({ ...draft, status: isRetired ? 'active' : 'retired', modified_at: new Date().toISOString() })
    onBack()
  }

  const handleDelete = () => {
    removePack(draft.code)
    onBack()
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <Button data-testid='avatar-pack-editor-back' variant='ghost' size='sm' onClick={onBack}>
          <ArrowLeft size={16} />
          Back to packs
        </Button>
        {!isNew && isProtected && (
          <span className='text-xs text-bo-text-secondary' data-testid='avatar-pack-editor-protected-note'>
            Default pack — can&rsquo;t be retired or deleted.
          </span>
        )}
        {!isNew && !isProtected && (
          <div className='flex items-center gap-2'>
            <Button
              data-testid='avatar-pack-editor-retire'
              variant={isRetired ? 'secondary' : 'warning'}
              size='sm'
              onClick={handleRetireToggle}
            >
              {isRetired ? 'Restore pack' : 'Retire pack'}
            </Button>
            {confirmingDelete ? (
              <>
                <span className='text-xs text-bo-text-secondary'>Deletes for everyone — use Retire instead.</span>
                <Button
                  data-testid='avatar-pack-editor-delete-cancel'
                  variant='ghost'
                  size='sm'
                  onClick={() => {
                    setConfirmingDelete(false)
                  }}
                >
                  Keep
                </Button>
                <Button
                  data-testid='avatar-pack-editor-delete-confirm'
                  variant='danger'
                  size='sm'
                  onClick={handleDelete}
                >
                  Confirm delete
                </Button>
              </>
            ) : (
              <Button
                data-testid='avatar-pack-editor-delete'
                variant='ghost'
                size='sm'
                onClick={() => {
                  setConfirmingDelete(true)
                }}
              >
                <Trash2 size={14} />
                Delete
              </Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isNew ? 'New avatar pack' : `Edit “${pack.name}”`}</CardTitle>
          {!isNew && (
            <CardDescription>
              {isRetired
                ? 'Retired — hidden from new players; anyone who already selected an avatar here keeps it.'
                : 'Active — visible to players once the available-from date has passed.'}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className='flex flex-col gap-4'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <Input
              label='Internal name'
              data-testid='avatar-pack-internal-name'
              value={draft.code}
              disabled={!isNew}
              hint={isNew ? 'Stable identifier, e.g. summer-2026' : 'Internal name cannot be changed'}
              onChange={(event) => {
                setField('code', event.target.value)
              }}
            />
            <Input
              label='Display name'
              data-testid='avatar-pack-display-name'
              value={draft.name}
              onChange={(event) => {
                setField('name', event.target.value)
              }}
            />
          </div>

          <DateTimePicker
            label='Available from'
            value={draft.availableFrom}
            onChange={(value) => {
              setField('availableFrom', value)
            }}
          />
          <p className='text-xs text-bo-text-secondary'>
            Players see this pack and can pick its avatars only once server time reaches this date.
          </p>

          <Divider />

          <div className='flex items-center justify-between'>
            <span className='text-sm font-semibold text-bo-text-primary'>Avatars ({draft.avatars.length})</span>
            <Button data-testid='avatar-pack-add-avatar' variant='success' size='sm' onClick={addAvatar}>
              <Plus size={14} />
              Add avatar
            </Button>
          </div>

          {draft.avatars.length === 0 ? (
            <p className='text-sm text-bo-text-muted'>No avatars yet. Add one to get started.</p>
          ) : (
            <div className='flex flex-col gap-3'>
              {draft.avatars.map((avatar) => (
                <div key={avatar.id} className='flex items-start gap-3 rounded-md border border-bo-border-default p-3'>
                  <div className='h-12 w-12 shrink-0 overflow-hidden rounded-md border border-bo-border-default bg-bo-bg-subtle'>
                    {avatar.src !== '' && <img src={avatar.src} alt='' className='h-full w-full object-cover' />}
                  </div>
                  <div className='grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2'>
                    <Input
                      label='Image URL'
                      value={avatar.src}
                      placeholder='/assets/images/avatars/...'
                      onChange={(event) => {
                        updateAvatar(avatar.id, { src: event.target.value })
                      }}
                    />
                    <Input
                      label='Label'
                      value={avatar.label}
                      onChange={(event) => {
                        updateAvatar(avatar.id, { label: event.target.value })
                      }}
                    />
                  </div>
                  <div className='flex flex-col items-end gap-2'>
                    <Select
                      className='w-28'
                      options={AVATAR_TYPE_OPTIONS}
                      value={avatar.unlockMode === 'free' ? 'free' : 'locked'}
                      onChange={(value) => {
                        updateAvatar(avatar.id, { unlockMode: value as AvatarUnlockMode, rewardCode: null })
                      }}
                    />
                    <Button
                      aria-label='Remove avatar'
                      data-testid='avatar-pack-remove-avatar'
                      variant='ghost'
                      size='icon'
                      onClick={() => {
                        removeAvatar(avatar.id)
                      }}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {error !== null && <p className='text-sm text-bo-danger'>{error}</p>}

          <Divider />

          <div className='flex justify-end gap-2'>
            <Button data-testid='avatar-pack-editor-cancel' variant='ghost' onClick={onBack}>
              Cancel
            </Button>
            <Button data-testid='avatar-pack-editor-save' variant='primary' onClick={handleSave}>
              {isNew ? 'Create pack' : 'Save changes'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

AvatarPackEditor.displayName = 'AvatarPackEditor'
