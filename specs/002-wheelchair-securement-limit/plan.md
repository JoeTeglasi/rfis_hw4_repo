# Implementation Plan: Wheelchair Securement Limit on Accepting a Change

**Branch**: `002-wheelchair-securement-limit` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-wheelchair-securement-limit/spec.md`

**Baseline plan**: [specs/001-same-day-changes/plan.md](../001-same-day-changes/plan.md). Architecture, stack and structure are unchanged. This plan lists only the deltas.

## Summary

Make a wheelchair securement overflow a hard limit (FR-CR2-1). The route impact gains a
`wheelchairOverflow` report, computed in the existing single impact calculation. The domain
store's `acceptChange` rejects a change that has one (FR-CR2-3). The automatic decision routes it
instead of confirming it (FR-CR2-5). The dispatcher's Decision panel disables Accept and shows a
message built from the same report (FR-CR2-2, FR-CR2-4). Playwright drives the real app to
verify AC-1 and AC-2 end to end.

## Technical Context

**Language/Version**: TypeScript (strict), unchanged

**Primary Dependencies**: unchanged at runtime. New dev dependency: `@playwright/test` (Chromium) for the browser-level acceptance tests that AC-1 and AC-2 ask for.

**Storage**: unchanged (`localStorage` key `same-day-changes:v2`). No data migration: the report is computed, not stored.

**Testing**: Vitest for the domain (`frontend/tests/`); Playwright for the acceptance criteria (`frontend/e2e/`), against the Vite dev server.

**Target Platform / Project Type**: unchanged (static single-page web app, `frontend/`).

**Constraints**: no server exists, so the store transition is the validation boundary (A-CR2-1). The baseline decision rule and every baseline test must stay unchanged (spec, Must Not Change).

## Constitution Check

| Principle | How this plan complies |
|---|---|
| I. Traceability | FR-CR2-1 to FR-CR2-5 cite goals and the change request. New and changed modules name `FR-CR2-n` in their header comments. `docs/traceability.md` gets an A4-CR-2 section |
| II. Sprint boundary | No deferred goal is implemented. The feature constrains in-scope G-74 and G-126 |
| III. Preserve conflicts | The new decision is recorded as CR2-D1 (safety prioritized). Nothing in the baseline is removed |
| IV. Spec before code | Spec 002 and this plan come before code. The baseline spec directory is left byte-identical, and 002 amends it by reference |
| V. Testable decision logic | The overflow is computed in `impact.ts` (`computeImpact`), the only calculation. The message is a pure function. Views only display it. Unit tests cover each rule |
| VI. Accessible and private | The message uses `role="alert"` and is linked to the disabled button with `aria-describedby`. Status is in text, not colour alone. The rider view is untouched |

Result: pass, no exceptions.

## Design

### Data model (additions to `frontend/src/domain/types.ts`)

```ts
interface StopRef { tripId; kind; riderName; locationLabel; time: Minutes | null }

interface WheelchairOverflowStretch {
  from: StopRef;            // first stop where on-board wheelchairs exceed capacity
  until: StopRef | null;    // stop where the count is back within capacity; null = end of run
  peakWheelchairs: number;
  ridersOnBoard: string[];  // wheelchair riders on board at the peak, after the change
}

interface WheelchairOverflow {
  capacity: number;                 // vehicle.wheelchairPositions
  manifestWheelchairRiders: string[]; // current manifest, trips not completed or cancelled (A-CR2-2)
  manifestPeakOnBoard: number;      // most on board at once on the current manifest (A-CR2-2)
  stretches: WheelchairOverflowStretch[]; // at least one
}

RouteImpact.wheelchairOverflow: WheelchairOverflow | null   // new field
```

### Rule (in `computeImpact`)

1. Walk the "after" stops in order, skipping cancelled stops. Track the wheelchair riders on board.
2. A stretch is a maximal run of stops with on-board wheelchairs > capacity.
3. Keep a stretch only if at least one of its stops has a higher count than the same stop (trip and kind) had before the change (0 if absent). This is the "increase" in FR-CR2-1, so a pre-existing overflow that is not made worse is ignored.
4. `wheelchairOverflow` is null when no stretch is kept.
5. `capacityExceeded` becomes `(baseline rule) || wheelchairOverflow !== null` (FR-CR2-5). `decideChange` is unchanged, so such a change is routed with `capacity-exceeded`.

### Contract changes

| Function | Change |
|---|---|
| `computeImpact` (`impact.ts`) | Adds `wheelchairOverflow`; `capacityExceeded` also true when it is set |
| `wheelchairBlock(impact)` (new, `securement.ts`) | Returns `null`, or a message `{ title, facts: {label, text}[], advice }` covering every FR-CR2-4 field |
| `wheelchairBlockText(block)` (new, `securement.ts`) | The same message as one string, for the store's error |
| `acceptChange` (`store.ts`) | Recomputes the impact (as before, A-16). If `wheelchairBlock` is non-null, returns `{ ok: false, error }` with no state change |
| `DecisionPanel` (`views/dispatcher/`) | Receives the current `impact`. If blocked: Accept `disabled`, `aria-describedby` → alert with the message. Decline unchanged |

## Project Structure

### Documentation (this feature)

```text
specs/002-wheelchair-securement-limit/
├── spec.md
├── plan.md     # this file
└── tasks.md
```

### Source Code (changed or new)

```text
frontend/
├── package.json                    # + @playwright/test, "test:e2e" script
├── playwright.config.ts            # new: Chromium, Vite dev server on a fixed port
├── tsconfig.json                   # include e2e/ and playwright.config.ts in typecheck
├── e2e/wheelchair-securement.spec.ts       # new: AC-1, AC-2 in the browser
├── src/domain/types.ts             # + StopRef, WheelchairOverflowStretch, WheelchairOverflow
├── src/domain/impact.ts            # + wheelchair overflow in computeImpact
├── src/domain/securement.ts        # new: message for a blocked change
├── src/domain/store.ts             # acceptChange validation
├── src/views/dispatcher/DecisionPanel.tsx   # disabled Accept + alert
├── src/views/dispatcher/DispatcherView.tsx  # pass impact to DecisionPanel
├── src/styles.css                  # alert styling
└── tests/securement.test.ts        # new: domain and store tests
```

**Structure Decision**: unchanged single frontend project. Vitest keeps `tests/**/*.test.ts`. Playwright uses `e2e/*.spec.ts`, so the two runners never pick up each other's files.

## Complexity Tracking

None. One new dev dependency, justified by the acceptance criteria's measurement method.
