# Coin Drop Feature Reference

This path is kept because the local coin-drop prototype source references it.

In this mock, coin drop means a production-style manual reward that appears as an inbox notification. The local prototype mirrors the shape of that flow without calling a backend:

1. A mock reward event is created.
2. The inbox shows a `coins_drop`-style notification.
3. The user claims or dismisses it.
4. Local mock state updates.

Use the current source as the implementation reference:

| Area | Path |
| --- | --- |
| Prototype data | `src/app/data/prototypes/coinDrop.ts` |
| Inbox types | `src/app/types/inbox.ts` |
| Prototype store | `src/app/stores/features/prototypes/useCoinDropStore.ts` |

Do not add live Bloomreach, no-loss, CRM, or payment calls to this mock unless the task explicitly asks for live integration.
