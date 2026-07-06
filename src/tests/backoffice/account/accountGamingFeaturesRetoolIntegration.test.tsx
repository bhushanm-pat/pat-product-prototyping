import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'

import {
  AccountChainOfferInstancesList,
  AccountMetaGameInstancesList,
  AccountQuestlineInstancesList,
  AccountRandomRewardInstancesList,
  AccountXpVariantsList,
} from '@/backoffice/retool/components/account/gaming-features'
import { RetoolRuntimeProvider, type RetoolRuntimeApi } from '@/backoffice/retool/runtime/retoolRuntime'

type RetoolEvents = Record<string, (api: RetoolRuntimeApi) => void>

const BASE_ACCOUNT_STATE = {
  accountId: 42,
  isFetching: false,
  isReadOnly: false,
  errorMessage: '',
  restrictions: [],
}

function renderWithRetool(
  ui: ReactElement,
  options: {
    initialState?: Readonly<Record<string, unknown>>
    events?: RetoolEvents
  } = {},
) {
  return render(
    <RetoolRuntimeProvider initialState={{ ...BASE_ACCOUNT_STATE, ...options.initialState }} events={options.events}>
      {ui}
    </RetoolRuntimeProvider>,
  )
}

describe('account gaming Retool integrations', () => {
  it('filters random reward instances and emits the selected retract payload', async () => {
    let retractPayload: unknown
    const deleteRandomReward = vi.fn((api: RetoolRuntimeApi) => {
      retractPayload = api.getState('accountFeaturePayload')
    })

    renderWithRetool(<AccountRandomRewardInstancesList />, {
      initialState: {
        randomRewardInstances: [
          {
            id: 101,
            template_id: 7,
            template_name: 'Daily Bonus',
            status: 'assigned',
            expires_at: '2026-06-15T00:00:00.000Z',
            created_at: '2026-06-01T00:00:00.000Z',
            modified_at: '2026-06-01T00:00:00.000Z',
          },
          {
            id: 102,
            template_id: 8,
            template_name: 'VIP Chest',
            status: 'claimed',
            expires_at: '2026-06-20T00:00:00.000Z',
            created_at: '2026-06-02T00:00:00.000Z',
            modified_at: '2026-06-03T00:00:00.000Z',
          },
        ],
        rewardLogs: [
          {
            id: 'log-rr-1',
            eventType: 'CLAIMED',
            bundleName: 'VIP Chest',
            sc: 5,
            gc: 0,
            xp: 10,
            source: 'account_features',
            createdAt: '2026-06-03T00:00:00.000Z',
          },
        ],
      },
      events: { deleteRandomReward },
    })

    expect(screen.getByTestId('acc-random-reward-instances-list-title')).toHaveTextContent(
      'Account Random Reward Instances',
    )
    const rewardTable = within(screen.getByTestId('acc-features-rr-table'))
    expect(rewardTable.getByRole('row', { name: /Daily Bonus/ })).toHaveTextContent('assigned')
    expect(rewardTable.getByRole('row', { name: /VIP Chest/ })).toHaveTextContent('claimed')
    expect(screen.getByTestId('acc-features-reward-log-table')).toHaveTextContent('CLAIMED')

    fireEvent.change(screen.getByTestId('acc-features-rr-table-status'), { target: { value: 'claimed' } })

    expect(rewardTable.getByRole('row', { name: /VIP Chest/ })).toBeInTheDocument()
    expect(rewardTable.queryByRole('row', { name: /Daily Bonus/ })).not.toBeInTheDocument()

    fireEvent.click(
      within(rewardTable.getByRole('row', { name: /VIP Chest/ })).getByRole('button', {
        name: 'Retract random reward instance',
      }),
    )

    await waitFor(() => {
      expect(deleteRandomReward).toHaveBeenCalledTimes(1)
    })
    expect(retractPayload).toEqual({
      accountId: 42,
      rewardInstanceId: 102,
    })
  })

  it('ignores malformed random reward rows when retracting', () => {
    const deleteRandomReward = vi.fn()

    renderWithRetool(<AccountRandomRewardInstancesList />, {
      initialState: {
        randomRewardInstances: [
          {
            id: 'malformed',
            template_id: 9,
            template_name: 'Malformed Bonus',
            status: 'assigned',
            expires_at: '2026-06-16T00:00:00.000Z',
            created_at: '2026-06-01T00:00:00.000Z',
            modified_at: '2026-06-01T00:00:00.000Z',
          },
        ],
      },
      events: { deleteRandomReward },
    })

    fireEvent.click(
      within(screen.getByRole('row', { name: /Malformed Bonus/ })).getByRole('button', {
        name: 'Retract random reward instance',
      }),
    )

    expect(deleteRandomReward).not.toHaveBeenCalled()
  })

  it('keeps chain offer rows visible while restrictions lock all mutation controls', () => {
    renderWithRetool(<AccountChainOfferInstancesList />, {
      initialState: {
        restrictions: ['no_purchase'],
        chainOfferInstances: [
          {
            id: 301,
            code: 'co-inst-301',
            template_id: 21,
            template_name: 'Starter Chain',
            status: 'active',
            expires_at: '2026-06-21T00:00:00.000Z',
            created_at: '2026-06-04T00:00:00.000Z',
            modified_at: '2026-06-05T00:00:00.000Z',
          },
        ],
      },
    })

    expect(screen.getByTestId('acc-chain-offer-instances-list-title')).toHaveTextContent(
      'Account Chain Offer Instances',
    )
    expect(screen.getByTestId('acc-features-locked')).toHaveTextContent('Mutation locked')
    expect(screen.getByTestId('acc-features-co-create')).toBeDisabled()
    expect(screen.getByRole('row', { name: /Starter Chain/ })).toHaveTextContent('active')
    expect(screen.queryByRole('button', { name: 'Retract chain offer instance' })).not.toBeInTheDocument()
  })

  it('ignores malformed chain offer rows when retracting', () => {
    const deleteChainOffer = vi.fn()

    renderWithRetool(<AccountChainOfferInstancesList />, {
      initialState: {
        chainOfferInstances: [
          {
            id: 302,
            template_id: 22,
            template_name: 'Malformed Chain',
            status: 'active',
            expires_at: '2026-06-21T00:00:00.000Z',
            created_at: '2026-06-04T00:00:00.000Z',
            modified_at: '2026-06-05T00:00:00.000Z',
          },
        ],
      },
      events: { deleteChainOffer },
    })

    fireEvent.click(
      within(screen.getByRole('row', { name: /Malformed Chain/ })).getByRole('button', {
        name: 'Retract chain offer instance',
      }),
    )

    expect(deleteChainOffer).not.toHaveBeenCalled()
  })

  it('emits account and row questline retraction payloads', async () => {
    let retractAllPayload: unknown
    let retractPayload: unknown
    const retractAllQuestlines = vi.fn((api: RetoolRuntimeApi) => {
      retractAllPayload = api.getState('accountFeaturePayload')
    })
    const retractQuestline = vi.fn((api: RetoolRuntimeApi) => {
      retractPayload = api.getState('accountFeaturePayload')
    })

    renderWithRetool(<AccountQuestlineInstancesList />, {
      initialState: {
        questlineInstances: [
          {
            id: 401,
            questlineTemplateId: 31,
            questlineTemplateCode: 'ql-template-31',
            templateName: 'Weekly Quest',
            templateType: 'simple_quest',
            status: 'active',
            scheduledAt: '',
            expiresAt: '2026-06-22T00:00:00.000Z',
            completedAt: '',
            createdAt: '2026-06-06T00:00:00.000Z',
            modifiedAt: '2026-06-06T01:00:00.000Z',
            code: 'ql-inst-401',
          },
        ],
      },
      events: { retractAllQuestlines, retractQuestline },
    })

    expect(screen.getByTestId('acc-questline-instances-list-title')).toHaveTextContent('Account Questline Instances')
    expect(screen.getByRole('row', { name: /Weekly Quest/ })).toHaveTextContent('simple_quest')

    fireEvent.click(screen.getByTestId('acc-features-ql-retract-all'))

    await waitFor(() => {
      expect(retractAllQuestlines).toHaveBeenCalledTimes(1)
    })
    expect(retractAllPayload).toEqual({ accountId: 42 })

    fireEvent.click(
      within(screen.getByRole('row', { name: /Weekly Quest/ })).getByRole('button', {
        name: 'Retract questline instance',
      }),
    )

    await waitFor(() => {
      expect(retractQuestline).toHaveBeenCalledTimes(1)
    })
    expect(retractPayload).toEqual({ questlineInstanceCode: 'ql-inst-401' })
  })

  it('ignores malformed questline rows when retracting', () => {
    const retractQuestline = vi.fn()

    renderWithRetool(<AccountQuestlineInstancesList />, {
      initialState: {
        questlineInstances: [
          {
            id: 402,
            questlineTemplateId: 32,
            questlineTemplateCode: 'ql-template-32',
            templateName: 'Malformed Quest',
            templateType: 'simple_quest',
            status: 'active',
            scheduledAt: '',
            expiresAt: '2026-06-22T00:00:00.000Z',
            completedAt: '',
            createdAt: '2026-06-06T00:00:00.000Z',
            modifiedAt: '2026-06-06T01:00:00.000Z',
          },
        ],
      },
      events: { retractQuestline },
    })

    fireEvent.click(
      within(screen.getByRole('row', { name: /Malformed Quest/ })).getByRole('button', {
        name: 'Retract questline instance',
      }),
    )

    expect(retractQuestline).not.toHaveBeenCalled()
  })

  it('only removes assigned meta game rows with positive numeric ids', async () => {
    let deletePayload: unknown
    const deleteMetaGameInstance = vi.fn((api: RetoolRuntimeApi) => {
      deletePayload = api.getState('accountFeaturePayload')
    })

    renderWithRetool(<AccountMetaGameInstancesList />, {
      initialState: {
        metaGameInstances: [
          {
            id: 501,
            template_id: 41,
            template_name: 'Active Puzzle',
            effective_status: 'assigned',
            expires_at: '2026-06-24T00:00:00.000Z',
            created_at: '2026-06-07T00:00:00.000Z',
            modified_at: '2026-06-07T01:00:00.000Z',
          },
          {
            id: '',
            template_id: 42,
            template_name: 'Malformed Puzzle',
            effective_status: 'assigned',
            expires_at: '2026-06-24T00:00:00.000Z',
            created_at: '2026-06-07T00:00:00.000Z',
            modified_at: '2026-06-07T01:00:00.000Z',
          },
        ],
      },
      events: { deleteMetaGameInstance },
    })

    expect(screen.getByTestId('acc-meta-game-instances-list-title')).toHaveTextContent('Account Meta Game Instances')
    expect(
      within(screen.getByRole('row', { name: /Malformed Puzzle/ })).queryByRole('button', {
        name: 'Remove meta game instance',
      }),
    ).not.toBeInTheDocument()

    fireEvent.click(
      within(screen.getByRole('row', { name: /Active Puzzle/ })).getByRole('button', {
        name: 'Remove meta game instance',
      }),
    )

    await waitFor(() => {
      expect(deleteMetaGameInstance).toHaveBeenCalledTimes(1)
    })
    expect(deletePayload).toEqual({
      accountId: 42,
      instanceId: 501,
    })
  })

  it('filters XP balances, submits an add-XP payload, and requests variant logs', async () => {
    let xpPayload: unknown
    let logsParams: unknown
    const setLoyaltyXp = vi.fn((api: RetoolRuntimeApi) => {
      xpPayload = api.getState('accountFeaturePayload')
    })
    const fetchXpLogs = vi.fn((api: RetoolRuntimeApi) => {
      logsParams = api.getState('xpLogsParams')
    })

    renderWithRetool(<AccountXpVariantsList />, {
      initialState: {
        xpBalances: [
          {
            id: 77,
            display_name: 'Level Progress',
            code: 'xp_primary',
            current_xp: 120,
            active: true,
          },
          {
            id: 88,
            display_name: 'Archived XP',
            code: 'xp_archive',
            current_xp: 0,
            active: false,
          },
        ],
        xpLogs: [
          {
            id: 'xp-log-1',
            variantId: 77,
            created_at: '2026-06-07T10:00:00.000Z',
            amount: 25,
            multiplier: 1,
            type: 'ADD',
            source: 'operator',
            reference: 'manual-adjustment',
            totalCount: 1,
          },
        ],
      },
      events: { setLoyaltyXp, fetchXpLogs },
    })

    expect(screen.getByTestId('acc-xp-variants-list-title')).toHaveTextContent('Account XP Variants')
    expect(screen.getByRole('row', { name: /Level Progress/ })).toHaveTextContent('120')
    expect(screen.getByRole('row', { name: /Archived XP/ })).toHaveTextContent('false')

    fireEvent.change(screen.getByTestId('acc-features-xp-active'), { target: { value: 'true' } })

    const activeRow = screen.getByRole('row', { name: /Level Progress/ })
    expect(activeRow).toHaveTextContent('true')
    expect(screen.queryByRole('row', { name: /Archived XP/ })).not.toBeInTheDocument()

    fireEvent.click(within(activeRow).getByRole('button', { name: 'Add XP' }))

    const addDialog = await screen.findByRole('dialog', { name: 'Add XP' })
    fireEvent.change(within(addDialog).getByTestId('acc-features-xp-amount'), { target: { value: '25' } })
    fireEvent.change(within(addDialog).getByTestId('acc-features-xp-date'), { target: { value: '2026-06-07' } })
    fireEvent.click(within(addDialog).getByTestId('acc-features-xp-submit'))

    await waitFor(() => {
      expect(setLoyaltyXp).toHaveBeenCalledTimes(1)
    })
    expect(xpPayload).toEqual({
      accountId: 42,
      amount: 25,
      date: '2026-06-07',
      type: 'ADD',
      variantCode: 'xp_primary',
    })

    fireEvent.click(
      within(screen.getByRole('row', { name: /Level Progress/ })).getByRole('button', { name: 'View logs' }),
    )

    await waitFor(() => {
      expect(fetchXpLogs).toHaveBeenCalledTimes(1)
    })
    expect(logsParams).toEqual({
      variantId: '77',
      limit: 10,
      offset: 0,
      sortBy: '',
      sortDir: 'desc',
    })
    expect(await screen.findByRole('dialog', { name: 'XP logs: Level Progress' })).toHaveTextContent(
      'manual-adjustment',
    )
  })
})
