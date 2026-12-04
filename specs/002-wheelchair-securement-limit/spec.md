# Feature Specification: Wheelchair Securement Limit on Accepting a Change

**Feature Branch**: `002-wheelchair-securement-limit` (directory name; work is on git branch `a4-accumulated-joe`)

**Created**: 2026-12-04

**Status**: Implemented

**Input**: Change request A4-CR-2 (Frank, dispatcher). See below.

**Baseline**: [specs/001-same-day-changes/spec.md](../001-same-day-changes/spec.md) (V2). This spec states only what changes and what must not change. Everything in the baseline still applies unless this spec amends it. IDs `FR-0nn`, `SC-0nn`, `A-n`, `G-n` and scenarios S1–S4 refer to the baseline.

## Change Request

| Field | Value |
|---|---|
| ID | A4-CR-2 |
| From | Frank, dispatcher |
| Request | "When a change would put more wheelchairs on a van than the van can tie down, the accept button works exactly as it does for a harmless change. On a busy afternoon I could click straight through without the capacity problem ever stopping me." |
| Stated reason | A van that arrives with no free securement position leaves a wheelchair rider stranded at the curb or riding unsecured. |

**Gap in the baseline**: FR-012 routes a change that exceeds capacity to the dispatcher, and FR-017/FR-028 show the overflow. But FR-018 lets the dispatcher accept any pending change, so a wheelchair overflow is only a warning. Also, the baseline's `capacityExceeded` is suppressed when the run was already over capacity before the change, so in that case a change that adds a wheelchair overflow could even be confirmed automatically (FR-011).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The dispatcher cannot accept a change that overfills the wheelchair positions (Priority: P1)

Frank opens a pending change in the dispatcher view. If accepting it would put more wheelchairs on board the van than it can secure, the Accept button is disabled. A message beside it tells him why, with the details he needs to act: vehicle, trip, how many wheelchair riders are already on the manifest, the van's securement capacity, and where on the run the overflow would happen. He can still decline the change with a reason.

**Why this priority**: it is the whole change request. A stranded or unsecured wheelchair rider is a safety failure, not a scheduling inconvenience.

**Independent Test**: with the seeded day, Janelle requests 15:15 (baseline S3). In the dispatcher view, Accept is disabled and the message is shown. Janelle requests 15:45 instead (S2), and Accept works as before.

**Acceptance Scenarios**:

1. **Given** S3 is pending (Janelle 17:00 → 15:15, Van 07, 2 securement positions), **When** Frank opens it, **Then** Accept is disabled and an error message names Van 07, trip `t-janelle-return`, the requested start 15:15 and origin Office Park, Building 4, the wheelchair passengers on the current manifest, the capacity of 2, and the overflow from Janelle's pickup (about 15:42) to Ruth P.'s drop-off (about 16:01) with 3 wheelchairs on board.
2. **Given** the same S3 change, **When** an acceptance is attempted anyway, either by forcing a click on the button with its `disabled` attribute removed in the browser or by calling the store's accept transition directly, **Then** it is not accepted: the change stays pending, the trip and the driver's manifest are unchanged, and no history record is written. The store returns the same explanation as the message.
3. **Given** S2 is pending (Janelle 17:00 → 15:45, no wheelchair overflow), **When** Frank opens it and clicks Accept, **Then** it is accepted exactly as in the baseline (FR-018, FR-022).
4. **Given** S3 is pending, **When** Frank declines it with a reason, **Then** the decline works exactly as in the baseline (FR-019).

### Edge Cases

- **Overflow already on the run**: if the run was already over its wheelchair positions before the change, and the change does not raise the count at any stop, the change is not blocked. FR-CR2-1 forbids *increasing* the count beyond capacity.
- **The run changed while the request was pending**: the check uses the impact recalculated against the current run (A-16). A change that was safe when submitted can become blocked, and the reverse.
- **Automatic decision**: a change with a wheelchair overflow is never confirmed automatically, even when the baseline's "already over capacity" rule would otherwise clear `capacityExceeded`. It is routed to the dispatcher, who can only decline it.
- **Seat overflow without wheelchair overflow**: not covered by this change request. Still a warning the dispatcher may accept, as in the baseline.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-CR2-1**: It MUST be impossible for a change to be accepted if it would increase the number of wheelchair passengers on a vehicle beyond its wheelchair securement capacity.
  The count is checked stop by stop along the run, on the impact calculated by the baseline's single impact calculation (FR-015). A stop violates the limit when, after the change, the wheelchairs on board there exceed the vehicle's securement positions **and** the count is higher than it was at that stop before the change. *Goals: G-73, G-74, G-126 · Evidence: change request A4-CR-2 (Frank); "I also keep an eye on vehicle capacity, lift equipment" (Frank 00:44:51)*
- **FR-CR2-2** (AC-1, user interface): The dispatcher's Accept control MUST be disabled for a change that FR-CR2-1 forbids. *Amends FR-018.*
- **FR-CR2-3** (AC-1, validation): The accept transition in the domain store MUST reject a change that FR-CR2-1 forbids, whatever the interface does. The rejection leaves all state unchanged: the request stays pending, and the trip, run, manifest and history are not altered. The prototype has no server, and the store is the only path that applies an acceptance, so this is its server-side validation (A-CR2-1).
- **FR-CR2-4** (AC-2): Whenever Accept is disabled under FR-CR2-2, the dispatcher MUST see an error message, announced to assistive technology, that says the change cannot be accepted because it would exceed the wheelchair securement capacity. It MUST include:
  - the vehicle identifier (and run),
  - the trip identifier, its requested start time and its origin (pickup location),
  - the number of wheelchair passengers on the current manifest (A-CR2-2),
  - the vehicle's maximum wheelchair securement capacity,
  - where on the run the overflow would occur: the stop where it starts and the stop where it ends, each with rider, location and estimated time, and the number of wheelchairs on board.
  The store's rejection (FR-CR2-3) MUST carry the same explanation.
- **FR-CR2-5**: The automatic decision MUST NOT confirm a change that FR-CR2-1 forbids. Such a change is routed to the dispatcher with reason `capacity-exceeded`. *Derived from FR-CR2-1 ("impossible"). Amends FR-011 and the `capacityExceeded` rule behind FR-012.*

### Must Not Change

- Changes without a wheelchair overflow: routing, the impact view, Accept and Decline behave exactly as in the baseline (FR-011–FR-019, FR-028).
- Declining a blocked change works as in the baseline (FR-019).
- The rider sees nothing new. The rider view shows no other rider's data (FR-008), and the rider's preview and outcomes are unchanged (FR-004, FR-005, FR-025–FR-027).
- The driver's manifest and the change history behave as in the baseline (FR-020–FR-024).
- Seat-capacity overflow remains a dispatcher judgement (see Edge Cases).
- Every existing automated test passes unchanged.

### Key Entities

- **Wheelchair overflow** (new, part of the route impact): for one change, the vehicle's securement capacity, the wheelchair riders on the current manifest, and each stretch of the run where FR-CR2-1 is violated (start stop, end stop, peak count, riders on board). Absent when there is no violation.

## Requirements Decisions

| Ref | Relationship | Decision type | What this spec does |
|---|---|---|---|
| CR2-D1 | Dispatcher control (G-73, G-74) vs wheelchair riders' safety (A4-CR-2) | **Safety prioritized** | A wheelchair overflow becomes a hard limit (FR-CR2-1). The dispatcher keeps the decision for every other kind of impact |

No goal or requirement in the baseline is removed. The goal model ([docs/models/goal_model_sprint.py](../../docs/models/goal_model_sprint.py)) is not changed by this feature. FR-CR2-1 adds a condition to G-74 ("Change applied If dispatcher accepts after seeing impact") and G-126.

## Success Criteria *(mandatory)*

- **SC-CR2-1**: In 100% of automated attempts, a change that FR-CR2-1 forbids is not applied: not through the button, not through a forced attempt on the store, and not by the automatic decision.
- **SC-CR2-2**: In 100% of cases where Accept is disabled under FR-CR2-2, the message contains every field listed in FR-CR2-4.
- **SC-CR2-3**: 100% of baseline tests pass unchanged, and a change without a wheelchair overflow (S2) is still accepted from the dispatcher view.

## Assumptions

- **A-CR2-1**: The prototype is a static single-page app with no backend (baseline plan, research R-2). "Server-side validation" in AC-1 is met by validating in the domain store's accept transition, which every acceptance passes through, independent of the button state.
- **A-CR2-2**: "Current number of wheelchair passengers on the manifest" is shown two ways: the wheelchair riders on the run's current manifest whose trips are not yet completed (count and names), and the most wheelchairs on board at once on the current manifest.
- **A-CR2-3**: The trip's "start-time" is the requested start of the new pickup window. The estimated pickup and the current window are shown as well.
- **A-CR2-4**: "Where in the trip the capacity violation would occur" is the stretch of the run from the first stop over the limit to the stop where the count returns within capacity (or "the end of the run"), with estimated times.
