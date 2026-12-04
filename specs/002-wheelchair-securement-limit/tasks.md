# Tasks: Wheelchair Securement Limit on Accepting a Change

**Input**: [spec.md](spec.md), [plan.md](plan.md) in `/specs/002-wheelchair-securement-limit/`

**Tests**: required. The acceptance criteria name automated tests (Playwright). Tests are written before the code they verify.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency)
- **[US1]**: User Story 1 (the only story)

## Phase 1: Setup

- [X] T001 Add `@playwright/test` as a dev dependency, install Chromium, add the `test:e2e` script in `frontend/package.json`
- [X] T002 Create `frontend/playwright.config.ts` (testDir `e2e`, Chromium, Vite dev server on a fixed port, fresh browser context per test) and add `e2e` and `playwright.config.ts` to `frontend/tsconfig.json`

## Phase 2: Foundational

- [X] T003 Add `StopRef`, `WheelchairOverflowStretch`, `WheelchairOverflow` and `RouteImpact.wheelchairOverflow` to `frontend/src/domain/types.ts` (plan: Data model)

## Phase 3: User Story 1 - The dispatcher cannot accept a change that overfills the wheelchair positions (P1) 🎯 MVP

**Goal**: FR-CR2-1 to FR-CR2-5.

**Independent Test**: spec, User Story 1, acceptance scenarios 1–4.

### Tests for User Story 1 ⚠️

- [X] T004 [P] [US1] Write `frontend/tests/securement.test.ts`: S3 (15:15) has a wheelchair overflow from Janelle's pickup to Ruth P.'s drop-off, peak 3, capacity 2, manifest riders and peak 2; S2 (15:45) and S1 (16:30) have none; a pre-existing overflow that is not increased does not block (FR-CR2-1); `capacityExceeded` is set for an overflow even when the run was already over seat capacity (FR-CR2-5); `acceptChange` rejects S3 with a message containing every FR-CR2-4 field and leaves the data unchanged (FR-CR2-3); `acceptChange` still accepts S2
- [X] T005 [P] [US1] Write `frontend/e2e/wheelchair-securement.spec.ts`: rider requests 15:15 in the UI. In the dispatcher view, Accept is disabled and the alert shows every FR-CR2-4 field (AC-2). Forcing a click with the `disabled` attribute removed does not accept the change: it stays pending, and the manifest and rider status are unchanged (AC-1; the store-level rejection itself is covered by T004, because React does not deliver a click to a button whose `disabled` prop is set). Decline still works. Rider requests 15:45: Accept is enabled, no alert, and accepting works as in the baseline (AC-1 boundary)

### Implementation for User Story 1

- [X] T006 [US1] Compute `wheelchairOverflow` in `computeImpact` and extend `capacityExceeded` in `frontend/src/domain/impact.ts` (plan: Rule; FR-CR2-1, FR-CR2-5)
- [X] T007 [US1] Create `frontend/src/domain/securement.ts` with `wheelchairBlock` and `wheelchairBlockText` (FR-CR2-4, A-CR2-2 to A-CR2-4)
- [X] T008 [US1] Reject blocked changes in `acceptChange` in `frontend/src/domain/store.ts`, with no state change (FR-CR2-3)
- [X] T009 [US1] Pass `impact` from `DispatcherView.tsx` to `DecisionPanel.tsx`. Disable Accept and render the alert, linked with `aria-describedby`. Style it in `frontend/src/styles.css` (FR-CR2-2, FR-CR2-4, Principle VI)

## Phase 4: Polish and verification

- [X] T010 Run `npm test` (all baseline tests unchanged plus the new ones), `npm run build` (typecheck) and `npm run test:e2e` (SC-CR2-1 to SC-CR2-3)
- [X] T011 [P] Add an A4-CR-2 section to `docs/traceability.md`, and the new test command to `README.md`

## Dependencies & Execution Order

- T001 → T002 → T005 (needs Playwright). T003 → T004, T006.
- T006 → T007 → T008, T009. T010 after all implementation tasks. T011 any time after T009.
- `specs/001-same-day-changes/` is not modified by any task.
