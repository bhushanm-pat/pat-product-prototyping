import React, { useState } from 'react'

import { Button, EditAction, ModelBadge, Table, type ColumnConfig } from '@/backoffice/components/ui'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import { useAvatarPacks, type AvatarSetConfig } from '@/shared/gamification/avatarCatalog'
import { AvatarPackEditor } from './AvatarPackEditor'
import {
  formatAvatarPackAvailableFrom,
  getAvatarPackAvailabilityBadge,
} from '@/backoffice/components/pages/avatars/avatarsViewModel'

interface AvatarsPageProps {
  view: FeatureView
}

const COLUMNS: ColumnConfig[] = [
  { key: 'name', label: 'Display name' },
  { key: 'code', label: 'Internal name' },
  { key: 'availableFrom', label: 'Available from' },
  { key: 'avatarCount', label: 'Avatars', alignment: 'center' },
  { key: 'availability', label: 'Status', alignment: 'center' },
  { key: 'actions', label: '', sortable: false, alignment: 'right' },
]

/**
 * Backoffice Avatars page: lists all avatar packs and opens the pack editor.
 *
 * @param props - Page props (gaming feature view id)
 * @returns Avatars list + editor surface
 */
export const AvatarsPage: React.FC<AvatarsPageProps> = ({ view }) => {
  const packs = useAvatarPacks()
  const [mode, setMode] = useState<'list' | 'editor'>('list')
  const [editingCode, setEditingCode] = useState<string | null>(null)
  // Snapshot the clock once for Live/Scheduled labelling (keeps render pure).
  const [now] = useState(() => Date.now())

  if (view !== 'AvatarPacksView') return null

  const handleAdd = () => {
    setEditingCode(null)
    setMode('editor')
  }

  const handleEdit = (code: string) => {
    setEditingCode(code)
    setMode('editor')
  }

  const handleBack = () => {
    setMode('list')
    setEditingCode(null)
  }

  if (mode === 'editor') {
    const editingPack = editingCode === null ? null : (packs.find((pack) => pack.code === editingCode) ?? null)
    return <AvatarPackEditor pack={editingPack} onBack={handleBack} />
  }

  const data = packs.map((pack: AvatarSetConfig) => {
    return {
      name: pack.name,
      code: pack.code,
      availableFrom: formatAvatarPackAvailableFrom(pack.availableFrom),
      avatarCount: pack.avatars.length,
      availability: <ModelBadge badge={getAvatarPackAvailabilityBadge(pack, now)} />,
      actions: (
        <EditAction
          data-testid='avatar-pack-edit'
          onClick={() => {
            handleEdit(pack.code)
          }}
        />
      ),
    }
  })

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-lg font-semibold text-bo-text-primary'>Avatar Packs</h1>
          <p className='text-sm text-bo-text-secondary'>
            Group avatars into packs and schedule when players can use them.
          </p>
        </div>
        <Button data-testid='avatars-page-add' variant='success' onClick={handleAdd}>
          Add pack
        </Button>
      </div>

      <Table columns={COLUMNS} data={data} pageSize={10} onRefresh={() => undefined} />
    </div>
  )
}

AvatarsPage.displayName = 'AvatarsPage'

export default AvatarsPage
