# MegaBonanza Feature Contracts

MegaBonanza mocks logged-in SC-mode mobile surfaces. Preserve high-value prototype entry points: lottery, chain offers, questlines, random rewards, lobby, home, and game-page feature icons.

## Game Header

`MBGameHeader` renders active `useIconSlots({ showInactive: false })` entries through `DynamicInPlayIcon`. It must expose active in-play lottery, chain offer, questline, and random reward icons alongside navigation/search/get-coins controls.

CSS must override shared button min-widths for MB header controls, or the 375px mock phone width can collapse the feature strip.

## Lobby

MegaBonanza lobby renders active feature icons via `FeatureSwimlane`; disabling loyalty UI must not remove other feature icons. Use modal/content markers in browser smoke tests for questline dialogs because historical test IDs may belong to inner links.

## Links

Do not render inert `href="#"` for MB lobby production-backed links. Use brand/category route data where available and local prototype routes for local-only categories.

Social links belong to `BrandDefinition.socialLinks`; drawer and footer social anchors read from active brand data and use `_blank` with `noopener noreferrer`.

## Loyalty

MegaBonanza uses timeboxed loyalty, not PlayFame named/permanent tiers. Use countdown/time-limited progress language and MegaPoints/MP copy where applicable. The loyalty sidebar widget and header icon should reflect progress within a timed cycle rather than permanent named-tier progression.
