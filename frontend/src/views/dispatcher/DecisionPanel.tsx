// Accept, or decline with a reason, shown only beside the impact table.
// Implements: FR-018 (accept from the impact screen), FR-019 (decline requires a reason that the
// rider will see), G-74, G-146.
// A4-CR-2: FR-CR2-1 AC-1 (accept disabled when wheelchair securement capacity would be exceeded)
// and AC-2 (the explanation, worded by the domain module).
import { useId, useState } from 'react';
import type { ChangeRequest, RouteImpact } from '../../domain/types';
import { describeWheelchairViolation } from '../../domain/decide';
import { useAppState } from '../../state/AppState';
import { fmtWindow } from '../../domain/time';

export function DecisionPanel({
  request,
  impact,
  onDecided,
}: {
  request: ChangeRequest;
  impact: RouteImpact;
  onDecided: (message: string) => void;
}) {
  const { accept, decline, data } = useAppState();
  const reasonId = useId();
  const errorId = useId();
  const blockedId = useId();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const riderName = data.riders[data.trips[request.tripId]!.riderId]!.name;
  const to = fmtWindow(request.requestedWindowStart ?? request.previousWindowStart);
  // Impact is recalculated against the current run on every render (A-16).
  const blocked = impact.wheelchairViolation ? describeWheelchairViolation(impact.wheelchairViolation) : null;

  return (
    <div className="decision">
      <h3>Decision</h3>
      {blocked && (
        <div id={blockedId} className="blocked" role="alert">
          <p className="blocked-headline">{blocked.headline}</p>
          <ul>
            {blocked.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p>Decline the change with a reason below. It can be accepted once a wheelchair position is free.</p>
        </div>
      )}
      <div className="actions">
        <button
          type="button"
          disabled={Boolean(blocked)}
          aria-describedby={blocked ? blockedId : undefined}
          onClick={() => {
            if (blocked) return;
            const r = accept(request.id);
            if (r.ok) onDecided(`Accepted: ${riderName}'s pickup is now ${to}. The driver's manifest is updated.`);
            else setError(r.error);
          }}
        >
          Accept change
        </button>
      </div>
      <form
        className="decline-form"
        onSubmit={(e) => {
          e.preventDefault();
          const r = decline(request.id, reason);
          if (r.ok) onDecided(`Declined: ${riderName} has been told why. Their pickup stays ${fmtWindow(request.previousWindowStart)}.`);
          else setError(r.error);
        }}
      >
        <label htmlFor={reasonId}>Reason for declining (shown to the rider)</label>
        <textarea
          id={reasonId}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={Boolean(error)}
        />
        {error && (
          <p id={errorId} className="field-error">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="danger">
            Decline change
          </button>
        </div>
      </form>
    </div>
  );
}
