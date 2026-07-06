# Jackpota Daily Login Contract

Jackpota has a brand-owned daily-login/prize-vault view wired through the `daily-bonus-dialog` brand slot. Use Jackpota-owned assets only for this surface (`/assets/images/jackpota/daily-reward.png`, `/assets/images/jackpota/chest.png`, logo, gift/menu/currency assets). Do not use `/assets/images/jackpota/game-thumbnails/*` as Jackpota brand art: those are third-party provider game thumbnails, not Jackpota-owned character assets.

Current claim path: shop entry `JPDailyRewardEntry` opens `openDialog('dailyBonus')`; `JackpotaDailyLoginRewardDialog` claims through `performDailyClaim('jackpota')`; `resolveDailyGrants('jackpota', position)` uses `getJackpotaDailyGrants`. Bottom CTA badge follows `useDailyBonusData().canClaim`, not `useShopNewDailyReward`.

Economy: day 3 preserves prior shop promise (`200_000 GC + 1 Free SC`); day 6 is `10 Free Spins` for streak-shield Free Spins continuation; day 7 is prize chest (`800_000 GC + 5 Free SC`).