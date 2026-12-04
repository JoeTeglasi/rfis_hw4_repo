// A4-CR-2: wheelchair securement limit (specs/002-wheelchair-securement-limit).
// T004: FR-CR2-1 (overflow rule), FR-CR2-3 (store rejects, nothing changes), FR-CR2-4 (message
// fields), FR-CR2-5 (never confirmed automatically), SC-CR2-1 to SC-CR2-3.
import { describe, expect, it } from 'vitest';
import { createSeed, DISPATCHER_NAME, JANELLE_RETURN_TRIP } from '../src/domain/seed';
import { computeImpact } from '../src/domain/impact';
import { acceptChange, currentImpact, pendingQueue, submitTimeChange } from '../src/domain/store';
import { wheelchairBlock, wheelchairBlockText } from '../src/domain/securement';
import { toManifestView } from '../src/domain/projections';
import { hm } from '../src/domain/time';
import type { AppData, Vehicle } from '../src/domain/types';

const NOW = hm(14, 30);

function ok<T>(r: { ok: true; value: T } | { ok: false; error: string }): T {
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

function janelleAt(data: AppData, h: number, m: number) {
  return computeImpact({ tripId: JANELLE_RETURN_TRIP, kind: 'time-change', newWindowStart: hm(h, m) }, data);
}

function withVan07(changes: Partial<Vehicle>): AppData {
  const data = createSeed();
  data.vehicles['v-07'] = { ...data.vehicles['v-07']!, ...changes };
  return data;
}

describe('wheelchair overflow in the route impact (FR-CR2-1)', () => {
  it('S3 (15:15) overfills Van 07 from Janelle’s pickup to Ruth’s drop-off', () => {
    const o = janelleAt(createSeed(), 15, 15).wheelchairOverflow;
    expect(o).not.toBeNull();
    expect(o!.capacity).toBe(2);
    expect(o!.manifestWheelchairRiders).toEqual(['Ruth P.', 'Luis M.', 'Janelle', 'Mei L.']);
    expect(o!.manifestPeakOnBoard).toBe(2);
    expect(o!.stretches).toHaveLength(1);
    const s = o!.stretches[0]!;
    expect(s.from).toMatchObject({ tripId: JANELLE_RETURN_TRIP, kind: 'pickup', locationLabel: 'Office Park, Building 4', time: hm(15, 42) });
    expect(s.until).toMatchObject({ tripId: 't-ruth', kind: 'dropoff', riderName: 'Ruth P.', time: hm(16, 1) });
    expect(s.peakWheelchairs).toBe(3);
    expect(s.ridersOnBoard).toEqual(['Ruth P.', 'Luis M.', 'Janelle']);
  });

  it('S1 (16:30) and S2 (15:45) have no wheelchair overflow', () => {
    expect(janelleAt(createSeed(), 16, 30).wheelchairOverflow).toBeNull();
    expect(janelleAt(createSeed(), 15, 45).wheelchairOverflow).toBeNull();
    expect(wheelchairBlock(janelleAt(createSeed(), 15, 45))).toBeNull();
  });

  it('ignores an overflow already on the run that the change does not make worse', () => {
    // With 1 position, Ruth and Luis already overlap (2 on board) before any change.
    const data = withVan07({ wheelchairPositions: 1 });
    const impact = janelleAt(data, 16, 30);
    expect(impact.rows.some((r) => r.onboardWheelchairsAfter > 1)).toBe(true);
    expect(impact.wheelchairOverflow).toBeNull();
    expect(impact.decision).toBe('confirm'); // baseline behaviour unchanged
  });

  it('a cancellation never overflows (FR-014 unchanged)', () => {
    const impact = computeImpact({ tripId: 't-luis', kind: 'cancel', newWindowStart: null }, createSeed());
    expect(impact.wheelchairOverflow).toBeNull();
    expect(impact.decision).toBe('confirm');
  });
});

describe('automatic decision never confirms an overflow (FR-CR2-5)', () => {
  it('counts the overflow as capacity exceeded even when the run was already over seat capacity', () => {
    // With 0 seats the run is over seat capacity before the change, which the baseline rule
    // treats as "not caused by this change".
    const data = withVan07({ seats: 0 });
    const impact = janelleAt(data, 15, 15);
    expect(impact.wheelchairOverflow).not.toBeNull();
    expect(impact.capacityExceeded).toBe(true);
    expect(impact.reasons).toContain('capacity-exceeded');
    expect(impact.decision).toBe('route-to-dispatcher');
    const { request } = ok(submitTimeChange(data, JANELLE_RETURN_TRIP, hm(15, 15), NOW));
    expect(request.status).toBe('pending');
  });

  it('keeps the baseline rule for seat-only overflow', () => {
    const impact = janelleAt(withVan07({ seats: 0 }), 16, 30);
    expect(impact.capacityExceeded).toBe(false);
    expect(impact.decision).toBe('confirm');
  });
});

describe('message for a blocked change (FR-CR2-4)', () => {
  it('contains every required field', () => {
    const block = wheelchairBlock(janelleAt(createSeed(), 15, 15))!;
    expect(block.title).toMatch(/Cannot accept: Van 07 would carry more wheelchairs than it can secure/);
    const facts = Object.fromEntries(block.facts.map((f) => [f.label, f.text]));
    expect(facts['Vehicle']).toBe('Van 07 (v-07), run R-12');
    expect(facts['Wheelchair securement capacity']).toBe('2 positions');
    expect(facts['Trip']).toBe('t-janelle-return (Janelle)');
    expect(facts['Requested start']).toBe('15:15 (pickup window 15:15–15:45, estimated pickup 15:42)');
    expect(facts['Origin']).toBe('Office Park, Building 4');
    expect(facts['Wheelchair passengers on the current manifest']).toBe(
      '4 (Ruth P., Luis M., Janelle, Mei L.); at most 2 on board at once',
    );
    expect(facts['Where the overflow would occur']).toBe(
      'From Janelle’s pickup at Office Park, Building 4 (about 15:42) until Ruth P.’s drop-off at Ruth’s home ' +
        '(about 16:01): 3 wheelchairs on board (Ruth P., Luis M., Janelle), 1 more than the 2 positions',
    );
  });
});

describe('acceptChange validation (FR-CR2-3)', () => {
  it('rejects S3 with the explanation and changes nothing', () => {
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 15), NOW));
    const r = acceptChange(s.data, s.request.id, DISPATCHER_NAME, hm(14, 33));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toBe(wheelchairBlockText(wheelchairBlock(currentImpact(s.data, s.request))!));
    for (const part of ['Van 07', 't-janelle-return', '15:15', 'Office Park, Building 4', '2 positions', 'Ruth P.’s drop-off']) {
      expect(r.error).toContain(part);
    }
    // Nothing applied or recorded.
    expect(pendingQueue(s.data).map((q) => q.id)).toEqual([s.request.id]);
    expect(s.data.trips[JANELLE_RETURN_TRIP]!.windowStart).toBe(hm(17, 0));
    expect(toManifestView(s.data, 'R-12').rows.every((row) => row.changeMark === null)).toBe(true);
  });

  it('still accepts S2, which has no wheelchair overflow (boundary)', () => {
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 45), NOW));
    const a = ok(acceptChange(s.data, s.request.id, DISPATCHER_NAME, hm(14, 33)));
    expect(a.request.status).toBe('confirmed');
    expect(a.data.trips[JANELLE_RETURN_TRIP]!.windowStart).toBe(hm(15, 45));
  });

  it('becomes acceptable once the run changes so the overflow is gone (A-16)', () => {
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 15), NOW));
    // Luis cancels by phone (simulated directly): only Ruth and Janelle would be on board.
    const data = { ...s.data, trips: { ...s.data.trips, 't-luis': { ...s.data.trips['t-luis']!, status: 'cancelled' as const } } };
    expect(ok(acceptChange(data, s.request.id, DISPATCHER_NAME, hm(14, 40))).request.status).toBe('confirmed');
  });
});
