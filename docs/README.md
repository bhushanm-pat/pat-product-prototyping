# Documentation Index

Use this file to decide which docs to open. The repo has current agent guides, reference material, and historical planning notes.

## Start Here

| Need | Read |
| --- | --- |
| Run the project | [`../README.md`](../README.md) |
| File placement and domain boundaries | [`architecture.md`](architecture.md) |
| React, stores, brand slots, prototype surfaces | [`frontend.md`](frontend.md) |
| Tests and validation | [`testing.md`](testing.md) |
| Style rules that block review | [`meta/styleguide.md`](meta/styleguide.md) |
| Mock data and API-like getters | [`api.md`](api.md) |
| Types and state rules | [`database.md`](database.md) |
| Local command details | [`deployment.md`](deployment.md) |

## Doc Areas

| Area | Purpose | Notes |
| --- | --- | --- |
| [`adr/`](adr/) | Decision records | Historical records. Do not rewrite accepted decisions; add a new ADR if a decision changes. |
| [`features/`](features/) | Short reference pointers for feature prototypes | These may point to production-style concepts, not local backend code. |
| [`meta/`](meta/) | Product, monetization, and UI research | Useful for prototype ideas. Verify current external facts before relying on them. |
| [`plans/`](plans/) | Historical implementation plans | Most are not current instructions. Use current code and the guides above as source of truth. |

## Ignored Local Docs

Some local work folders may exist under `docs/prd/`, `docs/prompts/`, `docs/queries/`, or `docs/reports/`. They are gitignored and are not part of the shared repo by default.

Do not move content from ignored local folders into tracked docs unless it is still useful for the team and has been checked for stale or sensitive details.

## For AI Coding Agents

Use `AGENTS.md` or `CLAUDE.md` first. These point to the current always-loaded agent docs and the Serena memories that contain detailed examples.
