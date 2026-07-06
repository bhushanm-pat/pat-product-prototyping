# MegaBonanza questline dialog contract

Source repo: `/Volumes/Intenso/repos/frontend/web-megabonanza` delegates questline UI to `@patrianna-ui-features/quest-lines` and configures MegaBonanza overrides in `src/features/quest-lines/index.tsx` + `QuestLines.module.scss`.

Key production assets are hosted at `https://storage.googleapis.com/www.megabonanza.com/megabonanza-images/quest-lines/`:
- list / list-with-bonus header: `daily_quests.png`
- simple quest header: `break_the_piggy.png`
- failed/lost header: `sad_piggy.png`
- completed header: `quest_claimed.svg`
- entry icon: `piggy_entry_icon_small.png`
- reward icons: `GC.png`, `GC_small.png`, `SC.png`, `SC_small.png`, `free_spins.png`, `free_spins_small.png`, `random_reward.png`, `random_reward_small.png`, `free.png`

Style targets from production SCSS:
- cards/backgrounds: black `base0`, borders `base20`, 8px radius
- headers/title text: white/base100, Poppins, no letter spacing for compact MB overrides
- countdown: active yellow/accent with black text; claim/unclaimed red/pink with white text; 14px, 500, uppercase pill
- list progress bars: base40-ish track, `--gradient-loyalty-progress` yellow-to-orange fill, 4px radius, 12px/600 percentage text
- completed/claimed state: green `#1bfc84` equivalent token (`--color-questline-step-completed`), dark overlay around 55-70% black
- locked overlay: black 85%, blur 2px, white 80%, uppercase 14px/700
- action buttons: card buttons 66px x 32px on mobile; in-progress white with red text, claim red with white text, red drop shadow

Local implementation notes:
- Shared MB visual rules live in `src/app/styles/dialogs/megabonanza-questline.css` and are imported by `src/app/styles/index.css`.
- Sequential slim has component-local MB skin in `src/app/components/dialogs/SequentialSlimQuestLineDialog/SequentialSlimQuestLineDialog.css`.
- Header asset substitution is brand-only via `src/app/utils/megabonanzaQuestlineAssets.ts`; other brands keep preset images.
- `QuestlineTimer` must honor `timerLabel` (`Ends in`, `Claim by`, `Expired`) and expose state classes for brand CSS.
