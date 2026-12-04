// A4-CR-2: a change that would exceed wheelchair securement capacity can never be accepted.
// T048. FR-CR2-1 (AC-1 store rule, AC-2 explanation content), SC-011, A-16.
import { describe, expect, it } from 'vitest';
import { createSeed, DISPATCHER_NAME, JANELLE_RETURN_TRIP } from '../src/domain/seed';
import { applyToWorld, computeImpact } from '../src/domain/impact';
import { describeWheelchairViolation } from '../src/domain/decide';
import { acceptChange, cancelTrip, currentImpact, pendingQueue, submitTimeChange } from '../src/domain/store';
import { hm } from '../src/domain/time';
import type { AppData } from '../src/domain/types';

const NOW = hm(14, 30);

function ok<T>(r: { ok: true; value: T } | { ok: false; error: string }): T {
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

function impactFor(data: AppData, start: number) {
  return computeImpact({ tripId: JANELLE_RETURN_TRIP, kind: 'time-change', newWindowStart: start }, data);
}

describe('wheelchair securement violation in the route impact (FR-CR2-1)', () => {
  it('is found for S3 (15:15) with everything AC-2 needs', () => {
    const v = impactFor(createSeed(), hm(15, 15)).wheelchairViolation;
    expect(v).not.toBeNull();
    expect(v).toMatchObject({
      vehicleId: 'v-07',
      vehicleLabel: 'Van 07',
      capacity: 2,
      tripId: JANELLE_RETURN_TRIP,
      riderName: 'Janelle',
      currentWindowStart: hm(17, 0),
      requestedWindowStart: hm(15, 15),
      originLabel: 'Office Park, Building 4',
      manifestWheelchairRiders: 4,
      peakOnboardNow: 2,
      peakOnboardAfter: 3,
    });
    expect(v!.startsAt).toMatchObject({ tripId: JANELLE_RETURN_TRIP, kind: 'pickup', locationLabel: 'Office Park, Building 4' });
    expect(v!.endsAt).toMatchObject({ tripId: 't-ruth', kind: 'dropoff' });
    expect(v!.startsAt.time).not.toBeNull();
    expect(v!.ridersOnBoard).toEqual(['Ruth P.', 'Luis M.', 'Janelle']);
  });

  it('is not found for changes within capacity: S1, S2 and a cancellation (boundary)', () => {
    const seed = createSeed();
    expect(impactFor(seed, hm(16, 30)).wheelchairViolation).toBeNull();
    expect(impactFor(seed, hm(15, 45)).wheelchairViolation).toBeNull();
    expect(
      computeImpact({ tripId: JANELLE_RETURN_TRIP, kind: 'cancel', newWindowStart: null }, seed).wheelchairViolation,
    ).toBeNull();
  });

  it('counts as capacity exceeded even when the run was already over its seat capacity (never auto-confirmed)', () => {
    const seed = createSeed();
    const data: AppData = { ...seed, vehicles: { ...seed.vehicles, 'v-07': { ...seed.vehicles['v-07']!, seats: 0 } } };
    const impact = impactFor(data, hm(15, 15));
    expect(impact.wheelchairViolation).not.toBeNull();
    expect(impact.reasons).toContain('capacity-exceeded');
    expect(impact.decision).toBe('route-to-dispatcher');
  });
});

describe('explanation (AC-2)', () => {
  it('names the vehicle, trip, start time, origin, manifest count, capacity and where', () => {
    const text = describeWheelchairViolation(impactFor(createSeed(), hm(15, 15)).wheelchairViolation!);
    const all = [text.headline, ...text.details].join('\n');
    expect(text.headline).toMatch(/cannot be accepted/);
    expect(all).toContain('Van 07 (v-07)');
    expect(all).toContain('maximum 2 wheelchair securement positions');
    expect(all).toContain(`Trip: ${JANELLE_RETURN_TRIP} (Janelle)`);
    expect(all).toContain('requested start 15:15–15:45');
    expect(all).toContain('origin Office Park, Building 4');
    expect(all).toContain('Current manifest: 4 wheelchair riders on this run, at most 2 on board at once');
    expect(all).toMatch(/Where: from Janelle’s pickup at Office Park, Building 4 \(about \d\d:\d\d\) until Ruth P\.’s drop-off/);
    expect(all).toContain('Ruth P., Luis M., Janelle.');
    expect(all).not.toContain('..');
  });
});

describe('acceptChange refuses a wheelchair securement violation (AC-1)', () => {
  it('rejects S3 and changes nothing', () => {
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 15), NOW));
    const r = acceptChange(s.data, s.request.id, DISPATCHER_NAME, hm(14, 33));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toMatch(/cannot be accepted/);
      expect(r.error).toContain('Van 07');
    }
    expect(s.data.trips[JANELLE_RETURN_TRIP]!.windowStart).toBe(hm(17, 0));
    expect(pendingQueue(s.data).map((q) => q.id)).toEqual([s.request.id]);
  });

  it('still accepts S2, which is within wheelchair capacity (boundary)', () => {
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 45), NOW));
    const a = ok(acceptChange(s.data, s.request.id, DISPATCHER_NAME, hm(14, 33)));
    expect(a.request.status).toBe('confirmed');
    expect(a.data.trips[JANELLE_RETURN_TRIP]!.windowStart).toBe(hm(15, 45));
  });

  it('allows S3 once a wheelchair position is freed on the run (A-16)', () => {
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 15), NOW));
    const freed = ok(cancelTrip(s.data, 't-ruth', hm(14, 35))).data;
    const a = ok(acceptChange(freed, s.request.id, DISPATCHER_NAME, hm(14, 36)));
    expect(a.request.status).toBe('confirmed');
  });

  it('blocks a change that was safe when submitted if the run has since filled up (A-16)', () => {
    // 15:25 is routed (it pushes another pickup outside its window) but fits the wheelchairs.
    const s = ok(submitTimeChange(createSeed(), JANELLE_RETURN_TRIP, hm(15, 25), NOW));
    expect(s.request.status).toBe('pending');
    expect(currentImpact(s.data, s.request).wheelchairViolation).toBeNull();
    // Mei's trip is moved to 15:20 by phone while Janelle's change is pending (simulated
    // directly, as in store.test.ts), so a third wheelchair would be on board.
    const data: AppData = { ...s.data, ...applyToWorld(s.data, { tripId: 't-mei', kind: 'time-change', newWindowStart: hm(15, 20) }) };
    expect(currentImpact(data, s.request).wheelchairViolation).not.toBeNull();
    expect(acceptChange(data, s.request.id, DISPATCHER_NAME, hm(14, 40)).ok).toBe(false);
  });
});
