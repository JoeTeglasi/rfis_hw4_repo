# Learning Log, Assignment 4

Save the completed copy as `docs/a4/learning-log-a4.md`. Write this log without AI assistance.

## 1. Change Impact and Prioritization (group)

Summarize how the group classified, analyzed and ranked the requests, and why the group selected the request it implemented. Explain the disagreement that was hardest to resolve and how the group resolved that disagreement.

The group relied on AI to assist in classification. The AI did a first-pass, and then we reviewed its output and edited it if we disagreen with any of its assessments. We agreed with the AI's ranking, with A4-CR-1 being the highest priority problem since it is a privacy violation that has already been demonstrated to occur, but since it was an implementation defect rather than a change of intent, we had to go with the next highest priority request. A4-CR-2 was the next highest priority since it was a safety issue that Frank said could likely happen (but hasn't necessarily happened yet, otherwise it would be more urgent than A4-CR-1). The other issues were usability concerns that did not warrant the same priority. There was not any disagreement within the group. There was a disagreement between the group and the AI, where the AI classified A4-CR-4 as "Mixed", where "showing no status for change requests" is not a defect, but "rider needs to know whether they should wait or call customer service" was labelled a change of intent. We resolved this by just saying it is a change of intent, because it didn't really make sense to say "no defect" when Janelle clearly wanted to know whenther she should call customer service or whether she could just wait a minute to find out if her change request was approved.

## 2. Quality Requirement and Acceptance Criteria (group)

Explain how the group got from the stakeholder's words to numbers. Discuss the assumptions and trade-offs that mattered most, and any criterion that the baseline measurement made the group revise.

The group actually translated the stakeholders words into measurable booleans rather than numbers. We understood Frank's request to mean "A change request that exceeds wheelchair securement capacity should never be accepted." We performed FTA to identify events that would lead to a violaion of this requirement, and then identified remedies that would make the violation impossible. The remedies happened to be "the button will be disabled for unacceptable change requests" and "we explain to the dispatcher why it is unacceptable." 

There were no new assumptions introduced during this process. 

The trade-offs were that the dispatcher would no longer have the same degree of control over accepting change requests, meaning that under specific circumstances, like if the vehicle capacity information was stale, or if they needed to add a rider quickly due to timing constraints and knew that they would remove a rider right after to resolve the conflict, the system would not allow it. Thus, they would need to spend time updating vehicle information or remove the conflicting rider first before they could approve the change request. 

However, by adding the error message with the details about which vehicle, its capacity, which trip, and which point of the trip has the conflict, the dispatcher is better equiped to resolve the conflict, rather than spending extra time figuring those things out. And by disabling the button for unacceptable change requests, safety and compliance are strictly enforced. And, if under V2 the driver might leave a wheelchair passenger at the curb because they lacked capacity, that is a service performance issue that is prevented by implementing A4-CR-2.

There were no criterion that the baseline measurement made the group revise.

## 3. Maintenance Mode Observations (each member)

### Living
Claude was confused by the AC that needed the server to validate changes against wheelchair securement capacity. I needed to tell Claude that since there is no server in the prototype, the prototype satisfies the requirement that the server cannot accept changes that would exceed wheelchair securement capacity.


Time spent: about 45min

### Accumulated changes
Claude started editing the spec 001 instead of creating a new spec for the A4-CR-2 changes. I needed to discard its changes and add the instruction:

```
Create a new numbered feature directory for the change request. The new spec states only what changes and what must not change, and does not restate existing behavior. Generate the plan and tasks for the new spec, and implement. Files in earlier spec directories stay byte-identical.
```

To get it to implement the CR in the Accumulated Changes mode. 

Time Spent: about 45min

### Living

#### Challenge Liv-1: No server
- What happened, and at which stage (specify, plan, implement, validate).
Stage: Specify
Details: Claude was confused by the AC-1 that needed the server to validate changes against wheelchair securement capacity. 


##### How you detected the problem.
Claude asked me about how to handle the inconsistency between the AC and the prototype implementation.

##### Whether the problem was an implementation defect, a requirements issue or a maintenance issue, and why you think so.
It was a requirements issue. I had assumed there was a server when I wrote AC-1, but the prototype does not have a server (and was not required to have one).

##### What you did in response.
I needed to tell Claude that since there is no server in the prototype, the prototype satisfies the requirement that the server cannot accept changes that would exceed wheelchair securement capacity. By framing it as "that part is already satisfied", I was avle to avoid having to revise the acceptance criteria for the spec, making them future-proof for further development (which will necessarily involve a server at some stage prior to production)

#### Checks and Validation
After Claude finished, I reviewed the diff to make sure that no tests from V2 were changed, and that only new tests were added (Claude added a new test-file, and did not change any of the existing test-files). I then ran the test suite to confirm that all previously passing tests still passed. I then ran the prototype locally and manually verified all behavior that was not ensured by the existing test suite. 

Once Claude had finished, there were actually no issues with the implementation. The Living Spec mode handled this well by making the spec for the prototype unified rather than fragmented across multiple specs, which I think is a bit easier to manage and reason about, for both humans and agents.

There were no interventions after Claude has completed the implementation. Probe results were correct. Claude consistently referred to the spec-001 and the constitution as their source of knowledge for answering the questions. The mode didn't lost much, because it instead added to the existing spec rather than replaced parts of it. However, while Claude did follow its own specify -> plan -> implement -> validate pattern, it did not modify all the speckit files for each step. It modified only the spec.md file, and left the other relevant files in a non-updated state (an inconsistency introduced because the mode requires careful maintenance of all the speckit files, and Claude lacked the ability to infer that it was supposed to maintain them based on the prompt and repo context).

### Accumulated changes

#### Challenge Acc-1
##### What happened, and at which stage (specify, plan, implement, validate).
Stage: Specify
Details: About 5min into Claude's work, I noticed that it was editing the spec 001 instead of creating a new spec for the A4-CR-2 changes (wrong spec mode)
##### How you detected the problem.
I noticed it by observing Claude's output and seeing which files it was modifying.
##### Whether the problem was an implementation defect, a requirements issue or a maintenance issue, and why you think so.
Requirements issue, because I had not given Claude the requirement to operate in an Accumulated Changes spec mode.

##### What you did in response.
I needed to discard its changes up to that point, add this instruction to the end of the prompt:

```
Create a new numbered feature directory for the change request. The new spec states only what changes and what must not change, and does not restate existing behavior. Generate the plan and tasks for the new spec, and implement. Files in earlier spec directories stay byte-identical.
```

To get it to implement the CR in the Accumulated Changes mode. 

#### Checks and Validation
After Claude finished, I reviewed the diff to make sure that no tests from V2 were changed, and that only new tests were added (Claude added a new test-file, and did not change any of the existing test-files). I then ran the test suite to confirm that all previously passing tests still passed. I then ran the prototype locally and manually verified all behavior that was not ensured by the existing test suite. 

Once Claude had finished, there were actually no issues with the implementation. The Accumulated Spec mode handled this well by making the changes to the spec clear, which is makes it easier for a human or agent to understand how the spec has evolved and what is newly introduced.

There were no interventions after Claude has completed the implementation. Probe results were correct. Claude consistently referred to the spec-001, spec-002, and the constitution as its source of knowledge for answering the questions. 

The mode preserved the existing spec, without losing anything from V2. There were no strict contradictions, but the agent did note in the Step 5 probe that the specification must be considered as a whole, and that looking at only 001 or 002 gives an incomplete picture that can be confusing (more likely confusing for an agent than for a human who understands the accumulated changes mode).


## 4. Mode Comparison (group)

| Measure | Living spec | Accumulated changes | Discarded spec |
| --- | --- | --- | --- |
| Acceptance criteria met | Yes| Yes| N/A |
| Regressions found | No | No | N/A |
| Interventions, by knowledge source | None | None | N/A |
| Maintenance issues found | Yes | None | N/A |
| Probe answers correct, out of 5 | 5 | 5 | N/A |
| Time spent | 45 | 45 | N/A |

### State which branch the group selected and why
The group selected the Accumulated changes branch because it had a nicer UI change for the error message, and we also like accumulated changes overall for its clarity on the evolution of the spec, and because it avoided maintenance issues.

### Explain which differences the group attributes to the mode and which differences could come from other causes, such as a member's prompting or run-to-run variation in the agent.
The maintenance issue is definitely due to the mode. The UI differences, and any language or phrasing differences in the spec or variable names, test names, etc are from the run-to-run variation in the agent.

## 5. Reflection (group)

### Which decisions in this assignment required human judgment rather than the agent's judgment?
- Selecting which change request to implement
- intervening when the agent was doing something wrong or asking questions about how to handle ambiguity, or otherwise guiding the agent's behavior.
- Verifying whether the implementation met the acceptance criteria
- verifying whether there were any regressions
### On each branch, where would a new teammate, or a new agent session, find the truth about how the system is supposed to behave?
- in the living spec branch, the truth would be in spec 001
- in the accumulated changes branch, the truth would be in specs 001 and 002, treated as a single specification, with any conflicts favoring whatever is written in 002 (although I don't think there are actually any conflicts)
### What will the next change request cost under each mode? What will the tenth change request cost?
- In the living spec mode, the next change request will involve updating the spec, the plan, tasks, implementation, and verificaiton. The tenth change request will cost the same. 
- In the accumulated changes mode, the next change will cost little, because it only needs to address changes to the prior spec. The tenth change would cost more, as the spec becomes more fragmented and it becomes more difficult to tell what is the current truth.
### Under what project conditions would the group choose each mode?
- for a small prototype assignment, with a small team with no turnover, the accumulated changes mode is preferred because it is cheaper up-front, and the project will not grow to the point where it starts to become costly to reason about.
- for a larger or enterprise project, with a larger and/or unstable team, the living spec mode is preferred because it keeps a single source of truth that is easier to reason about in the long-term.
### What evidence from your work would the group show management to argue for or against adopting a single mode across the company?
- We would show management how the accumulated changes mode actually performed better than the living spec mode for this assignment, since the living spec mode had a maintenance issue. So we would argue against picking just one mode for the whole company, and instead to pick the mode based on the project size/complexity, anticipated duration, team size, and team stability. That way, productivity would be maximized by avoiding the maintenance overhead of a living spec on projects that do not need it.
