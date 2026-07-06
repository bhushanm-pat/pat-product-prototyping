import React from 'react'

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ModelBadge,
} from '@/backoffice/components/ui'
import { getAccountLockedAvatarRows } from '@/backoffice/components/pages/account/accountAvatarViewModel'
import { useAvatarPacks } from '@/shared/gamification/avatarCatalog'
import { DEMO_PLAYER_ID, useAvatarGrantActions, useGrantedAvatarIds } from '@/shared/gamification/avatarGrants'

/**
 * Account-settings panel to unlock Locked avatars for a single player.
 *
 * Lists every Locked avatar in the catalog with its unlock state for this
 * account, and grants/revokes it via the shared grant store so the change shows
 * up immediately in the player's avatar picker. (Mock: operates on the demo
 * player; in production this is the account being viewed.)
 */
export const AccountAvatarsPage: React.FC = () => {
  const packs = useAvatarPacks()
  const granted = useGrantedAvatarIds(DEMO_PLAYER_ID)
  const { grantAvatars, revokeAvatar } = useAvatarGrantActions()

  const lockedAvatars = getAccountLockedAvatarRows(packs, granted)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Avatars</CardTitle>
        <CardDescription>Unlock locked avatars for {DEMO_PLAYER_ID}. Free avatars need no unlocking.</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-col gap-3'>
        {lockedAvatars.length === 0 ? (
          <p className='text-sm text-bo-text-muted'>No locked avatars in the catalog.</p>
        ) : (
          lockedAvatars.map((avatar) => {
            return (
              <div
                key={avatar.id}
                data-testid={`account-avatar-row-${avatar.id}`}
                className='flex items-center gap-3 rounded-md border border-bo-border-default p-3'
              >
                <div className='h-10 w-10 shrink-0 overflow-hidden rounded-md border border-bo-border-default bg-bo-bg-subtle'>
                  {avatar.src !== '' && <img src={avatar.src} alt='' className='h-full w-full object-cover' />}
                </div>
                <div className='flex-1'>
                  <div className='text-sm font-medium text-bo-text-primary'>{avatar.label}</div>
                  <div className='text-xs text-bo-text-secondary'>{avatar.packName}</div>
                </div>
                {avatar.isUnlocked ? (
                  <>
                    <ModelBadge badge={avatar.status} />
                    <Button
                      data-testid={`account-avatar-revoke-${avatar.id}`}
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        revokeAvatar(DEMO_PLAYER_ID, avatar.id)
                      }}
                    >
                      Revoke
                    </Button>
                  </>
                ) : (
                  <>
                    <ModelBadge badge={avatar.status} />
                    <Button
                      data-testid={`account-avatar-unlock-${avatar.id}`}
                      variant='primary'
                      size='sm'
                      onClick={() => {
                        grantAvatars([DEMO_PLAYER_ID], [avatar.id])
                      }}
                    >
                      Unlock
                    </Button>
                  </>
                )}
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}

AccountAvatarsPage.displayName = 'AccountAvatarsPage'

export default AccountAvatarsPage
