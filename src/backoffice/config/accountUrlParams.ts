import {
  accountMainTabs,
  type AccountMainTab,
  type AccountMainTabUrlParam,
} from '@/backoffice/config/accountNavigation'

export const BO_ACCOUNT_TAB_PARAM_TO_TAB = Object.fromEntries(
  accountMainTabs.map((tab) => [tab.urlParam, tab.id]),
) as Record<AccountMainTabUrlParam, AccountMainTab>

const BO_ACCOUNT_TAB_TO_PARAM = Object.fromEntries(
  Object.entries(BO_ACCOUNT_TAB_PARAM_TO_TAB).map(([param, tab]) => [tab, param]),
) as Record<AccountMainTab, AccountMainTabUrlParam>

/** Returns the share URL account-tab param for a Backoffice account tab. */
export function getBoAccountTabParam(tab: AccountMainTab): AccountMainTabUrlParam {
  return BO_ACCOUNT_TAB_TO_PARAM[tab]
}
