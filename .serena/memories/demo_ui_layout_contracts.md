# Demo UI Layout Contracts

## Mobile Mock Viewport

The app runs inside a mock phone container, not the production browser viewport. Device/fixed mobile mode must keep logical phone content height even when the desktop browser is short.

Implementation points:

- `src/app/components/layout/appViewportSizing.ts` owns fixed/device sizing math.
- `src/app/components/layout/AppContainer.tsx` applies explicit `minHeight`/`minWidth` to `.app-viewport` and `.app-scaler`.
- Device mode shrinks for width constraints; height is `max(availableHeight, deviceHeight * scale)`.
- Desktop preview mode is separate and should not inherit fixed phone constraints.

When porting production mobile styles, do not rely on viewport media queries. Apply mobile styles under the mock container scope or use container queries.

## Backoffice Mode Side Panels

In backoffice mode, FE side editors are treated as absent:

- Left and right side panels render collapsed.
- Top-bar side panel toggles are disabled.
- URL `lp` and `rp` params are ignored when target mode is BO.
- FE side panel state is preserved and restored when returning to FE mode.

Related files: `src/demo-ui/components/layout/EditorLayout.tsx`, `src/demo-ui/components/layout/EditorTopBar.tsx`, `src/hooks/useUrlStateSync.ts`.
