# Change request analysis (Steps 1 and 2)

Source packet and rating definitions: `specs/002-a4-change-request-analysis/spec.md`.
The A4 packet supplies these stakeholder requests and reasons; it does not provide interview
timestamps for them. Goal IDs and V2 behavior below are checked against
`docs/models/goal_model_sprint.py`, `specs/001-same-day-changes/spec.md`,
`docs/traceability.md`, `docs/evaluation-v2.md`, the implementation and its tests.

## Step 1: Analysis of each request

### A4-CR-1

| Item | Answer |
| --- | --- |
| Quality and softgoal | **Privacy/Confidentiality and Compliance.** The broad related softgoal is G-124, “Maximize reliable, compliant and cost-responsible paratransit service.” The direct privacy constraint is G-129, “Other riders' trip or mobility details disclosed to riders” (an AvoidGoal, not a SoftGoal); G-130 also limits the rider preview to her own information. The sprint model has no privacy-specific SoftGoal. |
| Obstacle | A dispatcher can enter free text as a decline reason, and the same text is stored and displayed verbatim to the requesting rider. The reason can disclose another rider's name and trip impact. |
| Likelihood | **High.** This is reproducible in normal dispatcher use: `DecisionPanel.tsx` calls the decline action with the text-area value; `store.ts` stores the trimmed value as `declineReason`; and `TripList.tsx` renders it in the rider view. `frontend/tests/store.test.ts` already uses “Grace would be late” as a decline reason. |
| Criticality | **Major.** Once another rider's identity or trip detail is shown, the privacy goal has failed and the disclosure cannot be undone. The packet also identifies a complaint and investigation consequence. |
| Classification | **Defect.** V2 FR-008 states: “The rider's view MUST NOT show any other rider's name, pickup time, address, mobility needs, or the details of why approval is needed.” FR-019 requires a decline reason to be shown to the rider, but that does not waive FR-008. The current free-text path violates the stronger privacy requirement. The A3 traceability row for FR-008 says “Fully satisfied”; the decline-reason path was not covered by that conclusion. |
| Affected artifacts | Requirements/spec: FR-008 and FR-019, and the G-129 privacy constraint. Code: `frontend/src/views/dispatcher/DecisionPanel.tsx`, `frontend/src/domain/store.ts`, and `frontend/src/views/rider/TripList.tsx` (plus any safe-reason projection/type changes). Tests: extend `frontend/tests/store.test.ts` and add a rider-view regression scenario proving an unsafe reason cannot expose another rider's identity or trip details. |
| Side effect | Restricting or generalizing decline reasons could make a decision less understandable to the requester (G-18; G-5), causing extra confusion or calls. **Likelihood: Medium; criticality: Minor.** This is an inferred trade-off; a rider-safe explanation can still state the request outcome without identifying another rider. |
| Feasible in the prototype | **Yes.** The static prototype owns both the dispatcher input and rider display, so it can demonstrate privacy-safe decline outcomes and test them with mock data. |
| Assumptions | The packet's “message” is the dispatcher-provided decline reason shown by FR-019. Any other rider's name, schedule, mobility information, or reason for being late is private under G-129/FR-008. A safe reason still needs to explain the requesting rider's own outcome. The A4 packet is the evidence for this new report; no transcript timestamp is supplied. |

### A4-CR-2

| Item | Answer |
| --- | --- |
| Quality and softgoal | **Safety/Compliance and Performance.** The related broad softgoal is G-124, “Maximize reliable, compliant and cost-responsible paratransit service.” Related goals are G-76 (capacity and mobility needs visible together), G-127 (capacity overflow routes to dispatch), and G-73 (dispatcher controls same-day changes). G-4 concerns safe boarding but is explicitly deferred from the sprint. |
| Obstacle | A change that exceeds wheelchair securement capacity is routed to the dispatcher, but the dispatcher can still accept it. The accept action applies the change even when the displayed impact reports over-capacity. |
| Likelihood | **High.** The seeded 15:15 scenario exceeds wheelchair capacity (`docs/evaluation-v2.md`, V20). `DecisionPanel.tsx` renders an enabled “Accept change” button; `acceptChange` recalculates impact but ignores the result and applies the change (`frontend/src/domain/store.ts`). |
| Criticality | **Major.** The packet says a wheelchair rider may be left at the curb or ride unsecured if no securement position is free. Under the packet's scale, that prevents safe completion of the ride. |
| Classification | **Change of intent.** V2 FR-012 promises that an over-capacity change is routed to dispatch “without applying it”; FR-018 then says: “The dispatcher MUST be able to accept a pending change only from the screen showing its impact. Accepting applies the change.” The spec requires visibility and dispatch control, but does not prohibit acceptance after the dispatcher sees an over-capacity condition. A hard stop would add a new constraint, not fix a behavior V2 currently promises. |
| Affected artifacts | Requirements/spec: FR-012, FR-017, and FR-018; document how a capacity limit interacts with G-73 dispatcher authority, G-76, and the deferred safety goal G-4 before implementation. Code: `frontend/src/domain/store.ts` (`acceptChange`), `frontend/src/views/dispatcher/DecisionPanel.tsx`, and the impact display. Tests: add an over-capacity acceptance case to `frontend/tests/store.test.ts` and verify the dispatcher UI enforces the agreed rule. |
| Side effect | A hard stop could remove dispatcher discretion when seeded or calculated capacity information is stale, or when an operational exception is authorized; that may conflict with G-73. **Likelihood: Low; criticality: Minor.** This is an inferred risk, not demonstrated by the packet or current mock-data evaluation. |
| Feasible in the prototype | **Yes.** Capacity is already calculated and displayed in the mock run, so the prototype can demonstrate and test an acceptance rule for over-capacity changes. |
| Assumptions | “More wheelchairs than the van can tie down” means the run's wheelchair-position capacity is exceeded, not only its seat capacity. The seeded capacity value is authoritative for the prototype. The request asks for a hard block, not a second-person override or exception workflow; either exception would need stakeholder clarification before requirements are finalized. |

### A4-CR-3

| Item | Answer |
| --- | --- |
| Quality and softgoal | **Accessibility** The related softgoal is G-5, “Maximize ability of riders and staff to use system independently and without confusion.” G-36 (WCAG 2.1 AA) and G-37 (rider completes trip tasks without staff help) are related goals. |
| Obstacle | The rider can use the time field by keyboard, but its native time-entry interaction may require repeated hour/minute adjustments and correction when the chosen time is wrong. The current flow has no quicker keyboard entry option. |
| Likelihood | **Medium.** V2 uses a labelled native `<input type="time">` in `frontend/src/views/rider/ChangeForm.tsx`; V2's walkthrough reports a successful keyboard-only flow, but does not measure keystrokes or evaluate the time field's efficiency. The exact native control behavior varies by browser and user setup, and the packet supplies the only report of the repeated-effort obstacle. |
| Criticality | **Minor.** Under the packet's scale, the rider can still complete the change by keyboard, but with extra effort and possible retries. The current evidence does not establish that she is unable to finish the task. |
| Classification | **Change of approach.** FR-009 promises that rider tasks “MUST be completable by keyboard alone”; the current labeled time control and V2 keyboard walkthrough support that promise. Neither FR-009 nor FR-002 promises a particular number of key presses or an especially fast time-entry method. A quicker interaction would pursue the same change-time intent by a different approach, unless a usability test shows the current control is not actually keyboard-completable for the target user. |
| Affected artifacts | Requirements/spec: FR-002 and FR-009, and any measurable usability criterion the team chooses to add. Goals: G-5, G-36, and G-37. Code: `frontend/src/views/rider/ChangeForm.tsx`; preserve `validateTimeChange` in `frontend/src/domain/store.ts`. Tests: add a keyboard-focused time-entry scenario to the browser walkthrough and regression coverage for invalid or unavailable times in `frontend/tests/store.test.ts`. |
| Side effect | A faster-entry control could make invalid or unavailable times easier to submit if it bypasses existing validation. **Likelihood: Low; criticality: Minor.** This is an inferred design risk; it is avoided if the new interaction continues to use the existing validation. |
| Feasible in the prototype | **Yes.** The time-entry interaction is part of the static rider UI and can be changed and evaluated with keyboard-only browser scenarios. |
| Assumptions | The request concerns keyboard operation of the pickup-time field, not a change to allowed pickup times or time increments. “Too many” has no numeric threshold in the packet, so no keystroke target is assumed. The user's experience should be validated in the target browser and with her assistive setup before selecting a specific interaction. |

### A4-CR-4

| Item | Answer |
| --- | --- |
| Quality and softgoal | **Performance** The related softgoal is G-3, “Reduce avoidable phone calls, call-center transactions and rider hold time”; G-1 (rider independence and certainty) is also relevant. G-151 already covers immediately confirmable alternative pickup times. |
| Obstacle | The request combines two needs. V2 already offers up to three times that confirm immediately when a time needs approval, but it does not estimate how long dispatcher approval will take. The remaining uncertainty is whether to wait for the pending decision. |
| Likelihood | **Medium.** The V2 walkthrough V16 shows a 15:45 request needing approval with 16:00, 16:05, and 16:10 alternatives offered. The feature specification FR-026 promises those alternatives. However, the pending status has no expected decision time; Q-2/O-7 in `docs/goal-model.md` remains open. |
| Criticality | **Minor.** The rider can select a suggested time and avoid waiting, or keep the pending request, but cannot make an informed wait-versus-switch decision. The request says this uncertainty can trigger a call; the current evidence does not show that the rider is unable to complete an online change. |
| Classification | **Mixed.** For “whether I should try a different time,” there is **no defect; V2 works as specified**: FR-026 states that when a time needs dispatcher approval “the system MUST offer the rider up to 3 pickup times that would be confirmed immediately,” and V16 verifies this. For “whether waiting is worthwhile,” an expected dispatcher decision time would be a **change of intent**: no V2 requirement promises a wait estimate, and Q-2/O-7 remains unresolved. |
| Affected artifacts | For a new wait estimate: add a clarified requirement and goal-model trace before implementation; review FR-005/FR-007 and G-3/G-14/G-128/G-151. Likely UI touchpoints are `frontend/src/views/rider/TripList.tsx` and `frontend/src/views/rider/ChangeForm.tsx`; the estimate's data basis and any pending-queue representation must be defined before naming final domain changes. Tests should cover both a pending request and the accuracy/limits of any estimate. Existing alternatives are implemented by `frontend/src/domain/suggest.ts` and `frontend/src/domain/projections.ts`, with coverage in `frontend/tests/suggest.test.ts`. |
| Side effect | A wait estimate without reliable service-time data could mislead the rider and undermine certainty (G-1), potentially creating more calls rather than fewer. **Likelihood: Medium; criticality: Minor.** V2 has a fixed simulated day and pending queue but no validated decision-time estimate or response-time commitment. |
| Feasible in the prototype | **Partly.** The UI can demonstrate a clearly labeled estimate using mock data, but the static prototype has no evidence-based service-time model. Q-2/O-7 must be resolved before presenting an estimate as reliable. The alternative-time portion is already feasible and implemented. |
| Assumptions | “Whether waiting is worthwhile” means an estimate of remaining time to a dispatcher decision, not a probability that the request will be accepted. The packet does not define a wait-time target or service commitment. The request's alternative-time concern is already addressed by V2 FR-026; the remaining issue is the wait estimate. |

## Step 1: Comparison of requests

| Pair | Relationship | Reason |
| --- | --- | --- |
| A4-CR-1 and A4-CR-2 | Independent | CR-1 concerns what decline information reaches a rider; CR-2 concerns whether an over-capacity change can be accepted. Both affect dispatcher decisions, but neither behavior depends on the other. |
| A4-CR-1 and A4-CR-3 | Independent | Privacy-safe decline messages and faster keyboard time entry concern separate rider interactions and can be changed independently. |
| A4-CR-1 and A4-CR-4 | Reinforcement | A useful next-step message can coexist with privacy-safe decline information: FR-026 already offers times only, and FR-008 prohibits revealing other riders' details. |
| A4-CR-2 and A4-CR-3 | Independent | A dispatcher-side capacity acceptance rule does not determine how a rider enters a time by keyboard. |
| A4-CR-2 and A4-CR-4 | Reinforcement | If capacity is the reason a requested time needs review, capacity-safe alternatives support CR-4's “try a different time” need. V2's `suggestTimes` already retains candidates only when the impact decision is immediate confirmation. |
| A4-CR-3 and A4-CR-4 | Reinforcement | A quicker keyboard time-entry flow and useful pending-change guidance both support rider self-service and the G-3 goal of reducing avoidable calls. |

## Step 2: Ranking and selection

| Rank | Request | Reason for the rank |
| --- | --- | --- |
| 1 | A4-CR-1 | A reproducible privacy leak violates explicit V2 FR-008 and the project's privacy principle. It is an existing defect, not merely a request for new behavior. |
| 2 | A4-CR-2 | The potential consequence is a wheelchair rider left without a securement position. It is serious, but a hard block would add a new rule and needs a decision about dispatcher exceptions and G-73. |
| 3 | A4-CR-3 | The obstacle can add effort and discourage independent use, but V2 currently supports keyboard completion; the packet establishes no failure to complete or measurable time threshold. |
| 4 | A4-CR-4 | A wait estimate is new, but its meaning and evidence base are undefined while Q-2/O-7 remains open. |

**Selected request:** A4-CR-2. It has a clear and serious consequence for wheelchair riders if not addressed. It is independent of the other requests, has no major side-effects, it is actually a change of intent (rather than a defect like A4-CR-1), and the solution is simple, so it deserves priority for immediate implementation.