// Decision rule for a same-day change: confirm automatically or route to the dispatcher.
// Implements: FR-011 (confirm when no one else is affected), FR-012 (route when another pickup
// is pushed outside its window or capacity is exceeded), FR-013 (route when the requester's own
// window is unreachable), FR-014 (cancellations always confirm), A-3, A-4, A-10.
// Resolves conflict C-1 as specified (spec.md, Requirements Decisions).
// A4-CR-2: FR-CR2-1 AC-2 (explanation of a wheelchair securement violation).
import type { Decision, DecisionReason, RouteImpact, StopRef, WheelchairViolation } from './types';
import { fmt, fmtWindow } from './time';

type DecisionInput = Pick<
  RouteImpact,
  'requestKind' | 'othersOutsideWindow' | 'capacityExceeded' | 'requesterOutsideWindow'
>;

export function decideChange(impact: DecisionInput): {
  decision: Decision;
  reasons: DecisionReason[];
} {
  if (impact.requestKind === 'cancel') return { decision: 'confirm', reasons: [] };

  const reasons: DecisionReason[] = [];
  if (impact.othersOutsideWindow.length > 0) reasons.push('other-pickup-outside-window');
  if (impact.capacityExceeded) reasons.push('capacity-exceeded');
  if (impact.requesterOutsideWindow) reasons.push('requester-window-unreachable');

  return { decision: reasons.length > 0 ? 'route-to-dispatcher' : 'confirm', reasons };
}

/** Wording for the dispatcher only. The rider is told just that approval is needed (FR-008). */
export const REASON_TEXT: Record<DecisionReason, string> = {
  'other-pickup-outside-window': "Pushes another rider's pickup outside their window",
  'capacity-exceeded': 'Exceeds the van’s seat or wheelchair capacity',
  'requester-window-unreachable': 'The van cannot reach this rider within the new window',
};

/** A4-CR-2: wording of a wheelchair securement violation, shared by the screen and the store. */
export interface WheelchairViolationText {
  headline: string;
  details: string[];
}

function stopText(s: StopRef): string {
  const kind = s.kind === 'pickup' ? 'pickup' : 'drop-off';
  return `${s.riderName}’s ${kind} at ${s.locationLabel} (about ${fmt(s.time)})`;
}

/** Ends with one full stop, even when the text already ends with an initial ("Luis M."). */
function sentence(s: string): string {
  return s.endsWith('.') ? s : `${s}.`;
}

function riders(n: number): string {
  return `${n} wheelchair rider${n === 1 ? '' : 's'}`;
}

/**
 * Explains why a change cannot be accepted (FR-CR2-1, AC-2): the vehicle, the trip (identifier,
 * requested start time, origin), the wheelchair riders on the current manifest, the vehicle's
 * securement capacity, and where on the run the violation would begin and end. Dispatcher only.
 */
export function describeWheelchairViolation(v: WheelchairViolation): WheelchairViolationText {
  const over = v.peakOnboardAfter - v.capacity;
  const requested = v.requestedWindowStart === null ? '—' : fmtWindow(v.requestedWindowStart);
  return {
    headline:
      `This change cannot be accepted: ${v.vehicleLabel} would carry ${riders(v.peakOnboardAfter)} at once, ` +
      `but has only ${v.capacity} wheelchair securement position${v.capacity === 1 ? '' : 's'}. ` +
      `${over === 1 ? 'One rider' : `${over} riders`} would have no free securement position.`,
    details: [
      `Vehicle: ${v.vehicleLabel} (${v.vehicleId}), maximum ${v.capacity} wheelchair securement position${v.capacity === 1 ? '' : 's'}.`,
      `Trip: ${v.tripId} (${v.riderName}), requested start ${requested} (now ${fmtWindow(v.currentWindowStart)}), origin ${v.originLabel}.`,
      `Current manifest: ${riders(v.manifestWheelchairRiders)} on this run, at most ${v.peakOnboardNow} on board at once.`,
      `If accepted: ${v.peakOnboardAfter} on board at once, ${over} more than the van can secure.`,
      `Where: from ${stopText(v.startsAt)} until ${v.endsAt ? stopText(v.endsAt) : 'the end of the run'}.`,
      sentence(`Wheelchair riders on board at that point: ${v.ridersOnBoard.join(', ')}`),
    ],
  };
}

/** The same explanation as one string, for the store's error result. */
export function wheelchairViolationMessage(v: WheelchairViolation): string {
  const t = describeWheelchairViolation(v);
  return [t.headline, ...t.details].join(' ');
}
