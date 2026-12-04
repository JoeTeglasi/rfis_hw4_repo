# Fault-tree analysis: wheelchair securement capacity

## Scope

**Requirement FR-CR2-1:** It is impossible for a change to be accepted if it would increase the number of wheelchair passengers on a vehicle beyond its wheelchair securement capacity.

The top event is an over-capacity change being accepted and applied. A change is over capacity if, after applying it, the wheelchair passenger count exceeds the vehicle's securement capacity at any point in the trip.

## Fault tree

```mermaid
flowchart BT
    T["An over-capacity change is accepted and applied<br/><div align='right'>E-1</div>"]
    C["The proposed change would exceed securement capacity<br/><div align='right'>E-2</div>"] --> G1{"AND"}
    A["The server accepts the over-capacity change request<br/><div align='right'>E-3</div>"] --> G1
    G1 --> T

    G4{"AND"} --> N["Normal UI-initiated acceptance succeeds<br/><div align='right'>E-4</div>"] --> G2{"OR"}
    G2 --> A
    U["Accept-change button remains enabled for the over-capacity change<br/><div align='right'>E-6</div>"] --> G4
    R["Dispatch does not realize the change would exceed capacity<br/><div align='right'>E-8</div>"] --> D["Dispatch clicks Accept-change button<br/><div align='right'>E-7</div>"] --> G4

    S2["Server accepts an over-capacity request from another or repeated path<br/><div align='right'>E-5</div>"] --> G2
```

The top event requires an over-capacity outcome and a successful acceptance path. On the normal UI path, the button remains enabled, the dispatcher clicks it, and the server accepts the submitted change. An over-capacity request accepted through another or repeated path also leads to the top event.

## Repeated fault tree with requirements

**FR-CR2-1:** It is impossible for a change to be accepted if it would increase the number of wheelchair passengers on a vehicle beyond its wheelchair securement capacity.

This repeats the event tree and shows the acceptance criteria on the blocked paths. Solid arrows show fault-tree logic; dashed arrows labeled `BLOCKED (AC-N)` show where an acceptance criterion prevents the fault path.

```mermaid
flowchart BT
    T2["An over-capacity change is accepted and applied<br/><div align='right'>E-1</div>"]
    C2["The proposed change would exceed securement capacity<br/><div align='right'>E-2</div>"] --> G12{"AND"}
    A2["The server accepts the over-capacity change request<br/><div align='right'>E-3</div>"] -. "BLOCKED (AC-1)" .-> G12
    G12 --> T2

    G42{"AND"} --> N2["Normal UI-initiated acceptance succeeds<br/><div align='right'>E-4</div>"] --> G22{"OR"}
    G22 --> A2
    U2["Accept-change button remains enabled for the over-capacity change<br/><div align='right'>E-6</div>"] -. "BLOCKED (AC-1)" .-> G42
    R2["Dispatch does not realize the change would exceed capacity<br/><div align='right'>E-8</div>"] -. "BLOCKED (AC-2)" .-> D2["Dispatch clicks Accept-change button<br/><div align='right'>E-7</div>"]
    D2 --> G42
    S22["Server accepts an over-capacity request from another or repeated path<br/><div align='right'>E-5</div>"] -. "BLOCKED (AC-1)" .-> G22
```

AC-1 blocks E-6 through the disabled button and blocks E-3 and E-5 through server validation, including requests that bypass or repeat the UI action. AC-2 blocks E-8 by showing dispatch the capacity conflict and where it occurs, so dispatch can recognize why the change must not be accepted. Together these controls break every acceptance path to E-1, provided server validation covers every path that can apply a change.

## Acceptance-criteria controls

| Fault-tree condition or related risk | Acceptance criterion | How it contributes |
| --- | --- | --- |
| Proposed change would exceed securement capacity | AC-1 | Evaluate the change's effect on wheelchair passenger counts against the vehicle's securement capacity. |
| UI allows a dispatcher to submit an over-capacity change | AC-1 | Disable the accept-change button when the change would exceed capacity, blocking the ordinary click-through path. |
| Server accepts an over-capacity change | AC-1 | Perform server-side validation and reject the change, including if the UI control is bypassed or a stale/repeated request is submitted. This closes the path that button state alone cannot guarantee. |
| Dispatcher cannot tell why the action is blocked or where the conflict occurs | AC-2 | Display a clear error whenever the button is disabled for this capacity reason. Include the vehicle and trip identifiers, start-time and origin, current wheelchair-passenger count, maximum securement capacity, and where in the trip the violation would occur. This supports understanding and correction; it is not itself a preventive control. |
| A safe change is incorrectly blocked | AC-1 boundary | Continue to allow changes that do not exceed wheelchair securement capacity, preserving existing acceptance behavior for those changes. |

## Assurance conditions

The prevention argument depends on the UI and server evaluating the same proposed trip impact and authoritative securement capacity. Server-side validation must cover every path that can accept or apply a change; otherwise, the “another or repeated path” branch remains open. Capacity must be checked throughout the trip, not only against the vehicle's total passenger count or at a single point.

AC-2 improves the explanation of a block but cannot compensate for a missing or incorrect AC-1 check. A complete validation should therefore verify both that an over-capacity change is rejected by the interface and server, and that a change within capacity remains acceptable.
