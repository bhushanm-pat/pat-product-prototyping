# Profile Gamification UX Guardrails

- Profile Me surface must read like a sweepstakes casino account sheet, not a dashboard of nested cards.
- Do not put cards inside cards on profile. Use flat rows, separators, direct actions.
- Keep horizontal gutters tight in the mock phone viewport; profile should use the brand phone width.
- Visible Me basics should include identity, album/packs/badges, one `Next up` action, achievements, account status, favorite games, and recently played.
- Empty favorite/recent states must be useful but honest: use real brand catalog suggestions, never fake saved favorites or fake recently played history.
- Loadout editor opens from quiet inline `Change`/`Done`; keep the right-side action focused on the current CTA.
- Hide zero-progress administrative loadout options unless selected or backed by real progress. Avoid rows like `Return Open`, `Pace 0/3`, `Avatar 0` by default.
- Avoid tiny game thumbnail stacks in profile rows; they add noise and are not inspectable on iPhone SE.
- Keep only one compact account-status row on Me, routing to existing Account verification flow; do not duplicate verification panels there.
- Generated showcase art exists under `public/assets/images/prototypes/profile-showcase/`; do not show it by default unless the target prototype specifically needs it.
