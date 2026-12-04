// Why a change cannot be accepted: wheelchair securement capacity.
// Implements: specs/002-wheelchair-securement-limit FR-CR2-1 (blocked when the route impact has a
// wheelchair overflow), FR-CR2-4 (message fields), A-CR2-2 to A-CR2-4. The dispatcher's Decision
// panel and the store's rejection both use this text, so they never disagree.
// Pure functions over RouteImpact: no clock, no React (constitution Principle V).
import type { RouteImpact, StopRef } from './types';
import { fmt, fmtWindow } from './time';

export interface WheelchairBlockFact {
  label: string;
  text: string;
}

export interface WheelchairBlock {
  title: string;
  facts: WheelchairBlockFact[];
  advice: string;
}

function stopText(s: StopRef): string {
  const what = s.kind === 'pickup' ? 'pickup' : 'drop-off';
  return `${s.riderName}’s ${what} at ${s.locationLabel} (about ${fmt(s.time)})`;
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** The message for a change that FR-CR2-1 forbids, or null if the change may be accepted. */
export function wheelchairBlock(impact: RouteImpact): WheelchairBlock | null {
  const overflow = impact.wheelchairOverflow;
  if (!overflow) return null;
  const v = impact.vehicle;
  const pickup = impact.rows.find((r) => r.isRequester && r.kind === 'pickup');
  const riders = overflow.manifestWheelchairRiders;

  const where = overflow.stretches.map((s) => {
    const until = s.until ? `until ${stopText(s.until)}` : 'until the end of the run';
    const extra = s.peakWheelchairs - overflow.capacity;
    return (
      `From ${stopText(s.from)} ${until}: ${plural(s.peakWheelchairs, 'wheelchair', 'wheelchairs')} on board ` +
      `(${s.ridersOnBoard.join(', ')}), ${extra} more than the ${plural(overflow.capacity, 'position', 'positions')}`
    );
  });

  return {
    title: `Cannot accept: ${v.label} would carry more wheelchairs than it can secure`,
    facts: [
      { label: 'Vehicle', text: `${v.label} (${v.id}), run ${impact.runId}` },
      {
        label: 'Wheelchair securement capacity',
        text: plural(overflow.capacity, 'position', 'positions'),
      },
      { label: 'Trip', text: `${impact.tripId}${pickup ? ` (${pickup.riderName})` : ''}` },
      {
        label: 'Requested start',
        text:
          pickup?.windowStart != null
            ? `${fmt(pickup.windowStart)} (pickup window ${fmtWindow(pickup.windowStart)}, estimated pickup ${fmt(pickup.after)})`
            : '—',
      },
      { label: 'Origin', text: pickup?.locationLabel ?? '—' },
      {
        label: 'Wheelchair passengers on the current manifest',
        text:
          `${riders.length}${riders.length > 0 ? ` (${riders.join(', ')})` : ''}; ` +
          `at most ${overflow.manifestPeakOnBoard} on board at once`,
      },
      { label: 'Where the overflow would occur', text: where.join('. ') },
    ],
    advice: 'Decline the change with a reason, or ask the rider to choose another time.',
  };
}

/** The same message as one sentence block, for the store's error (FR-CR2-3, FR-CR2-4). */
export function wheelchairBlockText(block: WheelchairBlock): string {
  return `${block.title}. ${block.facts.map((f) => `${f.label}: ${f.text}`).join('. ')}. ${block.advice}`;
}
