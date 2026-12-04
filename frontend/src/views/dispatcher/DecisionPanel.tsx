// Accept, or decline with a reason, shown only beside the impact table.
// Implements: FR-018 (accept from the impact screen), FR-019 (decline requires a reason that the
// rider will see), G-74, G-146.
// A4-CR-2 (specs/002-wheelchair-securement-limit): Accept is disabled for a wheelchair securement
// overflow (FR-CR2-2), with the reason shown as an alert (FR-CR2-4). The message comes from the
// domain (securement.ts); this component holds no capacity logic (Principle V).
import { useId, useState } from 'react';
import type { ChangeRequest, RouteImpact } from '../../domain/types';
import { useAppState } from '../../state/AppState';
import { fmtWindow } from '../../domain/time';
import { wheelchairBlock } from '../../domain/securement';

export function DecisionPanel({
  request,
  impact,
  onDecided,
}: {
  request: ChangeRequest;
  /** The impact recalculated against the current run (A-16). */
  impact: RouteImpact;
  onDecided: (message: string) => void;
}) {
  const { accept, decline, data } = useAppState();
  const reasonId = useId();
  const errorId = useId();
  const blockId = useId();
  const blocked = wheelchairBlock(impact);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const riderName = data.riders[data.trips[request.tripId]!.riderId]!.name;
  const to = fmtWindow(request.requestedWindowStart ?? request.previousWindowStart);

  return (
    <div className="decision">
      <h3>Decision</h3>
      {blocked && (
        <div id={blockId} role="alert" className="block-alert" data-testid="wheelchair-block">
          <p className="block-title">
            <strong>{blocked.title}.</strong>
          </p>
          <dl className="block-facts">
            {blocked.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.text}</dd>
              </div>
            ))}
          </dl>
          <p>{blocked.advice}</p>
        </div>
      )}
      <div className="actions">
        <button
          type="button"
          disabled={Boolean(blocked)}
          aria-describedby={blocked ? blockId : undefined}
          onClick={() => {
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
