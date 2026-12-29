# Production readiness repairs

Slug: `production-readiness-repairs`
Created: 2026-12-28

## Goal

Close the confirmed local release blockers for the static course demo and repeat the preparation audit.

## Context

The first audit found vulnerable development dependencies, silent overwrites between tabs, missing runtime diagnostics and PDF smoke checks that mistook Chrome's own viewer for a network request. The hosting provider is still undecided.

## Plan

- Resolve npm advisories within the current dependency families where possible.
- Reject stale browser saves while allowing the unsaved scenario to be exported.
- Show a recovery action for render failures and log fixed diagnostic codes only.
- Make the PDF network assertion distinguish actual network destinations from browser internals.
- Document and rehearse static release, rollback, backup and smoke checks, then refresh the audit.

## Acceptance Criteria

- The npm advisory report is current for the repaired lockfile.
- A second tab cannot silently overwrite a previously saved scenario, including when it imports or resets. The blocked tab can export its in-memory changes.
- A simulated render failure shows a readable recovery screen, a retry action and a fixed diagnostic code without logging the simulated private message.
- `./scripts/verify` and the main course scenario pass in a supported local browser.
- The readiness report retains the previous audit and separates local evidence from hosted checks.

## Files / Areas

Browser storage, React entry and recovery, repository verification, package lock, participant and release documentation.

## Risks

Browser locking requires a secure context and a supporting browser. The app keeps changes in memory and offers export when those conditions are absent. A previously open tab running the old build should be closed when replacing the demo.

## Handoff Notes

See the readiness report for validated local evidence and the remaining hosting decisions.
