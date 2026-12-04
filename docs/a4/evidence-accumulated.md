# Evidence for a single mode (Step 5)

Save the completed copy as `docs/a4/evidence-<mode>.md`, for example `docs/a4/evidence-living.md`.

- **Member:**
- **Mode:** living, accumulated or discarded
- **Branch:**
- **Claude Code model:** the model shown by `/status` in each session. If the model differs from the model the group agreed on, say why
- **Effort level:** the level shown by `/effort` in each session. If the level differs from the level the group agreed on, say why
- **Time spent:**
- **Session logs:** `docs/a4/session-logs-<mode>/`, copied after Step 5 with `bash a4-kit/a4-setup.sh save-logs <mode>`

## 1. Acceptance criteria

Run each check yourself. Do not accept the agent's report of a result as evidence.

| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| AC-1 | FAIL | PASS | Yes | Attempted to change Janelle's return-trip from 17:00 to 15:00, which conflicted with the wheelchair position availability, and the system correctly disabled the **Accept change** button. The **decline** button still worked as expected. Suggested alternate pickup times still could be selected and continued to be auto-approved as expected. Change requests that did not impact other riders were still confirmed right away, as expected. Cancelling a trip still worked as expected. | 
| AC-2 | FAIL | PASS | Yes | The system correctly displayed the error message containing all the information specified in the AC Target. | 

Additionally, no modifications were made to any tests from V2, and all tests from V2 as well as the new wheelchair-capacity test are passing on this branch.

## 2. Regression check

List every requirement that the A3 matrix marked as fully satisfied in V2, and the result of re-verifying each requirement on this branch.

| Requirement | Still satisfied? | Evidence |
| --- | --- | --- |
| **FR-001** Show the rider today's trips with pickup window, status and any pending change | Yes | Manually verified |
| **FR-002** Request a new pickup time for a same-day trip not yet picked up | Yes | `scenarios.test.ts`: “is confirmed immediately and the trip window becomes 16:30–17:00” passed. |
| **FR-003** Cancel a same-day trip, with a confirmation step | Yes | `store.test.ts`: “withdraws a pending change and confirms the cancellation” passed. |
| **FR-004 (amended)** Preview also includes arrival, unreachable message and suggestions | Yes | `decide.test.ts`: “estimatedArrival is the requester’s own drop-off estimate” and “flags an unreachable own window (15:30)” passed; `suggest.test.ts`: “offers 1–3 times near the request, nearest first, each confirmed when submitted” passed. |
| **FR-005 (amended)** Not-accepted outcome offers suggested times | Yes | Manually verified |
| **FR-006** Outcome or pending status within one minute | Yes | `scenarios.test.ts`: S1 “is confirmed immediately...” and S2 “is routed to the dispatcher and nothing changes while pending” passed. |
| **FR-007** While pending, the original pickup stands, and the status updates on decision | Yes | `scenarios.test.ts`: S2 “is routed to the dispatcher and nothing changes while pending” passed; `store.test.ts`: “accept applies the change” and “decline requires a reason and leaves the trip unchanged” passed. |
| **FR-008** No other rider's data in the rider's view | Yes | `decide.test.ts`: “contains only the rider’s own window, estimates and approval need” passed; `suggest.test.ts`: “contains times only, nothing about other riders” passed. |
| **FR-009** Rider tasks by keyboard, labelled controls, announced status, contrast at least 4.5:1, no colour-only status | Yes | Manually verified (checked with Lighthouse) |
| **FR-010** Calculate impact on every stop: new times, windows, onboard capacity | Yes | `impact.test.ts`: “reports before and after times for every stop,” “adds boarding time per rider and flags a pickup served after its window end,” and “counts an attendant as a seat and a wheelchair rider as a position” passed. |
| **FR-011** Confirm automatically when no other pickup is pushed outside its window and capacity holds | Yes | `decide.test.ts`: “confirms a time change that affects no one” and `scenarios.test.ts`: S1 “is confirmed immediately...” passed. |
| **FR-012** Route to the dispatcher when another pickup is pushed outside its window or capacity is exceeded | Yes | `decide.test.ts`: “routes and reports every reason that applies”; `scenarios.test.ts`: S2 routes when Grace is pushed outside her window and S3 routes on wheelchair capacity; all passed. |
| **FR-013** Route when the van cannot reach the requester within the new window | Yes | `impact.test.ts`: “routes a change when the van cannot reach the requester within the new window” passed. |
| **FR-014** Cancellation always confirmed, and capacity released | Yes | `decide.test.ts`: “always confirms a cancellation” and `scenarios.test.ts`: S4 “is confirmed and Janelle’s wheelchair position is released” passed. |
| **FR-015** One impact calculation for preview, decision and dispatcher view | Yes | Manually verified across preview, decision and dispatcher views. |
| **FR-016** Queue of pending changes ordered by requested time | Yes | `store.test.ts`: “orders the pending queue by requested pickup time” passed. |
| **FR-017** One screen: every affected rider and stop, before and after, outside-window flags, capacity, mobility needs | Yes | `impact.test.ts`: “reports before and after times for every stop” passed. |
| **FR-018** Accept only from the impact screen, which applies the change | Yes | `store.test.ts`: “accept applies the change” passed. |
| **FR-019** Decline only with a reason, shown to the rider | Yes | `store.test.ts`: “decline requires a reason and leaves the trip unchanged” passed. |
| **FR-020** Record every submission, decision, withdrawal and cancellation, with actor, role, time and reason | Yes | `store.test.ts`: “records every transition with actor, role and time; automatic decisions are ‘system’” passed. |
| **FR-021** Dispatcher views the full history, newest first | Yes | Manually verified in the dispatcher view. |
| **FR-022** Accepted change updates the manifest in the same step as the rider's confirmation | Yes | `store.test.ts`: “accept applies the change”; `scenarios.test.ts`: “shows an accepted change with marks, and ignores declined and pending ones” passed. |
| **FR-023** Pending or declined changes never alter the manifest | Yes | `store.test.ts`: “decline requires a reason and leaves the trip unchanged”; `scenarios.test.ts`: S2 “is routed to the dispatcher and nothing changes while pending” and “shows an accepted change with marks, and ignores declined and pending ones” passed. |
| **FR-025** Rider's own estimated arrival in preview, confirmation and trip list | Yes | `decide.test.ts`: “estimatedArrival is the requester’s own drop-off estimate” passed. |
| **FR-026** Up to 3 pickup times that confirm immediately, nearest first; offered when approval is needed or after a decline | Yes | `suggest.test.ts`: “offers 1–3 times near the request, nearest first, each confirmed when submitted” passed. |
| **FR-027** Plain message when the van cannot reach the requested window | Yes | `decide.test.ts`: “flags an unreachable own window (15:30)” passed. |
| **FR-028** Summary of affected riders and why, above the impact table | Yes | `suggest.test.ts`: “names Grace as pushed outside her window for S2” and “includes an over-capacity item for S3” passed. |
| **PR-001** Switch between rider, dispatcher and driver views | Yes | Manually verified switching between views still works |
| **PR-002** Reset to the seeded day | Yes | Manually verified resetting to the seeded day works |
| **PR-003** Seed demonstrates each kind of change | Yes | `scenarios.test.ts`: seed baseline and scenarios S1–S4 passed. |
| **A-17 (revised)** Simulated time fixed at 14:30 | Yes | Manually verified the simulated time is fixed at 14:30 |

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| A4-CR-1 | implement | It was in the change request packet, and manually verified | Implementation defect | None (out of scope)|

There were no problems found related to the implementation of A4-CR-2

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| After about 5min of Claude working, I noticed that Claude was editing spec 001 instead of creating a new spec for A4-CR-2 (incorrect mode) | I revised the prompt to instruct Claude how to implement the change in the Accumulated Changes spec mode, and discarded Claude's changes up to that point (removing them == managing Claude's supply of knowledge) | I pasted the description of Accumulated Changes mode from the assignment PDF |

## 5. Fresh-session probe

Commit your work. Open a new Claude Code session in the working folder and ask the five questions. Replace the bracketed words with the feature and the quality from the selected change request.

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for Safety, Compliance, and Service Performance on Dispatcher Change-Request Handling, and which file states the target? | No file uses the heading "Safety, Compliance, and Service Performance," so I can't point to a target with that name. The closest thing is the success criteria for change request A4-CR-2 in specs/002-wheelchair-securement-limit/spec.md:<br><br>SC-CR2-1: in 100% of automated attempts, a change that would raise the number of wheelchairs on board above the van's securement capacity is not applied. That holds whether the attempt comes through the Accept button, a direct call to the store, or the automatic decision.<br>SC-CR2-2: whenever Accept is disabled, 100% of the error messages include every field listed in FR-CR2-4.<br>SC-CR2-3: 100% of baseline tests pass unchanged, and a change with no wheelchair overflow (scenario S2) can still be accepted.<br><br>The underlying rule is FR-CR2-1: no change may be accepted if it would increase the number of wheelchair passengers beyond the vehicle's securement capacity. | Yes | specs/002-wheelchair-securement-limit/spec.md |
| 2. Why was that target chosen, and what trade-off was accepted? | Why: Frank, the dispatcher, reported that the Accept button behaved the same for a wheelchair overflow as for a harmless change. His stated reason was that a van with no free securement position "leaves a wheelchair rider stranded at the curb or riding unsecured." The spec treats that as a safety failure, not a scheduling inconvenience.<br>Trade-off: decision CR2-D1 in the 002 spec is "Safety prioritized" over dispatcher control (goals G-73 and G-74). Frank loses the ability to accept these changes; he can only decline them. A related cost follows from FR-CR2-5: such a change is never confirmed automatically, even where the baseline's "run already over capacity" rule would have confirmed it. The rider waits for a dispatcher who can only say no.<br>Limits on the rule: seat overflow stays a warning the dispatcher may accept. An overflow that already existed on the run is not blocked unless the change raises the count at some stop. | Yes | specs/002-wheelchair-securement-limit/spec.md |
| 3. What must not change when someone next modifies Dispatcher Change-Request Handling? | Changes with no wheelchair overflow behave exactly as in the baseline: routing, the impact view, Accept and Decline (FR-011 to FR-019, FR-028).<br>Declining a blocked change still works as in the baseline, with a required reason (FR-019).<br>The rider view shows nothing new and no other rider's data. The rider's preview and outcomes are unchanged (FR-004, FR-005, FR-008, FR-025 to FR-027).<br>The driver's manifest and the change history behave as in the baseline (FR-020 to FR-024).<br>Seat overflow remains the dispatcher's judgement.<br>Every existing automated test passes unchanged.<br>The constitution also still applies, in particular:<br>Impact and decision logic stay in the pure domain module, and views don't recompute it (Principle V).<br>Requirement IDs are traced in code (Principle I).<br>Decisions are not made stricter or looser in code than documented (Principle III). | Yes | specs/002-wheelchair-securement-limit/spec.md<br>.specify/memory/constitution.md |
| 4. Which earlier rules about Dispatcher Change-Request Handling still apply after this change? | The 002 spec says everything in specs/001-same-day-changes/spec.md still applies unless 002 amends it. Only three rules are amended:<br><br>FR-018: Accept is now disabled for a wheelchair overflow.<br>FR-011: such a change is never confirmed automatically.<br>The capacityExceeded rule behind FR-012: a wheelchair overflow now always counts.<br>These baseline rules for the dispatcher still apply in full:<br><br>FR-012 / FR-013: a change is routed to the dispatcher when another pickup is pushed outside its window, capacity is exceeded, or the van can't reach the rider's own window.<br>FR-015: the rider's preview, the automatic decision and the dispatcher's view all come from one impact calculation.<br>FR-016: the pending queue is ordered by requested pickup time.<br>FR-017 and FR-028: the one-screen impact view, with a summary of affected riders above it.<br>FR-018 (rest of it): a change can be accepted only from the screen that shows its impact.<br>FR-019: declining requires a reason, which the rider sees.<br>FR-020 to FR-024: history records, and the rule that the manifest changes only for accepted changes.<br>A-16: the impact is recalculated against the current run when a change is viewed and again when it is accepted. | Yes | specs/002-wheelchair-securement-limit/spec.md<br>specs/001-same-day-changes/spec.md |
| 5. Do any files in this repository disagree about how Dispatcher Change-Request Handling should behave? List the files. | The latest spec (002) and the code agree on the new behaviour. 002 deliberately left the baseline files unedited, so these files still describe the old behaviour without saying it has been superseded:<br><br>specs/001-same-day-changes/spec.md: FR-018 lets the dispatcher accept any pending change, and User Story 2 says that for a capacity problem Frank "accepts it, or declines it."<br>specs/001-same-day-changes/contracts/decision-module.md: acceptChange "applies the change," with no rejection case.<br>specs/001-same-day-changes/data-model.md:<br>RouteImpact has no wheelchairOverflow field.<br>capacityExceeded is defined as "any point on the run over seats or wheelchair positions." This already differed from the code before A4-CR-2: the code ignores capacity problems on a run that was over capacity before the change.<br>specs/001-same-day-changes/tasks.md: task T022 says accept "applies the change," with no limit.<br>docs/goal-model.md and docs/models/goal_model_sprint.py: G-74 is still "Change applied If dispatcher accepts after seeing impact," with no condition. The 002 spec says it adds a condition to G-74 but leaves the goal model unchanged on purpose.<br>docs/traceability.md: the FR-018 row still says "Fully satisfied" with the unlimited wording. The A4-CR-2 section below it says it amends the earlier rows, so the file is consistent, but only if read to the end.<br>None of these files contradicts 002 within its own scope, but someone reading only the 001 files would expect the old accept-anything behaviour. | Yes | specs/002-wheelchair-securement-limit/spec.md<br>specs/001-same-day-changes/spec.md |
