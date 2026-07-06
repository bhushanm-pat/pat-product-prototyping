# ADR: All Lint Rules Must Be Errors, Never Warnings

**Status:** Accepted
**Date:** 2026-03-20
**Context:** Vibecoding project maintained primarily by AI coding agents

## Decision

Every ESLint rule in this project is configured as `'error'`, never `'warn'`. The lint command uses `--max-warnings 0`. Rules that cannot be enforced yet are set to `'off'`, not `'warn'`.

## Problem

AI coding agents treat lint output as a binary signal: the command either exits 0 (pass) or non-zero (fail). When a rule is set to `'warn'`:

1. The agent sees lint pass (exit 0) and concludes its work is done.
2. Warnings scroll past in terminal output. No agent reads them.
3. Warning count grows unbounded because nothing enforces the threshold.
4. The rule becomes decorative — it exists in config but has zero effect on code quality.

This is not theoretical. It is the observed behavior of every AI coding agent tested against this codebase (Claude Code, Cursor, Windsurf, Copilot). Warnings are functionally identical to `'off'` in an AI-assisted workflow.

## Rationale

A lint rule has exactly three valid states in a vibecoding project:

| State | Meaning | Agent behavior |
|---|---|---|
| `'error'` | This rule is enforced. Violations fail the build. | Agent must fix violations to proceed. |
| `'off'` | This rule is not enforced. | Agent ignores it. |
| `'warn'` | **This rule is aspirational.** | Agent ignores it — identical to `'off'`. |

`'warn'` is a human-centric concept. It assumes a developer will read warnings, feel mild guilt, and eventually fix them. AI agents do not experience guilt. They experience exit codes.

## Rules

1. Every active ESLint rule MUST be set to `'error'`.
2. If a rule has too many violations to fix immediately, set it to `'off'` with a comment explaining when to re-enable it.
3. Never use `'warn'` for any rule. There is no valid use case in this project.
4. The `--max-warnings 0` flag in `package.json` is a backstop. It must not be changed.
5. When adding a new ESLint rule, either fix all existing violations first or set it to `'off'` with a migration plan.

## Consequences

- New rules require upfront investment: fix all violations before enabling.
- Some useful rules may stay `'off'` longer than in a human-maintained project.
- When a rule IS enabled, it is immediately and fully enforced.
- AI agents cannot silently degrade code quality through warning accumulation.
