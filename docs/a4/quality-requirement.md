# Quality requirement (Step 3)

Save the completed copy as `docs/a4/quality-requirement.md`. Each member pastes sections 1 to 3 of this file as the first message of the Claude Code session.

## 1. Selected change request

|Field | Value |
|---- | ---- |
| ID | A4-CR-2 |
|From | Frank, dispatcher |
|Request | “When a change would put more wheelchairs on a van than the van can tie down, the accept button works exactly as it does for a harmless change. On a busy afternoon I could click straight through without the capacity problem ever stopping me.” |
|Stated reason | A van that arrives with no free securement position leaves a wheelchair rider stranded at the curb or riding unsecured. |


## 2. Requirement

FR-CR2-1: It is impossible for a change to be accepted if it would increase the number of wheelchair passengers on a vehicle beyond its wheelchair securement capacity.


## 3. Acceptance criteria
    
### AC-1

- **What is measured:** allowed behavior
- **How the criterion is measured:** Automated (e.g. PlayWright). Attempt to accept a change that would exceed the wheelchair securement capacity of the vehicle and confirm that the system prevents it.
- **Target:** The system should not allow any behavior that results in the number of wheelchair passengers in a vehicle exceeding its securement capacity.
- **Minimum acceptable:** The system must disable the accept-change button when a change would exceed the wheelchair securement capacity of the vehicle, and also perform server-side validation to prevent such changes from being accepted.
- **Boundary:** All other aspects of the system. Dispatch should continue to be able to accept changes (exactly as they currently do) that do not exceed the wheelchair securement capacity.

### AC-2
- **What is measured:** feature
- **How the criterion is measured:** Automated (e.g. PlayWright). Attempt to accept a change that would exceed the wheelchair securement capacity of the vehicle and confirm that the system displays an error message explaining that the change cannot be accepted to prevent exceeding the wheelchair securement capacity.
- **Target:** The system should display an error message whenever the accept-change button is disabled to prevent exceeding the wheelchair securement capacity. It should include the vehicle identifier, the trip identifier, start-time, and origin, the current number of wheelchair passengers on the manifest, the vehicle's maximum wheelchair securement capacity, and where in the trip the capacity violation would occur if the change were accepted.
- **Minimum acceptable:** The system must display a clear and informative error message whenever the accept-change button is disabled to prevent exceeding a vehicle's the wheelchair securement capacity.
- **Boundary:** All other aspects of the system.

## 4. Supporting analysis

[Fault-tree analysis for wheelchair securement capacity](fta.md)

## 5. Assumptions

| Assumption | Reason | Evidence that would overturn the assumption |
| --- | --- | --- |

There were no assumptions.

## 6. Trade-off

Name the goal or quality that gave ground, and explain why the stakeholders involved can accept the loss.

Usability for dispatchers gave ground, because the system now implements a hard block on accepting over-capacity changes. There are limited circumstances when an over-capacity change might be necessary. Here are some examples:

- Vehicle capacity information is outdated (e.g. a broken securement station was repaired, but the system still has the old capacity recorded).

- Dispatch is trying to make an urgent change to add a passenger, they know another passenger will be removed so capacity will never be exceeded, and there are operational time constraints for adding that passenger (but not for removing the other one). 

Now, dispatchers will be slowed-down in such situations, because they will need to update the vehicle capacity or remove the other passenger before they can successfully accept the change.

However, this trade-off is needed in order to ensure compliance with the wheelchair securement regulations and to provide safe transportation and avoid situations where a wheelchair passenger is left at the curb due to over-capacity changes being accepted.

The dispatchers can accept this trade-off for a few reasons:
- These are edge cases that are not documented in any stakeholder interviews as frequent or common scenarios.
- ensuring the safety of wheelchair passengers is a top priority.
- without legal compliance, the company could face regulatory penalties and legal liabilities, which would reflect poorly on them as the dispatchers responsible for managing changes. In the worst-case scenario, the company could be shut down and they could lose their jobs.
- the system provides clear guidance and error messages, so dispatchers are informed about why a change cannot be accepted, which helps them figure out how to correct it, making their jobs easier.

## 7. Baseline on Prototype V2

Baseline checked against the deployed Prototype V2 on 2026-12-03 using the seeded Janelle
return-trip change from 17:00 to 15:15 (Run R-12, Van 07; two wheelchair positions).

| Criterion | Result on V2 | Passes? | Evidence |
| --- | --- | --- | --- |
| AC-1 | The impact screen showed 3/2 wheelchair positions, but **Accept change** remained enabled. Clicking it succeeded and updated the manifest to 15:15. V2 has no server-side acceptance path for validation. | No | [Deployed V2](https://mattezwang.github.io/rfis_hw3_repo/v2/); [S3 scenario](../../frontend/tests/scenarios.test.ts); [acceptChange](../../frontend/src/domain/store.ts); [DecisionPanel](../../frontend/src/views/dispatcher/DecisionPanel.tsx) |
| AC-2 | No blocking error was shown: the button remained enabled and acceptance succeeded. V2 shows an impact summary/table before acceptance, not the required error on a disabled button. | No | [Deployed V2](https://mattezwang.github.io/rfis_hw3_repo/v2/); [DecisionPanel](../../frontend/src/views/dispatcher/DecisionPanel.tsx); [ImpactTable](../../frontend/src/views/dispatcher/ImpactTable.tsx) |

