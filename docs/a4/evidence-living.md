# Evidence for a single mode (Step 5)

Save the completed copy as `docs/a4/evidence-<mode>.md`, for example `docs/a4/evidence-living.md`.

- **Member:** Joe
- **Mode:** living, accumulated or discarded
- **Branch:** a4-living-joe
- **Claude Code model:** Opus 5.5
- **Effort level:** High
- **Time spent:** ~45min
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
| A change to an already over-capacity vehicle would not be blocked unless it further increased the number of wheelchairs beyond the vehicle's securement capacity. | implement | It was found through reviewing the agent's output | Implementation defect | None (Defect accepted: if it is already impossible to create an over-capacity vehicle, the scenario in which this defect is relevant does not occur)|

There were no other problems found related to the implementation of A4-CR-2

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| About 1min in, Claude was confused by the AC that needed the server to validate changes against wheelchair securement capacity.| I needed to tell Claude that since there is no server in the prototype, the prototype satisfies the requirement that the server cannot accept changes that would exceed wheelchair securement capacity. | My own thought |

## 5. Fresh-session probe

Commit your work. Open a new Claude Code session in the working folder and ask the five questions. Replace the bracketed words with the feature and the quality from the selected change request.

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for Safety, Compliance, and Service Performance on Dispatcher Change-Request Handling, and which file states the target? | The target is **SC-011** in `specs/001-same-day-changes/spec.md:348`: *"In 100% of attempts, 0 changes that would exceed a vehicle's wheelchair securement capacity are accepted. Every such attempt in the dispatcher view shows a disabled accept button and the FR-CR2-1 AC-2 explanation. Changes within capacity are accepted exactly as before."*<br><br>It measures the requirement **FR-CR2-1** (`spec.md:276`), which has two acceptance criteria:<br>• **AC-1:** the accept button is disabled for such a change.<br>• **AC-2:** an explanation names the vehicle, the trip, the wheelchair count, the capacity, and where on the run the problem starts and ends.<br><br>Note: no file uses the label "Safety, Compliance, and Service Performance"; SC-011 is the closest target. | Yes | specs/001-same-day-changes/spec.md |
| 2. Why was that target chosen, and what trade-off was accepted? | **Why:** Frank, the dispatcher, raised change request A4-CR-2. The accept button worked the same for an unsafe change as for a harmless one: *"On a busy afternoon I could click straight through without the capacity problem ever stopping me."* The reason he gave: *"A van that arrives with no free securement position leaves a wheelchair rider stranded at the curb or riding unsecured."* The spec ties this to goals G-73, G-72 and G-75 and to his interview line at 00:50:52 about controlling vehicle capacity.<br><br>**Trade-offs:** no file states one outright. These are the ones the files imply:<br>• **The dispatcher loses discretion.** It is a hard block, not a warning. For these changes, goal G-74 ("change applied if dispatcher accepts") gets an exception, and the dispatcher can only decline.<br>• **The check runs against the run as it is at acceptance time** (assumption A-16). A change that looked safe when the screen was drawn can be refused if the run has since filled up. A change blocked earlier can be accepted once a position is freed.<br>• **Overloads that already existed are not blocked.** This is labelled Inferred: a change counts only if it pushes a stop over the limit, or raises the peak further above it.<br>• **The server-side part of AC-1 is met only because the prototype has no server.** It applies if a server is added later. | Yes | specs/001-same-day-changes/spec.md |
| 3. What must not change when someone next modifies Dispatcher Change-Request Handling? | • No change that exceeds wheelchair securement capacity can ever be accepted (SC-011).<br>• The refusal stays in the domain module: `acceptChange` in `frontend/src/domain/store.ts:258`, with the shared explanation from `describeWheelchairViolation` in `decide.ts`. Under constitution Principle V the screen must not compute this itself.<br>• The check uses the current run (A-16), and a violation always counts as capacity exceeded, so it is never confirmed automatically (FR-011).<br>• Declining still works and still needs a reason (FR-019).<br>• Changes within capacity are accepted exactly as before.<br>• The AC-2 message keeps all of its listed fields.<br>• The tests `frontend/tests/wheelchair.test.ts` and `frontend/e2e/wheelchair-capacity.spec.ts` must keep passing.<br>• The constitution's process still applies: change the spec first, and keep the requirement IDs in the code header comments. | Yes |  specs/001-same-day-changes/spec.md<br>.specify/memory/constitution.md |
| 4. Which earlier rules about Dispatcher Change-Request Handling still apply after this change? | **Deciding a change:**<br>• FR-010 to FR-013: impact calculation, automatic confirmation, and routing to the dispatcher.<br>• FR-015: one calculation shared by the rider preview, the automatic decision and the dispatcher view.<br>• A-3: "affected" means pushed outside the pickup window, or capacity exceeded.<br>• A-16: a pending change is never re-decided automatically.<br><br>**Dispatcher screens:**<br>• FR-016: the pending queue is ordered by requested pickup time.<br>• FR-017: full impact on one screen.<br>• FR-028: summary of affected riders.<br>• FR-018: accept only from the impact screen. This is now narrowed by FR-CR2-1 and by the amended scenario 4 of user story 2.<br>• FR-019: decline needs a reason.<br><br>**Records and manifest:**<br>• FR-020: every event is recorded.<br>• FR-022 and FR-023: the manifest changes only on acceptance.<br>• SC-003: no change that affects others is applied without the dispatcher.<br><br>**Decisions that stay as they were:** the C-1 compromise (unvalidated) and open questions Q-1, Q-2, Q-3 and Q-7. | Yes | specs/001-same-day-changes/spec.md |
| 5. Do any files in this repository disagree about how Dispatcher Change-Request Handling should behave? List the files. | Yes. Several files were not updated for A4-CR-2 and still describe dispatcher acceptance as unconditional:<br>• `specs/001-same-day-changes/contracts/decision-module.md:66`: `acceptChange` "recomputes impact, applies the change". It says nothing about refusing, and FR-CR2-1 is not listed.<br>• `specs/001-same-day-changes/data-model.md:146`: the state diagram shows pending → "dispatcher accepts" → confirmed with no condition.<br>• `docs/goal-model.md` and `docs/models/goal_model_sprint.py:124`: G-74 still reads "Change applied if dispatcher accepts after seeing impact". Neither file mentions A4-CR-2.<br>• `specs/001-same-day-changes/spec.md:242`: within the spec itself, FR-018 still says "Accepting applies the change". FR-CR2-1 overrides it, but FR-018 was not amended.<br>• `docs/traceability.md:144` cites goals G-73 and G-72 for FR-CR2-1, but the spec cites G-73, G-72 and G-75. The FR-018 row at line 37 is also unchanged.<br><br>These are gaps rather than contradictions:<br>• `specs/001-same-day-changes/plan.md` wasn't updated. Constitution Principle IV says changes go spec → plan → tasks → code.<br>• `specs/001-same-day-changes/analysis.md` wasn't updated.<br>• `specs/001-same-day-changes/quickstart.md` has no scenario for the disabled accept button. Its 15:15 scenario (V9) shows only the routing to the dispatcher. | Yes | specs/001-same-day-changes/*.md |
